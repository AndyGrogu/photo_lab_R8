import { pickPose, poseValue } from './controls.mjs'
import { strict as assert } from 'node:assert'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import {
  portraitLessons,
  portraitSites,
  backViews,
  propLessons,
  seats,
  expectedLight,
} from '../courses/course-coverage.mjs'

// The downloaded lesson cards describe the shot independently from the live
// controls. Compare both with the photograph, including the stored pose.
export function lessonCards(html) {
  const json = html
    .toString()
    .match(/<script type="application\/json" id="data">([\s\S]+?)<\/script>/)[1]
  const cards = JSON.parse(json).flatMap(({ cards }) =>
    cards.map(({ lesson, view, pose, guide, quiz }) => ({ lesson, view, pose, guide, quiz })),
  )
  assert.deepEqual(
    cards.map((c) => c.lesson),
    portraitLessons,
  )
  const ids = (matches) => cards.filter(matches).map((c) => c.lesson)
  assert.deepEqual(
    ids((c) => c.guide.focusTarget === 'head'),
    backViews,
  )
  assert.deepEqual(
    ids((c) => c.pose.hands === 'hold' && c.guide.prop),
    propLessons,
  )
  assert.deepEqual(
    ids((c) => c.guide.seat),
    Object.keys(seats).map(Number),
  )
  for (const c of cards) {
    if (seats[c.lesson]) assert.equal(c.pose.stance, seats[c.lesson])
    assert.equal(c.guide.light, c.view.light ?? 'ambient')
    assert.equal(c.guide.light, expectedLight(c.lesson))
  }
  assert.deepEqual(
    new Set(cards.map((c) => c.guide.light)),
    new Set(['ambient', 'back', 'reflector']),
  )
  return cards
}

export function portraitControls(w, base) {
  const q = (selector) => w.locator(selector).filter({ visible: true })
  async function shot(name) {
    await w.waitForTimeout(350)
    await w.screenshot({ path: join(base, name + '.png'), scale: 'css', animations: 'disabled' })
  }
  const click = (selector) => q(selector).first().click()
  const text = (caption) =>
    w.getByText(caption, { exact: true }).filter({ visible: true }).first().click()
  async function ready() {
    await q('.canvas-host canvas').waitFor()
    await w.locator('.finder .loading').waitFor({ state: 'hidden' })
    await q('.direction-panel').waitFor()
    await w.waitForFunction(() => document.querySelector('.finder canvas').width > 250)
  }
  return { w, base, q, click, ready, shot, text }
}

export const comparisonSteps = 5

// Verify each visible pair using the downloaded plan and actual decoded photos.
// The fourth step changes the viewpoint. The fifth keeps it fixed and changes
// only the reflector, even in lessons that start in available light.
export async function readComparison(w, { lesson: id, view }, index) {
  const panel = w.locator('.portrait-steps[open]')
  const steps = panel.locator('.step-select button')
  assert.equal(await steps.count(), comparisonSteps)
  assert.equal(await steps.nth(index).getAttribute('aria-pressed'), 'true')
  const pair = panel.locator('.portrait-pair')
  const wide = (await pair.getAttribute('class')).split(' ').includes('stacked')
  if (index >= 3) assert.equal(wide, !view.vertical)
  if ((index < 2 && (id === 233 || id === 234)) || (index === 1 && [223, 257, 259].includes(id)))
    assert.equal(wide, true)
  const photos = await pair.locator('img').evaluateAll((images) =>
    Promise.all(
      images.map(async (img) => {
        await img.decode()
        return {
          path: new URL(img.src).pathname,
          vertical: img.naturalHeight > img.naturalWidth,
          displayed:
            getComputedStyle(img).objectFit === 'contain' &&
            img.clientWidth > 0 &&
            img.clientHeight > 0,
        }
      }),
    ),
  )
  assert.ok(
    photos.every((img) => img.vertical !== wide && img.displayed),
    'View of lesson ' + id + ' step ' + index,
  )
  const files = photos.map((photo) => photo.path)
  const prefix = '/direction/' + id + '-' + index
  assert.deepEqual(files, [
    prefix + 'a.jpg',
    index === 3 ? '/examples/' + id + '.jpg' : prefix + 'b.jpg',
  ])
  const lines = await panel.locator('.step-lines blockquote').allTextContents()
  assert.ok(lines.length && lines.every((line) => line.trim()))
  if (index === 4) {
    const lightOrder = await pair
      .locator('figure')
      .evaluateAll((nodes) => nodes.map((node) => node.dataset.light))
    assert.deepEqual(lightOrder, ['back', 'reflector'])
    const difference = await pair.locator('img').evaluateAll((images) => {
      const canvas = new OffscreenCanvas(72, 72)
      const context = canvas.getContext('2d', { willReadFrequently: true })
      const [a, b] = images.map((img) => {
        context.drawImage(img, 0, 0, 72, 72)
        return context.getImageData(0, 0, 72, 72).data
      })
      let total = 0
      for (let i = 0; i < a.length; i++) total += Math.abs(a[i] - b[i])
      return total / (72 * 72 * 3)
    })
    assert.ok(difference > 0, 'No visible difference in the light study for ' + id)
    assert.match(lines[0], /ISO/)
  }
  return files
}

async function checkComparisons(w, row, card, shot) {
  const { lesson: id } = card
  await row.locator('.show-steps').click()
  const panel = w.locator('.portrait-steps[open]')
  await panel.waitFor()
  const files = []
  for (let index = 0; index < comparisonSteps; index++) {
    if (index) await panel.locator('.step-select button').nth(index).click()
    files.push(...(await readComparison(w, card, index)))
    if (index < 2 && (id === 233 || id === 234)) await shot('sand-steps-' + id + '-' + index)
    if (index === 1 && [223, 257, 259].includes(id)) await shot('prop-steps-' + id)
    if (index === 4 && [225, 235, 246, 254, 260].includes(id)) await shot('lighting-steps-' + id)
  }
  await w.keyboard.press('Escape')
  await panel.waitFor({ state: 'hidden' })
  return files
}

async function selectLens(q, mm) {
  const lens = q('.direct-lens select')
  const id = mm === 85 ? 'rf85' : 'standard'
  assert.equal(await lens.locator('option').count(), 3)
  if ((await lens.inputValue()) !== id) await lens.selectOption(id)
  assert.equal(await lens.inputValue(), id)
  assert.equal(await q('.composition-track').count(), id === 'rf85' ? 6 : 7)
  return id
}

async function setLight(q, light) {
  const buttons = q('.direct-view button[data-light]')
  assert.equal(await buttons.count(), 3)
  const choice = q('.direct-view button[data-light="' + light + '"]')
  if ((await choice.getAttribute('aria-pressed')) !== 'true') await choice.click()
  assert.equal(
    await q('.direct-view button[data-light][aria-pressed=true]').getAttribute('data-light'),
    light,
  )
}

async function readPhoto({ w, q }, mm, f, expected) {
  await w.waitForFunction(() => document.querySelector('.zoom-space img')?.naturalWidth > 600)
  const captured = await q('[data-light][data-focus-target]').evaluate((el) => ({
    light: el.dataset.light,
    focusTarget: el.dataset.focusTarget,
    stance: el.dataset.stance,
    hands: el.dataset.hands,
  }))
  assert.deepEqual(captured, expected)
  const [pose, focusLine] = await q('.after-portrait .shot-direction p').allInnerTexts()
  const light = {
    ambient: ['现场光', 'Available'],
    back: ['侧逆光', 'Backlight'],
    reflector: ['逆光＋反光板', 'Backlight + fill'],
  }[expected.light]
  const target =
    expected.focusTarget === 'head' ? ['后脑轮廓', 'Head outline'] : ['近眼', 'Near eye']
  assert.ok(
    light.some((label, i) => focusLine === label + ' · ' + target[i]),
    focusLine,
  )
  const composition = await q('.after-portrait .director-fine').first().innerText()
  await q('.review-aside .inspector-tabs button').last().click()
  const lens = await q('.photo-lens').innerText()
  const settings = await q('.photo-strip span').allInnerTexts()
  assert.match(lens, mm === 85 ? /RF85mm F2 MACRO IS STM/ : /RF28-70mm/)
  assert.equal(settings[0], mm + ' mm')
  assert.equal(settings[1], 'f/' + f)
  const details = await q('.review-aside .meta dt').evaluateAll((terms) =>
    Object.fromEntries(terms.map((term) => [term.innerText, term.nextElementSibling.innerText])),
  )
  const exposure = details['主体曝光偏差'] ?? details['Subject exposure']
  const meter = details['测光读数'] ?? details['Meter reading']
  const focus = details['对焦距离'] ?? details['Focused at']
  assert.match(exposure, /\d.*EV/)
  assert.match(meter, /EV .+ISO 100/)
  assert.ok(parseFloat(focus) > 0)
  assert.match(settings[2], /\d/)
  assert.match(settings[3], /^ISO /)
  return { lens, settings, pose, focusLine, composition, ...captured, exposure, meter, focus }
}

// Rehearse a second pose at each location. The café sequence changes only
// the lighting, so compare the recorded meter and actual image brightness.
// Also exercise the fast setup buttons a photographer uses between takes.
// After the pose is restored, the lens and position still belong to that shot.
async function quickSetups({ q, click, shot }, id) {
  await click('[data-direct=fine]')
  const marked = (key, active = true) =>
    q('[data-setup="' + key + '"][aria-pressed="' + active + '"]').waitFor()
  const grip = q('[data-setup=hold]')
  if ((await grip.getAttribute('aria-pressed')) === 'true') {
    await grip.click()
    await marked('hold', false)
  }
  await grip.click()
  await marked('hold')
  assert.equal(await poseValue(q, 'hands'), 'hold')
  for (const preset of id === 233
    ? ['sand', 'recline']
    : [245, 253, 261].includes(id)
      ? ['chair']
      : []) {
    await click('[data-setup=' + preset + ']')
    await marked(preset)
    assert.equal(await poseValue(q, 'stance'), preset)
  }
  const flip = q('[data-setup=reverse]')
  const wasBack = (await flip.getAttribute('aria-pressed')) === 'true'
  await flip.click()
  await marked('reverse', !wasBack)
  if (id === 245 || id === 257) await shot('reverse-button-' + id)
  await flip.click()
  await marked('reverse', wasBack)
  if (id === 233) {
    await pickPose(q, 'look', '2')
    await click('[data-direct=view]')
    await setLight(q, 'ambient')
    const arc = q('input[aria-label="Arc around"]')
    await q('input[aria-label="Camera height"]').fill('1.3')
    await arc.fill('-138')
    await q('input[aria-label="Camera distance"]').fill('7')
    await q('input[aria-label="From left"]').fill('0.5')
    await q('input[aria-label="From top"]').fill('0.3')
    const warning = q('.af-warning').filter({ hasText: 'pole' })
    await warning.waitFor()
    await shot('pole-warning')
    await arc.fill('-124')
    await warning.waitFor({ state: 'hidden' })
    await shot('pole-clear')
    console.log(
      'PASS obstruction warning on the post and focus recovery after a 14-degree sidestep',
    )
  }
}
async function freeTakes({ w, base, q, click, ready, shot, text }) {
  const records = []
  const variations = [
    [1, 'weightR', 'hold'],
    [2, 'stepR', 'hold'],
    [2, 'easy', 'loose'],
    [3, 'stepL', 'hold'],
    [1, 'recline', 'rest'],
    [1, 'cross', 'hold'],
    [2, 'stepL', 'hold'],
    [1, 'chair', 'hold'],
    [2, 'weightL', 'hold'],
    [1, 'chair', 'hold'],
    [2, 'stepL', 'hold'],
    [3, 'chair', 'hold'],
  ]
  assert.equal(variations.length, portraitSites)
  for (const [i, [index, stance, hands]] of variations.entries()) {
    const id = portraitLessons[i * 4]
    await click('[data-portrait="' + id + '"] .free-pose')
    await ready()
    const actor = await q('.open-location').innerText()
    const look = String(index)
    await pickPose(q, 'look', look)
    const pose = { stance, hands }
    for (const key of ['stance', 'hands']) {
      if ((await poseValue(q, key)) === pose[key]) {
        await pickPose(q, key, key === 'stance' && stance === 'recline' ? 'sand' : undefined)
      }
      await pickPose(q, key, pose[key])
    }
    for (const [field, options] of Object.entries({
      expression: ['smile', 'curious', 'laugh', 'calm'],
      gaze: ['lens', 'right', 'down', 'left'],
    })) {
      const prev = await poseValue(q, field)
      const next = options[i % options.length]
      pose[field] = next === prev ? options[(i + 1) % options.length] : next
      await pickPose(q, field, pose[field])
    }
    await click('[data-direct=view]')
    assert.equal(await q('.direct-lens select').inputValue(), 'standard')
    await selectLens(q, 85)
    assert.equal(await q('input[aria-label="Zoom ring"]').count(), 0)
    const rear = id === 225
    const arc = q('input[aria-label="Arc around"]')
    assert.equal(await arc.getAttribute('min'), '-180')
    assert.equal(await arc.getAttribute('max'), '180')
    if (rear) {
      for (const [angle, title] of [
        ['-170', 'Head in frame'],
        ['0', 'Eyes in frame'],
      ]) {
        await arc.fill(angle)
        assert.match(await q('.direct-view').innerText(), new RegExp(title))
      }
    }
    const camera = {
      Aperture: '0',
      'Camera distance': stance === 'recline' ? '4.6' : '3.8',
      'Camera height': stance === 'chair' ? '1.14' : stance === 'recline' ? '0.71' : '1.49',
      'Arc around': rear ? '170' : String(i % 2 === 0 ? 9 : -9),
      'From left': i % 2 === 0 ? '0.44' : '0.56',
      'From top': stance === 'recline' ? '0.36' : '0.29',
    }
    for (const [name, value] of Object.entries(camera))
      await q('input[aria-label="' + name + '"]').fill(value)
    const lights =
      id === 245 ? ['ambient', 'back', 'reflector'] : [i % 2 === 0 ? 'back' : 'reflector']
    const series = []
    for (const light of lights) {
      await setLight(q, light)
      await click('.shutter')
      await q('.after-portrait').waitFor()
      assert.equal(await q('.score-head').count(), 0)
      await shot('free-rf85-' + id + (lights.length > 1 ? '-' + light : ''))
      const photo = await readPhoto({ w, q }, 85, 2, {
        light,
        focusTarget: rear ? 'head' : 'eye',
        stance,
        hands,
      })
      if (lights.length > 1) {
        const image = q('.zoom-space img')
        await image.screenshot({ path: join(base, 'cafe-' + light + '.png') })
        const brightness = await image.evaluate((img) => {
          const surface = new OffscreenCanvas(96, 64)
          const ctx = surface.getContext('2d')
          ctx.drawImage(img, 0, 0, 96, 64)
          // The face occupies this patch with the fixed 56% / 29% framing.
          const pixels = ctx.getImageData(48, 13, 12, 14).data
          let total = 0
          for (let n = 0; n < pixels.length; n += 4)
            total += 0.2126 * pixels[n] + 0.7152 * pixels[n + 1] + 0.0722 * pixels[n + 2]
          return +(total / (pixels.length / 4)).toFixed(2)
        })
        series.push({ ...photo, brightness })
        console.log(
          'Café',
          light,
          'face brightness (0–255)',
          brightness,
          photo.exposure,
          photo.meter,
        )
      }
      await text('Restore camera and viewpoint')
      await ready()
      assert.equal(await poseValue(q, 'look'), look)
      assert.equal(await q('.open-location').innerText(), actor)
      await click('[data-direct=fine]')
      for (const [field, value] of Object.entries(pose))
        assert.equal(await poseValue(q, field), value)
      await click('[data-direct=view]')
      assert.equal(await q('.direct-lens select').inputValue(), 'rf85')
      assert.equal(
        await q('.direct-view button[data-light][aria-pressed=true]').getAttribute('data-light'),
        light,
      )
      for (const [name, value] of Object.entries(camera)) {
        const actual = await q('input[aria-label="' + name + '"]').inputValue()
        assert.equal(Number(actual), Number(value), name + ' in ' + id)
      }
      if (light === lights.at(-1))
        records.push({ id: id + index, actor, controls: pose, camera, ...photo })
    }
    if (series.length) {
      await writeFile(join(base, 'same-camera-lights.json'), JSON.stringify(series, null, 2))
      assert.equal(new Set(series.map((s) => s.composition)).size, 1)
      assert.equal(new Set(series.map((s) => s.pose)).size, 1)
      assert.equal(new Set(series.map((s) => s.brightness)).size, 3)
    }
    console.log(
      'PASS',
      actor,
      'free pose, RF85 at f/2, capture and recall',
      stance,
      hands,
      lights.join('/'),
    )
    await writeFile(join(base, 'free.json'), JSON.stringify(records, null, 2))
    await quickSetups({ q, click, shot }, id)
    console.log('PASS', actor, 'grip, available sitting presets and reverse button')
    await click('.open-location')
  }
  assert.equal(new Set(records.map((r) => r.actor)).size, portraitSites)
}

// Exercise only visible controls in the packaged desktop app. Read suggested
// slider ticks from the displayed scales, never call Studio or apply a demo.
export async function guidedTakes({ w, base, q, click, ready, shot, text }, cards) {
  await click('.language')
  const records = []
  // Deliberately omit the reflector once, keeping the camera and pose on target.
  // The successive correct take uses live targets and earns a guided pass.
  for (const [attempt, card] of [cards[0], ...cards].entries()) {
    const { lesson: id, guide, view } = card
    const i = id - portraitLessons[0]
    const wrongLight = attempt === 0
    // Exercise both locales at each site.
    if (i && i % 2 === 0) await click('.language')
    const language = i % 4 < 2 ? 'zh' : 'en'
    await click('.open-location')
    const row = q('[data-portrait="' + id + '"]')
    const title = await row.locator('.lesson-text b').innerText()
    const place = await row.evaluate(
      (el) =>
        Array.from(el.parentElement.querySelectorAll('h2'))
          .filter(
            (h) =>
              h === el.firstElementChild ||
              h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
          )
          .at(-1).innerText,
    )
    const comparisons = await checkComparisons(w, row, card, shot)
    await row.locator('.lesson-row').click()
    await ready()
    // Retaking a lesson can leave the camera panel open.
    await click('[data-direct=speak]')
    assert.equal(await q('.cue-path [data-passed=true]').count(), 0)
    let choices = 0
    for (let j = 0; j < 3; j++) {
      if (await q('[data-cue=alternative]').count()) {
        choices++
        await click('[data-cue=alternative]')
        await q('.cue-explain:not(.success)').waitFor()
        assert.equal(await q('.cue-path [data-passed=true]').count(), j)
      }
      await click('[data-cue=cue]')
      assert.equal(await q('.cue-path [data-passed=true]').count(), j + 1)
    }
    assert.equal(choices, 1)
    await click('.direct-frame')
    await q('.rotate-shot').waitFor()
    if (
      (await q('.rotate-shot').getAttribute('aria-pressed')) !==
      (await q('.view-intro').getAttribute('data-upright'))
    ) {
      await click('.rotate-shot')
    }
    const plan = await q('.view-intro span').innerText()
    const [, mm, f] = plan.match(/^(\d+) mm · f\/([\d.]+)$/).map(Number)
    assert.equal(mm, view.lens)
    assert.equal(f, view.f)
    assert.equal(await q('.rotate-shot').getAttribute('aria-pressed'), String(view.vertical))
    const lensId = await selectLens(q, mm)
    if (view.light) {
      const goal = q('.direct-view button[data-light][data-goal=true]')
      assert.equal(await goal.getAttribute('data-light'), view.light)
    }
    const light = wrongLight ? 'ambient' : guide.light
    await setLight(q, light)
    const tracks = q('.composition-track')
    if (id === 239) {
      const svg = q('.view-map')
      const box = await svg.boundingBox()
      const angle = tracks.first().locator('input')
      await w.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.82)
      await w.mouse.down()
      await w.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.76, { steps: 7 })
      await w.mouse.up()
      assert.ok(Number(await angle.inputValue()) > 10)
      await q('.alignment-mark').waitFor()
      await shot('align-before')
    }
    for (const track of await tracks.all()) {
      const input = track.locator('input')
      const tick = await track.evaluate((el) => {
        const { min, max, step } = el.querySelector('input')
        const p = parseFloat(el.querySelector('i').style.left) / 100
        const n = +min + Math.round((p * (max - min)) / step) * step
        return String(+n.toFixed(3))
      })
      await input.fill(tick)
    }
    const camera = await q('.composition-track input').evaluateAll((inputs) =>
      inputs.map((input) => Number(input.value)),
    )
    assert.equal(camera[0], view.bearing)
    assert.ok(Math.abs(camera[1] - view.height) <= 0.00501, 'Height in ' + id)
    const expected = {
      light,
      focusTarget: guide.focusTarget,
      stance: card.pose.stance,
      hands: card.pose.hands,
    }
    if (wrongLight) {
      assert.equal(guide.light, 'reflector')
      assert.equal(await q('.ready-shot').count(), 0)
      await click('.shutter')
      const points = Number(await q('.score-head b').innerText())
      assert.ok(points < 80)
      assert.equal(await q('.grade:not(.pass)').count(), 1)
      await shot('missing-reflector')
      const photo = await readPhoto({ w, q }, mm, f, expected)
      await writeFile(
        join(base, 'missing-reflector.json'),
        JSON.stringify({ id, points, camera, ...photo }, null, 2),
      )
      console.log('PASS', id, 'wrong light alone requires a retake', points)
      await text('再练一次')
      await ready()
      continue
    }
    const prop = q('.edge-meter [data-cut]')
    assert.equal(await prop.count(), guide.prop ? 1 : 0, 'Visible prop in ' + id)
    if (guide.prop) {
      assert.equal(await prop.getAttribute('data-cut'), 'false')
      assert.ok((await prop.innerText()).includes(guide.prop[language]))
    }
    const readySignal = await q('.ready-shot').count()
    if (!readySignal) console.log(id, (await q('.direct-view').innerText()).slice(-400))
    await q('.ready-shot').waitFor({ timeout: 4200 })
    if ([218, 226, 230, 239].includes(id)) {
      await q('.line-up.success').waitFor()
      await q('.line-up').scrollIntoViewIfNeeded()
      await shot('aligned-' + id)
    }
    if ([217, 225, 233, 234, 235, 236, 244, 246, 254, 264].includes(id) || lensId === 'rf85')
      await shot('manual-' + id)
    await click('.shutter')
    const score = q('.score-head b')
    await score.waitFor()
    const points = Number(await score.innerText())
    assert.equal(points, 100)
    assert.equal(await q('.grade:not(.pass)').count(), 0)
    assert.match(await q('.score-desc').first().innerText(), /引导练习|Guided/)
    if (i % 4 === 3 || guide.seat || guide.focusTarget === 'head') await shot('graded-' + id)
    const photo = await readPhoto({ w, q }, mm, f, expected)
    assert.ok(photo.composition.includes(camera[1].toFixed(2) + ' m'))
    assert.ok(photo.composition.includes(camera[2].toFixed(2) + ' m'))
    records.push({ id, place, title, points, language, lensId, comparisons, camera, ...photo })
    console.log(
      'PASS',
      id,
      place,
      title,
      points,
      'guided',
      photo.light,
      photo.focusTarget,
      photo.stance,
      photo.hands,
      photo.settings.join(' '),
      photo.exposure,
      photo.meter,
      photo.composition,
    )
    await writeFile(join(base, 'guided.json'), JSON.stringify(records, null, 2))
    await text(language === 'zh' ? '再练一次' : 'Retake')
    await ready()
  }
  await click('.open-location')
  assert.equal(
    await q('[data-chapter="27"] small').innerText(),
    portraitLessons.length + '/' + portraitLessons.length,
  )
  const scores = await q('[data-portrait] .row-score.pass').allInnerTexts()
  assert.equal(scores.length, portraitLessons.length)
  for (const score of scores) assert.match(score.trim(), /^Guided 100 pts$/)
  assert.equal(records.filter((r) => r.lensId === 'rf85').length, 6)
  console.log(
    'PASS',
    records.length * comparisonSteps,
    'comparison pairs and all guided scores in Courses',
  )
  await shot('all-lessons')
  await freeTakes({ w, base, q, click, ready, shot, text })
}
