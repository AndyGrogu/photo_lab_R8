import assert from 'node:assert/strict'
import { controls } from './controls.mjs'
import { join } from 'node:path'

export async function bodyTests(app, w, out) {
  const q = controls(w)
  const click = (sel) => q(sel).click()
  const key = (k) => click('[data-body-key="' + k + '"]')
  const press = async (k, n) => {
    for (let i = 0; i < n; i++) await key(k)
  }
  const photo = (name) =>
    w.screenshot({ path: join(out, 'body-' + name + '.png'), scale: 'css', animations: 'disabled' })
  const resize = async (width, height) => {
    await app.evaluate(
      ({ BrowserWindow }, v) => BrowserWindow.getAllWindows()[0].setContentSize(...v),
      [width, height],
    )
    await w.waitForTimeout(170)
  }
  const check = (v, name) => {
    assert.ok(v, name)
    console.log('PASS', name)
  }
  const slot = (id) => q('.qc-col [data-q="' + id + '"]')
  const current = async () => q('.qc-col [aria-pressed=true]').getAttribute('data-q')
  const choice = async () => q('.qc-strip [aria-pressed=true]').getAttribute('data-value')
  const close = () => click('.qc-return')
  await resize(1366, 768)
  await photo('launch')
  const description = (key) => q('[data-body-key="' + key + '"]').getAttribute('aria-label')
  assert.match(await description('main'), /光圈/)
  assert.match(await description('quick'), /曝光补偿/)
  assert.match(
    await q('.grid-shortcut').getAttribute('aria-label'),
    /机背左上 MENU.*拍摄 9.*第 3 项.*第 4 项/,
  )
  await click('.grid-shortcut')
  const hint = () => q('.body-guide span').innerText()
  assert.match(await hint(), /十字键中央 Q\/SET/)
  await key('set')
  assert.match(await hint(), /速控转盘.*第 4 项/)
  await press('down', 3)
  assert.match(await hint(), /第 4 项.*Q\/SET/)
  await key('set')
  await key('down')
  assert.match(await hint(), /已选.*3×3.*Q\/SET/)
  await key('menu')
  await press('menu', 2)
  check(
    (await q('.finder .grid-overlay').count()) === 0,
    'Grid tool teaches body positions and MENU cancels the pending change',
  )
  await click('.icon-quiz')
  await q('.quiz-lcd img').evaluate((img) => img.decode())
  await photo('q-reference')
  const topic = (id) => click('.quiz-lcd [data-q="' + id + '"]')
  const value = (id) => click('.quiz-lcd [data-value="' + id + '"]')
  await click('.quiz-begin')
  await topic('drive')
  await q('.quiz-lcd .target-slot[data-q="subject"]').waitFor()
  const answers = [
    ['subject', 'animals'],
    ['drive', 'timer2'],
    ['af', 'servo'],
    ['metering', 'spot'],
    ['wb', 'daylight'],
    ['afArea', 'spot'],
    ['area', '1:1'],
    ['jpeg', 'FM'],
    ['antiFlicker', 'true'],
    ['style', 'landscape'],
    ['shootFilter', 'toy'],
  ]
  for (const [field, answer] of answers) {
    await topic(field)
    if (field === 'drive') await value('timer10')
    await value(answer)
    if (field === 'subject') await photo('q-drill')
    await click('.quiz-next')
  }
  check(
    (await q('.icon-coach .part-title').innerText()).includes('9 / 11'),
    'Q drill distinguishes the wrong field from the wrong value',
  )
  await click('.quiz-retry')
  for (const [field, answer] of answers.slice(0, 2)) {
    await topic(field)
    await value(answer)
    await click('.quiz-next')
  }
  check(
    (await q('.icon-coach .part-title').innerText()).includes('2 / 2'),
    'Q drill practises just the two mistakes',
  )
  await click('.icon-practice .dialog-head .icon-button')
  await click('.touch-q')
  await photo('first')
  check(
    (await q('.qc-col [data-q]').evaluateAll((buttons) => buttons.map((x) => x.dataset.q))).join(
      ',',
    ) === 'afArea,af,subject,jpeg,drive,metering,antiFlicker,wb,style,shootFilter,area',
    'C013 still Quick Control order and 11 slots',
  )
  await press('down', 2)
  check(
    (await current()) === 'subject' && (await choice()) === 'auto',
    'Rear Q and cross keys reach subject detection',
  )
  await photo('subject')
  check(
    (await w.locator('.mini-lcd .qc-col [data-q="subject"][aria-pressed="true"]').count()) === 1 &&
      (await w.locator('.mini-lcd .qc-strip[data-options="subject"] button').count()) === 5,
    'The miniature rear screen mirrors the active subject field and five values',
  )
  await click('.toggle-rear')
  const nesting = await w.evaluate(() => {
    const area = document.querySelector('.enhanced-back').getBoundingClientRect()
    const lcd = document.querySelector('.finder').getBoundingClientRect()
    return (
      Math.abs(lcd.x - area.x - area.width * 0.15) < 1 &&
      Math.abs(lcd.y - area.y - area.height * 0.4375) < 1 &&
      Math.abs(lcd.width / area.width - 165 / 350) < 0.002
    )
  })
  check(nesting, 'Working live view fits the 3:2 LCD in the enlarged camera back')
  await photo('rear')
  await key('down')
  await key('up')
  check((await current()) === 'subject', 'Enlarged cross keys maintain live Q control')
  await click('.toggle-rear')
  await key('right')
  check((await choice()) === 'people', 'Right cross key changes option')
  await click('[aria-label="main +"]')
  check((await choice()) === 'animals', 'Main dial changes option')
  await click('[aria-label="quick +"]')
  check(
    (await current()) === 'jpeg' && (await q('.qc-strip button').count()) === 7,
    'Rear dial selects JPEG, Fine and Normal plus S2',
  )
  await click('.qc-strip [data-value="NL"]')
  await slot('area').click()
  await click('.qc-strip [data-value="1.6×"]')
  await slot('jpeg').click()
  check((await q('.qc-strip button').count()) === 3, '1.6× crop restricts JPEG sizes')
  await click('.qc-strip [data-value="FS2"]')
  await slot('area').click()
  await click('.qc-strip [data-value="3:2"]')
  await close()
  await key('menu')
  await click('.firmware-tabs [aria-label="拍摄 9"]')
  await photo('menu9')
  await press('down', 2)
  await key('set')
  await press('down', 3)
  await key('set')
  await photo('grid')
  await key('down')
  await key('set')
  await press('menu', 2)
  check(
    await q('.finder .grid-overlay.grid-1').isVisible(),
    'Shoot 9 → row 3 → row 4 → 3×3 via body controls',
  )
  await key('menu')
  await click('[data-item="shootingInfo"]')
  await click('[data-item="grid"]')
  await click('[data-option="3"]')
  await click('[data-item="histogram"]')
  await click('[data-item="luminance"]')
  await click('[data-option="1"]')
  await key('menu')
  await press('menu', 2)
  check(
    await q('.finder .grid-overlay.grid-3').isVisible(),
    'MENU remembers last page, diagonal grid is visible',
  )
  await press('info', 2)
  await q('.live-hist').waitFor()
  check((await q('.live-hist svg').count()) === 3, 'RGB display shows distinct colour channels')
  await photo('hist')
  await press('info', 2)
  await key('set')
  await photo('black')
  await key('up')
  await key('set')
  await key('info')
  await key('menu')
  await click('.firmware-tabs [aria-label="拍摄 8"]')
  await click('[data-item="customizeQ"]')
  await click('[data-item="layoutEdit"]')
  await photo('edit')
  await key('info')
  await key('set')
  await key('down')
  await key('set')
  await press('menu', 2)
  await key('set')
  await press('menu', 2)
  await key('set')
  check(
    (await q('.qc-col [data-q]').first().getAttribute('data-q')) === 'af',
    'INFO rearranges Quick Control and MENU saves',
  )
  await close()
  await key('menu')
  await click('[data-item="customizeQ"]')
  await click('[data-item="layoutReset"]')
  await click('[data-option="1"]')
  await press('menu', 2)
  await key('set')
  check((await current()) === 'afArea', 'Quick Control layout reset')
  await close()
  await resize(1080, 700)
  await key('set')
  await slot('subject').click()
  await photo('compact')
  await key('set')
  await key('menu')
  await click('.firmware-tabs [aria-label="拍摄 2"]')
  await click('[data-item="bracketing"]')
  await key('right')
  await click('[aria-label="main +"]')
  await photo('aeb')
  await key('set')
  await key('menu')
  check(
    await q('.top-line')
      .innerText()
      .then((text) => text.includes('AEB')),
    'AEB and exposure compensation using different physical controls',
  )
  await resize(1440, 860)
  await click('.scene-name')
  await q('.scene-card').filter({ hasText: '键帽与灯带' }).click()
  await q('.finder .loading').waitFor({ state: 'hidden' })
  await key('menu')
  await click('.firmware-tabs [aria-label="拍摄 2"]')
  await click('[data-item="bracketing"]')
  await click('[aria-label="main −"]')
  await key('left')
  await key('set')
  await key('menu')
  await key('set')
  const setQ = async (id, value) => {
    await slot(id).click()
    await click('.qc-strip [data-value="' + value + '"]')
  }
  await setQ('jpeg', 'FL')
  await setQ('metering', 'center')
  await setQ('style', 'portrait')
  await setQ('antiFlicker', 'true')
  await key('info')
  check(
    (await q('.qc-banner').innerText()).includes('检测到闪烁'),
    'INFO detects the 100 Hz light above the keys',
  )
  await setQ('af', 'oneShot')
  await setQ('wb', 'auto')
  await setQ('afArea', 'point')
  await setQ('subject', 'auto')
  await w.waitForTimeout(230)
  await photo('keyboard')
  await q('.finder').screenshot({
    path: join(out, 'body-keyboard-q.png'),
    scale: 'css',
    animations: 'disabled',
  })
  await click('.toggle-rear')
  await photo('keyboard-rear')
  await close()
  await photo('keyboard-finder')
  await key('info')
  await photo('keyboard-details')
  await key('menu')
  await click('.firmware-tabs [aria-label="拍摄 4"]')
  await click('[data-item="wbEdit"]')
  await press('left', 2)
  await photo('wb-shift')
  await key('erase')
  await key('set')
  check(
    (await q('[data-item="wbEdit"]').innerText()).includes('0, 0'),
    'Erase clears the WB correction dot',
  )
  await press('menu', 1)
  await click('.toggle-rear')
  await press('info', 4)
  await key('set')
  await setQ('jpeg', 'FS2')
  await close()
  await key('movie')
  await click('.touch-q')
  await setQ('movieTimer', '2')
  await close()
  await key('record')
  await q('.cancel-countdown').waitFor()
  await key('set')
  check(
    (await q('.cancel-countdown').count()) === 0 && (await q('.record-pill').count()) === 0,
    'Q/SET cancels movie self-timer',
  )
  await key('set')
  await setQ('movieTimer', '0')
  await setQ('recordSize', 'FHD 25')
  await setQ('digitalZoom', '1.1')
  check((await choice()) === '1.1', 'Quick Control applies digital zoom after choosing Full HD')
  await photo('movie-zoom')
  await close()
  await key('movie')
  await key('set')
  await slot('wb').click()
  await key('left')
  await click('.qc-strip [data-value=kelvin]')
  await click('[aria-label="main +"]')
  assert.equal(await q('.wb-temperature span').innerText(), '5300')
  await key('set')
  check(
    (await q('.qc-strip [data-value=kelvin]').innerText()).includes('5300'),
    'K selection opens Main dial temperature adjustment',
  )
  await key('info')
  await key('right')
  check(
    (await q('.menu-wb').innerText()).includes('A1'),
    'INFO on White balance opens the correction grid',
  )
  await key('set')
  await key('set')
  await click('.topbar .language')
  await key('menu')
  await photo('english-menu')
  await key('menu')
  await click('.touch-q')
  await slot('subject').click()
  await photo('english-q')
  check((await q('.qc-banner').innerText()).includes('Subject to detect'), 'English Q terminology')
}
