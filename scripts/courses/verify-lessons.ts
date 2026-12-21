import { experiments, stageLesson } from '../../src/courses/experiments'
import { lessons, scoreLesson, type Lesson } from '../../src/courses'
import { Studio, setup } from '../../src/studio/Studio'
import { MovieTake } from '../../src/studio/take'
import { Release } from '../../src/studio/release'
import type { SceneId } from '../../src/world/types'
import { isPortrait } from '../../src/portrait/catalog'
import { fromBehind } from '../../src/portrait/session'
import { planPosition } from '../../src/portrait/scene/framing'
import { stories } from '../../src/portrait/stories'

const studio = new Studio(document.createElement('canvas'))
studio.active = false

export const scenes = [...new Set(lessons.map((lesson) => lesson.scene))]

/** Exercise the real shutter sequence. A reference photograph only shows frame one. */
async function verifyBracket(lesson: Lesson, errors: string[]) {
  const exposures: { offset: number; actual: number; luma: number }[] = []
  const sequence = studio.brackets
  const presses = studio.state.drive === 'single' ? sequence.length : 1
  for (let i = 0; i < presses; i++) {
    await new Promise<void>((resolve, reject) => {
      const release = new Release(studio, {
        async save({ frame, histogram }) {
          const offset = frame.bracketEV
          if (offset !== sequence[exposures.length] || scoreLesson(lesson, frame).score !== 100)
            errors.push('Bracket off target at ' + offset + ' EV')
          exposures.push({ offset, actual: frame.exposureStops, luma: histogram.meanLuminance })
          return { id: exposures.length, video: false }
        },
        review() {
          resolve()
        },
        display: studio.notify,
        failed: reject,
      })
      release.down()
      release.up()
    })
    if (studio.half || studio.frame.bracketEV !== sequence[exposures.length % sequence.length])
      errors.push('Release failed to refresh the next exposure')
  }
  if (exposures.length !== sequence.length) errors.push('Incomplete AEB sequence')
  if (studio.bracketIndex !== 0) errors.push('AEB did not return to the first frame')
  const ascending = [...exposures].sort((a, b) => a.offset - b.offset)
  for (let i = 1; i < ascending.length; i++) {
    if (ascending[i]!.luma <= ascending[i - 1]!.luma)
      errors.push('Bracket brightness did not increase')
  }
  return exposures
}

/** The same encoder and pose interpolation as a manual recording, on a fixed clock. */
async function recordExample(lesson: Lesson) {
  const take = new MovieTake(studio.frame, 960, studio.movieRate, 0)
  const seconds = lesson.movie!.seconds
  const start = studio.seconds
  for (let tick = 1; tick < seconds * 60; tick++) {
    studio.seconds = start + tick / 60
    studio.play(false)
    take.sample(studio.frame, (tick * 1000) / 60)
  }
  studio.seconds = start + seconds
  studio.play(false)
  take.stop(studio.frame, seconds * 1000)
  const blob = await studio.developMovie(take, () => true)
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob!)
  })
  const video = document.createElement('video')
  video.src = data
  await new Promise<void>((resolve, reject) => {
    video.onloadeddata = () => resolve()
    video.onerror = () => reject(new Error('Bad clip for lesson ' + lesson.id))
  })
  if (
    video.videoWidth !== 960 ||
    video.videoHeight !== 540 ||
    Math.abs(video.duration - take.duration) > 0.05
  )
    throw new Error('Incorrect dimensions or duration for lesson ' + lesson.id)
  return { data, fps: take.fps, duration: take.duration, frames: take.count }
}

/** Exercise the same world, metering, pose and focus path as the actual lesson panel. */
export async function verifyScene(id: SceneId, render: boolean) {
  await studio.load(id)
  if (!studio.ready) throw new Error('Scene load failed: ' + id)
  const rows = []
  for (const lesson of lessons.filter((l) => l.scene === id)) {
    studio.apply(setup(id, lesson))
    const initial = scoreLesson(lesson, studio.frame)
    const demo = setup(id, lesson, true)
    const before = studio.scene.lighting
    const lightBefore = studio.direction?.light
    const trial = experiments[lesson.id] && stageLesson(lesson)
    const reference = render && trial ? await studio.reference(setup(id, trial, true)) : undefined
    const photo = render ? await studio.reference(demo) : undefined
    if (studio.scene.lighting !== before || studio.direction?.light !== lightBefore)
      throw new Error('Example changed practice lighting in ' + lesson.id)
    studio.apply(demo)
    studio.startHalf()
    const { frame } = studio
    const result = scoreLesson(lesson, frame, lesson.movie?.seconds)
    const errors = result.grades
      .filter((g) => !g.passed)
      .map((g) => g.label.en + ' → ' + g.actual.en)
    if (trial && reference) {
      const a = scoreLesson(trial, reference.frame)
      const b = scoreLesson(stageLesson(lesson, reference.frame), frame)
      for (const [name, grades] of [
        ['A', a.grades],
        ['B', b.grades],
      ] as const)
        for (const grade of grades)
          if (!grade.passed) errors.push(name + ' ' + grade.label.en + ' → ' + grade.actual.en)
    }
    if (initial.passed) errors.push('Start preset already passes')
    if (frame.tooClose) errors.push('Closer than minimum focus')
    if (photo && scoreLesson(lesson, photo.frame).score !== 100)
      errors.push('Reference capture differs')
    const exposed = photo?.frame ?? frame
    const d = exposed.direction
    const portrait = d && {
      light: d.light,
      stance: d.model.stance,
      hands: d.model.hands,
      body: d.model.body,
      face: d.model.face,
      vertical: d.vertical,
      height: d.height,
      radius: d.radius,
      bearing: d.bearing,
      propMargin: d.propMargin,
      focusTarget: d.headFocus ? 'head' : 'eye',
      focusPlaneM: d.focusPlaneM,
      planeErrorM: Math.abs(exposed.settings.focusDistanceM - d.focusPlaneM),
    }
    if (lesson.look !== undefined) {
      if (!isPortrait(id) || !d || !portrait) throw new Error('Missing portrait in ' + lesson.id)
      const { view, pose } = stories[id].looks[lesson.look]!
      const expected = planPosition(id, view, pose.stance)
      const rear = fromBehind(pose.face, view.bearing)
      if (d.light !== (view.light ?? 'ambient')) errors.push('Portrait light differs from the plan')
      if (
        pose.hands === 'hold'
          ? !(d.propMargin !== undefined && d.propMargin >= 0.008)
          : d.propMargin !== undefined
      )
        errors.push('Missing, clipped or unexpected prop')
      if (
        d.model.stance !== pose.stance ||
        d.model.hands !== pose.hands ||
        d.model.body !== pose.body ||
        d.model.face !== pose.face ||
        d.model.expression !== pose.expression ||
        d.model.gaze !== pose.gaze
      )
        errors.push('Portrait pose differs from the plan')
      if (
        d.vertical !== view.vertical ||
        Math.abs(d.bearing - expected.bearing) > 0.01 ||
        Math.abs(d.radius - expected.radius) > 0.001 ||
        Math.abs(d.height - expected.height) > 0.001
      )
        errors.push('Portrait viewpoint differs from the plan')
      if (rear !== d.headFocus || (rear ? exposed.eyeTarget !== null : !exposed.eyeTarget))
        errors.push('Incorrect AF target for this portrait')
      const { lens, focalLengthMm, aperture } = exposed.settings
      if (
        lens !== lesson.demo.lens ||
        focalLengthMm !== lesson.demo.focalLengthMm ||
        aperture !== lesson.demo.aperture
      )
        errors.push('Portrait lens, focal length or aperture differs from the plan')
      if (!(portrait.focusPlaneM > 0 && portrait.planeErrorM < 0.0001))
        errors.push('Focus missed the ' + (rear ? 'back of the head' : 'near eye'))
    }
    const luma = photo?.histogram.meanLuminance
    if (luma !== undefined && (luma < 0.01 || luma > 0.99))
      errors.push('Near-empty reference image')
    const bracket =
      render && studio.brackets.length > 1 ? await verifyBracket(lesson, errors) : undefined
    const movie = render && lesson.movie ? await recordExample(lesson) : undefined
    studio.endHalf()
    if (lesson.id === 115 || lesson.id === 116) {
      // Both lessons traverse the same 12 m crossing. A held half-press must
      // keep the old distance for One-Shot and update it for Servo.
      studio.apply({ ...demo, seconds: 0 })
      studio.startHalf()
      const lockedAt = studio.frame.settings.focusDistanceM
      studio.seconds = 0.45
      studio.play(false)
      const after = studio.frame
      const expected = lesson.id === 115 ? lockedAt : after.subjectDistanceM
      if (
        lockedAt - after.subjectDistanceM < 1 ||
        Math.abs(after.settings.focusDistanceM - expected) > 0.02
      )
        errors.push('Focus did not respond to the approach as expected')
      studio.endHalf()
    }
    rows.push({
      lesson: lesson.id,
      score: result.score,
      initial: initial.score,
      errors,
      x: frame.x,
      y: frame.y,
      distance: frame.subjectDistanceM,
      approach: frame.approachMps,
      focusError: Math.abs(frame.settings.focusDistanceM - frame.subjectDistanceM),
      portrait,
      exposure: exposed.exposureStops,
      motion: frame.motionPx,
      // Preserve the values used by the rendered photo, including automatic
      // controls and the first AEB offset, for the offline field guide.
      movie: photo?.frame.movie,
      clip: movie?.data,
      video: movie && { frames: movie.frames, duration: movie.duration, fps: movie.fps },
      settings: photo?.frame.settings,
      meter: photo?.frame.meter,
      lighting: photo?.frame.lighting,
      bracketEV: photo?.frame.bracketEV,
      bracket,
      luma,
      reference: reference?.thumb,
      preview: photo?.thumb,
    })
  }
  return rows
}

export function dispose() {
  studio.dispose()
}
