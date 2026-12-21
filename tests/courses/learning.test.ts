import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { lessons, chapters, scoreLesson } from '../../src/courses'
import { beginnerPath, findLessons, nextPractice } from '../../src/courses/discovery'
import { experiments, stageLesson } from '../../src/courses/experiments'
import { attempt, type Progress } from '../../src/courses/progress'
import { cameraOptions, movieOptions, DEFAULT_MOVIE, updateMovieCamera } from '../../src/camera'
import { pictureStyles, userStyles } from '../../src/camera/pictureStyles'
import { processSettings } from '../../src/studio/render/develop'
import { shoot } from './lessonFrame'

describe('Beginner learning', () => {
  it('follows the short path through guided work and then independent tests', () => {
    const log: Progress = {}
    const full = { score: 100, passed: true, grades: [] }
    expect(new Set(beginnerPath).size).toBe(12)
    for (const mode of ['guided', 'solo'] as const) {
      for (const lesson of beginnerPath) {
        expect(nextPractice(log)).toMatchObject({ lesson: { id: lesson.id }, mode })
        log[lesson.id] = attempt(log[lesson.id], full, mode, 1)
      }
    }
    expect(nextPractice(log)).toBeUndefined()
  })
  it.each([
    ['拍人像', 217],
    ['照片模糊', 266],
    ['为什么我拍的照片总是模糊？', 266],
    ['怎么拍背景虚化', 19],
    ['拍糊了', 266],
    ['按快门没反应', 265],
    ['逆光脸黑', 49],
    ['人像 逆光', 49],
    ['夜景 噪点', 41],
    ['Blurry photos', 266],
    ['portrait', 217],
    ['PF3', 281],
    ['第 ０２８ 课', 28],
  ] as const)('matches %s offline', (q, id) => expect(findLessons(q)[0]?.id).toBe(id))
  it('keeps exact numbers, scene names and empty results distinct', () => {
    expect(findLessons('#3').map((l) => l.id)).toEqual([3])
    expect(findLessons('金门大桥').map((l) => l.id)).toContain(277)
    expect(findLessons('unrelated word xyz')).toEqual([])
  })
  it('keeps the standard zoom and requires headroom above the projected mast', () => {
    const l = lessons[2]!
    const hint = scoreLesson(l, shoot(l, false)).grades[0]!.hint.zh
    expect(hint).toContain('60 mm')
    expect(hint).not.toMatch(/换|85|100–400/)
    const cropped = shoot({
      ...l,
      demo: { ...l.demo, focalLengthMm: 70 },
      demoPoint: { x: 0.5, y: 0.5 },
    })
    const result = scoreLesson(l, cropped)
    expect(result.passed).toBe(false)
    expect(result.grades.find((g) => !g.passed)?.hint.zh).toContain('桅杆')
    expect(scoreLesson(l, shoot(l)).score).toBe(100)
  })
})

describe('Paired experiments', () => {
  it.each(Object.keys(experiments).map(Number))(
    'lesson %i has two distinct achievable stages',
    (id) => {
      const lesson = lessons[id - 1]!
      const first = stageLesson(lesson)
      const a = shoot(first)
      const second = stageLesson(lesson, a)
      const b = shoot(second)
      expect(scoreLesson(first, a).grades.filter((g) => !g.passed)).toEqual([])
      expect(scoreLesson(first, b).grades.some((g) => !g.passed)).toBe(true)
      expect(scoreLesson(second, b).grades.filter((g) => !g.passed)).toEqual([])
      expect(scoreLesson(second, a).passed).toBe(false)
      expect(scoreLesson(second, { ...b, pose: { ...b.pose, x: b.pose.x + 1 } }).passed).toBe(false)
      expect(scoreLesson(second, { ...b, portrait: !b.portrait }).passed).toBe(false)
    },
  )
  it('accepts deliberate motion in A and shortens the trail in B', () => {
    const lesson = lessons[27]!
    const a = shoot(stageLesson(lesson))
    const b = shoot(stageLesson(lesson, a))
    expect(a.settings.shutterSeconds).toBe(1 / 100)
    expect(b.settings.shutterSeconds).toBe(1 / 1000)
    expect(a.motionPx / b.motionPx).toBeCloseTo(10, 1)
  })
})

describe('Camera-ready styles', () => {
  it('places the still-only styles immediately before portrait direction', () => {
    expect(chapters.slice(25, 27).map((c) => c.title.zh)).toEqual([
      '机内直出 · 用户定义照片风格',
      '人像专题',
    ])
  })
  it.each(userStyles)('uses the published controls for %s in stills only', (slot) => {
    const lesson = lessons.find((l) => l.demo.style === slot)!
    const { state, settings } = shoot(lesson)
    expect(cameraOptions(state).style).toContain(slot)
    expect(movieOptions(state, DEFAULT_MOVIE).style).not.toContain(slot)
    expect(updateMovieCamera(state, {}, DEFAULT_MOVIE).style).toBe('auto')
    const file = pictureStyles[slot]
    expect(processSettings(settings, 5200).profile).toBe(file)
    expect(file.axes).toHaveLength(18)
    expect(file.curve).toHaveLength(11)
    expect(readFileSync('public/styles/' + file.file).toString('ascii', 4, 7)).toBe('PSP')
  })
})
