import { mkdir, writeFile } from 'node:fs/promises'
import { withRenderer } from '../render/renderer.mjs'
const dir = 'test-results/portraits'
const args = process.argv.slice(2)
const requested = args.filter((arg) => !arg.startsWith('--'))
await mkdir(dir, { recursive: true })
await withRenderer('courses/verify-lessons', async ({ page, errors }) => {
  const ids = await page.evaluate(async (requested) => {
    const { lessons } = await import('/src/courses/index.ts')
    const { Studio } = await import('/src/studio/Studio.ts')
    const studio = new Studio(document.createElement('canvas'))
    studio.active = false
    window.rig = studio
    return lessons
      .filter(
        (l) =>
          l.look !== undefined &&
          (!requested.length || requested.includes(l.scene) || requested.includes(String(l.id))),
      )
      .map((l) => l.id)
  }, requested)
  const report = []
  for (const number of ids) {
    const { data, alternate, ...info } = await page.evaluate(async (id) => {
      const { lessons, scoreLesson } = await import('/src/courses/index.ts')
      const { setup } = await import('/src/studio/Studio.ts')
      const { alternatives } = await import('/src/portrait/direction/alternatives.ts')
      const { stories } = await import('/src/portrait/stories/index.ts')
      const { lensForFocalLength } = await import('/src/camera/index.ts')
      const s = window.rig
      const lesson = lessons[id - 1]
      const key = lesson.scene
      await s.load(key, setup(key, lesson))
      if (!s.ready) throw Error('load failed ' + key)
      const scores = [scoreLesson(lesson, s.frame).score]
      for (let j = 1; j <= 3; j++) {
        s.say(j)
        scores.push(scoreLesson(lesson, s.frame).score)
      }
      const old = JSON.stringify(s.frame.direction)
      const result = await s.reference(setup(key, lesson, true))
      if (JSON.stringify(s.frame.direction) !== old)
        throw Error('Reference changed directing state ' + id)
      const { frame } = result
      const { view } = stories[key].looks[lesson.look]
      if (
        frame.state.lens !== lensForFocalLength(view.lens) ||
        frame.settings.focalLengthMm !== view.lens ||
        frame.settings.aperture !== view.f
      )
        throw Error('The captured lens or aperture differs from the lesson in ' + id)
      if (Math.abs(frame.settings.focusDistanceM - frame.direction.focusPlaneM) > 1e-4)
        throw Error('Focus differs from the visible target in ' + id)
      const grade = scoreLesson(lesson, frame)
      const checks = grade.grades
        .filter((g) => !g.passed)
        .map((g) => g.label.en + ' ' + g.actual.en)
      const photo = await createImageBitmap(result.image)
      const wh = [photo.width, photo.height]
      photo.close()
      const data = await new Promise((resolve) => {
        const r = new FileReader()
        r.onload = () => resolve(r.result)
        r.readAsDataURL(result.image)
      })
      const other = setup(key, lesson, true)
      other.direction = {
        ...other.direction,
        step: 0,
        model: { ...other.direction.model, ...alternatives[key][lesson.look].pose },
      }
      const switched = await s.reference(other)
      if (scoreLesson(lesson, switched.frame).passed)
        throw Error('Free variation bypassed the conversation in ' + id)
      if (!!switched.frame.eyeTarget === switched.frame.direction.headFocus)
        throw Error('Incorrect portrait target in ' + id)
      return {
        data,
        alternate: switched.thumb,
        id,
        scene: key,
        wh,
        scores,
        grade: grade.score,
        checks,
        details: frame.direction,
        x: frame.x,
        y: frame.y,
        eye: frame.eyeTarget,
        focus: frame.settings.focusDistanceM,
        dof: frame.settings.dof,
        lens: frame.state.lens,
        focal: frame.settings.focalLengthMm,
        aperture: frame.settings.aperture,
        shutter: frame.settings.shutterSeconds,
        iso: frame.settings.iso,
        light: result.histogram.meanLuminance,
      }
    }, number)
    const bytes = Buffer.from(data.split(',')[1], 'base64')
    await writeFile(dir + '/' + number + '.jpg', bytes)
    await writeFile(
      dir + '/' + number + '-variation.jpg',
      Buffer.from(alternate.split(',')[1], 'base64'),
    )
    if (args.includes('--write')) await writeFile('public/examples/' + number + '.jpg', bytes)
    console.log(
      [
        number,
        info.scene,
        info.grade,
        info.scores.join('/'),
        info.eye,
        info.checks.join(' '),
        info.details.top.toFixed(3),
        info.details.footroom.toFixed(2),
        info.details.handMargin.toFixed(2),
      ].join(' '),
    )
    if (info.grade !== 100 || info.scores[2] >= 80 || !!info.eye === info.details.headFocus)
      errors.push('Check ' + number + ': ' + info.checks.join(', '))
    report.push(info)
  }
  await writeFile(dir + '/shots.json', JSON.stringify(report, null, 2))
  await page.evaluate(() => window.rig.dispose())
})
