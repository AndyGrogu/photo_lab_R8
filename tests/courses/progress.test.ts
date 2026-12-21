import { expect, describe, it } from 'vitest'
import { lessons } from '../../src/courses'
import { attempt, resumeLesson, studyGroups, reportCsv } from '../../src/courses/progress'
import { local } from '../../src/i18n'

const incorrect = {
  score: 56,
  passed: false,
  grades: [
    {
      label: local('对焦', 'Focus'),
      actual: local('背景', 'Background'),
      hint: local('请点选眼睛', 'Select the eye, then shoot.'),
      passed: false,
    },
  ],
}
const correct = { score: 100, passed: true, grades: [] }
describe('Course progress', () => {
  it('separates guided passes and independent attempts and retains the best', () => {
    const guided = attempt(undefined, correct, 'guided', 5)
    expect(guided).toMatchObject({ best: 100, independent: 0, mode: 'guided' })
    expect(studyGroups(lessons, { 1: guided }).guided.map((l) => l.id)).toEqual([1])
    const first = attempt(undefined, incorrect, 'solo', 10)
    const second = attempt(first, correct, 'demo', 20)
    const third = attempt(second, { ...correct, score: 92 }, 'solo', 30)
    expect(first).toMatchObject({ best: 56, independent: 56, issue: incorrect.grades[0] })
    expect(second).toMatchObject({ best: 100, independent: 56, tries: 2, issue: null })
    expect(third).toMatchObject({ best: 100, independent: 92, tries: 3, latest: 92 })
    const results = studyGroups(lessons, { 128: third, 5: second, 40: first })
    expect(results.solo.map((l) => l.id)).toEqual([128])
    expect(results.guided.map((l) => l.id)).toEqual([5])
    expect(results.retry.map((l) => l.id)).toEqual([40])
  })
  it('continues after the most recent lesson, wraps, then revisits guided work', () => {
    const clear = attempt(undefined, correct, 'solo', 10),
      demo = attempt(undefined, correct, 'demo', 11)
    const unit = lessons.slice(0, 3)
    expect(resumeLesson(unit, { 2: clear }, 2).id).toBe(3)
    expect(resumeLesson(unit, { 3: clear }, 3).id).toBe(1)
    expect(resumeLesson(unit, { 1: clear, 2: demo, 3: clear }, 3).id).toBe(2)
  })
  it('exports the complete bilingual course list including retry recommendations', () => {
    const progress = { 1: attempt(undefined, incorrect, 'solo', 10) }
    const report = reportCsv(lessons, progress, 'en')
    expect(report.split('\r\n')).toHaveLength(lessons.length + 1)
    expect(report).toContain('"Select the eye, then shoot."')
    expect(reportCsv(lessons, progress, 'zh')).toContain('请点选眼睛')
  })
})
