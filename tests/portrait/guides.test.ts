import { describe, expect, test } from 'vitest'
import { fieldLesson } from '../../scripts/handbook/field'
import { lessons } from '../../src/courses'
import { isPortrait } from '../../src/portrait/catalog'
import { lightNames, propNames, seated } from '../../src/portrait/session'
import { shoot } from '../courses/lessonFrame'

const portraits = lessons.filter((l) => l.chapter === 27)

describe('Offline portrait instruction', () => {
  test.each(portraits)(
    'lesson $id teaches the pose, prop, focus target and light in its frame',
    (lesson) => {
      if (!isPortrait(lesson.scene)) throw new Error(lesson.scene)
      const shot = shoot(lesson)
      const frame = shot.direction!
      const { portrait, steps, concept } = fieldLesson(lesson)
      expect(concept.zh).not.toContain('「找角度」')
      expect(concept.en).not.toMatch(/In (Frame|Position),/)
      expect(concept.en.length).toBeGreaterThan(20)
      const { guide, setup, pose } = portrait!
      expect(pose).toEqual(frame.model)
      expect(guide.light).toBe(frame.light)
      expect(guide.lightLabel).toEqual(lightNames[frame.light])
      expect(guide.focusTarget).toBe(frame.headFocus ? 'head' : 'eye')
      expect(Boolean(guide.support)).toBe(seated(pose.stance))
      expect(guide.prop).toEqual(pose.hands === 'hold' ? propNames[lesson.scene] : undefined)
      expect(guide.labels).toHaveLength(steps.length)
      for (const lang of ['zh', 'en'] as const) {
        expect(setup[lang]).toContain(guide.check[lang])
        expect(guide.lightTip[lang]).toBeTruthy()
        if (guide.prop) expect(guide.propTip?.[lang]).toContain(guide.prop[lang])
        if (guide.seat) expect(guide.labels[0]).toEqual(guide.seat)
      }
      if (frame.headFocus) {
        expect(setup.zh).toContain('后脑')
        expect(setup.en).toContain('back of the head')
        expect(setup.zh).not.toContain('眼')
        expect(setup.en).not.toMatch(/eye/i)
        expect(shot.eyeTarget).toBeNull()
      } else {
        expect(setup.zh).toContain('近眼')
        expect(setup.en).toContain('near eye')
        expect(shot.eyeTarget).toBeTruthy()
      }
    },
  )

  test('a glance back shows the near eye, unlike a rear view', () => {
    const notes = (id: number) => fieldLesson(lessons[id - 1]!).portrait!.guide
    for (const rear of [225, 229, 237]) {
      expect(notes(rear).labels[2]?.en).toBe('Back view')
      expect(notes(rear).focusTarget).toBe('head')
    }
    expect(notes(236).labels[2]?.zh).toBe('回眸')
    expect(notes(236).focusTarget).toBe('eye')
  })
})
