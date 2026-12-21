import { guides } from '../edition.mjs'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { paths } from './paths.mjs'

const file = pathToFileURL(process.argv[2] ?? 'public/' + guides.pocket).href
const out = 'test-results/pocket'
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ channel: 'msedge', headless: true })
async function verify(mobile) {
  const profile = mobile ? 'phone' : 'desk'
  const width = mobile ? 390 : 1380
  const page = await browser.newPage({
    viewport: { width, height: mobile ? 844 : 886 },
    isMobile: mobile,
    hasTouch: mobile,
    offline: true,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  page.setDefaultTimeout(5300)
  await page.goto(file)
  const q = (sel) => page.locator(sel)
  const tap = (locator) => (mobile ? locator.tap() : locator.click())
  const photo = (name) =>
    page.screenshot({
      path: out + '/' + profile + '-' + name + '.png',
      scale: 'css',
      animations: 'disabled',
    })
  async function loaded() {
    await q('#screen').evaluate((el) => el.decode())
    await page.waitForFunction(() => document.querySelector('#screen').naturalHeight > 180)
  }
  assert.equal(await q('nav button').count(), Object.keys(paths).length)
  await loaded()
  await photo('start')
  await tap(q('#hint'))
  await photo('hint')
  await tap(q('#spot.marked'))
  await q('#spot.hit').waitFor({ state: 'hidden' })
  await tap(q('#back'))
  await q('#spot.marked').waitFor()
  await tap(q('#retry'))
  const pic = await q('#picture').boundingBox()
  if (mobile) await page.touchscreen.tap(pic.x + 12, pic.y + 12)
  else await page.mouse.click(pic.x + 12, pic.y + 12)
  assert.match(await q('#info.help').innerText(), /Q\/SET/)
  await tap(q('#lang'))
  await q('html[lang=en]').waitFor({ state: 'attached' })
  assert.match(await q('#info.help').innerText(), /cross keys/)
  await tap(q('#retry'))
  if (mobile) await tap(q('#lang'))
  let actions = 0
  for (const [i, [key, lesson]] of Object.entries(paths).entries()) {
    if (mobile) await q('#menu').selectOption(String(i))
    else await q('nav button').nth(i).click()
    const total = lesson.steps.length
    for (let j = 0; j < total; j++) {
      await loaded()
      const m = await page.evaluate(() => {
        const s = document.querySelector('#spot').getBoundingClientRect()
        const img = document.querySelector('#screen').getBoundingClientRect()
        const target = document.elementFromPoint(s.x + s.width / 2, s.y + s.height / 2)
        return [document.documentElement.scrollWidth, s.width, s.height, target?.id, img.height]
      })
      assert.ok(
        m[0] <= width && m[1] >= 22 && m[2] >= 22 && m[3] === 'spot',
        profile + ' ' + key + ' ' + j + ' ' + JSON.stringify(m),
      )
      if (j === total - 2 || (key === 'grid' && j === 2)) await photo(key + '-' + j)
      if (key === 'grid' && j === 3) await tap(q('#hint'))
      if (key === 'grid' && j === 3) await photo('grid-hint')
      await tap(q('#spot'))
      await q('#spot.hit').waitFor({ state: 'hidden' })
      actions++
    }
    await loaded()
    assert.equal(await q('#practice li').count(), total)
    const points = key === 'grid' ? total - 1 : total
    assert.ok((await q('#info').innerText()).includes(points + ' / ' + total))
    if (['grid', 'subject', 'guide'].includes(key)) await photo(key + '-done')
  }
  await page.reload()
  await loaded()
  assert.match(await q('#all').innerText(), /9 \/ 9/)
  assert.deepEqual(errors, [])
  console.log(
    'PASS',
    profile,
    actions,
    'actions, 9 results, language, hints, incorrect tap, back, restart, offline and saved best scores',
  )
  await page.close()
}
try {
  await Promise.all([verify(false), verify(true)])
} finally {
  await browser.close()
}
