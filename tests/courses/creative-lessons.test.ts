import { PerspectiveCamera, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { fieldLesson } from '../../scripts/handbook/field'
import { updateCamera, type CameraState } from '../../src/camera'
import { resetAssist } from '../../src/camera/creative'
import { lessons, scoreLesson } from '../../src/courses'
import { settingReason } from '../../src/courses/reasons'
import { setup } from '../../src/studio/Studio'
import { computeFrame, frameTarget, freshFocus, viewpoint } from '../../src/studio/frame'
import { SCENES } from '../../src/world/catalog'

const chapter = lessons.filter((lesson) => lesson.chapter === 24)

function exercise(id: number, patch: Partial<CameraState> = {}) {
  const lesson = chapter.find((l) => l.id === id)!
  const scene = SCENES[lesson.scene]
  const demo = setup(lesson.scene, lesson, true)
  const state = updateCamera(demo.state, patch)
  const { x, y, z } = viewpoint(scene, 0)
  const subject = new Vector3(x, y, z)
  const pose = demo.point
    ? frameTarget(demo.pose, subject, demo.point, state.focalLengthMm)
    : demo.pose
  const frame = computeFrame(
    new PerspectiveCamera(),
    state,
    scene,
    pose,
    subject,
    demo.seconds,
    freshFocus(),
    null,
    { operations: demo.operations! },
  )
  return { lesson, frame, result: scoreLesson(lesson, frame) }
}

describe('A+ Creative Assist field lessons', () => {
  it.each([
    [209, 'assistEdit'],
    [215, 'assistSave'],
    [216, 'assistReset'],
  ] as const)('requires the actual %s operation even with the right picture', (id, action) => {
    const { lesson, result, frame } = exercise(id)
    expect(frame.operations).toEqual([action])
    expect(result.score).toBe(100)
    const skipped = scoreLesson(lesson, { ...frame, operations: [] })
    expect(skipped.passed).toBe(false)
    expect(skipped.grades.find((g) => !g.passed)?.hint.en).toContain('MENU')
  })

  it('uses brightness for the snow meter and a real aperture change for portrait blur', () => {
    const snow = exercise(209)
    const grey = exercise(209, { assistBrightness: 0 })
    expect(snow.frame.exposureStops - grey.frame.exposureStops).toBeCloseTo(2, 0)
    expect(grey.result.passed).toBe(false)
    expect(
      grey.result.grades.filter((g) => !g.passed).every((g) => g.hint.zh.includes('亮度')),
    ).toBe(true)
    const portrait = exercise(210)
    const stopped = exercise(210, { assistBlur: 7 })
    expect(portrait.frame.settings.aperture).toBe(2.8)
    expect(stopped.frame.settings.aperture).toBeGreaterThan(portrait.frame.settings.aperture)
    expect(stopped.result.passed).toBe(false)
    expect(
      stopped.result.grades.some((g) => !g.passed && g.hint.en.includes('Background blur')),
    ).toBe(true)
  })

  it.each([212, 213])('explains why monochrome blocks colour adjustments in %i', (id) => {
    const mono = exercise(id, { assistMono: 'bw' })
    expect(mono.result.passed).toBe(false)
    const feedback = mono.result.grades.find((g) => !g.passed)!
    expect(feedback.hint.zh).toContain('单色')
    expect(feedback.hint.en).toContain('Off')
    expect(mono.frame.settings.assistAB).toBe(0)
    expect(mono.frame.settings.assistGM).toBe(0)
    expect(mono.frame.settings.assistSaturation).toBe(0)
  })

  it('distinguishes reducing contrast, toning, saving and clearing', () => {
    expect(exercise(211, { assistBrightness: -1, assistContrast: 0 }).result.passed).toBe(false)
    expect(exercise(214, { assistMono: 'sepia' }).result.passed).toBe(false)
    expect(exercise(215, { assistAB: -2 }).result.passed).toBe(false)
    const start = setup(
      'paper-cranes',
      chapter.find((l) => l.id === 216)!,
    ).state
    expect(exercise(216, { ...start, assistMono: 'off' }).result.passed).toBe(false)
    expect(exercise(216, resetAssist(start)).result.score).toBe(100)
  })

  it('provides phone-ready alternatives and short bilingual reasons for every effect', () => {
    expect(chapter.map((l) => l.id)).toEqual([209, 210, 211, 212, 213, 214, 215, 216])
    for (const lesson of chapter) {
      const field = fieldLesson(lesson)
      expect(field.task).not.toEqual(lesson.task)
      expect(field.manual).toBe('UG-02_BasicShooting_0020.html')
      for (const item of [field.task, field.concept, ...field.steps, field.why]) {
        expect(item.zh).toMatch(/[\u4e00-\u9fff]/)
        expect(item.en).not.toMatch(/[\u4e00-\u9fff]|simulator|training setting/i)
      }
      const { frame } = exercise(lesson.id)
      for (const key of Object.keys(frame.state).filter((k) => k.startsWith('assist'))) {
        const zh = settingReason(key, frame, 'zh')
        const en = settingReason(key, frame, 'en')
        expect(zh, key).toMatch(/[\u4e00-\u9fff]/)
        expect(en, key).toMatch(/[a-z]+/)
        expect(zh.length, key).toBeLessThan(50)
        expect(en.length, key).toBeLessThan(110)
      }
    }
  })
})
