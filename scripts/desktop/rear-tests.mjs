import assert from 'node:assert/strict'
import { controls } from './controls.mjs'
import { join } from 'node:path'

export async function rearTests(app, w, out) {
  const q = controls(w)
  const key = async (k, n = 1) => {
    for (let i = 0; i < n; i++) await q('[data-body-key="' + k + '"]').click()
  }
  const click = (text) =>
    w.getByText(text, { exact: true }).filter({ visible: true }).first().click()
  const row = (id) => q('[data-item="' + id + '"]').click()
  const choose = (n) => q('[data-option="' + n + '"]').click()
  const dial = async (which, n) => {
    const b = q('[aria-label="' + which + ' ' + (n < 0 ? '−' : '+') + '"]')
    for (let i = 0; i < Math.abs(n); i++) await b.click()
  }
  const group = (id) => q('.firmware-groups button.' + id).click()
  const photo = (name) =>
    w.screenshot({ path: join(out, 'rear-' + name + '.png'), scale: 'css', animations: 'disabled' })
  const check = (ok, title) => {
    assert.ok(ok, title)
    console.log('PASS', title)
  }
  const section = async (page) => {
    await key('menu')
    await group('play')
    await q('.firmware-tabs button')
      .nth(page - 1)
      .click()
  }
  const shoot = async () => {
    await key('shutter')
    await q('.review-info').waitFor({ timeout: 40000 })
    await click('继续拍摄')
  }
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0].setContentSize(1440, 875),
  )
  await q('.scene-name').click()
  const filter = q('.scene-index select')
  await filter.selectOption('long')
  const lengths = await q('.scene-card p').allTextContents()
  check(
    lengths.length > 4 && lengths.every((v) => parseInt(v) >= 100),
    'Telephoto condition only shows appropriate focal lengths',
  )
  await filter.selectOption('close')
  await q('.scene-index .search input').fill('键帽')
  check((await q('.scene-card').count()) === 1, 'Near, theme and search filters combine')
  await q('.scene-practice').click()
  check((await q('.scene-lessons button').count()) >= 2, 'Scene offers relevant lessons')
  await photo('scene-study')
  await click('自由拍摄')
  await q('.finder .loading').waitFor({ state: 'hidden' })
  await click('机身操作')
  await key('play')
  await q('.no-records').waitFor()
  await key('play')
  await key('set')
  await q('[data-q="jpeg"]').click()
  await q('[data-value="FS2"]').click()
  await key('set')
  await shoot()
  await q('.scene-name').click()
  await q('.scene-card').filter({ hasText: '芦岸观鸟' }).first().click()
  await q('.finder .loading').waitFor({ state: 'hidden' })
  await shoot()
  await key('play')
  const named = async (name) => (await q('.body-guide strong').innerText()).includes(name)
  check(
    (await named('IMG_0002')) &&
      (await q('.body-playback .play-line').first().innerText()).includes('2/2'),
    'Playback opens latest capture',
  )
  await dial('quick', -1)
  check(
    (await named('IMG_0001')) &&
      (await q('.body-playback .play-line').first().innerText()).includes('1/2'),
    'Rear dial selects the older frame',
  )
  await dial('quick', 1)
  await key('info')
  await q('.play-chart svg').waitFor()
  await photo('data')
  await key('down', 2)
  check(
    (await q('.play-meta').innerText()).includes('400 mm'),
    'INFO and cross keys show lens data for the captured frame',
  )
  await key('info')
  check((await q('.body-playback .play-line').count()) === 0, 'INFO clean viewing mode')
  await key('info')
  await key('afPoint')
  await dial('main', 1)
  await key('right')
  check(
    (await q('.play-map').innerText()).includes('4×'),
    'Magnification and panning with camera controls',
  )
  await photo('zoom')
  await dial('quick', -1)
  check(
    (await named('IMG_0001')) && (await q('.play-map').innerText()).includes('4×'),
    'Magnification survives changing the image',
  )
  await dial('main', -3)
  await q('.play-index').waitFor()
  await dial('main', -3)
  check(
    await q('.play-index').evaluate((node) => node.style.gridTemplateColumns.includes('10')),
    'Main dial reaches 100-image index',
  )
  await dial('main', 3)
  await key('right')
  await photo('index')
  await key('set')
  check(
    (await named('IMG_0002')) && (await q('.play-index').count()) === 0,
    'SET selects single image',
  )
  await key('play')
  await section(4)
  for (const item of ['playAlert', 'playFocus', 'playGrid']) {
    await row(item)
    await choose(1)
  }
  await key('menu')
  await key('play')
  await q('.body-playback .highlight-mask').waitFor()
  await q('.body-playback .review-focus').waitFor()
  await q('.body-playback .grid-1').waitFor()
  await photo('af')
  await q('.toggle-rear').click()
  await photo('camera')
  await key('play')
  await q('.toggle-rear').click()
  check(
    (await q('.finder .grid-overlay').count()) === 0,
    'AF point, highlight mask and playback grid are independent of shooting grid',
  )
  await section(1)
  await row('protect')
  await key('set')
  await q('.play-line .lucide-lock-keyhole').waitFor()
  await key('erase')
  check((await q('.play-choices').innerText()).includes('受保护'), 'Cannot erase protected frames')
  await key('set')
  await key('menu')
  await group('play')
  await row('rating')
  await key('set')
  await key('right', 4)
  await key('set')
  await q('.play-line').filter({ hasText: '★★★★' }).waitFor()
  await photo('rating')
  await key('play')
  await key('play')
  await click('分析成片')
  check(
    await q('.playback-top button:has(.lucide-trash-2)').isDisabled(),
    'Protection also applies to full review',
  )
  await click('继续拍摄')
  await key('play')
  await dial('quick', -1)
  await key('erase')
  await key('set')
  check(await named('IMG_0001'), 'Erase defaults to cancel')
  await key('erase')
  await key('right')
  await key('set')
  await w.waitForFunction(() =>
    document.querySelector('.body-guide')?.innerText.includes('IMG_0002'),
  )
  check(
    (await q('.play-line').first().innerText()).includes('1/1'),
    'Only selected test image erased',
  )
  await key('play')
  // IMG_0002 survived deletion. A full four-image page now has distinct
  // positions and IDs, so a second reverse of the album index is detectable.
  await shoot()
  await shoot()
  await shoot()
  await key('play')
  for (const [position, id] of [
    [1, 'IMG_0002'],
    [3, 'IMG_0004'],
  ]) {
    await key('afPoint')
    await dial('main', -2)
    const tiles = q('.play-index button')
    await tiles.nth(3).waitFor()
    assert.equal(await tiles.count(), 4)
    const tile = tiles.nth(position - 1)
    assert.equal(await tile.locator('img').getAttribute('alt'), id)
    if (position === 1) await photo('four-image-index')
    await tile.click()
    await q('.body-playback .play-photo').waitFor()
    check(
      (await named(id)) &&
        (await q('.play-line').first().innerText()).includes(position + '/4') &&
        (await q('.play-photo img').getAttribute('alt')) === id,
      'Touching index position ' + position + ' opens the matching photo',
    )
  }
  await key('play')
  await key('menu')
  await group('shoot')
  await q('.firmware-tabs button').nth(8).click()
  await row('shootingInfo')
  await row('grid')
  await choose(2)
  await key('menu', 2)
  await key('movie')
  check(
    (await q('.finder .grid-overlay').count()) === 0,
    'Movie and stills grid preferences are independent',
  )
  await key('record')
  await q('.record-pill').waitFor()
  await w.waitForTimeout(1200)
  await key('record')
  await q('.playback video').waitFor({ timeout: 40000 })
  await click('继续拍摄')
  await key('play')
  await key('set')
  await w.waitForFunction(() => document.querySelector('.body-playback video')?.readyState >= 2)
  await key('set')
  await w.waitForFunction(() => document.querySelector('.body-playback video')?.currentTime > 0.12)
  await key('set')
  check(
    await q('.body-playback video').evaluate((v) => v.paused),
    'Q/SET plays and pauses the silent movie',
  )
  await photo('movie')
  await key('play')
  await key('movie')
  await q('.finder .grid-2').waitFor()
  await key('info', 4)
  await key('set')
  await q('.r8-status button:has(.lucide-camera)').click()
  await q('[data-control-key="right"][data-medium="still"]').click()
  await q('[data-assignment=iso]').click()
  await key('set')
  await key('menu')
  await key('info')
  await key('right')
  await q('.direct-control [data-options=iso]').waitFor()
  await dial('main', 1)
  await photo('shortcut')
  await key('set')
  await q('.scene-name').click()
  await q('.scene-practice[data-scene="keyboard"]').click()
  await q('.scene-lessons button').first().click()
  await q('.finder .loading').waitFor({ state: 'hidden' })
  await click('动手调节')
  await key('right')
  check((await q('.direct-control').count()) === 0, 'A lesson uses default button mappings')
  await q('.task-bar .icon-button').last().click()
  await click('机身操作')
  await key('right')
  await q('.direct-control [data-options=iso]').waitFor()
  await key('set')
  check(
    await q('.finder .grid-2').isVisible(),
    'Leaving lesson restores personal ISO button and grid',
  )
}
