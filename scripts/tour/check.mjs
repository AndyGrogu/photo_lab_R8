import { chromium } from 'playwright'
import { guideDir } from '../edition.mjs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ channel: 'msedge' })
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 820 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  await page.goto(pathToFileURL(resolve(guideDir, '风光环拍册.html')).href)
  assert.deepEqual(errors, [])
  await mkdir('test-results/tour', { recursive: true })
  const q = (selector) => page.locator(selector)
  const shot = async (name) =>
    page.screenshot({ path: 'test-results/tour/' + name + '.jpg', quality: 90, fullPage: true })
  const faces = () =>
    page.evaluate(() =>
      Promise.all(Array.from(document.querySelectorAll('#cube img'), (img) => img.decode())),
    )
  const bars = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  assert.equal(await q('nav button').count(), 8)
  await faces()
  await shot('desktop')
  const pano = q('#pano')
  const box = await pano.boundingBox()
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.35)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.14, box.y + box.height * 0.64, { steps: 12 })
  await page.mouse.up()
  assert.match(await q('#bearing').textContent(), /^4\d°/)
  await shot('seam')
  let total = 0
  for (let i = 0; i < 8; i++) {
    await q('nav button').nth(i).click()
    await faces()
    assert.equal(await q('#cards button').count(), 4)
    assert.equal(await bars(), false)
    await q('#turn').click()
    assert.match(await q('#bearing').textContent(), /^180°/)
    if (i === 2 || i === 5 || i === 7) await shot('rear-' + i)
    const photos = q('.side button')
    for (const b of await photos.all()) {
      await b.click()
      assert.ok(await q('#still').isVisible())
      assert.ok(
        await q('#still').evaluate(async (img) => {
          await img.decode()
          return img.naturalWidth >= 1200
        }),
      )
      total++
    }
    await q('#back').click()
    assert.ok(await pano.isVisible())
  }
  assert.equal(total, 48)
  await page.setViewportSize({ width: 390, height: 844 })
  await q('nav button').nth(2).click()
  await faces()
  await shot('mobile')
  await q('#pairs button').last().click()
  await q('#still').evaluate((img) => img.decode())
  await shot('mobile-shutter')
  await page.keyboard.press('Escape')
  assert.equal(await bars(), false)
  await pano.focus()
  for (let i = 0; i < 16; i++) await page.keyboard.press('ArrowDown')
  assert.match(await q('#bearing').textContent(), /-90°/)
  await shot('below')
  assert.deepEqual(errors, [])
  console.log(
    'Tour OK. All 48 panorama faces and ' +
      total +
      ' photos, keyboard, pointer, mobile and offline access.',
  )
} finally {
  await browser.close()
}
