import assert from 'node:assert/strict'
import { controls } from './controls.mjs'
import { join } from 'node:path'

/** Use visible body controls and verify the recorded action on the lesson screen. */
export async function bodyLessons(app, w, out) {
  await app.evaluate(({ BrowserWindow }) => {
    BrowserWindow.getAllWindows()[0].setContentSize(1366, 768)
  })
  const q = controls(w)
  const key = async (name, times = 1) => {
    for (let i = 0; i < times; i++) await q('[data-body-key="' + name + '"]').click()
  }
  const dial = async (name, clicks) => {
    const button = q('[aria-label="' + name + (clicks < 0 ? ' −' : ' +') + '"]')
    for (let i = 0; i < Math.abs(clicks); i++) await button.click()
  }
  const highlighted = async (name) => {
    assert.equal(
      await q('[data-body-key="' + name + '"][data-highlight]').count(),
      1,
      'The body guide highlights ' + name,
    )
  }
  const focusColour = async (expected) => {
    const colours = await w.evaluate(() => {
      const finder = document.querySelector('.finder .af-box > div')
      const lcd = document.querySelector('.mini-lcd > div > b')
      return [
        getComputedStyle(finder, '::before').borderTopColor,
        getComputedStyle(lcd).borderTopColor,
      ]
    })
    for (const colour of colours) {
      const [r, g, b] = colour.match(/\d+/g).map(Number)
      const hue =
        r === g && g === b
          ? 'neutral'
          : g > r && g > b
            ? 'green'
            : b > r && b > g
              ? 'blue'
              : 'other'
      assert.equal(hue, expected, 'AF indicator ' + colour + ' should be ' + expected)
    }
  }
  const holdFocus = async (colour) => {
    await q('[data-body-key="afOn"]').hover()
    await w.mouse.down()
    try {
      await q(colour === 'green' ? '.finder .af-box.locked' : '.finder .af-box.tracking').waitFor()
      await focusColour(colour)
    } finally {
      await w.mouse.up()
    }
  }
  const photo = (name) =>
    w.screenshot({
      path: join(out, 'operation-' + name + '.png'),
      scale: 'css',
      animations: 'disabled',
    })
  const open = async (id) => {
    await q('.topbar nav button').nth(1).click()
    await q('.course-view input').fill(String(id).padStart(3, '0'))
    await q('.lesson-row .row-n')
      .filter({ hasText: new RegExp('^0*' + id + '$') })
      .click()
    await q('.lesson-guide').waitFor()
    await q('.finder .loading').waitFor({ state: 'hidden' })
    assert.match(await q('.guide-operation strong').innerText(), /拍摄前请亲自完成|Before shooting/)
    assert.ok((await q('.guide-why').innerText()).length > 10)
    if (id === 153) await photo('153-guide')
    await q('.guide-actions .primary').click()
    await q('.body-guide').waitFor()
    assert.equal(await q('.body-guide.done').count(), 0, 'Prior operation cleared in ' + id)
  }
  const done = async (id) => {
    await q('.body-guide.done').waitFor()
    await key('shutter')
    await q('.score-head b').waitFor()
    assert.equal(await q('.score-head b').innerText(), '100', 'Captured grade for ' + id)
    console.log('PASS', id, 'Camera controls and captured full marks')
  }
  const menuPage = async (page) => {
    await key('menu')
    await q('.firmware-tabs button')
      .nth(page - 1)
      .click()
  }
  const compose = async () => {
    const [point, goal] = await Promise.all([
      q('.finder .af-box').boundingBox(),
      q('.finder .composition-goal').boundingBox(),
    ])
    const x = goal.x + goal.width / 2
    const y = goal.y + goal.height / 2
    await w.mouse.move(point.x + point.width / 2, point.y + point.height / 2)
    await w.mouse.down()
    await w.mouse.move(x, y, { steps: 4 })
    await w.mouse.up()
    await w.mouse.click(x, y)
  }
  const focusAt = async (x, y) => {
    const view = await q('.finder .canvas-host').boundingBox()
    await w.mouse.click(view.x + view.width * x, view.y + view.height * y)
  }
  const quick = async (row, option) => {
    await key('set')
    await key('down', row - 1)
    await q('.qc-strip [data-value="' + option + '"]').click()
    await key('set')
  }
  const pause = w.getByRole('button', { name: /^(暂停场景|Pause scene)$/ })
  // Reset moving subjects to a repeatable crossing. Motion blur still uses scene velocity.
  const freeze = async () => {
    await pause.click()
    await w.getByRole('button', { name: /^(复位机位|Reset view)/ }).click()
  }
  const lens = async (operate) => {
    await q('.inspector-tabs button').first().click()
    await operate()
    await q('.inspector-tabs button').nth(1).click()
  }
  const zoom = (millimetres) =>
    lens(async () => {
      await q('button.mm-input').click()
      await q('input.mm-input').fill(String(millimetres))
      await q('input.mm-input').press('Enter')
    })
  const grid = async (id, index, page = 9) => {
    await open(id)
    await menuPage(page)
    await highlighted('quick')
    await key('down', page === 9 ? 2 : 3)
    await highlighted('set')
    assert.match(
      await q('.body-guide span').innerText(),
      page === 9 ? /拍摄 9 第 3 项|Shoot 9, row 3/ : /拍摄 3 第 4 项|Shoot 3, row 4/,
    )
    if (id === 8 || id === 153 || id === 195) await photo(id + '-page')
    await key('set')
    await highlighted('quick')
    await key('down', 3)
    await highlighted('set')
    await key('set')
    await key('down', index)
    await highlighted('set')
    if (id === 153) await photo('153-grid')
    await key('set')
    await highlighted('menu')
    await key('menu', 2)
    await q('.finder .grid-overlay.grid-' + index).waitFor()
    if (id === 155) await lens(() => q('.switch-row button').last().click())
    else {
      if (id === 194) await dial('main', -9)
      await compose()
    }
    if (id === 153) await photo('153-composition')
    await done(id)
  }

  await grid(8, 1)
  await grid(153, 1)
  await grid(154, 1)
  await grid(155, 2)
  await grid(156, 3)

  await open(157)
  await key('info', 2)
  await q('.finder .live-hist').waitFor()
  await dial('quick', 6)
  await done(157)

  await open(158)
  await key('set')
  await key('right')
  await q('.qc-strip[data-options="afArea"] [data-value="spot"][aria-pressed=true]').waitFor()
  await key('set')
  await focusAt(0.45, 0.5)
  await done(158)

  await open(159)
  await key('info', 4)
  await q('.r8-status').waitFor()
  await highlighted('info')
  assert.match(await q('.body-guide span').innerText(), /INFO.*取景|INFO.*live view/)
  // Subject selection is absent from the black screen. Even if the learner
  // presses Q/SET here, the guide should lead back to live view first.
  await key('set')
  await highlighted('menu')
  assert.match(await q('.body-guide span').innerText(), /MENU.*INFO.*(?:取景|live view)/)
  await key('menu')
  await highlighted('info')
  await key('info')
  await q('.r8-status').waitFor({ state: 'hidden' })
  await highlighted('set')
  await key('set')
  await key('down', 2)
  await key('right')
  await q('.qc-strip[data-options="subject"] [data-value="animals"][aria-pressed=true]').waitFor()
  await photo('159-subject')
  await key('set')
  await done(159)

  await open(160)
  await key('afPoint')
  assert.equal(
    await q('.body-guide.done').count(),
    0,
    'Opening point selection alone is insufficient',
  )
  await key('erase')
  await highlighted('right')
  const afFrame = () =>
    q('.finder .af-box').evaluate((e) => ({
      x: parseFloat(e.style.left),
      y: parseFloat(e.style.top),
      confirmed: e.matches('.locked, .tracking'),
    }))
  await q('.finder .af-position-bar').waitFor()
  await key('right')
  const first = await afFrame()
  assert.ok(Math.abs(first.x - (50 + 90 / 83)) < 0.002)
  assert.equal(first.confirmed, false)
  await key('right', 7)
  await highlighted('erase')
  assert.equal(await q('.body-guide.done').count(), 0, 'Moving alone does not finish recentering')
  await photo('160-af')
  await key('erase')
  assert.deepEqual(await afFrame(), { x: 50, y: 50, confirmed: false })
  await done(160)

  await open(161)
  await key('mfn', 3)
  await dial('quick', 9)
  assert.match(await q('.mfn-readout').innerText(), /800/)
  await photo('161-mfn')
  await done(161)

  await open(162)
  await key('mfn', 2)
  await dial('main', 2)
  await done(162)

  await open(163)
  await key('aeLock')
  await q('.finder .ae-lock').waitFor()
  await compose()
  await done(163)

  await open(164)
  await key('set')
  await key('down')
  await q('.qc-strip[data-options="af"] [data-value="oneShot"]').click()
  await key('set')
  await key('afOn')
  await done(164)

  await open(167)
  await quick(3, 'people')
  await zoom(50)
  await dial('main', -6)
  await key('mfn', 3)
  await dial('quick', 6)
  await done(167)

  await open(170)
  await key('info', 2)
  await q('.finder .live-hist').waitFor()
  await zoom(100)
  await dial('main', -3)
  await key('mfn', 3)
  await dial('quick', 6)
  await done(170)

  await open(172)
  await freeze()
  await quick(2, 'servo')
  await quick(3, 'vehicles')
  await dial('main', 12)
  await done(172)

  await open(173)
  await freeze()
  await zoom(155)
  await dial('main', 5)
  await key('mfn', 3)
  await dial('quick', 5)
  assert.match(await q('.mfn-readout').innerText(), /320/)
  await compose()
  await done(173)

  await open(174)
  // The butterfly's thorax is just left of the frame centre and outside 1-point AF.
  const crop = await q('.finder .canvas-host').boundingBox()
  await w.mouse.move(crop.x + crop.width * 0.443, crop.y + crop.height * 0.457)
  await w.mouse.down()
  await w.mouse.move(crop.x + crop.width / 2, crop.y + crop.height / 2)
  await w.mouse.up()
  await quick(1, 'point')
  await dial('main', 9)
  await key('mfn', 3)
  await dial('quick', 6)
  await done(174)
  await open(175)
  await quick(3, 'animals')
  await dial('main', 6)
  await done(175)

  await open(179)
  await dial('main', 8)
  await key('mfn', 2)
  await dial('main', 2)
  await q('.finder .composition-goal').waitFor()
  await w.getByRole('button', { name: /^(播放场景|Play scene)$/ }).click()
  // Pause as the ball enters the marked area, independent of preview frame rate.
  await w.waitForFunction(() => !document.querySelector('.finder .composition-goal'))
  await pause.click()
  await done(179)

  await open(180)
  await freeze()
  await dial('main', 9)
  await quick(2, 'servo')
  await quick(1, 'zone1')
  await focusAt(0.44, 0.3)
  await done(180)

  await open(182)
  await freeze()
  await zoom(100)
  await dial('main', 9)
  await key('afOn')
  await done(182)

  await open(183)
  await quick(1, 'point')
  await quick(2, 'oneShot')
  await zoom(70)
  await dial('main', -9)
  await done(183)

  await open(187)
  await menuPage(9)
  await q('[data-item="shootingInfo"]').click()
  await q('[data-item="histogram"]').click()
  await q('[data-item="luminance"]').click()
  await key('down')
  await key('set')
  await key('menu', 3)
  await key('info', 2)
  await q('.finder .live-hist').waitFor()
  await dial('main', 9)
  await dial('quick', -4)
  await done(187)

  await open(190)
  await key('set')
  await q('.qc-strip [data-value="spot"]').click()
  await key('down')
  await q('.qc-strip [data-value="oneShot"]').click()
  await key('set')
  await dial('main', -9)
  await key('afOn')
  await done(190)
  await grid(194, 3)

  await grid(195, 1, 3)
  await open(196)
  await menuPage(4)
  await key('down', 2)
  await key('set')
  await key('left', 2)
  assert.match(await q('.menu-wb').innerText(), /B2/)
  await photo('196-wb')
  await key('set')
  await key('menu')
  await done(196)

  await open(197)
  await key('info', 4)
  await key('set')
  await key('up')
  await key('right', 2)
  await q('.r8-status [data-q="iso"][aria-pressed=true]').waitFor()
  assert.match(await q('.r8-status [data-q="iso"]').innerText(), /400/)
  await highlighted('main')
  await dial('main', 1)
  await q('.r8-status [data-q="iso"][aria-pressed=true]').filter({ hasText: '500' }).waitFor()
  await highlighted('main')
  assert.equal(await q('.body-guide.done').count(), 0, 'ISO 500 is short of the ISO 1600 target')
  await dial('main', 5)
  assert.match(await q('.r8-status [data-q="iso"]').innerText(), /1600/)
  await photo('197-lcd')
  await key('set')
  await key('info')
  await done(197)

  await open(198)
  await menuPage(2)
  await key('set')
  await key('left', 2)
  await dial('main', 2)
  assert.equal(await q('.menu-exposure .aeb-line i').count(), 3)
  await key('set')
  await key('menu')
  await done(198)

  await open(199)
  await key('afPoint')
  await key('mfn')
  await done(199)

  await open(200)
  await key('set')
  await key('down', 6)
  await q('.qc-strip[data-options="antiFlicker"]').waitFor()
  await key('info')
  assert.match(await q('.qc-banner').innerText(), /检测到闪烁|Flicker detected/)
  await photo('200-flicker')
  await dial('main', 1)
  await key('set')
  await done(200)

  const custom = async (row) => {
    await key('menu')
    await q('.firmware-groups button.custom').click()
    await dial('main', 2)
    await q('[data-item="' + row + '"]').click()
  }
  const assign = async (kind, control, value, screenshot) => {
    await custom(kind)
    const medium = kind === 'buttons' ? '[data-medium="still"]' : ''
    const field = q('[data-control-key="' + control + '"]' + medium)
    await field.click()
    const option = q('[data-assignment="' + value + '"]')
    assert.equal(
      await option.getAttribute('aria-pressed'),
      'false',
      control + ' starts with a different assignment',
    )
    const label = await option.getAttribute('aria-label')
    await option.click()
    if (screenshot) await photo(screenshot)
    await key('set')
    await field.waitFor()
    assert.ok(
      (await field.getAttribute('aria-label')).endsWith(label),
      control + ' keeps its assigned function',
    )
    await key('menu', 2)
  }

  await open(201)
  await assign('buttons', 'half', 'meter', '201-half')
  assert.equal(
    await q('.body-guide.done').count(),
    0,
    'Assignment alone does not complete the exercise',
  )
  await q('[data-body-key="shutter"]').click({ button: 'right' })
  await q('.body-guide.done').waitFor()
  await focusColour('neutral')
  await holdFocus('green')
  await done(201)

  await open(202)
  await freeze()
  await assign('buttons', 'half', 'meter')
  await holdFocus('blue')
  await done(202)

  await open(203)
  await assign('buttons', 'right', 'subject')
  await key('right')
  await done(203)

  await open(204)
  await assign('buttons', 'mfn', 'dof')
  await dial('main', 12)
  await q('[data-body-key="mfn"]').hover()
  await w.mouse.down()
  await q('.body-guide.done').waitFor()
  assert.equal(
    await q('.mfn-readout').count(),
    0,
    'M-Fn now previews depth instead of paired settings',
  )
  await photo('204-preview')
  await w.mouse.up()
  await done(204)

  await open(205)
  await custom('swapDials')
  await key('down')
  await key('set')
  await key('menu')
  await dial('main', 6)
  await dial('quick', -6)
  await done(205)

  await open(206)
  await assign('dials', 'quick', 'iso')
  await dial('quick', 6)
  await done(206)

  await open(207)
  await assign('dials', 'ring', 'iso', '207-control')
  await key('lens')
  const ring = q('.lens-controls .ring-value')
  for (let i = 0; i < 5; i++) await ring.locator('button').last().click()
  assert.match(await ring.innerText(), /1250/)
  await photo('207-iso')
  await q('.lens-controls .dialog-actions .primary').click()
  await done(207)

  await open(208)
  await custom('resetControls')
  await key('down')
  await key('set')
  await key('menu')
  assert.equal(
    await q('.body-guide.done').count(),
    0,
    'Clearing untouched settings earns no credit',
  )
  await assign('buttons', 'mfn', 'dof')
  await custom('resetControls')
  await key('set')
  await key('menu')
  assert.equal(await q('.body-guide.done').count(), 0, 'Cancel keeps the assignment')
  await custom('resetControls')
  await key('down')
  await key('set')
  await key('menu')
  await key('mfn', 3)
  await dial('quick', 6)
  assert.match(await q('.mfn-readout').innerText(), /400/)
  await done(208)
}
