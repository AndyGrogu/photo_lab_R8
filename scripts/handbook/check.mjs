import {
  lessonsTotal,
  landscapeLessons,
  portraitLessons,
  scenesTotal,
  backViews,
  expectedLight,
  propLessons,
  seats,
} from '../courses/course-coverage.mjs'
import { guides } from '../edition.mjs'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const guide = pathToFileURL(process.argv[2] ?? 'public/' + guides.field).href
const out = 'test-results/handbook'
await mkdir(out, { recursive: true })

const browser = await chromium.launch({ channel: 'msedge', headless: true })
async function verify(size, width, height) {
  const mobile = width < 961
  const ctx = await browser.newContext({
    offline: true,
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
  })
  const page = await ctx.newPage()
  page.setDefaultTimeout(6500)
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('request', (req) => {
    if (!req.url().startsWith('file:') && !req.url().startsWith('data:')) errors.push(req.url())
  })

  const $ = (sel) => page.locator(sel)
  const sheet = $('article:not([hidden])')
  const capture = async (name, fullPage = false) => {
    await sheet.locator('figure > img').evaluate((img) => img.decode())
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    assert.ok(overflow <= 0, name + ' overflows by ' + overflow + 'px')
    if (fullPage) {
      // Opening a comparison scrolls to the image. Re-measure after the
      // viewport-height limit on portrait pictures has expanded.
      await page.evaluate(() => window.scrollTo(0, 0))
      for (let i = 0; i < 2; i++) {
        await page.setViewportSize({
          width,
          height: await page.evaluate(() => document.documentElement.scrollHeight),
        })
      }
    }
    await page.screenshot({ path: out + '/' + size + '-' + name + '.png' })
    if (fullPage) await page.setViewportSize({ width, height })
  }
  const openContents = async () => {
    if (mobile) await $('#open-catalog').click()
    await $('#catalog').waitFor()
  }
  const expectSheet = async (id) => {
    await $('#lesson-' + id + ':not([hidden])').waitFor()
    assert.equal(await sheet.count(), 1)
    assert.equal(
      await $('#chapter-list [aria-current="page"]').getAttribute('data-lesson'),
      String(id),
    )
  }
  await page.goto(guide)
  const total = await $('article').count()
  assert.equal(total, lessonsTotal)
  assert.equal(await $('[data-term]').count(), 40)
  await expectSheet(1)
  await capture('start')
  assert.equal(await $('[data-locate]').count(), total)
  assert.equal(await $('[data-spot]').count(), 22)
  await page.goto(guide + '#lesson-56')
  await expectSheet(56)
  await sheet.locator('[data-locate]').click()
  await $('#location [data-find=afPoint]').click()
  await $('#location [data-spot=afPoint][aria-pressed=true]').waitFor()
  assert.match(await $('[data-about=afPoint]').innerText(), /MF 向导框/)
  await capture('find-guide')
  await $('#location [data-close]').click()
  await page.goto(guide + '#lesson-153')
  await expectSheet(153)
  await sheet.locator('[data-locate]').click()
  await $('#location [data-spot=menu][aria-pressed=true]').waitFor()
  await capture('find-menu')
  await $('#location [data-find=main]').click()
  await $('#location [data-spot=main][aria-pressed=true]').waitFor()
  await $('#location [data-spot=quick]').click()
  assert.match(await $('[data-about=quick]').innerText(), /拇指/)
  await capture('find-dial')
  await $('#location [data-find=set]').click()
  await $('#location [data-spot=set][aria-pressed=true]').waitFor()
  await capture('find-q')
  await $('#location [data-side=quick]').click()
  assert.equal(await $('#find-quick [data-icon]').count(), 11)
  assert.equal(await $('#find-quick .qc-strip:visible button').count(), 5)
  await capture('quick')
  await $('#find-quick .qc-strip:visible button').nth(2).click()
  assert.match(await $('#icon-caption').innerText(), /动物/)
  for (const icon of await $('#find-quick [data-icon]').all()) {
    await icon.click()
    assert.ok((await $('#find-quick .qc-strip:visible button').count()) > 0)
    assert.ok(await $('#icon-caption').innerText())
  }
  await $('#map-return').click()
  await $('#location [data-spot=set][aria-pressed=true]').waitFor()
  await $('#location [data-close]').click()
  await page.goto(guide + '#lesson-1')
  await expectSheet(1)
  await capture('first-page', true)
  await $('#mark').click()
  assert.equal(await $('#count').textContent(), '1')
  await $('#next').click()
  await expectSheet(2)
  await $('#previous').click()
  await expectSheet(1)
  await openContents()
  await $('[data-filter="done"]').click()
  assert.equal(await $('[data-lesson]:not([hidden])').count(), 1)
  await $('[data-filter="todo"]').click()
  assert.equal(await $('[data-lesson]:not([hidden])').count(), total - 1)
  await $('[data-filter="all"]').click()
  await $('#search').fill('zzzzzznotfound')
  await $('#no-results').waitFor()
  await $('#search').fill('119')
  await $('[data-lesson="119"]').click()
  await expectSheet(119)
  await capture('crossing')
  await sheet.locator('[data-reference]').click()
  await $('#ref-search').fill('M-Fn')
  const manual = $('.reference-sections[lang="zh-CN"] details:not([hidden])')
    .filter({ hasText: '闪光曝光补偿' })
    .last()
  if (!(await manual.evaluate((el) => el.open))) await manual.locator('summary').click()
  assert.match(await manual.innerText(), /自动对焦区域|AF 区域/)
  assert.ok(
    await manual
      .locator('table')
      .first()
      .evaluate((el) => el.scrollWidth <= el.parentElement.clientWidth + 1),
  )
  await capture('reference')
  await $('#reference [data-close]').click()
  await sheet.locator('[data-credits]').click()
  const credits = $('#credits')
  await credits.waitFor()
  const notices = await credits.innerText()
  for (const name of [
    'tomkranis',
    'AsoboStudio',
    'scurest',
    'CC BY 4.0',
    'Poly Haven',
    'Mint',
    'Lucide',
    'MakeHuman',
  ])
    assert.ok(notices.includes(name), 'Missing credit for ' + name)
  assert.equal(
    await credits.locator('a[href="https://creativecommons.org/licenses/by/4.0/"]').count(),
    2,
  )
  await capture('credits')
  await credits.locator('[data-close]').click()
  await page.evaluate(() => window.scrollTo(0, 0))
  await sheet.locator('.settings summary').click()
  assert.match(await sheet.locator('.settings').innerText(), /伺服/)
  await $('#lang').click()
  const official = await sheet.locator('footer a:visible').getAttribute('href')
  assert.match(official, /^https:\/\/cam\.start\.canon\/en\/C013\/manual\/html\/UG-/)
  await capture('english', true)
  await sheet.locator('[data-locate]').click()
  await $('#location [data-side=back]').click()
  await $('#location [data-spot=afOn]').click()
  assert.match(await $('[data-about=afOn]').innerText(), /thumb/)
  await capture('find-af-on')
  await $('#location [data-side=quick]').click()
  await $('#find-quick [data-icon=afArea]').click()
  await capture('quick-area')
  assert.equal(await $('#find-quick .qc-strip:visible button').count(), 8)
  await $('#location [data-close]').click()
  await sheet.locator('[data-reference]').click()
  await $('#ref-search').fill('RF100-400')
  const lenses = $('.reference-sections[lang="en"] details:not([hidden])')
    .filter({ hasText: '0.24' })
    .first()
  if (!(await lenses.evaluate((el) => el.open))) await lenses.locator('summary').click()
  assert.match(await lenses.innerText(), /0\.88/)
  await $('#reference [data-close]').click()
  await $('#open-terms').click()
  await $('#terms-search').fill('伺服自动对焦')
  await $('#terms details:not([hidden])').first().waitFor()
  const term = $('#terms details:not([hidden])').filter({ hasText: 'Servo AF' }).first()
  if (!(await term.evaluate((x) => x.open))) await term.locator('summary').click()
  await capture('terms')
  await term.locator('a').click()
  await expectSheet(116)
  await page.reload()
  await expectSheet(116)
  assert.equal(await $('html').getAttribute('lang'), 'en')
  assert.equal(await $('#count').textContent(), '1')
  await $('#lang').click()
  await openContents()
  await $('#search').fill('Fox on the trail')
  assert.equal(await $('[data-lesson]:not([hidden])').count(), 7)
  await capture('find')
  await $('#search').fill('')
  await $('[data-chapter="14"] summary').click()
  await $('[data-lesson="126"]').click()
  await expectSheet(126)
  await capture('bracket', true)
  await page.keyboard.press('ArrowRight')
  await expectSheet(127)
  await page.keyboard.press('ArrowLeft')
  await expectSheet(126)
  await page.goto(guide + '#lesson-1')
  await expectSheet(1)
  await $('#mark').click()
  assert.equal(await $('#count').textContent(), '0')
  await openContents()
  await $('#search').fill('268')
  await $('#search').press('Enter')
  await expectSheet(268)
  for (const n of [281, 282, 283]) {
    await $('#next').click()
    await expectSheet(n)
    assert.equal(await sheet.locator('a[download$=".pf3"]').count(), 1)
  }
  await $('#next').click()
  await expectSheet(217)
  await openContents()
  await $('#search').fill('264')
  await $('#search').press('Enter')
  await expectSheet(264)
  await $('#next').click()
  await expectSheet(269)
  await openContents()
  await $('#search').fill('280')
  await $('#search').press('Enter')
  await expectSheet(280)
  await capture('last')
  assert.equal(await $('#next').getAttribute('aria-disabled'), 'true')
  assert.equal(await $('article video').count(), 8)
  for (let n = 145; n <= 152; n++) {
    await page.goto(guide + '#lesson-' + n)
    await expectSheet(n)
    const video = sheet.locator('video')
    await video.evaluate((v) => v.play())
    await page.waitForFunction(
      () => document.querySelector('article:not([hidden]) video')?.currentTime > 0,
    )
    const data = await video.evaluate((v) => [v.videoWidth, v.videoHeight, v.duration])
    assert.deepEqual(data.slice(0, 2), [960, 540])
    assert.ok(Math.abs(data[2] - (n === 148 ? 4 : 2)) < 0.06)
    if (n === 148) await capture('slow-motion')
  }
  await page.goto(guide + '#lesson-142')
  await expectSheet(142)
  assert.ok(await $('article video').evaluateAll((els) => els.every((v) => v.paused)))
  assert.equal(await sheet.locator('.lamps dd').count(), 6)
  assert.match(await sheet.locator('.lamps').innerText(), /3200 K/)
  await capture('lighting', true)

  await openContents()
  await $('[data-filter="portrait"]').click()
  await $('#search').fill('')
  assert.equal(await $('[data-chapter]:not([hidden])').count(), 1)
  assert.equal(await $('[data-lesson]:not([hidden])').count(), portraitLessons.length)
  await capture('portrait-index')
  await $('#search').fill('林溪')
  assert.equal(await $('[data-lesson]:not([hidden])').count(), 4)
  await $('[data-lesson="217"]').click()
  await expectSheet(217)
  await capture('portrait-upright', true)
  assert.equal(await sheet.getAttribute('data-portrait'), 'vertical')
  assert.match(await sheet.locator('.camera-prep').innerText(), /Q\/SET/)
  assert.match(await sheet.locator('.speak[open]').innerText(), /林溪/)
  await sheet.locator('.compare-cues summary').click()
  assert.ok((await sheet.locator('.compare-cues .alternate').innerText()).length > 6)
  await sheet.locator('[data-locate]').click()
  for (const key of ['mode', 'main', 'lens', 'set', 'quick', 'shutter', 'play', 'afPoint'])
    assert.ok(await $('#location [data-find=' + key + ']').isVisible())
  await $('#location [data-find=set]').click()
  assert.equal(await $('#location-photo').getAttribute('preserveAspectRatio'), 'xMidYMid meet')
  await capture('portrait-keys')
  await $('#location [data-side=quick]').click()
  assert.equal(
    await $('#example-camera-view').evaluate((el) => getComputedStyle(el).objectFit),
    'contain',
  )
  await $('#location [data-close]').click()
  await $('#next').click()
  await expectSheet(218)
  assert.equal(await sheet.getAttribute('data-portrait'), 'horizontal')
  await $('#lang').click()
  await capture('portrait-wide', true)
  await openContents()
  await $('#search').fill('Ye Tang')
  assert.equal(await $('[data-lesson]:not([hidden])').count(), 4)
  await $('[data-filter="all"]').click()
  await $('#search').fill('')
  await $('#search').fill('#248')
  await $('[data-lesson="248"]').click()
  await expectSheet(248)
  assert.ok(await sheet.locator('.speak.wrap[open]').isVisible())
  assert.match(await sheet.locator('.practice ol').innerText(), /Stance/)
  await capture('portrait-wrap', true)
  await page.goto(guide + '#lesson-250')
  await expectSheet(250)
  assert.match(await sheet.locator('.camera-prep').innerText(), /RF85mm prime/)
  assert.match(await sheet.locator('figure .optics').innerText(), /RF85mm F2 MACRO IS STM/)
  await capture('portrait-prime', true)
  for (const id of [225, 236, 246]) {
    await page.goto(guide + '#lesson-' + id)
    await expectSheet(id)
    const prep = sheet.locator('.camera-prep')
    await prep.locator('summary').first().click()
    const comparison = prep.locator('.light-study')
    await comparison.locator('summary').click()
    const back = comparison.locator('[data-light=back]')
    const fill = comparison.locator('[data-light=reflector]')
    await back.evaluate((img) => img.decode())
    assert.ok(await back.isVisible())
    await back.click()
    await fill.evaluate((img) => img.decode())
    assert.ok(await fill.isVisible())
    assert.equal(await back.isVisible(), false)
    assert.equal(await comparison.locator('input').isChecked(), true)
    if (id === 225) {
      assert.match(await prep.innerText(), /back of the head/)
      assert.doesNotMatch(await prep.innerText(), /eye/i)
    }
    if (id === 236) assert.match(await prep.innerText(), /near eye to appear/)
    if (id === 246) assert.match(await prep.innerText(), /Coffee/)
    await capture('portrait-' + id, true)
  }
  await $('#lang').click()
  assert.match(await sheet.locator('.camera-prep').innerText(), /咖啡/)
  const portraitPlan = await $('article[data-portrait]').evaluateAll((articles) =>
    articles.map((a) => ({
      id: Number(a.id.slice('lesson-'.length)),
      light: a.dataset.light,
      focusTarget: a.dataset.focusTarget,
      steps: Array.from(a.querySelectorAll('ol li strong'), (s) => s.textContent),
      prep: a.querySelector('.camera-prep').textContent,
    })),
  )
  for (const { id, light, focusTarget, steps, prep } of portraitPlan) {
    assert.equal(light, expectedLight(id))
    assert.equal(focusTarget, backViews.includes(id) ? 'head' : 'eye')
    if (focusTarget === 'head') {
      assert.match(steps[2], /背影/)
      assert.doesNotMatch(prep, /近眼|near eye/i)
    }
    if (id === 236) assert.match(steps[2], /回眸/)
    if (seats[id]) assert.match(steps[0], /坐姿|斜倚/)
    if (propLessons.includes(id)) assert.match(prep, /指尖/)
  }

  const report = await page.evaluate(async () => {
    const photos = [...document.querySelectorAll('article figure > img')].map(({ src }) => {
      const decoded = new Image()
      decoded.src = src
      return decoded
    })
    const lightStudies = [...document.querySelectorAll('article .light-study img')]
    for (const img of lightStudies) img.loading = 'eager'
    await Promise.all([...photos, ...lightStudies].map((img) => img.decode()))
    const articles = [...document.querySelectorAll('article')]
    const badPortraits = articles.flatMap((a, i) => {
      if (!a.hasAttribute('data-portrait')) return []
      const upright = photos[i].naturalHeight > photos[i].naturalWidth
      const pair = a.querySelectorAll('.light-study img')
      return pair.length !== 2 ||
        pair[0].src === pair[1].src ||
        [...pair].some(
          (img) => img.naturalWidth < 300 || img.naturalHeight > img.naturalWidth !== upright,
        ) ||
        upright !== (a.dataset.portrait === 'vertical') ||
        getComputedStyle(a.querySelector('figure img')).objectFit !== 'contain' ||
        a.querySelectorAll('ol li strong').length !== 3 ||
        a.querySelectorAll('.reading section p').length !== 2 ||
        a.querySelectorAll('.exif dd').length !== 4
        ? [a.id]
        : []
    })
    return {
      badPortraits,
      lightStudies: lightStudies.length,
      scenes: new Set(articles.map((a) => a.dataset.scene)).size,
      portraits: articles.filter((a) => a.hasAttribute('data-portrait')).length,
      primes: articles.filter(
        (a) =>
          a.hasAttribute('data-portrait') &&
          a.querySelector('figure .optics')?.textContent.includes('RF85mm'),
      ).length,
      photos: photos.filter(
        (img) => img.src.startsWith('data:image/jpeg;base64,') && img.naturalWidth > 300,
      ).length,
      chapters: document.querySelectorAll('[data-chapter]').length,
      official: document.querySelectorAll('footer a[href^="https://cam.start.canon/"]').length,
      desktopControls: articles
        .filter((a) =>
          /空格|按住 F |鼠标|「找角度」|In (Frame|Position),|按 [HGVWS] |[Pp]ress Space|[Hh]old [FV]\b|[Pp]ress [HGV]\b|Shift 微调/.test(
            a.textContent,
          ),
        )
        .map((a) => a.id),
    }
  })
  console.log(size, report)
  assert.equal(report.chapters, 28)
  assert.equal(report.portraits, portraitLessons.length)
  assert.equal(report.lightStudies, portraitLessons.length * 2)
  assert.equal(report.scenes, scenesTotal)
  assert.equal(report.primes, 6)
  assert.deepEqual(report.badPortraits, [])
  assert.equal(report.photos, total)
  assert.equal(report.official, total * 2)
  assert.deepEqual(report.desktopControls, [])
  assert.deepEqual(errors, [])

  if (!mobile) {
    for (const lang of ['zh-CN', 'en']) {
      if ((await $('html').getAttribute('lang')) !== lang) await $('#lang').click()
      for (const id of [
        1,
        8,
        19,
        56,
        73,
        74,
        85,
        88,
        119,
        126,
        127,
        137,
        142,
        153,
        158,
        166,
        168,
        169,
        170,
        172,
        175,
        176,
        183,
        186,
        195,
        200,
        201,
        204,
        207,
        208,
        209,
        210,
        211,
        212,
        213,
        214,
        215,
        216,
        265,
        266,
        267,
        268,
        ...portraitLessons,
        ...landscapeLessons,
      ]) {
        await page.goto(guide + '#lesson-' + id)
        await expectSheet(id)
        await sheet.locator('figure > img').evaluate((img) => img.decode())
        const pdf = await page.pdf({ format: 'A4' })
        const pageCount = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length
        assert.equal(pageCount, 1, 'Print ' + lang + ' #' + id)
      }
    }
    await page.emulateMedia({ media: 'print' })
    await page.setViewportSize({ width: 704, height: 966 })
    for (const id of [126, 217, 218, 250, 264, 269, 280]) {
      await page.goto(guide + '#lesson-' + id)
      await expectSheet(id)
      await capture(id === 126 ? 'print' : 'print-' + id)
    }
  }
  assert.deepEqual(errors, [])
  await ctx.close()
}
try {
  await Promise.all([verify('desktop', 1440, 960), verify('phone', 390, 844)])
  console.log('Both layouts passed offline checks.')
} finally {
  await browser.close()
}
