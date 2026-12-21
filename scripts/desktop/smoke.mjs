// Launch the built app with an isolated profile, then use the same windows and
// buttons as a learner. Run with a packaged exe path to verify a distribution.
import assert from 'node:assert/strict'
import { controls } from './controls.mjs'
import { resolve, join } from 'node:path'
import { mkdir, mkdtemp } from 'node:fs/promises'
import { _electron as electron } from 'playwright'
import piexif from 'piexifjs'
import { lessonsTotal, scenesTotal } from '../courses/course-coverage.mjs'
import { saveDownload } from './download.mjs'
import { media } from './media.mjs'
import { movieLessons } from './movie-lessons.mjs'
import { bodyLessons } from './body-lessons.mjs'
import { rearTests } from './rear-tests.mjs'
import { bodyTests } from './body-tests.mjs'
import { guidance } from './guidance.mjs'
import { modeScreens } from './mode-screens.mjs'
import { advanced } from './advanced.mjs'

const out = resolve('test-results', 'desktop')
await mkdir(out, { recursive: true })
const profile = await mkdtemp(join(out, 'profile-'))
const supplied = process.argv.slice(2).find((a) => !a.startsWith('--'))
const executablePath = supplied ? resolve(supplied) : undefined
const memory = process.argv.includes('--register')
const colour = process.argv.includes('--colour')
const focus = process.argv.includes('--focus')
const guided = colour || memory || focus || process.argv.includes('--guidance')
const extended = process.argv.includes('--advanced')
const recordings = process.argv.includes('--media')
const rear = process.argv.includes('--rear')
const operations = process.argv.includes('--operations')
const body = process.argv.includes('--body')
const films = process.argv.includes('--movies')
const layouts = process.argv.includes('--screens')
const errors = []
const check = (c, msg) => {
  assert.ok(c, msg)
  console.log('PASS', msg)
}

async function openApp() {
  const app = await electron.launch({
    ...(executablePath ? { executablePath } : {}),
    args: [...(executablePath ? [] : ['.']), '--user-data-dir=' + profile, '--no-first-run'],
    timeout: 90000,
  })
  const page = await app.firstWindow()
  page.setDefaultTimeout(30000)
  page.on('pageerror', (err) => {
    console.error(err)
    errors.push(err.message)
  })
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.error(msg.location().url, msg.text().slice(0, 600))
      errors.push(msg.text())
    }
  })
  page.on('request', (req) => {
    if (/^https?:/i.test(req.url())) errors.push('External URL ' + req.url())
  })
  await page.locator('.finder canvas').waitFor()
  await page.locator('.finder .loading').waitFor({ state: 'hidden' })
  await page.waitForFunction(() => document.querySelector('.finder canvas').width > 300)
  return { app, page }
}

async function exercise(app, w) {
  const q = controls(w)
  const text = (label) => w.getByText(label, { exact: true }).filter({ visible: true })
  const click = async (label) => text(label).first().click()
  const press = (key) => w.keyboard.press(key)
  const photo = async (name) =>
    w.screenshot({ path: join(out, name + '.png'), scale: 'css', animations: 'disabled' })
  const mode = async (m) => {
    await q('[data-field="mode"]').click()
    await q('.choice-grid .mode-code')
      .getByText(m, { exact: true })
      .or(q('.choice-grid .mode-code').filter({ hasText: new RegExp('^' + m + '$') }))
      .first()
      .click()
  }
  const settings = async (field, value) => {
    await q('[data-field="' + field + '"]').click()
    await q('dialog .choice-grid').getByText(value, { exact: true }).click()
  }
  const scene = async (id) => {
    await q('.scene-name').click()
    await q('.scene-card').filter({ hasText: id }).first().click()
    await q('.finder .loading').waitFor({ state: 'hidden' })
  }
  const size = async (width, height) => {
    await app.evaluate(
      ({ BrowserWindow }, sz) => BrowserWindow.getAllWindows()[0].setContentSize(...sz),
      [width, height],
    )
    await w.waitForTimeout(220)
  }
  check(w.url() === 'r8://studio/', 'Offline app origin')
  const engine = await w.evaluate(() => {
    const canvas = document.querySelector('.finder canvas'),
      gl = canvas.getContext('webgl2')
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    return {
      width: canvas.width,
      height: canvas.height,
      device: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'WebGL2',
    }
  })
  console.log(engine)
  await size(1366, 768)
  await photo('studio')
  await press('F1')
  await q('.manual input').fill('0.24')
  const lensTable = q('.manual .reference-sections details').filter({ hasText: '0.88' }).first()
  if (!(await lensTable.evaluate((el) => el.open))) await lensTable.locator('summary').click()
  check(
    (await lensTable.innerText()).includes('RF100-400'),
    'Offline lens reference includes minimum focus distances',
  )
  await photo('reference')
  await q('.manual .dialog-head .icon-button').click()
  check(await q('.shutter span').evaluate((el) => el.clientWidth > 32), 'Visible shutter')
  await size(1080, 700)
  await photo('compact')
  await size(1440, 860)
  const view = q('.finder canvas')
  await q('.inspector-tabs button').nth(1).click()
  check(
    (await q('.finder-distance').innerText()).trim() === '35 mm',
    'RF focal length only by default in AF',
  )
  await q('[data-body-key=menu]').click()
  await q('.firmware-tabs button').nth(8).click()
  for (const id of ['shootingInfo', 'lensInfo', 'distanceDisplay', 'distanceTiming'])
    await q('[data-item=' + id + ']').click()
  await q('[data-option="2"]').click()
  for (let i = 0; i < 4; i++) await q('[data-body-key=menu]').click()
  check(
    (await q('.finder-distance').innerText()).startsWith('18 m'),
    'Always shows current AF distance in metres',
  )
  await q('.inspector-tabs button').first().click()
  const box = await view.boundingBox()
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2
  await w.mouse.move(x, y)
  await w.mouse.wheel(0, -105)
  await w.waitForFunction(() => document.querySelector('.finder-zoom').textContent.includes('36'))
  check(true, 'Mouse zoom')
  await w.mouse.down()
  await w.mouse.move(x + 55, y + 13, { steps: 7 })
  await w.mouse.up()
  const afOffset = await q('.af-box').evaluate((el) => el.style.left)
  check(afOffset !== '50%', 'Mouse look changes composition')
  await press('r')
  await w.keyboard.down('w')
  await w.waitForTimeout(220)
  await w.keyboard.up('w')
  check(
    !(await q('.finder-distance').innerText()).startsWith('18 m'),
    'Keyboard movement changes distance',
  )
  await press('r')
  await press('g')
  await click('拍摄信息显示')
  await q('.firmware-items [data-item=grid]').click()
  await q('[data-option="1"]').click()
  await q('[data-body-key=menu]').click()
  await q('[data-body-key=menu]').click()
  await press('h')
  await w.waitForFunction(() =>
    document.querySelector('.live-hist polygon')?.getAttribute('points')?.includes('.'),
  )
  await photo('histogram')
  await press('h')
  await press('g')
  await q('[data-item=shootingInfo]').click()
  await q('[data-item=grid]').click()
  await q('[data-option="0"]').click()
  await q('[data-body-key=menu]').click()
  await q('[data-body-key=menu]').click()
  await q('.inspector-tabs button').first().click()
  await q('.scene-name').click()
  await q('.scene-card').first().waitFor()
  check(
    (await q('.scene-card').count()) === scenesTotal,
    'All ' + scenesTotal + ' scenes in browser',
  )
  await photo('scenes')
  await press('Escape')
  await scene('午后咖啡')
  const cup = await view.boundingBox()
  await w.mouse.click(cup.x + cup.width * 0.66, cup.y + cup.height * 0.45)
  const newDistance = await q('.finder-distance').innerText()
  check(!newDistance.startsWith('0.65 m'), 'Click focus on farther object')
  await q('.reset-af').click()
  await mode('M')
  await settings('shutterSeconds', '1/60')
  await settings('aperture', 'f/4')
  await q('[data-field="iso"]').click()
  await photo('iso')
  await q('dialog .choice-grid').getByText('400', { exact: true }).click()
  await q('.half-button').click()
  await photo('manual')
  await q('.shutter').click()
  await q('.review-info').waitFor()
  await photo('playback')
  const bytes = await saveDownload(app, join(out, 'exposure.jpg'), () => click('导出 JPEG'))
  const exif = piexif.load(bytes.toString('binary')).Exif
  check(
    exif && exif[piexif.ExifIFD.ISOSpeedRatings] === 400,
    'JPEG export with EXIF exposure metadata',
  )
  await click('继续拍摄')
  await q('[data-field=lens]').click()
  await photo('lens')
  check((await q('.lens-choices button').count()) === 3, 'All three RF lenses available')
  await q('.lens-choices button').filter({ hasText: 'RF100-400' }).click()
  check((await q('.lens-button').innerText()).includes('100-400'), 'Mount telephoto')
  await scene('芦岸观鸟')
  check((await q('.mm-input').innerText()).includes('400'), '400 mm bird framing')
  await mode('Av')
  await settings('aperture', 'f/8')
  await photo('bird')
  await q('.bottom-menu').click()
  await photo('advanced')
  await q('[data-field=custom]').click()
  await q('select[data-field=exposureStep]').selectOption('half')
  await q('select[data-field=displaySimulation]').selectOption('dofOnly')
  await click('完成')
  check((await q('.meter .ticks i').count()) === 13, 'Half-stop dial scale')
  await w.keyboard.down('v')
  await q('.dof-live').waitFor()
  await w.keyboard.up('v')
  await q('.dof-live').waitFor({ state: 'hidden' })
  await click('机身操作')
  await photo('body')
  for (const [i, labels] of [
    ['白平衡', '测光'],
    ['驱动', '自动对焦操作'],
    ['闪光曝光补偿', 'ISO'],
    ['照片风格', '自动对焦区域'],
  ].entries()) {
    await q('[data-body-key=mfn]').click()
    const panel = await q('.mfn-readout').innerText()
    check(
      labels.every((label) => panel.includes(label)),
      'Stills M-Fn group ' + (i + 1),
    )
    if (i === 2) await photo('mfn')
  }
  await w.keyboard.down('f')
  await q('.mfn-readout').waitFor({ state: 'hidden' })
  await w.keyboard.up('f')
  await q('.shoot-switch button').last().click()
  for (const [i, labels] of [
    ['白平衡', 'ISO'],
    ['照片风格', '自动对焦区域'],
  ].entries()) {
    await q('[data-body-key=mfn]').click()
    const panel = await q('.mfn-readout').innerText()
    check(
      labels.every((label) => panel.includes(label)),
      'Movie M-Fn group ' + (i + 1),
    )
  }
  await q('.shoot-switch button').first().click()
  await click('认键练习')
  await q('.body-quiz [data-body-key=shutter]').click()
  await q('.quiz-answer.pass').waitFor()
  await photo('quiz')
  await click('下一题')
  await q('.body-quiz [data-body-key=movie]').click()
  await q('.quiz-answer.miss').waitFor()
  check(
    (await q('.body-quiz [data-highlight]').getAttribute('data-body-key')) === 'mode',
    'Button quiz explains an incorrect choice',
  )
  await press('Escape')
  await q('[data-body-key=menu]').click()
  await q('.camera-menu').waitFor()
  await press('ArrowRight')
  check(
    (await q('.firmware-tabs [aria-pressed=true]').innerText()) === '2',
    'Main dial page navigation',
  )
  await q('[data-body-key=right]').click()
  await q('[data-body-key=set]').click()
  await press('ArrowDown')
  await photo('menu')
  await press('Enter')
  await press('Escape')
  await q('.camera-menu').waitFor({ state: 'hidden' })
  await q('[data-body-key="mode"]').click()
  await photo('mode')
  await q('.choice-grid .mode-code').filter({ hasText: 'Fv' }).click()
  await q('[data-body-key="main"]').click()
  await q('[data-body-key="quick"]').click()
  await q('[data-body-key="main"]').click()
  const dials = () => q('.pair-dials b').allTextContents()
  check((await dials())[0] !== 'AUTO', 'Main and Quick Control dials')
  await q('[data-body-key=erase]').click()
  check((await dials())[0] === 'AUTO', 'Fv short reset')
  await q('[data-body-key=erase]').click({ delay: 700 })
  await q('[data-body-key=quick]').press('ArrowLeft')
  check((await dials())[0] === 'AUTO', 'Fv hold resets all three parameters')
  await q('[data-body-key=q]').click()
  await photo('quick')
  await press('Escape')
  await click('参数调节')
  await click('摄影课程')
  await photo('courses')
  await q('.course-dictionary').click()
  await q('.term-search input').fill('Aperture')
  check((await q('.term-detail h2').innerText()).includes('光圈'), 'Bilingual glossary search')
  await photo('glossary')
  await q('.dictionary .dialog-head .icon-button').click()
  await q('.lesson-row').first().click()
  await q('.finder .loading').waitFor({ state: 'hidden' })
  await photo('lesson')
  await q('.task-bar .subtle').click()
  await q('.example-image img').waitFor()
  await photo('demo')
  await press('Escape')
  await press('Space')
  await q('.score-head').waitFor()
  check(
    +(await q('.score-head b').innerText()) < 80 &&
      (await q('.review-info').innerText()).includes('直接按下快门'),
    'Lesson 1 requires a separate focus action',
  )
  await q('.solo-retry').click()
  await q('.test-brief').waitFor()
  check(
    (await q('.task-bar .coach-toggle').innerText()) === '求助' &&
      !(await q('.guide-scroll ol').count()),
    'Solo starts with coaching hidden',
  )
  await q('.finder .loading').waitFor({ state: 'hidden' })
  await w.keyboard.down('f')
  await q('.af-box.locked').waitFor()
  await press('Space')
  await w.keyboard.up('f')
  await q('.score-head').waitFor()
  check((await q('.score-head b').innerText()) === '100', 'First lesson graded on the desktop')
  await photo('score')
  await click('下一课')
  await click('动手调节')
  await q('.finder .loading').waitFor({ state: 'hidden' })
  await press('Space')
  await q('.score-head').waitFor()
  check(+(await q('.score-head b').innerText()) < 80, 'Wrong mode fails lesson 2')
  await click('查看示范')
  await q('.example-image img').waitFor()
  await click('与本次对比')
  await q('.swipe-images input').focus()
  await press('ArrowRight')
  check((await q('.swipe-images input').inputValue()) === '51', 'Sliding example comparison')
  await photo('compare-example')
  await click('应用示范设置')
  await q('.digest-on').waitFor()
  await photo('hints')
  await w.waitForTimeout(530)
  await press('Space')
  await q('.score-head').waitFor()
  check(+(await q('.score-head b').innerText()) === 100, 'Applied example can be photographed')
  await click('摘要片段')
  await w.waitForFunction(() => document.querySelector('.playback video')?.videoWidth === 1280)
  const video = await saveDownload(app, join(out, 'digest.webm'), () => click('导出短片'))
  check(video.readUInt32BE(0) === 0x1a45dfa3, 'Exported digest is a WebM container')
  check(
    await q('.playback video').evaluate((v) => v.duration >= 2 && v.duration < 4.25),
    'Hybrid Auto retains a decodable 2–4 s pre-shutter clip',
  )
  await photo('digest')
  await click('查看照片')
  await click('再练一次')
  await q('.task-bar .icon-button').click()
  await click('摄影课程')
  await q('.study-link').click()
  check(
    (await q('.study-groups b').allInnerTexts()).join('-') === '0-1-1',
    'Guided and independent passes have separate review groups',
  )
  await photo('practice-log')
  const log = await saveDownload(app, join(out, 'practice.csv'), () => click('导出成绩 CSV'))
  check(
    log.toString().split('\r\n').length === lessonsTotal + 1,
    'Course log exports all ' + lessonsTotal + ' lessons',
  )
  await press('Escape')
  const guide = await saveDownload(app, join(out, 'field-guide.html'), () =>
    q('.course-guide').click(),
  )
  check(
    guide.includes('EOS R8 随身练习册') &&
      guide.includes('data-lesson="' + lessonsTotal + '"') &&
      guide.includes('RF85mm F2 MACRO IS STM') &&
      guide.toString().match(/<article /g)?.length === lessonsTotal,
    'Desktop exports the complete local field guide',
  )
  const pocket = await saveDownload(app, join(out, 'pocket.html'), () => q('.pocket-guide').click())
  const drills = JSON.parse(
    pocket.toString().match(/<script type="application\/json" id="drills">([\s\S]+?)<\/script>/)[1],
  )
  check(
    drills.length === 9 &&
      drills.reduce((sum, item) => sum + item.steps.length, 0) === 45 &&
      drills.every((item) =>
        item.frames.every(
          (frames) =>
            frames.length === item.steps.length + 1 &&
            frames.every((frame) => frame.src.startsWith('data:image/jpeg;base64,')),
        ),
      ),
    'Desktop exports 45 interactive phone steps and 108 embedded frames in both languages',
  )
  await photo('offline-lessons')
  await q('.topbar nav button').last().click()
  await photo('album')
  const search = q('.gallery .search input')
  await search.fill('001')
  check((await q('.album-card').count()) === 2, 'Album search finds a lesson by number')
  await q('.album-image').first().click()
  await press('ArrowRight')
  await q('.score-head').waitFor()
  check(
    (await q('.score-desc').first().innerText()).includes('第 1 课'),
    'Arrow navigation respects album search',
  )
  await press('Escape')
  check((await search.inputValue()) === '001', 'Search preserved on return from playback')
  await search.fill('咖啡')
  check((await q('.album-card').count()) === 1, 'Album search finds a scene')
  await q('.gallery select').selectOption('tele')
  check((await q('.album-card').count()) === 0, 'Lens filter and search work together')
  await click('清除筛选')
  await click('当日摘要')
  await w.waitForFunction(() => document.querySelector('.digest video')?.videoWidth === 1280)
  await press('Escape')
  await click('对比照片')
  await q('.album-image').first().click()
  await q('.album-image').nth(2).click()
  await q('.album-head .subtle').last().click()
  await click('滑动对比')
  await q('.swipe-images input').waitFor()
  await photo('compare')
  await click('联动验焦 1:1')
  const detail = q('.detail-view')
  await detail.first().hover({ position: { x: 90, y: 120 } })
  await detail.first().click({ position: { x: 90, y: 120 } })
  const pairs = await detail.locator('img').evaluateAll((images) =>
    images.map((img) => {
      const box = img.getBoundingClientRect(),
        frame = img.parentElement.getBoundingClientRect()
      return (
        Math.abs(box.width * devicePixelRatio - img.naturalWidth) < 1 &&
        Math.abs(box.height * devicePixelRatio - img.naturalHeight) < 1 &&
        box.left <= frame.left &&
        box.right >= frame.right &&
        box.top <= frame.top &&
        box.bottom >= frame.bottom
      )
    }),
  )
  check(pairs.every(Boolean), 'Both 1:1 panes fill their view with original pixels')
  const coords = await detail.locator('span').allTextContents()
  check(
    coords.length === 2 && coords[0] === coords[1] && coords[0].includes('已固定'),
    'Linked 1:1 comparison pins the same location',
  )
  await photo('linked-detail')
  await press('Escape')
  await click('拍摄台')
  await q('.language').click()
  await size(1280, 720)
  await photo('english')
  await press('F1')
  await q('.manual input').fill('M-Fn')
  const notes = q('.manual .reference-sections details')
    .filter({ hasText: 'Flash compensation' })
    .last()
  if (!(await notes.evaluate((el) => el.open))) await notes.locator('summary').click()
  check((await notes.innerText()).includes('AF area'), 'Search English M-Fn reference')
  await photo('reference-en')
  await q('.manual .dialog-head .icon-button').click()
  await click('Movie')
  await q('.finder.movie').waitFor()
  await photo('movie')
  await press('Space')
  await q('.record-pill').waitFor()
  await w.waitForTimeout(1300)
  await press('Space')
  await q('.playback video').waitFor()
  await w.waitForFunction(() => document.querySelector('video')?.videoWidth > 0)
  check(
    await q('video').evaluate((el) => el.videoWidth === 1280 && el.videoHeight === 720),
    'Silent movie playback at 1280 × 720',
  )
  await q('.topbar nav button').last().click()
  check((await q('.album-card').count()) === 6, 'Album saved six results')
  await q('.album-card .star-button').first().click()
  await click('Favourites')
  await q('.album-card').first().waitFor()
  check((await q('.album-card').count()) === 1, 'Favourite filter')
}

const { app, page } = await openApp()
try {
  check(
    await page.locator('.body-panel').isVisible(),
    'First run opens with physical camera controls',
  )
  if (!layouts && !guided && !rear && !body && !operations)
    await page.locator('.inspector-tabs button').first().click()
  if (layouts) await modeScreens(app, page, out)
  else if (guided) await guidance(app, page, out, memory, colour, focus)
  else if (rear) await rearTests(app, page, out)
  else if (operations) await bodyLessons(app, page, out)
  else if (body) await bodyTests(app, page, out)
  else if (films) await movieLessons(page, out)
  else if (recordings) await media(app, page, out)
  else if (extended) await advanced(page, out)
  else await exercise(app, page)
} catch (error) {
  console.error(
    await page
      .locator('body')
      .innerText()
      .catch(() => null),
  )
  await page.screenshot({ path: join(out, 'failure.png'), scale: 'css' }).catch(() => null)
  throw error
} finally {
  await app.close()
}
if (layouts || guided || extended || recordings || films || body || operations || rear)
  assert.deepEqual(errors, [])
else {
  const second = await openApp()
  try {
    const w = second.page
    await w.locator('.topbar nav button').last().click()
    await w.locator('.album-card').first().waitFor()
    check((await w.locator('.album-card').count()) === 6, 'Restart restores language and photos')
    check(
      (await w.locator('.progress-link b').innerText()).startsWith('2/'),
      'Restart restores progress',
    )
    await w.locator('.album-card .album-image').first().click()
    await w.getByRole('button', { name: 'Delete', exact: true }).click()
    await w.locator('dialog .primary').click()
    await w.locator('.playback-top .lucide-image').click()
    check((await w.locator('.album-card').count()) === 5, 'Delete a test image')
    await w.locator('.album-image').first().click()
    await w.getByText('See example', { exact: true }).click()
    await w.locator('.example-image img').waitFor()
    await w.keyboard.press('Escape')
    await w.getByText('Details', { exact: true }).click()
    await w.getByText('Restore camera and viewpoint', { exact: true }).click()
    await w.locator('.finder .loading').waitFor({ state: 'hidden' })
    check(
      (await w.locator('.scene-name').innerText()).includes('Street corner'),
      'Restore a saved shot from an earlier session',
    )
    assert.deepEqual(errors, [])
    console.log('Desktop flow verified without console errors or remote fetches.')
  } finally {
    await second.app.close()
  }
}
