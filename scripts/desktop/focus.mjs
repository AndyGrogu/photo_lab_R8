export async function manualFocus({
  app,
  w,
  q,
  click,
  key,
  turn,
  ok,
  photo,
  open,
  shot,
  zoom,
  body,
}) {
  const guide = () => q('.finder .focus-guide')
  const item = (id) => click('[data-item="' + id + '"]')
  const option = (index) => click('[data-option="' + index + '"]')
  async function expectGuide(direction) {
    await q('.finder [data-guide="' + direction + '"]').waitFor({ timeout: 4800 })
    ok(true, 'Focus guide reads ' + direction)
  }
  async function setDistance(metres) {
    await click('.glass .focus-range .plain')
    await q('dialog input[type=number]').fill(String(metres))
    await click('dialog .primary')
  }
  async function pixels(locator) {
    const png = await locator.screenshot({ scale: 'css', animations: 'disabled' })
    return app.evaluate(({ nativeImage }, base64) => {
      const data = nativeImage.createFromBuffer(Buffer.from(base64, 'base64')).toBitmap()
      let blue = 0
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] > 238 && data[i + 1] < 146 && data[i + 1] > 88 && data[i + 2] < 82) blue++
      }
      return blue
    }, png.toString('base64'))
  }
  await open(56)
  await body()
  await zoom(70)
  ok(
    (await q('.finder-distance').innerText()).startsWith('7 m'),
    'MF distance visible at 7 m on entry',
  )
  await key('menu')
  await key('info')
  await turn(4)
  await q('[data-item=mfPeak]').waitFor()
  await photo('mf-page')
  await key('set')
  await item('peaking')
  await option(0)
  await item('peakLevel')
  await option(1)
  await item('peakColor')
  await option(2)
  await photo('mf-peaking')
  ok(
    (await q('[data-item=peakColor]').innerText()).includes('蓝色'),
    'Blue peaking on the magenta AF page',
  )
  await key('menu')
  await key('down')
  await key('set')
  await key('up')
  await key('set')
  await key('menu')
  await q('.finder canvas').click()
  await photo('mf-near')
  await expectGuide('near')
  const middle = await guide().evaluate((el) => el.style.left)
  await key('afPoint')
  await key('right', 3)
  ok(
    (await guide().evaluate((el) => parseFloat(el.style.left))) > parseFloat(middle),
    'Move the MF guide using the cross keys',
  )
  await photo('mf-move')
  await key('set')
  ok(
    !(await q('.finder .af-position-bar').count()) && !(await q('.finder .qc-col').count()),
    'Q/SET fixes the MF position without opening Quick Control',
  )
  await q('.finder canvas').click()
  await setDistance(2)
  await expectGuide('far')
  await photo('mf-far')
  await setDistance(3)
  await expectGuide('focused')
  await photo('mf-green')
  const peakCount = await pixels(q('.finder canvas'))
  console.log('Blue edge pixels', peakCount)
  ok(peakCount > 18, 'In-focus texture receives blue peaking')
  await click('.lcd-magnify')
  await q('.focus-map').waitFor()
  ok(
    !(await guide().count()) && (await q('.ae-lock').isVisible()),
    'Magnification hides MF guide and locks exposure',
  )
  ok((await pixels(q('.finder canvas'))) < peakCount / 3, 'Magnification removes colored outlines')
  await photo('mf-magnified')
  await click('.lcd-magnify')
  await click('.lcd-magnify')
  await expectGuide('focused')
  await key('menu')
  await click('.firmware-groups .shoot')
  await q('.firmware-tabs button').nth(8).click()
  await item('shootingInfo')
  await item('lensInfo')
  await photo('lens-display')
  await item('distanceDisplay')
  await item('distanceUnit')
  await option(1)
  await item('distanceTiming')
  await photo('lens-unit')
  await key('menu', 2)
  await item('focalDisplay')
  await option(1)
  await key('menu', 3)
  ok(
    (await q('.finder-distance').innerText()).startsWith('9.84 ft') &&
      !(await q('.finder-zoom').count()),
    '3 m shown in feet. Focal length hidden independently',
  )
  await shot(56)
  await photo('mf-shot')
  ok(await q('.review-info').isVisible(), 'MF exercise saved and scored')
  ok(
    (await pixels(q('.photo-viewport img'))) < peakCount / 6,
    'Saved image contains no blue peaking',
  )
  await w.getByText('返回', { exact: true }).first().click()
  await q('.finder canvas').waitFor()
  await w.locator('.topbar .language').click()
  await photo('mf-english')
}
