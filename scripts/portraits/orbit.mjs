// Shoot both sides of the set with the application camera. Compare fill
// using one fixed exposure and a sample region anchored to the eyes.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { withRenderer } from '../render/renderer.mjs'
const here = 'test-results/portrait-orbit'
await mkdir(here, { recursive: true })
const report = []
const selected = process.argv.slice(2)
await withRenderer('courses/verify-lessons', async ({ page }) => {
  const sites = await page.evaluate(async () => {
    const { locations } = await import('/src/portrait/types.ts')
    const { Studio } = await import('/src/studio/Studio.ts')
    const s = (window.camera = new Studio(document.createElement('canvas')))
    s.active = false
    return locations
  })
  for (const site of sites) {
    if (selected.length && !selected.includes(site)) continue
    const { photos, ...row } = await page.evaluate(async (site) => {
      const { setup } = await import('/src/studio/Studio.ts')
      const { waiting } = await import('/src/portrait/types.ts')
      const { stories } = await import('/src/portrait/stories/index.ts')
      const { lessons, scoreLesson } = await import('/src/courses/index.ts')
      const { offsetAngle } = await import('/src/portrait/session.ts')
      const s = window.camera
      const task = lessons.find(
        (l) =>
          l.scene === site &&
          l.look !== undefined &&
          stories[site].looks[l.look].pose.hands === 'hold',
      )
      const demo = setup(site, task, true)
      await s.load(site, demo)
      s.apply(demo)
      const photos = {}
      function focus() {
        s.focus.prefocused = true
        s.acquireFocus()
      }
      async function expose(name, width) {
        focus()
        const { x, y, direction: d, settings: k, eyeTarget } = s.frame
        const image = await s.sensor.capture(s.frame, width)
        const bmp = await createImageBitmap(image.image)
        const canvas = document.createElement('canvas')
        canvas.width = bmp.width
        canvas.height = bmp.height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(bmp, 0, 0)
        bmp.close()
        const mean = (cx, cy, w, h) => {
          const field = ctx.getImageData(Math.round(cx - w / 2), Math.round(cy - h / 2), w, h).data
          let light = 0
          for (let i = 0; i < field.length; i += 4)
            light += 0.2126 * field[i] + 0.7152 * field[i + 1] + 0.0722 * field[i + 2]
          return light / (w * h)
        }
        photos[name] = canvas.toDataURL('image/jpeg', 0.94)
        const depth = s.sensor.depthAt({ x, y })
        const scale = canvas.height / d.span
        return {
          name,
          headFocus: d.headFocus,
          eyeTarget,
          obstructed: d.obstructed,
          angle: Math.abs(offsetAngle(s.keyBearing, d.bearing)),
          target: d.focusPlaneM,
          focus: k.focusDistanceM,
          depth,
          shot: [k.focalLengthMm, k.aperture, k.shutterSeconds, k.iso],
          pose: s.frame.pose,
          face: mean(
            x * width,
            y * canvas.height + 0.017 * scale,
            Math.round(0.061 * scale),
            Math.round(0.055 * scale),
          ),
          background: mean(width * 0.07, canvas.height * 0.12, 40, 40),
        }
      }
      focus()
      const propMargin = s.frame.direction.propMargin
      const grade = scoreLesson(task, s.frame).score
      const hold = await expose('grip', demo.vertical ? 590 : 885)
      let pole
      if (site === 'beidaihe') {
        s.set({ lens: 'standard', focalLengthMm: 70, aperture: 4 })
        s.compose({ height: 1.3, radius: 7, bearing: -138 }, { x: 0.5, y: 0.3 })
        const blocked = await expose('post', 600)
        const passed = scoreLesson(task, s.frame).passed
        s.compose({ bearing: -124 }, { x: 0.5, y: 0.3 })
        const clear = await expose('clear', 600)
        pole = { blocked, clear, passed }
      }
      const bearings = []
      s.apply({
        ...demo,
        vertical: false,
        direction: { ...demo.direction, model: waiting, light: 'ambient' },
      })
      s.set({ lens: 'standard', focalLengthMm: 32, aperture: 5.6 })
      for (const bearing of [0, 45, 90, 135, 180, -135, -90, -45]) {
        s.compose({ height: 1.28, radius: 2.98, bearing }, { x: 0.5, y: 0.23 })
        bearings.push(await expose(String(bearing), 600))
      }
      s.set({ focalLengthMm: 65, aperture: 4 })
      s.compose({ height: 1.53, radius: 2.15, bearing: 0 }, { x: 0.5, y: 0.34 })
      s.setPortraitLight('back')
      focus()
      const { iso, shutterSeconds } = s.frame.settings
      s.set({ mode: 'M', iso, shutterSeconds })
      const back = await expose('key', 1080)
      s.setPortraitLight('reflector')
      const fill = await expose('fill', 1080)
      s.setPortraitLight('back')
      const again = await expose('repeat', 1080)
      return {
        site,
        lesson: task.id,
        grade,
        hold,
        propMargin,
        bearings,
        back,
        fill,
        again,
        pole,
        photos,
      }
    }, site)
    for (const [name, data] of Object.entries(photos))
      await writeFile(
        join(here, site + '-' + name + '.jpg'),
        Buffer.from(data.split(',')[1], 'base64'),
      )
    console.log(
      site,
      row.grade,
      'edge',
      row.propMargin.toFixed(3),
      'light',
      row.back.angle.toFixed(1),
      row.back.face.toFixed(1),
      row.fill.face.toFixed(1),
      row.again.face.toFixed(1),
      'bg',
      (row.fill.background - row.back.background).toFixed(1),
      'max depth delta',
      Math.max(...row.bearings.map((v) => Math.abs(v.target - v.depth))).toFixed(3),
    )
    report.push(row)
  }
  await page.evaluate(() => window.camera.dispose())
})
await writeFile(join(here, 'orbit.json'), JSON.stringify(report, null, 2))
for (const { site, bearings, hold, propMargin, grade, back, fill, again, pole } of report) {
  if (pole) {
    const { blocked, clear, passed } = pole
    console.log(
      site,
      'post',
      blocked.obstructed,
      blocked.focus,
      blocked.depth,
      'clear',
      clear.obstructed,
      clear.focus,
      clear.depth,
    )
    assert.equal(blocked.obstructed, true)
    assert.equal(blocked.eyeTarget, null)
    assert.equal(passed, false)
    assert.ok(Math.abs(blocked.focus - blocked.depth) < 0.001)
    assert.ok(blocked.focus < blocked.target - 0.5)
    assert.equal(clear.obstructed, false)
    assert.ok(Math.abs(clear.focus - clear.target) < 0.0001)
  }
  for (const r of [hold, ...bearings, back, fill, again]) {
    assert.equal(r.obstructed, false, site + ' ' + r.name + ' obstruction')
    assert.notEqual(r.headFocus, !!r.eyeTarget, site + ' ' + r.name + ' visible target')
    assert.ok(Math.abs(r.focus - r.target) < 0.0001, site + ' ' + r.name + ' focus')
    assert.ok(Math.abs(r.target - r.depth) < 0.2, site + ' ' + r.name + ' obstructed view')
  }
  assert.deepEqual(
    bearings.filter((v) => v.headFocus).map((v) => v.name),
    ['135', '180', '-135'],
  )
  assert.equal(grade, 100, site + ' held prop')
  assert.ok(propMargin >= 0.008, site + ' clipped prop')
  assert.deepEqual(back.pose, fill.pose)
  assert.deepEqual(back.shot, fill.shot)
  assert.ok(fill.face > back.face + 5, site + ' no visible fill')
  assert.ok(Math.abs(again.face - back.face) < 0.5, site + ' changed on repeat')
}
console.log(
  'PASS',
  report.length,
  'sets, eight bearings per set, handheld framing and repeatable reflector tests',
)
