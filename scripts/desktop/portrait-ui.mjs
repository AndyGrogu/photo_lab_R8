import { pickPose, poseValue } from './controls.mjs'
import { portraitLessons, portraitSites } from '../courses/course-coverage.mjs'
import { saveDownload } from './download.mjs'
import {
  guidedTakes,
  portraitControls,
  lessonCards,
  readComparison,
  comparisonSteps,
} from './portrait-lessons.mjs'
import { strict as assert } from 'node:assert'
import { join, resolve } from 'node:path'
import { mkdir, mkdtemp } from 'node:fs/promises'
import { _electron as electron } from 'playwright'

const base = resolve('test-results', 'portrait-ui')
await mkdir(base, { recursive: true })
const profile = await mkdtemp(join(base, 'run-'))
const exe = process.argv.slice(2).find((a) => !a.startsWith('--'))
const app = await electron.launch({
  timeout: 90000,
  ...(exe ? { executablePath: resolve(exe) } : {}),
  args: [...(exe ? [] : ['.']), '--user-data-dir=' + profile, '--no-first-run'],
})
const w = await app.firstWindow()
const controls = portraitControls(w, base)
const { q, click, ready, shot, text } = controls
const check = (ok, msg) => {
  assert.ok(ok, msg)
  console.log('PASS', msg)
}
const errors = []
w.on('pageerror', (e) => {
  console.log(e.message)
  errors.push(e.message)
})
w.on('console', (m) => {
  if (m.type() === 'error') {
    console.log(m.location().url, m.text().slice(-220))
    errors.push(m.text())
  }
})
w.on('request', (r) => {
  if (/^https?:/.test(r.url())) errors.push(r.url())
})
w.setDefaultTimeout(30000)
const size = async (a, b) => {
  await app.evaluate(
    ({ BrowserWindow }, [width, height]) =>
      BrowserWindow.getAllWindows()[0].setContentSize(width, height),
    [a, b],
  )
  await w.waitForTimeout(230)
}
try {
  await size(1366, 768)
  await q('.canvas-host canvas').waitFor()
  await w.locator('.finder .loading').waitFor({ state: 'hidden' })
  await click('.topbar nav button:nth-child(2)')
  check((await q('.topbar nav button').count()) === 3, 'Studio, Courses and Album')
  check((await q('.chapter-list button').count()) === 28, '28 chapters')
  await click('[data-chapter="27"]')
  check(
    (await q('.lesson-site').count()) === portraitSites &&
      (await q('[data-portrait]').count()) === portraitLessons.length,
    'All ' + portraitSites + ' locations and ' + portraitLessons.length + ' lessons in chapter 27',
  )
  assert.deepEqual(
    await q('[data-portrait]').evaluateAll((rows) => rows.map((el) => Number(el.dataset.portrait))),
    portraitLessons,
  )
  for (const name of ['林溪', '沈青', '陆遥', '许晴', '陈曦']) {
    await q('.course-view input').fill(name)
    check((await q('[data-portrait]').count()) === 4, 'Search by model · ' + name)
  }
  await q('.course-view input').fill('')
  await w.waitForFunction(() => document.querySelector('.portrait-row img')?.naturalWidth > 0)
  const cards = await saveDownload(app, join(profile, 'cards.html'), () => click('.cue-download'))
  const plans = lessonCards(cards)
  const first = plans[0].quiz
  check(
    cards.includes(first.question.zh) &&
      cards.includes('Her choice for the last frame') &&
      cards.includes('"lesson":' + portraitLessons.at(-1)),
    'Bilingual phone cards save from the desktop application',
  )
  await shot('portraits')
  await click('.show-steps')
  await q('.portrait-steps[open]').waitFor()
  for (let i = 0; i < comparisonSteps; i++) {
    await readComparison(w, plans[0], i)
    await shot('pair-' + i)
    if (i + 1 < comparisonSteps) await click('.step-script .primary')
  }
  check(
    (await q('.step-select button').last().getAttribute('aria-pressed')) === 'true',
    'Three locked-camera comparisons, viewpoint and reflector',
  )
  await w.keyboard.press('Escape')
  await size(1000, 680)
  await click('.language')
  await q('.course-view input').fill('233')
  await shot('portraits-en')
  await click('.show-steps')
  const beach = plans.find((plan) => plan.lesson === 233)
  for (const i of [0, 1, 3, 4]) {
    if (i) await q('.step-select button').nth(i).click()
    await readComparison(w, beach, i)
    await shot('pair-wide-en-' + i)
  }
  await w.keyboard.press('Escape')
  await click('.language')
  await q('.course-view input').fill('217')
  await click('.lesson-row')
  await ready()
  await shot('direct-small')
  await size(1366, 768)
  await shot('direct')
  const progress = () => q('.cue-path [data-passed=true]').count()
  check((await progress()) === 0, 'Lesson starts without applied gestures')
  check(
    (await q('.model-line').innerText()).includes(first.question.zh),
    'The model asks a real question before the choice',
  )
  await text('先自己说')
  check((await q('.cue-option').count()) === 0, 'The independent prompt hides the example')
  await click('.think-first')
  await click('[data-cue=alternative]')
  await q('.cue-explain').waitFor()
  check((await progress()) === 0, 'Vague instruction does not advance the model')
  await shot('correction')
  for (let i = 0; i < 3; i++) {
    await click('[data-cue=cue]')
    check((await progress()) === i + 1, 'Cue ' + (i + 1) + ' changes the pose')
    await w.waitForTimeout(305)
    if (i === 0)
      check(
        (await q('.model-line').innerText()).includes(first.reply.zh),
        'The model responds to the cue',
      )
    await shot('step-' + (i + 1))
  }
  await click('.direction-panel .show-steps')
  await q('.step-select button').nth(1).click()
  await shot('steps-in-studio')
  await w.keyboard.press('Escape')
  check((await progress()) === 3, 'Reviewing the visual breakdown preserves the three cues')
  await click('.direct-frame')
  await shot('framing')
  await click('.try-angle')
  await w.waitForFunction(() => document.querySelector('.ready-shot'))
  await shot('worked')
  await click('.shutter')
  await q('.score-head b').waitFor()
  check(
    (await q('.score-head b').innerText()) === '100',
    'Spoken cues and planned camera agree with the graded photograph',
  )
  await q('.after-portrait').waitFor()
  await shot('score')
  await text('查看示范')
  await q('.demo-facts ol').waitFor()
  await q('.example-image img').first().waitFor()
  await shot('demo')
  await w.keyboard.press('Escape')
  await text('再练一次')
  await ready()
  await click('[data-direct=fine]')
  await pickPose(q, 'expression', 'serene')
  await pickPose(q, 'hands', 'palmR')
  await shot('custom')
  await click('.shutter')
  await q('.score-head b').waitFor()
  check(
    Number(await q('.score-head b').innerText()) < 80,
    'An expression outside the brief needs a retake',
  )
  await text('再练一次')
  await click('.open-location')
  await q('[data-chapter="27"][aria-pressed=true]').waitFor()
  await click('[data-portrait="241"] .free-pose')
  await ready()
  await pickPose(q, 'look', '2')
  await q('[data-pose=hands]').waitFor()
  await click('.language')
  await size(1060, 692)
  await shot('free-en')
  await click('[data-direct=view]')
  await shot('framing-en')
  await click('.try-angle')
  await shot('night-en')
  await click('.shutter')
  await q('.review-info').waitFor()
  await text('Details')
  await text('Restore camera and viewpoint')
  await ready()
  check(
    (await poseValue(q, 'look')) === '2',
    'Restored the free portrait and selected pose from the album',
  )
  await shot('restored-en')
  await click('[data-direct=fine]')
  await click('.smile-practice summary')
  await click('.start-smile')
  await q('.smile-practice .timing-mark').waitFor()
  await w.waitForFunction(
    () =>
      parseFloat(
        document.querySelector('.smile-practice .timing-mark span:last-child').textContent,
      ) > 0.46,
  )
  await click('.shutter')
  const instant = q('.after-portrait .timing-mark span').last()
  await instant.waitFor()
  const second = await instant.innerText()
  check(
    parseFloat(second) > 0 && parseFloat(second) < 3.8,
    'Captured the facial reaction at shutter time',
  )
  await shot('timing')
  await text('Details')
  await text('Restore camera and viewpoint')
  await ready()
  await click('[data-direct=fine]')
  await click('.smile-practice summary')
  check(
    (await q('.smile-practice .timing-mark span').last().innerText()) === second,
    'Album recall holds the exact expression instant',
  )
  await shot('smile-recalled')
  await click('[data-direct=listen]')
  await click('.adapt-pose .subtle')
  await click('.adapt-pose .subtle')
  await q('.adapt-pose blockquote').waitFor()
  await shot('listen')
  await text('She wants to finish for today')
  check(
    (await q('.adapt-pose').innerText()).includes('Put the camera away'),
    'The exercise accepts ending the session without a retake',
  )
  await click('.adapt-pose .text-button')
  await click('.adapt-pose .subtle')
  await text('She wants to try the new pose')
  await w.waitForTimeout(600)
  await click('[data-direct=fine]')
  check(
    (await poseValue(q, 'hands')) === 'loose' && (await poseValue(q, 'stance')) === 'easy',
    'Consent branch switches to the relaxed stance and frees both hands',
  )
  await shot('alternative')
  if (process.argv.includes('--all')) {
    await size(1366, 800)
    await guidedTakes(controls, plans)
  }
  assert.deepEqual(errors, [])
  console.log('PASS camera, controls, feedback and local-only loading')
} catch (e) {
  await shot('failure')
  console.log((await w.locator('body').innerText()).slice(-630))
  throw e
} finally {
  await app.close()
}
