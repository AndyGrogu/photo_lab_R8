import type { Grade, Lesson, LessonResult } from './types'
import { local, type Lang } from '../i18n'

export const practiceLabels = {
  guided: local('引导练习', 'Guided'),
  demo: local('示范跟拍', 'Example'),
  solo: local('独立考核', 'Solo test'),
}
export type PracticeMode = keyof typeof practiceLabels
export type BeginLesson = (lesson: Lesson, mode?: 'guided' | 'solo') => void

export interface Practice {
  best: number
  independent: number
  tries: number
  last: number
  latest: number
  mode: PracticeMode
  issue: Grade | null
}
export type Progress = Partial<Record<number, Practice>>

export function attempt(
  previous: Practice | undefined,
  result: LessonResult,
  mode: PracticeMode,
  takenAt: number,
): Practice {
  return {
    best: Math.max(result.score, previous?.best ?? 0),
    mode,
    independent: Math.max(mode === 'solo' ? result.score : 0, previous?.independent ?? 0),
    tries: (previous?.tries ?? 0) + 1,
    last: takenAt,
    latest: result.score,
    issue: result.grades.find((grade) => !grade.passed) ?? null,
  }
}

export function resumeLesson(lessons: readonly Lesson[], progress: Progress, recent: number) {
  const at = lessons.findIndex((l) => l.id === recent)
  const sequence = [...lessons.slice(at), ...lessons.slice(0, at)]
  return (
    sequence.find((l) => (progress[l.id]?.best ?? 0) < 80) ??
    sequence.find((l) => progress[l.id]!.independent < 80) ??
    sequence[0]!
  )
}

export function studyGroups(lessons: readonly Lesson[], progress: Progress) {
  const groups: { retry: Lesson[]; guided: Lesson[]; solo: Lesson[] } = {
    retry: [],
    guided: [],
    solo: [],
  }
  for (const lesson of lessons) {
    const r = progress[lesson.id]
    if (r) groups[r.best < 80 ? 'retry' : r.independent < 80 ? 'guided' : 'solo'].push(lesson)
  }
  for (const rows of Object.values(groups))
    rows.sort((a, b) => progress[b.id]!.last - progress[a.id]!.last)
  return groups
}

export function reportCsv(lessons: readonly Lesson[], progress: Progress, lang: Lang) {
  const fields =
    lang === 'zh'
      ? [
          '章',
          '课',
          '课名',
          '计分次数',
          '最近练习方式',
          '最高分',
          '独立最高分',
          '最近得分',
          '最近拍摄时间',
          '上次未达目标',
          '重拍建议',
        ]
      : [
          'Chapter',
          'Lesson',
          'Title',
          'Attempts',
          'Last mode',
          'Best',
          'Solo best',
          'Latest',
          'Last shot',
          'Target to revisit',
          'Next attempt',
        ]
  const rows = lessons.map((l) => {
    const p = progress[l.id]
    return [
      l.chapter,
      l.id,
      l.title[lang],
      p?.tries ?? 0,
      p && practiceLabels[p.mode][lang],
      p?.best,
      p?.independent,
      p?.latest,
      p && new Date(p.last).toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-GB', { hour12: false }),
      p?.issue?.label[lang],
      p?.issue?.hint[lang],
    ]
  })
  return (
    '\ufeff' +
    [fields, ...rows]
      .map((row) => row.map((v) => '"' + String(v ?? '').replaceAll('"', '""') + '"').join(','))
      .join('\r\n')
  )
}
