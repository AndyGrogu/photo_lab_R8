import { useState } from 'react'
import { ArrowRight, CheckCircle2, Download, Play } from 'lucide-react'
import { lessons } from '../../courses'
import {
  reportCsv,
  studyGroups,
  practiceLabels,
  type Progress,
  type BeginLesson,
} from '../../courses/progress'
import { download } from '../../studio/album'
import { Modal, sceneThumb, useLocale } from '../shared'

export function StudyLog({
  progress,
  start,
  close,
}: {
  progress: Progress
  start: BeginLesson
  close: () => void
}) {
  const { lang, t } = useLocale()
  const groups = studyGroups(lessons, progress)
  const labels = {
    retry: t('还需练习', 'Retry'),
    guided: t('待独立完成', 'Guided pass'),
    solo: t('独立通过', 'Solo pass'),
  }
  const keys = ['retry', 'guided', 'solo'] as const
  const [group, choose] = useState(() => keys.find((k) => groups[k].length) ?? 'retry')
  const total = Object.values(progress).reduce((sum, p) => sum + p!.tries, 0)
  const save = () =>
    download(
      new Blob([reportCsv(lessons, progress, lang)], { type: 'text/csv;charset=utf-8' }),
      'R8-Photo-Lab-' + (lang === 'zh' ? '学习记录' : 'Practice-log') + '.csv',
    )
  return (
    <Modal
      className="study-log"
      title={t('学习记录', 'Practice log')}
      close={close}
      subtitle={t(
        '共计分 ' + total + ' 次，按最近练习时间排序。点击课程从初始设置开始重练。',
        total +
          ' scored attempts. Most recent first. Select a lesson to retry from its starting settings.',
      )}
    >
      <div className="study-groups">
        {keys.map((key) => (
          <button key={key} aria-pressed={key === group} onClick={() => choose(key)}>
            <span>{labels[key]}</span>
            <b className="mono">{groups[key].length}</b>
          </button>
        ))}
      </div>
      <div className="scroll study-rows" key={group}>
        {groups[group].map((l) => {
          const p = progress[l.id]!
          const tip =
            p.issue?.hint[lang] ??
            (group === 'guided'
              ? t(
                  '点此从初始机位开始独立考核，全程关闭引导。',
                  'Start a solo test from the initial setup without hints.',
                )
              : t(
                  '试着改变一个参数，判断哪些效果能保持不变。',
                  'Change one setting and predict which effects will stay the same.',
                ))
          return (
            <button
              key={l.id}
              className="study-row"
              onClick={() => start(l, group === 'retry' ? 'guided' : 'solo')}
            >
              <img src={sceneThumb(l.scene)} alt="" />
              <span>
                <strong>
                  {l.id} · {l.title[lang]}
                </strong>
                <span>{tip}</span>
                <small>
                  {new Date(p.last).toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-GB')} ·{' '}
                  {practiceLabels[p.mode][lang]} ·{' '}
                  {t(
                    p.tries + ' 次 · 最近 ' + p.latest + ' 分',
                    p.tries + ' shots · Last ' + p.latest + '/100',
                  )}
                </small>
              </span>
              <span className="study-score">
                <b className="mono">{group === 'solo' ? p.independent : p.best}</b>
                <small>{group === 'solo' ? t('独立最高', 'Solo best') : t('最高', 'Best')}</small>
              </span>
              <ArrowRight size={15} />
            </button>
          )
        })}
        {!groups[group].length && (
          <div className="study-empty">
            {total ? (
              <>
                <CheckCircle2 size={30} />
                {t('当前分类没有课程。', 'No lessons in this group.')}
              </>
            ) : (
              <>
                <p>
                  {t(
                    '完成第一次课程拍摄，这里就会记下得分和重拍建议。',
                    'Your first lesson shot will add a score and retry tips here.',
                  )}
                </p>
                <button className="primary" onClick={() => start(lessons[0]!)}>
                  <Play size={14} />
                  {t('从第一课开始', 'Start lesson 1')}
                </button>
              </>
            )}
          </div>
        )}
      </div>
      <div className="dialog-actions">
        <span className="subnote">
          {t(
            '引导和跟拍均计入练习。只有独立考核达到 80 分才算独立通过。',
            'Only a solo test of 80 or more counts as an independent pass.',
          )}
        </span>
        <button className="subtle" disabled={!total} onClick={save}>
          <Download size={15} />
          {t('导出成绩 CSV', 'Export CSV')}
        </button>
      </div>
    </Modal>
  )
}
