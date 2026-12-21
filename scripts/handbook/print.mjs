import { lessonsTotal, portraitLessons } from '../courses/course-coverage.mjs'
import { edition, guideDir } from '../edition.mjs'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const dir = 'scripts/handbook/'
const frames = 'test-results/lessons/'
const vite = await createServer({
  cacheDir: 'test-results/.vite-paper',
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
})
async function printBooks(browser) {
  const [source, style, camera, view, keyboard, lake] = await Promise.all([
    readFile(frames + 'render.json', 'utf8'),
    readFile(dir + 'print.css', 'utf8'),
    readFile('src/ui/quick/quick.css', 'utf8'),
    vite.ssrLoadModule('/scripts/handbook/print.tsx'),
    readFile('public/thumbs/keyboard.jpg', 'base64'),
    readFile('test-results/scenes/lake.jpg', 'base64'),
  ])
  const rows = JSON.parse(source)
  const photos = await Promise.all(
    rows.map(({ lesson }) => readFile(frames + String(lesson).padStart(3, '0') + '.jpg', 'base64')),
  )
  await mkdir(guideDir, { recursive: true })
  const ctx = await browser.newContext({ offline: true, viewport: { width: 794, height: 1123 } })
  for (const lang of ['zh', 'en']) {
    const book = view.renderPrint({ lang, rows, photos, keyboard, lake })
    const title = lang === 'zh' ? 'EOS R8 摄影实练手册' : 'EOS R8 field guide'
    const html =
      '<!doctype html><html lang="' +
      (lang === 'zh' ? 'zh-CN' : 'en') +
      '"><head><meta charset="utf-8"><title>' +
      title +
      ' · R8 Photo Lab</title><style>' +
      camera +
      style +
      '</style></head><body>' +
      book +
      '</body></html>'
    const page = await ctx.newPage()
    await page.emulateMedia({ media: 'print' })
    await page.setContent(html)
    const report = await page.evaluate(
      async (order) => {
        await document.fonts.ready
        const all = (selector) => Array.from(document.querySelectorAll(selector))
        for (const subtitle of all('h3')) subtitle.setAttribute('role', 'presentation')
        const images = all('img')
        await Promise.all(
          images.map((img) => {
            img.loading = 'eager'
            return img.decode()
          }),
        )
        const pages = all('.page')
        const excess = (sheet) => {
          const main = sheet.querySelector('main') ?? sheet
          const margin = Number.parseFloat(getComputedStyle(main).paddingBottom)
          const last = main.lastElementChild
          const dy =
            last.getBoundingClientRect().bottom - main.getBoundingClientRect().bottom + margin
          const dx = sheet.scrollWidth - sheet.clientWidth
          return Math.max(dy, dx)
        }
        // Exercises with longer directions retain a full notes area on the same sheet.
        const condensed = pages.filter(
          (section) => section.classList.contains('exercise') && excess(section) > 1,
        )
        for (const section of condensed) section.classList.add('compact')
        const overflows = pages.flatMap((sheet) =>
          excess(sheet) > 1
            ? [
                {
                  page: sheet.id,
                  pixels: Math.ceil(excess(sheet)),
                  columns: Array.from(
                    sheet.querySelectorAll('.spread > div'),
                    (c) =>
                      c.lastElementChild.getBoundingClientRect().bottom -
                      c.getBoundingClientRect().top,
                  ),
                },
              ]
            : [],
        )
        const portraits = all('.spread[data-portrait]')
        const invalidPortraits = portraits.flatMap((spread) => {
          const image = spread.querySelector('figure img')
          const upright = image.naturalHeight > image.naturalWidth
          const page = spread.closest('.page')
          const setup = spread.querySelector('.prepare').textContent
          const rear = spread.dataset.focusTarget === 'head'
          if (
            !spread.dataset.light ||
            (rear
              ? !/后脑|back of the head/.test(setup) || /近眼|near eye/.test(setup)
              : !/近眼|near eye/.test(setup)) ||
            /「找角度」|In (Frame|Position),/.test(spread.textContent) ||
            getComputedStyle(image).objectFit !== 'contain' ||
            upright !== (spread.dataset.portrait === 'vertical') ||
            image.clientHeight < 170 ||
            spread.querySelectorAll('.steps strong').length !== 3 ||
            spread.querySelectorAll('.cue-tip p').length !== 1 ||
            spread.querySelectorAll('.exif dd').length !== 4 ||
            page.querySelectorAll('.what p').length !== 2
          )
            return [page.id]
          return []
        })
        return {
          count: pages.length,
          compact: condensed.length,
          exercises: all('.exercise').length,
          chapters: all('.contents-list a').length,
          portraits: portraits.length,
          vertical: all('[data-portrait=vertical]').length,
          invalidPortraits,
          incorrectFolio: pages
            .slice(1)
            .flatMap((p, i) =>
              (p.id.startsWith('lesson-') && Number(p.id.slice(7)) !== order[i - 5]) ||
              Number(p.querySelector('.page-number b').textContent) !== i + 2
                ? [p.id]
                : [],
            ),
          invalidLinks: all('.exercise').flatMap((p) =>
            p.querySelectorAll(
              'a.external[href^="https://cam.start.canon/' +
                document.documentElement.lang.slice(0, 2) +
                '/C013/manual/html/UG-"]',
            ).length === 1
              ? []
              : [p.id],
          ),
          overflows,
          internalLinks: all('a[href^="#"]').length,
          missingAnchors: all('a[href^="#"]')
            .filter((a) => !document.getElementById(a.hash.slice(1)))
            .map((a) => a.hash),
        }
      },
      view.courseOrder.map((l) => l.id),
    )
    console.log(lang, JSON.stringify(report))
    assert.equal(report.exercises, lessonsTotal)
    assert.equal(report.count, lessonsTotal + 6 + 8)
    assert.equal(report.chapters, 28)
    assert.equal(report.portraits, portraitLessons.length)
    assert.deepEqual(report.invalidPortraits, [])
    assert.deepEqual(report.incorrectFolio, [])
    assert.deepEqual(report.invalidLinks, [])
    assert.deepEqual(report.missingAnchors, [])
    assert.deepEqual(report.overflows, [])
    const bytes = await page.pdf({
      format: 'A4',
      preferCSSPageSize: true,
      printBackground: true,
      tagged: true,
      outline: true,
      timeout: 120000,
    })
    const count = bytes.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length
    console.log(lang, count + ' pages', (bytes.length / 1e6).toFixed(2) + ' MB')
    assert.equal(count, report.count)
    await writeFile(guideDir + '/R8-Field-Guide-' + edition + '-' + lang + '.pdf', bytes)
    await page.close()
  }
  await ctx.close()
}
try {
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  try {
    await printBooks(browser)
  } finally {
    await browser.close()
  }
} finally {
  await vite.close()
}
