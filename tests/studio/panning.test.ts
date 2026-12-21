import { describe, it, expect } from 'vitest'
import { PerspectiveCamera, Vector3, Quaternion } from 'three'
import { computeFrame, preset, freshFocus, viewpoint } from '../../src/studio/frame'
import { movingTarget, PanMotion } from '../../src/studio/panning'
import { SCENES } from '../../src/world/catalog'
import { periodSeconds, PENDULUM_RIG } from '../../src/world/labs/pendulum'
import { observations } from '../../src/studio/analysis'
import { EMPTY_HISTOGRAM } from '../../src/optics/histogram'
import { scoreLesson, lessons } from '../../src/courses'

const race = SCENES.race
const camera = new PerspectiveCamera()
const subject = new Vector3(0, race.height, -race.subjectDistanceM)
const setup = preset(race, { mode: 'SCN', scn: 'panning', afArea: 'zone1', focalLengthMm: 100 })
const frame = (manual?: number) =>
  computeFrame(camera, setup, race, viewpoint(race), subject, 0, freshFocus(), null, {
    manualRate: manual,
  })

describe('Panning with the moving subject', () => {
  it('matches the observed direction of a pendulum on both halves of a swing', () => {
    const target = (t: number) => movingTarget(SCENES.pendulum, new Quaternion(), t, 1 / 60, 3, 0)
    expect(target(0).rate).toBeGreaterThan(0)
    expect(target(periodSeconds(PENDULUM_RIG) / 2).rate).toBeCloseTo(-target(0).rate)
  })
  it('uses angular velocity across the image, including off-axis motion', () => {
    const m = movingTarget(race, new Quaternion(), 0, 1 / 30, 22, 0.5)
    expect(m.rate).toBeCloseTo(18 / 22 / 1.25)
    expect(movingTarget(race, new Quaternion(), 0, 1 / 30, 11, 0).rate).toBeCloseTo(18 / 11)
  })
  it('measures hand motion in scene time and returns to a fixed view after stopping', () => {
    const motion = new PanMotion()
    for (let t = 1000; t <= 1600; t += 20) motion.turn(0.004, t, 0.2)
    expect(motion.current(1610)).toBeCloseTo(1)
    expect(motion.current(1800)).toBe(0)
    const regular = motion.arrow(1, false, 2000)
    expect(motion.arrow(-1, true, 2020)).toBeCloseTo(-regular / 2)
    motion.reset()
    expect(motion.current(2100)).toBe(0)
  })
  it('reduces subject blur for a match, doubles it for the opposite pan and grades the result', () => {
    const locked = frame(0),
      assisted = frame(),
      match = frame(18 / 22),
      wrong = frame(-18 / 22)
    expect(assisted.manualPan).toBe(false)
    expect(locked.manualPan).toBe(true)
    expect(locked.motionPx).toBeGreaterThan(35)
    expect(match.motionPx).toBeCloseTo(0)
    expect(wrong.motionPx).toBeCloseTo(2 * locked.motionPx)
    const practice = lessons[87]!
    expect(scoreLesson(practice, match).score).toBe(100)
    expect(scoreLesson(practice, wrong).passed).toBe(false)
    expect(
      observations({ frame: wrong, histogram: EMPTY_HISTOGRAM }).some((t) =>
        t.detail.en.includes('against the subject'),
      ),
    ).toBe(true)
  })
})
