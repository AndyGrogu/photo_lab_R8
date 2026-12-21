// node scripts/desktop/rf85-ui.mjs [path to packaged executable or local main.cjs]
// Uses a fresh profile, actual controls and the app's own JPEG exporter.
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { _electron as electron } from 'playwright'
import piexif from 'piexifjs'
import { controls, pickPose, poseValue } from './controls.mjs'
import { saveDownload } from './download.mjs'

const base = resolve('test-results', 'rf85')
await mkdir(base, { recursive: true })
const dir = await mkdtemp(join(base, 'run-'))
const profile = join(dir, 'profile')
const entry = process.argv[2]
const packaged = entry && !entry.endsWith('.cjs')
const app = await electron.launch({
  ...(packaged ? { executablePath: resolve(entry) } : {}),
  args: [...(packaged ? [] : [entry || '.']), '--user-data-dir=' + profile, '--no-first-run'],
  timeout: 90000,
})
console.log('RF85 test output', dir)
const w = await app.firstWindow()
w.setDefaultTimeout(25000)
const select = controls(w)
const q = (selector) => select(selector).filter({ visible: true })
const click = (text) => w.getByText(text, { exact: true }).filter({ visible: true }).first().click()
const failures = []
const photos = []
w.on('pageerror', (err) => failures.push(err.message))
w.on('console', (m) => {
  if (m.type() === 'error') failures.push(m.text().slice(-300))
})
async function screenshot(name) {
  await w.screenshot({ path: join(dir, name + '.png'), scale: 'css', animations: 'disabled' })
}
async function ready() {
  await q('.canvas-host canvas').waitFor()
  await w.locator('.finder .loading').waitFor({ state: 'hidden' })
  await w.waitForFunction(() => document.querySelector('.finder canvas')?.width > 300)
}
async function mount(id) {
  await q('[data-field=lens]').click()
  await q('.lens-choices [data-lens=' + id + ']').click()
}
async function aperture(value) {
  await q('[data-field=aperture]').click()
  const buttons = q('dialog .choice-grid')
  const options = await buttons.innerText()
  assert.match(options, /f\/2\b/)
  assert.match(options, /f\/29\b/)
  await buttons.getByText('f/' + value, { exact: true }).click()
}
async function capture(name, f, portrait = false) {
  await q('.half-button').click()
  await q('.shutter').click()
  await q('.review-info').waitFor()
  await click('参数')
  await q('.photo-lens').waitFor()
  assert.match(await q('.review-info').innerText(), /RF85mm F2 MACRO IS STM/)
  assert.match(await q('.photo-strip').first().innerText(), /85 mm/)
  const meta = await q('.review-info .meta').innerText()
  if (portrait) assert.doesNotMatch(meta, /近摄估算/)
  else assert.match(meta, /近摄估算/)
  const limits = meta.match(/([\d.]+) m – ([\d.]+) m/)
  assert.ok(
    limits && +limits[2] > +limits[1],
    'Depth of field should resolve sub-millimetre differences',
  )
  await screenshot(name)
  const bytes = await saveDownload(app, join(dir, name + '.jpg'), () => click('导出 JPEG'))
  const tags = piexif.load(bytes.toString('binary'))
  const data = tags.Exif
  const e = piexif.ExifIFD
  const fraction = ([a, b]) => a / b
  assert.match(tags['0th'][piexif.ImageIFD.Model], /simulated/)
  assert.equal(data[e.LensModel], 'RF85mm F2 MACRO IS STM')
  assert.equal(fraction(data[e.FocalLength]), 85)
  assert.equal(fraction(data[e.FNumber]), f)
  const photo = {
    name,
    lens: data[e.LensModel],
    mm: fraction(data[e.FocalLength]),
    f,
    near: +limits[1],
    far: +limits[2],
    focus: fraction(data[e.SubjectDistance]),
    iso: data[e.ISOSpeedRatings],
    shutter: fraction(data[e.ExposureTime]),
    width: data[e.PixelXDimension],
    height: data[e.PixelYDimension],
  }
  photos.push(photo)
  console.log('EXIF', photo)
  await click('继续拍摄')
  return photo
}
async function portraitRetake() {
  await q('.language').click()
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0].setContentSize(1366, 768),
  )
  await q('.topbar nav button').nth(1).click()
  await q('[data-chapter="27"]').click()
  await q('[data-portrait="217"] .free-pose').click()
  await ready()
  await pickPose(q, 'look', '2')
  await q('[data-direct=view]').click()
  const lens = q('.direct-view select[aria-label="更换镜头"]')
  const ring = q('.direct-view input[aria-label="镜头变焦环"]')
  const slider = (name) => q('.direct-view input[aria-label="' + name + '"]')
  assert.equal(await lens.inputValue(), 'standard')
  assert.equal(await ring.count(), 1)
  await lens.selectOption('rf85')
  assert.equal(await ring.count(), 0)
  await slider('光圈').press('Home')
  assert.equal(await slider('光圈').inputValue(), '0')
  await slider('靠近或后退').fill('3.3')
  await slider('镜头高度').fill('1.49')
  await slider('左右绕拍').fill('9')
  await slider('从左边算').fill('0.44')
  await slider('从上边算').fill('0.29')
  await q('.canvas-host canvas').hover()
  await w.mouse.wheel(0, 240)
  assert.equal(await lens.inputValue(), 'rf85')
  await screenshot('portrait-view')
  const first = await capture('portrait-f2', 2, true)
  assert.ok(first.focus > 2.5 && first.focus < 4, 'AF should stay on the face')
  // Deliberately switch to a zoom before going through Album. An unchanged
  // state after Restore would otherwise pass without reading the saved lens.
  await q('[data-direct=view]').click()
  await lens.selectOption('tele')
  assert.equal(await ring.inputValue(), '100')
  await q('.topbar nav button').last().click()
  await q('.gallery select').selectOption('rf85')
  await q('.gallery .search input').fill('玉渊潭')
  await q('.album-image').first().waitFor()
  assert.equal(await q('.album-image').count(), 1)
  await q('.album-image').first().click()
  await click('参数')
  await click('在拍摄台复现参数和机位')
  await ready()
  assert.equal(await poseValue(q, 'look'), '2')
  await q('[data-direct=view]').click()
  assert.equal(await lens.inputValue(), 'rf85')
  assert.equal(await ring.count(), 0)
  assert.equal(await slider('光圈').inputValue(), '0')
  assert.equal(await slider('靠近或后退').inputValue(), '3.3')
  assert.equal(await slider('镜头高度').inputValue(), '1.49')
  assert.equal(await slider('左右绕拍').inputValue(), '9')
  await screenshot('portrait-restored')
  const apertureTrack = q('.composition-slider').filter({ hasText: '光圈' })
  for (let i = 0; i < 6 && !(await apertureTrack.innerText()).includes('f/4'); i++) {
    await slider('光圈').press('ArrowRight')
  }
  assert.match(await apertureTrack.innerText(), /f\/4\b/)
  const second = await capture('portrait-retake-f4', 4, true)
  assert.ok(
    Math.abs(first.focus - second.focus) < 0.05,
    'Restored AF stays on the original portrait',
  )
  assert.ok(second.far - second.near > first.far - first.near)
  console.log(
    'PASS Free portrait, lens selector, fixed view, Album recall from tele, retake at f/4',
  )
}
try {
  const actual = await app.evaluate(({ app }) => app.getPath('userData'))
  assert.equal(resolve(actual), resolve(profile), 'Test must never use a personal profile')
  await ready()
  assert.equal(w.url(), 'r8://studio/')
  await q('.inspector-tabs button').first().click()
  await q('.scene-name').click()
  await q('.scene-card').filter({ hasText: '键帽与灯带' }).first().click()
  await ready()
  await w.keyboard.press('l')
  const choices = q('.lens-choices button')
  await choices.first().waitFor()
  assert.equal(await choices.count(), 3)
  const prime = q('.lens-choices [data-lens=rf85]')
  assert.match(await prime.innerText(), /0\.35 m/)
  assert.match(await prime.innerText(), /0\.5×/)
  await screenshot('lens-library')
  await prime.click()
  const glass = q('.glass')
  assert.match(await glass.innerText(), /85 mm 定焦/)
  assert.equal(await q('.glass .zoom-line, .glass .mm-input').count(), 0)
  await q('.canvas-host canvas').hover()
  for (const dy of [-120, 240]) await w.mouse.wheel(0, dy)
  await w.keyboard.down('Shift')
  await w.mouse.wheel(0, -240)
  await w.keyboard.up('Shift')
  await aperture(29)
  await q('[data-field=lensControls]').click()
  assert.match(await q('.lens-stats').innerText(), /f\/2\s*–\s*f\/29/)
  assert.equal(await q('dialog input[aria-label=变焦环]').count(), 0)
  assert.equal(await q('.ring-select select').count(), 1)
  await click('完成')
  await q('[data-field=iso]').click()
  await q('dialog .choice-grid').getByText('100', { exact: true }).click()
  await q('.glass .switch-row button').filter({ hasText: '三脚架' }).click()
  await aperture(2)
  await click('机身操作')
  await q('[data-body-key=lens]').click()
  await q('.lever-choices button').filter({ hasText: 'MF' }).click()
  await q('dialog .focus-range input').press('Home')
  const readout = q('.lens-controls .prime-readout')
  assert.match(await readout.innerText(), /0\.50×/)
  await screenshot('closest-focus')
  await click('完成')
  await q('.inspector-tabs button').first().click()
  assert.match(await glass.innerText(), /有效 f\/3\.3/)
  const near = await capture('closest-035', 2)
  assert.equal(near.focus, 0.35)
  await q('[data-field=lensControls]').click()
  await q('.lever-choices button').filter({ hasText: 'AF' }).click()
  await click('完成')
  await screenshot('macro-finder')
  const wide = await capture('keyboard-f2', 2)
  await aperture(8)
  const stopped = await capture('keyboard-f8', 8)
  assert.equal(wide.focus, 0.36)
  assert.equal(wide.focus, stopped.focus)
  assert.equal(stopped.iso, 100)
  assert.equal(wide.iso, 100)
  assert.ok(stopped.far - stopped.near > 3 * (wide.far - wide.near))
  const ratio = (stopped.shutter * stopped.iso) / (wide.shutter * wide.iso)
  assert.ok(Math.abs(Math.log2(ratio) - 4) < 0.4, 'Av should compensate four stops from f/2 to f/8')
  await q('.bottom-menu').click()
  await q('[data-field=custom]').click()
  await q('select[data-field=exposureStep]').selectOption('half')
  await click('完成')
  await q('[data-field=aperture]').click()
  const halfStops = q('dialog .choice-grid')
  assert.doesNotMatch(await halfStops.innerText(), /f\/29\b/)
  await halfStops.getByText('f/27', { exact: true }).click()
  await q('[data-field=lensControls]').click()
  assert.match(await q('.lens-stats').innerText(), /f\/2\s*–\s*f\/27/)
  await click('完成')
  await mount('tele')
  assert.match(await q('.mm-input').innerText(), /100/)
  await q('.zoom-ticks button').filter({ hasText: '400' }).click()
  assert.match(await q('.mm-input').innerText(), /400/)
  await mount('standard')
  assert.match(await q('.mm-input').innerText(), /50/)
  await q('.zoom-ticks button').filter({ hasText: '28' }).click()
  assert.match(await q('.mm-input').innerText(), /28/)
  await q('.topbar nav button').last().click()
  await q('.gallery select').selectOption('tele')
  assert.equal(await q('.album-card').count(), 0)
  await q('.gallery select').selectOption('rf85')
  await q('.gallery .search input').fill('RF85mm')
  assert.equal(await q('.album-card').count(), 3)
  await screenshot('gallery')
  await q('.topbar nav button').first().click()
  await q('.language').click()
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0].setContentSize(1000, 700),
  )
  await w.keyboard.press('F1')
  await q('.manual input').fill('RF85mm F2')
  const reference = q('.manual .reference-sections details').filter({ hasText: '72 × 48 mm' })
  assert.match(await reference.textContent(), /0\.21 m/)
  await q('.manual .dialog-head .icon-button').click()
  await q('[data-field=lens]').click()
  await prime.waitFor()
  assert.match(await prime.innerText(), /f\/2–27/)
  const overflow = await choices.evaluateAll((cards) =>
    cards.some((c) => c.scrollWidth > c.clientWidth + 1),
  )
  assert.equal(overflow, false, 'Lens choices should fit a compact English window')
  await screenshot('lens-library-en-compact')
  await prime.click()
  assert.match(await glass.innerText(), /85 mm prime/)
  await portraitRetake()
  assert.deepEqual(failures, [])
  await writeFile(
    join(dir, 'result.json'),
    JSON.stringify({ entry: entry || '.', photos }, null, 2),
  )
  console.log('PASS RF85 selectable, fixed, MF, AF, close-up, Av, JPEG EXIF, both zooms, gallery')
} catch (error) {
  await screenshot('failure').catch(() => {})
  console.error(failures)
  throw error
} finally {
  await app.close()
}
