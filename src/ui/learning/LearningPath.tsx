import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronRight,
  Compass,
  Focus,
  Images,
  Play,
} from 'lucide-react'
import { lessons, type Lesson } from '../../courses'
import { beginnerPath, nextPractice, stages, symptoms, topics } from '../../courses/discovery'
import type { BeginLesson, Progress } from '../../courses/progress'
import { local } from '../../i18n'
import { sceneThumb, useLocale } from '../shared'
import './learning-path.css'

const sections = [
  { id: 'path', label: local('我是摄影小白', 'New to photography'), Icon: Compass },
  { id: 'topic', label: local('按题材选课', 'Browse subjects'), Icon: Images },
  { id: 'problem', label: local('我的照片出了问题', 'Fix my shots'), Icon: Focus },
] as const
export type Section = (typeof sections)[number]['id']

export function Wayfinder({
  active,
  choose,
  free,
  disabled,
}: {
  active?: Section
  choose: (section: Section) => void
  free: () => void
  disabled?: boolean
}) {
  const { lang, t } = useLocale()
  return (
    <div className="wayfinder">
      {sections.map(({ id, label, Icon }) => (
        <button
          key={id}
          disabled={disabled}
          aria-pressed={active === id}
          onClick={() => choose(id)}
        >
          <Icon size={16} />
          {label[lang]}
        </button>
      ))}
      <button disabled={disabled} onClick={free}>
        <Camera size={16} />
        {t('自由拍摄', 'Free shoot')}
      </button>
    </div>
  )
}

export function LearningPath({
  section,
  choose,
  progress,
  begin,
  search,
  free,
}: {
  section: Section
  choose: (s: Section) => void
  progress: Progress
  begin: BeginLesson
  search: (query: string) => void
  free: () => void
}) {
  const { lang, t } = useLocale()
  const next = nextPractice(progress)
  const done = beginnerPath.filter((l) => (progress[l.id]?.best ?? 0) >= 80).length
  const solo = beginnerPath.filter((l) => (progress[l.id]?.independent ?? 0) >= 80).length
  const passed = (l: Lesson) => (progress[l.id]?.best ?? 0) >= 80
  return (
    <section className="learning-path">
      <Wayfinder active={section} choose={choose} free={free} />
      {section === 'path' ? (
        <>
          <div className="path-header">
            <div>
              <small className="overline">
                {t('入门路线', 'START HERE')} · {stages.length}
                {t(' 个阶段', ' stages')}
              </small>
              <h1>{t('从第一张到独立拍摄', 'From first shot to solo practice')}</h1>
              <p>
                {t(
                  '跟着提示练一遍，再从初始机位独立重拍。',
                  'Use hints first, then start a solo test from the original camera setup.',
                )}
              </p>
              <b>
                {t('已通过 ', 'Passed ')}
                {done}/{beginnerPath.length}　{t('独立通过 ', 'Solo ')}
                {solo}/{beginnerPath.length}
              </b>
            </div>
            {next ? (
              <button className="primary" onClick={() => begin(next.lesson, next.mode)}>
                <Play size={13} />
                {next.mode === 'solo'
                  ? t('独立考核', 'Solo test')
                  : done
                    ? t('继续路线', 'Continue')
                    : t('开始练习', 'Start')}{' '}
                · {next.lesson.id}
              </button>
            ) : (
              <button className="primary" onClick={() => choose('topic')}>
                {t('选个新题材', 'Pick a new subject')}
                <ArrowRight size={15} />
              </button>
            )}
          </div>
          {stages.map((stage, i) => (
            <section className="path-stage" key={stage.title.en}>
              <h2>
                <span>0{i + 1}</span>
                {stage.title[lang]}
              </h2>
              <p>{stage.outcome[lang]}</p>
              <div className="path-cards">
                {stage.ids.map((id) => {
                  const l = lessons[id - 1]!
                  const independent = (progress[id]?.independent ?? 0) >= 80
                  return (
                    <button
                      key={id}
                      className="path-lesson"
                      data-lesson={id}
                      aria-current={id === next?.lesson.id ? 'step' : undefined}
                      onClick={() => begin(l, passed(l) ? 'solo' : 'guided')}
                    >
                      <img src={sceneThumb(l.scene)} alt="" />
                      <span>
                        <small>
                          {t('第 ' + id + ' 课', 'Lesson ' + id)} ·{' '}
                          {independent
                            ? t('独立通过', 'Solo pass')
                            : passed(l)
                              ? t('独立重拍', 'Test now')
                              : t('引导练习', 'Guided')}
                        </small>
                        <b>{l.title[lang]}</b>
                      </span>
                      {independent ? <CheckCircle2 size={16} /> : <ChevronRight size={15} />}
                    </button>
                  )
                })}
              </div>
            </section>
          ))}
        </>
      ) : (
        <>
          <div className="course-title">
            <h1>
              {section === 'topic'
                ? t('今天想拍什么？', 'What would you like to shoot?')
                : t('照片哪里不对？', 'What went wrong?')}
            </h1>
            <p>
              {t(
                '选择一个方向，或者在右上角用自己的话搜索。',
                'Choose a starting point or search in your own words above.',
              )}
            </p>
          </div>
          <div className="topic-list">
            {(section === 'topic' ? topics : symptoms).map((q) => (
              <button key={q.en} onClick={() => search(q[lang])}>
                {q[lang]}
                <ArrowRight size={16} />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
