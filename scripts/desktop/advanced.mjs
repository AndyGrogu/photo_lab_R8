import assert from 'node:assert/strict'
import { join } from 'node:path'

export async function advanced(w, out) {
  const q = (selector) => w.locator(selector)
  const click = (label) =>
    w.getByText(label, { exact: true }).filter({ visible: true }).first().click()
  const press = (key) => w.keyboard.press(key)
  const check = (x, message) => {
    assert.ok(x, message)
    console.log('PASS', message)
  }
  const field = (name) =>
    q('[data-field="' + name + '"]')
      .first()
      .click()
  const set = (key, v) => q('dialog select[data-field=' + key + ']').selectOption(v)
  const screenshot = (name) =>
    w.screenshot({ path: join(out, name + '.png'), scale: 'css', animations: 'disabled' })
  const scene = async (name) => {
    await q('.scene-name').click()
    await q('.scene-card').filter({ hasText: name }).first().click()
    await q('.finder .loading').waitFor({ state: 'hidden' })
  }
  const mode = async (name) => {
    await field('mode')
    await q('.choice-grid .mode-code')
      .filter({ hasText: new RegExp('^' + name + '$') })
      .click()
  }
  const shoot = async () => {
    await press('Space')
    await q('.review-info').waitFor({ timeout: 40000 })
    await w.waitForFunction(() =>
      document.querySelector('.zoom-space img')?.src.startsWith('blob:'),
    )
  }
  const count = async () => Number(await q('.topbar nav small').textContent())
  const menu = async (field) => {
    await q('.bottom-menu').click()
    await q('.quick-grid [data-field=' + field + ']').click()
  }

  await field('mode')
  await press('f')
  check(!(await q('dialog[open]').count()), 'Half-press closes camera settings')
  await field('iso')
  await q('dialog [data-field=isoSettings]').click()
  await set('minShutter', '0.004')
  check(
    (await q('select[data-field=minShutterBias]').count()) === 0,
    'Manual Auto ISO shutter hides the automatic bias',
  )
  await set('minShutter', '0')
  await set('minShutterBias', '2')
  await set('manualIsoMax', '204800')
  await set('autoIsoMax', '6400')
  check(
    (await q('select[data-field=iso]').innerText()).includes('H'),
    'Manual ISO range includes the H extension',
  )
  await screenshot('iso-settings')
  await set('minShutterBias', '0')
  await set('manualIsoMax', '102400')
  await set('autoIsoMax', '25600')
  await click('完成')

  await field('lensControls')
  await click('CONTROL')
  await w.keyboard.down('f')
  await q('.ring-value button').last().click()
  check(
    (await q('.ring-value b').innerText()).includes('+'),
    'Meter + RF ring adjusts exposure bias',
  )
  await w.keyboard.up('f')
  await click('MF')
  await q('.mf-actions button').first().click()
  await screenshot('lens-controls')
  await press('Escape')
  await press('z')
  check((await q('.finder-top-left').innerText()).includes('×10'), 'Real 10x finder projection')
  await press('ArrowRight')
  check(
    (await q('.focus-map span').evaluate((e) => parseFloat(e.style.left))) > 45,
    'Pan inside magnified finder',
  )
  await screenshot('magnifier')
  await shoot()
  const size = await q('.zoom-space img').evaluate(async (el) => {
    await el.decode()
    return [el.naturalWidth, el.naturalHeight]
  })
  check(size[0] === 2400 && size[1] === 1600, 'Inspection zoom leaves the JPEG dimensions alone')
  check(
    await q('.zoom-tools [aria-label="显示自动对焦点"]').isDisabled(),
    'MF shot carries no AF mark',
  )
  await q('.zoom-tools [aria-label="高光警告"]').click()
  await w.waitForFunction(() => document.querySelector('.highlight-mask')?.width === 2400)
  const correct = await w.evaluate(() => {
    const jpeg = document.querySelector('.zoom-space img')
    const mask = document.querySelector('.highlight-mask')
    const canvas = document.createElement('canvas')
    canvas.width = jpeg.naturalWidth
    canvas.height = jpeg.naturalHeight
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    const data = (image) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(image, 0, 0)
      return ctx.getImageData(0, 0, canvas.width, canvas.height).data
    }
    const image = data(jpeg),
      overlay = data(mask)
    for (let i = 0; i < image.length; i += 4)
      if (
        (overlay[i + 3] === 255) !==
        (image[i] >= 254 && image[i + 1] >= 254 && image[i + 2] >= 254)
      )
        return false
    return true
  })
  check(correct, 'Highlight alert matches all RGB-clipped pixels in the decoded JPEG')
  await press('z')
  await q('.review-map').waitFor()
  check(
    await q('.zoom-space img').evaluate(
      (e) => Math.abs(e.getBoundingClientRect().width * devicePixelRatio - e.naturalWidth) < 1,
    ),
    '1:1 playback respects desktop display scaling',
  )
  const shifted = () => q('.zoom-space').evaluate((el) => el.getBoundingClientRect().x)
  const x = await shifted()
  await press('ArrowLeft')
  check((await shifted()) > x, 'Arrows pan a magnified image')
  await screenshot('review-inspect')
  await press('Escape')
  check(!(await q('.review-map').count()), 'Escape fits the photo again')
  await press('f')
  check(await q('.finder').isVisible(), 'Half-press returns to shooting from playback')
  await press('Escape')
  await field('lensControls')
  await q('.lever-choices button').first().click()
  await click('完成')
  await q('.meter').click()
  await click('清零')
  await menu('bracketing')
  await set('aeb', '1')
  await set('drive', 'low')
  await screenshot('bracket')
  await click('完成')
  await shoot()
  check((await count()) === 4, 'AEB continuous drive stops after exactly three frames')
  await q('.zoom-tools [aria-label="显示自动对焦点"]').click()
  await q('.review-focus').waitFor()
  await q('.zoom-tools .pixels').click()
  await q('.review-map').waitFor()
  const spot = await q('.review-focus').boundingBox()
  const viewport = await q('.photo-viewport').boundingBox()
  check(
    spot.x > viewport.x &&
      spot.x < viewport.x + viewport.width &&
      spot.y > viewport.y &&
      spot.y < viewport.y + viewport.height,
    'AF inspection starts on the captured focus point',
  )
  await click('参数')
  await q('.meta').waitFor()
  check((await q('.meta').innerText()).includes('本张包围偏移'), 'Per-shot EV recorded')
  await click('继续拍摄')

  await menu('hdrOptions')
  await set('hdr', 'range')
  await set('hdrRange', '2')
  await screenshot('hdr')
  await click('完成')
  await shoot()
  await click('继续拍摄')
  check(
    (await count()) === 5 && !(await q('.finder-top-left').innerText()).includes('HDR'),
    'HDR saves one composite and resets one-shot mode',
  )

  await scene('花园微距')
  await menu('focusSeries')
  await set('focusBracket', 'true')
  await q('input[data-field=focusCount]').fill('3')
  await press('Enter')
  await set('focusComposite', 'true')
  await screenshot('stack-settings')
  await click('完成')
  check((await q('.jpg').innerText()) === 'JPEG L', 'Depth composite forces large JPEG')
  await shoot()
  check((await count()) === 9, 'Three full-size originals and one depth composite')
  await click('参数')
  await q('.meta').waitFor()
  check((await q('.meta').innerText()).includes('深度合成'), 'Composite details include focus span')
  await screenshot('stack')
  await click('继续拍摄')
  await menu('focusSeries')
  await set('focusBracket', 'false')
  await click('完成')

  await mode('A\\+')
  await field('assist')
  await set('assistBlur', '2')
  await set('assistMono', 'sepia')
  check(
    (await q('select[data-field=assistAB]').count()) === 0,
    'Monochrome disables colour tone controls',
  )
  await click('注册')
  await click('保存到 USER1')
  await click('重置')
  await click('USER1')
  check(
    (await q('select[data-field=assistMono]').inputValue()) === 'sepia',
    'Creative Assist USER1 recall',
  )
  await screenshot('assist-controls')
  await click('完成')

  await scene('日落帆影')
  await mode('SCN')
  await click('全景拍摄')
  await click('手动扫描')
  await w.keyboard.down('Space')
  await w.keyboard.down('ArrowRight')
  await w.waitForFunction(() => document.querySelector('.sweep-guide progress')?.value > 0.17)
  await w.keyboard.up('ArrowRight')
  await screenshot('sweep')
  await w.keyboard.up('Space')
  await q('.review-info').waitFor()
  await w.waitForFunction(() => document.querySelector('.zoom-space img')?.naturalWidth > 2000)
  check(
    await q('.zoom-space img').evaluate((el) => el.naturalWidth > el.naturalHeight * 1.75),
    'Manual shutter + pan produces a wide photograph',
  )
  await click('继续拍摄')

  await mode('Av')
  await q('.bottom-menu').click()
  await click('注册 C1 / C2')
  await q('dialog .choice-grid button').first().click()
  await mode('Tv')
  await mode('C1')
  check((await q('button.mode-line').innerText()).includes('Av'), 'C1 recalls Av')
  await field('drive')
  await q('dialog .choice-grid button')
    .filter({ hasText: /2 秒|2秒/ })
    .first()
    .click()
  const n = await count()
  await press('Space')
  await q('.timer').waitFor()
  await press('Escape')
  await q('.timer').waitFor({ state: 'hidden' })
  check((await count()) === n, 'Cancel the self timer')

  await scene('蓝调江城')
  await mode('M')
  await field('shutterSeconds')
  await q('dialog .choice-grid').getByText('1/4', { exact: true }).click()
  const driveBefore = await q('.quick-list [data-field=drive] b').innerText()
  await q('.shoot-switch button').last().click()
  await scene('林涧飞瀑')
  check(await q('.finder.movie').isVisible(), 'Scene change preserves the movie switch')
  await q('.shoot-switch button').first().click()
  check(
    (await q('.quick-list [data-field=drive] b').innerText()) === driveBefore &&
      (await q('.exposure-item[data-field=shutterSeconds] strong').innerText()) === '1/4',
    'Return from a new movie scene restores stills drive and shutter',
  )
  await field('drive')
  await q('dialog .choice-grid').getByText('单拍', { exact: true }).click()
  await q('.bottom-menu').click()
  await q('dialog .option-list select').first().selectOption('1:1')
  await click('完成')
  await shoot()
  check(
    await q('.zoom-space img').evaluate(async (el) => {
      await el.decode()
      return el.naturalWidth === 1600 && el.naturalHeight === 1600
    }),
    'Square crop survives album storage',
  )
  await click('继续拍摄')
  await q('.bottom-menu').click()
  await q('dialog .option-list select').first().selectOption('3:2')
  await click('完成')
  await scene('赛道疾驰')
  await mode('SCN')
  await click('摇摄')
  await q('.finder-tools .speed').click()
  await click('手动摇摄')
  await press('r')
  await w.keyboard.down('ArrowRight')
  await w.waitForFunction(() =>
    document.querySelector('.pan-guide b')?.textContent.includes('45°/s'),
  )
  await screenshot('panning')
  await shoot()
  await w.keyboard.up('ArrowRight')
  await click('参数')
  check(
    (await q('.meta').innerText()).includes('45°/s'),
    'Manual pan uses the measured angular velocity',
  )
  await screenshot('pan-result')
  await click('继续拍摄')
  await mode('Av')
  await scene('人像摄影棚')
  await click('布光')
  await click('侧光')
  await q('.lighting .kelvin input').press('Home')
  check(
    (await q('.light-info').innerText()).includes('2800 K'),
    'Studio colour temperature follows the lighting panel',
  )
  await q('.lighting .rim-switch input').check()
  await screenshot('lighting')
  await click('完成')
  await q('.zoom-slider input').press('ArrowLeft')
  await shoot()
  await click('参数')
  const meta = await q('.meta').innerText()
  check(
    meta.includes('90° / 20°') && meta.includes('2800 K'),
    'Space after changing the zoom slider captures the current lights',
  )
  await click('在拍摄台复现参数和机位')
  await q('.lighting-button').click()
  check(
    (await q('.lighting .azimuth input').inputValue()) === '90' &&
      (await q('.rim-switch input').isChecked()),
    'Shot recall includes the lamp positions',
  )
  await click('重置灯光')
  await click('完成')
  await press('o')
  await q('.finder.portrait').waitFor()
  await screenshot('portrait')
  await shoot()
  check(
    await q('.zoom-space img').evaluate(async (el) => {
      await el.decode()
      return el.naturalWidth === 1600 && el.naturalHeight === 2400
    }),
    'A vertical photo saves the upright portrait dimensions',
  )
  await click('参数')
  await q('.photo-viewport').dblclick()
  await q('.review-map').waitFor()
  const view = await q('.photo-viewport').boundingBox()
  const initial = await q('.zoom-space').boundingBox()
  await w.mouse.move(view.x + view.width / 2, view.y + view.height / 2)
  await w.mouse.down()
  await w.mouse.move(view.x + view.width / 2, view.y + view.height / 2 + 92, { steps: 6 })
  await w.mouse.up()
  check(
    (await q('.zoom-space').boundingBox()).y > initial.y + 40,
    'Drag to examine detail in a portrait',
  )
  await screenshot('portrait-inspect')
  await click('在拍摄台复现参数和机位')
  await q('.finder.portrait').waitFor()
  await press('o')
  await q('.finder.portrait').waitFor({ state: 'hidden' })
  await q('.topbar nav button').last().click()
  await screenshot('advanced-album')
  console.log('Advanced desktop controls verified.')
}
