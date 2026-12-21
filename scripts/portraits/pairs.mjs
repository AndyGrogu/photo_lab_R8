import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { withRenderer } from '../render/renderer.mjs'

// Each gesture pair uses a locked tripod and a matching lens. In the last
// pair, stay on the same arc and pan back to the same place in the picture.
const args = process.argv.slice(2)
const publish = args.includes('--write')
const dir = publish ? 'public/direction' : 'test-results/pairs'
await mkdir(dir, { recursive: true })
await withRenderer('courses/verify-lessons', async ({ page, errors }) => {
  const numbers = await page.evaluate(
    async (requested) => {
      const { lessons } = await import('/src/courses/index.ts')
      const { Studio } = await import('/src/studio/Studio.ts')
      const studio = new Studio(document.createElement('canvas'))
      studio.active = false
      window.tripod = studio
      return lessons
        .filter(
          (l) =>
            l.look !== undefined &&
            (!requested.length || requested.includes(l.scene) || requested.includes(String(l.id))),
        )
        .map((l) => l.id)
    },
    args.filter((a) => !a.startsWith('--')),
  )
  for (const number of numbers) {
    const { pictures, warnings, frames } = await page.evaluate(async (id) => {
      const { lessons } = await import('/src/courses/index.ts')
      const { setup } = await import('/src/studio/Studio.ts')
      const { stories } = await import('/src/portrait/stories/index.ts')
      const { cuePose } = await import('/src/portrait/direction/coaching.ts')
      const { placeCamera, planPosition, pairHorizontal } =
        await import('/src/portrait/scene/framing.ts')
      const { lensForFocalLength, updateCamera } = await import('/src/camera/index.ts')
      const s = window.tripod
      const l = lessons[id - 1]
      const key = l.scene
      const look = stories[key].looks[l.look]
      const { pose, view } = look
      const initial = setup(key, l, true)
      await s.load(key, initial)
      const pictures = {}
      const warnings = []
      const station = planPosition(key, view, pose.stance)
      for (const [i, crop] of ['full', 'threeQuarter', 'close'].entries()) {
        const wide = pairHorizontal(key, look, i)
        const sand = ['sand', 'recline'].includes(pose.stance) && i < 2
        const position = planPosition(
          key,
          {
            ...view,
            vertical: !wide,
            bearing: i === 2 && pose.body < -100 ? -45 : view.bearing,
            crop: sand ? 'full' : crop,
            lens: 55,
            height:
              pose.stance === 'chair'
                ? [0.83, 1, 1.12][i]
                : ['sand', 'recline'].includes(pose.stance)
                  ? [0.67, 0.7, 0.76][i]
                  : [1.07, 1.32, 1.56][i],
          },
          pose.stance,
        )
        const state = updateCamera(initial.state, {
          lens: lensForFocalLength(55),
          focalLengthMm: 55,
          aperture: 5.6,
        })
        const camera = placeCamera(position)
        const at = (step) => ({
          ...initial,
          state,
          pose: camera,
          vertical: !wide,
          direction: { ...initial.direction, step, model: cuePose(pose, step) },
        })
        const after = await s.reference({
          ...at(i + 1),
          point: sand
            ? { x: view.eyeX, y: pose.stance === 'sand' ? 0.218 : 0.25 }
            : { x: wide ? 0.59 : 0.5, y: [0.165, 0.21, key === 'palace-snow' ? 0.44 : 0.366][i] },
        })
        const beforeSetup = at(i)
        delete beforeSetup.point
        beforeSetup.pose = after.frame.pose
        const before = await s.reference(beforeSetup)
        for (const [which, pic] of [
          ['a', before],
          ['b', after],
        ]) {
          const p = pic.frame.direction
          const armEdge = Math.min(p.elbowMargin, p.wristMargin, p.handMargin)
          if (
            !!pic.frame.eyeTarget === p.headFocus ||
            (i === 1 && p.propMargin !== undefined && p.propMargin < 0.008) ||
            p.top < 0 ||
            (i === 0 && p.footroom < 0) ||
            (i <= 1 && armEdge < 0.012) ||
            p.chin > 0.985
          ) {
            warnings.push([
              i,
              which,
              p.top,
              p.footroom,
              armEdge,
              p.chin,
              pic.frame.eyeTarget,
              p.propMargin,
            ])
          }
          pictures[i + which] = pic.thumb
        }
      }
      const bearing = view.bearing >= 0 ? view.bearing - 24 : view.bearing + 24
      const before = await s.reference({ ...initial, pose: placeCamera({ ...station, bearing }) })
      pictures['3a'] = before.thumb
      // The two light studies use the same M exposure. Read it once at the
      // suggested position and keep both focus target and camera unchanged.
      s.apply({ ...initial, direction: { ...initial.direction, light: 'back' } })
      const { iso, shutterSeconds } = s.frame.settings
      const manual = updateCamera(initial.state, { mode: 'M', iso, shutterSeconds })
      const frames = []
      for (const light of ['back', 'reflector']) {
        const shot = await s.reference({
          ...initial,
          state: manual,
          direction: { ...initial.direction, light },
        })
        pictures[light === 'back' ? '4a' : '4b'] = shot.thumb
        const { settings: k, pose, cameraTime } = shot.frame
        frames.push([
          pose,
          k.focalLengthMm,
          k.aperture,
          k.shutterSeconds,
          k.iso,
          k.focusDistanceM,
          cameraTime,
        ])
      }
      return { pictures, warnings, frames }
    }, number)
    assert.deepEqual(frames[0], frames[1], 'Light pair has different camera settings at ' + number)
    assert.notEqual(pictures['4a'], pictures['4b'], 'Missing reflector effect at ' + number)
    await Promise.all(
      Object.entries(pictures).map(([key, data]) =>
        writeFile(
          dir + '/' + number + '-' + key + '.jpg',
          Buffer.from(data.split(',')[1], 'base64'),
        ),
      ),
    )
    if (warnings.length) errors.push('Check crops in ' + number + ' ' + JSON.stringify(warnings))
    console.log(number, Object.keys(pictures).length, 'frames', warnings.length ? 'inspect' : 'OK')
  }
  await page.evaluate(() => window.tripod.dispose())
})
