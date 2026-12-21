import { describe, expect, test } from 'vitest'
import { lessons, scoreLesson } from '../../src/courses'
import { backgroundBlurPx } from '../../src/optics/optics'
import { FULL_FRAME } from '../../src/optics/types'
import { assessPortrait } from '../../src/portrait/direction/coaching'
import { notice } from '../../src/portrait/direction/observe'
import { setup } from '../../src/studio/Studio'
import { shoot } from '../courses/lessonFrame'

const portraits = lessons.filter((lesson) => lesson.chapter === 27)
const primes = portraits.filter((lesson) => lesson.demo.lens === 'rf85')

describe('Portrait viewpoints and the RF85mm', () => {
  test('the standard zoom is the starting point, including the six lens-change exercises', () => {
    expect(primes.map(({ id }) => id)).toEqual([250, 252, 255, 256, 260, 263])
    for (const lesson of portraits) {
      expect(setup(lesson.scene, lesson).state).toMatchObject({
        lens: 'standard',
        aperture: 4,
        focalLengthMm: 36,
      })
    }
  })

  test.each(primes)(
    'lesson $id distinguishes camera distance from focus on the near eye',
    (lesson) => {
      const { direction, settings } = shoot(lesson)
      const cameraDistance = Math.round(direction!.radius * 10) / 10
      for (const text of [lesson.concept.zh, lesson.concept.en]) {
        expect(text).toContain(cameraDistance + ' m')
      }
      expect(settings.focusDistanceM).toBeCloseTo(direction!.focusPlaneM, 4)
      expect(settings.focusDistanceM).toBeLessThan(direction!.radius)
    },
  )

  test.each(primes)(
    'lesson $id requires the requested lens and aperture independently',
    (lesson) => {
      const frame = shoot(lesson)
      expect(frame.settings).toMatchObject({
        lens: 'rf85',
        focalLengthMm: 85,
        aperture: lesson.demo.aperture,
      })
      expect(frame.eyeTarget).toBeTruthy()
      expect(scoreLesson(lesson, frame).score).toBe(100)
      const wrongLens = shoot({
        ...lesson,
        demo: { ...lesson.demo, lens: 'standard', focalLengthMm: 70 },
      })
      const wrongAperture = shoot({
        ...lesson,
        demo: { ...lesson.demo, aperture: frame.settings.aperture === 2 ? 2.2 : 2 },
      })
      for (const [field, candidate] of [
        ['lens', wrongLens],
        ['aperture', wrongAperture],
      ] as const) {
        const idx = lesson.goals.findIndex(
          (goal) => goal.type === 'control' && goal.field === field,
        )
        const result = scoreLesson(lesson, candidate)
        expect(result.grades[idx]?.passed).toBe(false)
        expect(result.passed).toBe(false)
      }
    },
  )

  test('the orchard pair keeps the same viewpoint and shows deeper focus at f/5.6', () => {
    const lesson = lessons[249]!
    const open = shoot(lesson)
    const samePose = shoot({ ...lesson, demo: { ...lesson.demo, aperture: 5.6 } })
    expect(samePose.settings.focusDistanceM).toBeCloseTo(open.settings.focusDistanceM, 6)
    expect(samePose.pose).toEqual(open.pose)
    const stopped = shoot(lessons[251]!)
    expect([open.settings.aperture, stopped.settings.aperture]).toEqual([2, 5.6])
    for (const axis of ['x', 'y', 'z'] as const) {
      expect(stopped.pose[axis]).toBeCloseTo(open.pose[axis], 6)
    }
    expect(stopped.x).toBeCloseTo(open.x, 5)
    expect(stopped.y).toBeCloseTo(open.y, 5)
    const width = ({ settings: { dof } }: typeof open) => dof.farM - dof.nearM
    const blur = (frame: typeof open) =>
      backgroundBlurPx(frame.settings, frame.backgroundDistanceM, FULL_FRAME, 1500)
    for (const closed of [stopped, samePose]) {
      expect(width(closed)).toBeGreaterThan(2 * width(open))
      expect(blur(open)).toBeGreaterThan(2 * blur(closed))
    }
  })

  test('a photographer using a prime is directed to move, even in a zoom lesson', () => {
    const lesson = lessons[216]!
    const frame = shoot({ ...lesson, demo: { ...lesson.demo, lens: 'rf85', focalLengthMm: 85 } })
    for (const [span, text] of [
      [0.3, '后退'],
      [1.2, '往前'],
    ] as const) {
      const { credit, hint } = assessPortrait(
        { type: 'portrait', location: 'yuyuantan', index: 0, intent: 'framing' },
        { ...frame, direction: { ...frame.direction!, span } },
      )
      expect(credit).toBe(0)
      expect(hint.zh).toContain(text)
      expect(hint.en).not.toMatch(/zoom/i)
    }
  })

  test('the framing determines what a photographer can study in a free pose', () => {
    const full = shoot(lessons[256]!).direction!
    const bust = shoot(lessons[249]!).direction!
    const close = shoot(lessons[219]!).direction!
    const walker = { ...full.model, stance: 'stepL', hands: 'swingR' } as const
    expect(notice(walker, 'stance', full).en).toContain('feet')
    expect(notice(walker, 'stance', bust).en).toContain('shoulder')
    expect(notice(walker, 'stance', close).zh).toContain('颈侧')
    expect(notice(walker, 'hands', close).en).toContain('step back')
    expect(notice(walker, 'hands', full).zh).toContain('前摆')
  })

  test.each(['elbowMargin', 'wristMargin', 'handMargin'] as const)(
    'a three-quarter shot cannot pass the framing criterion when %s clips the frame',
    (margin) => {
      const frame = shoot(lessons[216]!)
      const { credit } = assessPortrait(
        { type: 'portrait', location: 'yuyuantan', index: 0, intent: 'framing' },
        { ...frame, direction: { ...frame.direction!, [margin]: -0.01 } },
      )
      expect(credit).toBe(0)
    },
  )

  test.each([226, 234, 249, 251, 258, 260, 262])(
    'lesson %i keeps the hands inside its reference frame',
    (id) => {
      const { direction } = shoot(lessons[id - 1]!)
      expect(direction!.elbowMargin).toBeGreaterThan(0.01)
      expect(direction!.handMargin).toBeGreaterThan(0.01)
      expect(direction!.wristMargin).toBeGreaterThan(0.01)
    },
  )
})
