import {
  landscapeLessons,
  lessonsTotal,
  scenesTotal,
  portraitSites,
  portraitLessons,
} from '../courses/course-coverage.mjs'
import {
  guidedTakes,
  portraitControls,
  lessonCards,
  readComparison,
  comparisonSteps,
} from './portrait-lessons.mjs'
import { guides, version } from '../edition.mjs'
// End-to-end local portable test. The portable bootstrap launches its own Electron child.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { setTimeout as delay } from 'node:timers/promises'
import { resolve, join } from 'node:path'
import { mkdir, mkdtemp, readFile, stat } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const folder = resolve('test-results/desktop')
await mkdir(folder, { recursive: true })
const profile = await mkdtemp(join(folder, 'portable-'))
const exe = resolve('release/R8-Photo-Lab-v' + version + '-x64.exe')
const start = Date.now()
const child = spawn(
  exe,
  [
    '--user-data-dir=' + profile,
    '--remote-debugging-address=127.0.0.1',
    '--remote-debugging-port=0',
    '--no-first-run',
  ],
  { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] },
)
const exited = once(child, 'exit')
let endpoint = '',
  debug = ''
child.stderr.on('data', (data) => {
  debug += String(data)
  const match = debug.match(
    /DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/devtools\/browser\/[\w-]+)/,
  )
  if (match) endpoint = match[1]
})
let browser, page
try {
  for (let n = 0; n < 300 && !endpoint; n++) {
    if (child.exitCode !== null) throw Error('Portable exited ' + child.exitCode)
    try {
      const info = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split(/\r?\n/)
      if (/^\d+$/.test(info[0]) && /^\/devtools\/browser\/[\w-]+$/.test(info[1]))
        endpoint = 'ws://127.0.0.1:' + info[0] + info[1]
    } catch (e) {
      if (e.code !== 'ENOENT') throw e
    }
    if (!endpoint) await delay(200)
  }
  assert.ok(endpoint, 'Portable app did not open its local test interface')
  browser = await chromium.connectOverCDP(endpoint)
  const ctx = browser.contexts()[0]
  page = ctx.pages()[0] || (await ctx.waitForEvent('page', { timeout: 15000 }))
  page.setDefaultTimeout(20000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.location().url + ' ' + m.text().slice(0, 280))
  })
  page.on('request', (req) => {
    if (/^https?:/i.test(req.url())) errors.push(req.url())
  })
  await page.waitForURL('r8://studio/')
  await page.locator('.canvas-host canvas').waitFor()
  await page.locator('.finder .loading').waitFor({ state: 'hidden' })
  assert.equal(await page.locator('.progress-link b').innerText(), '0/' + lessonsTotal)
  console.log(
    'PASS portable EXE, isolated first run, ' +
      lessonsTotal +
      ' lessons in ' +
      ((Date.now() - start) / 1000).toFixed(1) +
      's',
  )
  await page.locator('.scene-name').click()
  await page.locator('.scene-card').first().waitFor()
  assert.equal(await page.locator('.scene-card').count(), scenesTotal)
  const previews = await page.locator('.scene-card img').evaluateAll(async (images) => {
    const urls = [...new Set(images.map((image) => image.src))]
    await Promise.all(
      urls.map(async (url) => {
        const preview = new Image()
        preview.src = url
        await preview.decode().catch(() => {
          throw new Error('Bad scene thumbnail ' + url)
        })
      }),
    )
    return urls.length
  })
  assert.equal(previews, scenesTotal)
  await page.locator('.scene-card').filter({ hasText: '键帽与灯带' }).click()
  await page.locator('.finder .loading').waitFor({ state: 'hidden' })
  await page.locator('.touch-q').click()
  await page.locator('.finder .qc-col [data-q="subject"]').click()
  assert.equal(await page.locator('.finder [data-options=subject] button').count(), 5)
  await page.locator('.toggle-rear').click()
  await page.locator('.enhanced-back').waitFor()
  await page.screenshot({ path: join(folder, 'portable-rear.png'), scale: 'css' })
  await page.locator('[data-body-key=set]').click()
  await page.locator('[data-body-key=afOn]').click()
  await page.locator('[data-body-key=shutter]').click()
  await page.locator('.review-info').waitFor({ timeout: 40000 })
  console.log('PASS portable rear body, Q icons and capture')
  await page.locator('.topbar .language').click()
  await page.locator('.topbar nav button').last().click()
  await page.locator('.album-card').waitFor()
  assert.equal(await page.locator('.album-card').count(), 1)
  await page.locator('.topbar nav button').nth(1).click()
  await page.locator('.offline-lessons').waitFor()
  const files = await page.locator('.offline-lessons a').evaluateAll((links) =>
    Promise.all(
      links.map(async (link) => {
        const response = await fetch(link.href)
        if (!response.ok) throw Error(response.statusText)
        const text = await response.text()
        return [link.textContent, new TextEncoder().encode(text).byteLength]
      }),
    ),
  )
  await page.locator('[data-chapter="28"]').click()
  assert.equal(await page.locator('.lesson-row').count(), 12)
  await page.locator('.location-filter select').selectOption('zhangjiajie')
  assert.equal(await page.locator('.lesson-row').count(), 2)
  await page
    .locator('.lesson-row img')
    .evaluateAll((imgs) => Promise.all(imgs.map((img) => img.decode())))
  await page.locator('[data-chapter="27"]').click()
  await page.locator('.cue-download').waitFor()
  assert.equal(await page.locator('.lesson-site').count(), portraitSites)
  assert.deepEqual(
    await page
      .locator('[data-portrait]')
      .evaluateAll((rows) => rows.map((el) => Number(el.dataset.portrait))),
    portraitLessons,
  )
  const [label, html] = await page.locator('.cue-download').evaluate(async (link) => {
    const response = await fetch(link.href)
    if (!response.ok) throw Error(response.statusText)
    return [link.textContent, await response.text()]
  })
  files.push([label, Buffer.byteLength(html)])
  const plans = lessonCards(html)
  const sizes = await Promise.all(
    [guides.field, guides.pocket, guides.portraits].map(
      async (name) => (await stat(join('public', name))).size,
    ),
  )
  assert.deepEqual(
    files.map(([, length]) => length),
    sizes,
  )
  console.log('PASS three embedded offline HTML guides', files)
  await page.locator('[data-portrait="239"] .show-steps').click()
  const gallery = plans.find((plan) => plan.lesson === 239)
  for (let i = 0; i < comparisonSteps; i++) {
    if (i) await page.locator('.step-select button').nth(i).click()
    await readComparison(page, gallery, i)
  }
  await page.locator('.portrait-steps footer .primary').click()
  await page.locator('.direction-panel').waitFor()
  await page.locator('.finder .loading').waitFor({ state: 'hidden' })
  await page.locator('[data-cue=alternative]').click()
  assert.equal(await page.locator('.cue-path [data-passed=true]').count(), 0)
  for (let i = 0; i < 3; i++) await page.locator('[data-cue=cue]').click()
  await page.locator('.direct-frame').click()
  await page.locator('.try-angle').click()
  await page.locator('.ready-shot').waitFor()
  await page.locator('.line-up.success').waitFor()
  await page.locator('.shutter').filter({ visible: true }).first().click()
  await page.locator('.after-portrait').waitFor()
  assert.equal(await page.locator('.score-head b').innerText(), '100')
  await page.screenshot({ path: join(folder, 'portable-portrait.png'), scale: 'css' })
  console.log(
    'PASS portable gallery portrait, light comparison, viewpoint, response, pose, AF and score',
  )
  if (process.argv.includes('--all')) {
    const base = join(folder, 'portable-portraits')
    await mkdir(base, { recursive: true })
    const controls = portraitControls(page, base)
    await controls.text('Retake')
    await controls.ready()
    await guidedTakes(controls, plans)
  }
  // Exercise the packaged WebGL shaders, shutter timing and persisted
  // photographs. A successful thumbnail decode alone cannot verify these.
  await page.locator('.topbar nav button').nth(1).click()
  await page.locator('[data-chapter="28"]').click()
  await page.locator('.lesson-row').first().click()
  for (const id of landscapeLessons) {
    await page.locator('.lesson-guide').waitFor()
    assert.match(await page.locator('.part-title').first().innerText(), new RegExp(String(id)))
    await page.locator('.finder .loading').waitFor({ state: 'hidden' })
    const take = async () => {
      await page.locator('.task-bar .subtle').click()
      await page.locator('.example-image img').first().waitFor()
      await page.locator('.demo .primary').click()
      await page.locator('.ready-shot').waitFor()
      await page.locator('.shutter').filter({ visible: true }).first().click()
    }
    const pair = [276, 277, 280].includes(id)
    if (pair) {
      await take()
      await page.locator('.reference-check').waitFor()
      await page.locator('.review-footer .primary').click()
    }
    await take()
    if (id === 278) {
      await page.locator('.timer').waitFor()
      assert.match(await page.locator('.timer').innerText(), /2×/)
    }
    if (id === 280) {
      await page.locator('.exposure-wait').waitFor()
      assert.match(await page.locator('.exposure-wait').innerText(), /2×/)
      await page.screenshot({ path: join(folder, 'portable-countdown.png'), scale: 'css' })
    }
    if (pair) await page.locator('.compare .dialog-actions .primary').click()
    await page.locator('.score-head b').waitFor()
    assert.equal(await page.locator('.score-head b').innerText(), '100', 'Landscape ' + id)
    if (id === 271 || id === 277 || id === 280)
      await page.screenshot({
        path: join(folder, 'portable-landscape-' + id + '.png'),
        scale: 'css',
      })
    console.log('PASS portable landscape', id)
    if (id !== landscapeLessons.at(-1))
      await page.getByRole('button', { name: /Next lesson|下一课/i }).click()
  }
  // Use the daylight Av lesson as a neutral starting point, then switch to
  // free shooting. This also exercises the actual bundled English labels.
  await page.locator('.topbar nav button').nth(1).click()
  await page.locator('[data-chapter="28"]').click()
  await page.locator('.lesson-row').first().click()
  await page.locator('.lesson-guide').waitFor()
  await page.locator('.finder .loading').waitFor({ state: 'hidden' })
  const views = page.locator('.finder-tools [aria-label^="360°"]')
  for (const id of [
    'zhangjiajie',
    'huangshan',
    'yellowstone',
    'tiantan',
    'golden-gate',
    'bund',
    'manhattan',
    'arches',
  ]) {
    await page.locator('.scene-name').click()
    await page
      .locator('.scene-option')
      .filter({ has: page.locator('[data-scene="' + id + '"]') })
      .locator('.scene-card')
      .click()
    await page.locator('.finder .loading').waitFor({ state: 'hidden' })
    await views.click()
    const cards = page.locator('.vista-list button:not(.vista-moment)')
    assert.equal(await cards.count(), 4)
    await cards.nth(2).click()
    await page.keyboard.down('f')
    await page.keyboard.up('f')
    await views.click()
    assert.match(await page.locator('.move-stats').innerText(), /View (16|17|18|19)\d°/)
    if (id === 'yellowstone') {
      await page.locator('.vista-moment').click()
      await page.locator('.finder-tools [aria-label="Play scene"]').waitFor()
      await page.screenshot({ path: join(folder, 'portable-elk.png'), scale: 'css' })
    } else await page.locator('.move-dialog .dialog-actions .primary').click()
    if (['tiantan', 'yellowstone', 'manhattan'].includes(id)) {
      await page.keyboard.press('Space')
      await page.locator('.review-info').waitFor()
      const saved = page.locator('.review-stage .zoom-space img').first()
      await saved.waitFor()
      await page.waitForFunction(
        () => document.querySelector('.review-stage .zoom-space img')?.naturalWidth > 800,
      )
      assert.equal(await page.locator('.score-head').count(), 0)
      await page.screenshot({ path: join(folder, 'portable-view-' + id + '.png'), scale: 'css' })
      await page.locator('.review-footer button').first().click()
      await views.waitFor()
    }
    console.log('PASS portable reverse view', id)
  }
  assert.deepEqual(errors, [])
  console.log('PASS portable album, English UI, local-only resources')
} catch (error) {
  if (page && !page.isClosed()) {
    await page
      .screenshot({ path: join(folder, 'portable-failure.png'), scale: 'css' })
      .catch(() => {})
  }
  throw error
} finally {
  if (page && !page.isClosed()) await page.close()
  if (browser) await browser.close()
  if (child.exitCode === null && page)
    await Promise.race([exited, delay(10000, undefined, { ref: false })])
  if (child.exitCode === null && !page) child.stderr.destroy()
  child.unref()
  console.log('Portable exit', child.exitCode)
}
assert.equal(child.exitCode, 0, 'Portable bootstrap did not exit cleanly')
