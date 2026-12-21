import { guides } from '../../edition'
import { PictureStyleFiles } from '../camera/PictureStyleFiles'
import { isUserStyle } from '../../camera/pictureStyles'
import { styleCourse } from '../../courses/chapters/picture-styles'
import { LearningPath, type Section } from './LearningPath'
import { findLessons, symptoms } from '../../courses/discovery'
import { CAST, isPortrait } from '../../portrait/catalog'
import type { LocationId } from '../../portrait/types'
import { PortraitSteps } from '../portrait/PortraitSteps'
import { directionCourse } from '../../courses/chapters/direction'
import { landscape } from '../../courses/chapters/landscape'
import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  BookOpen,
  BookA,
  NotebookTabs,
  Download,
  Lightbulb,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  ExternalLink,
  Eye,
  Flag,
  Play,
  RefreshCcw,
  Search,
  X,
} from 'lucide-react'
import {
  chapters,
  lessons,
  glossary,
  goalLabel,
  type LessonResult,
  type Lesson,
} from '../../courses'
import { SCENES } from '../../world/catalog'
import { guideUrl } from '../Utilities'
import { IconButton, Modal, number, sceneThumb, useLocale } from '../shared'

import { StudyLog } from './StudyLog'
import {
  practiceLabels,
  type BeginLesson,
  type PracticeMode,
  type Progress,
} from '../../courses/progress'

export function CourseLibrary({
  initial,
  begin,
  shoot,
  free,
  portraitScene,
  start,
  resume,
  progress,
  current,
  close,
  terms,
}: {
  initial: Section | null
  begin: BeginLesson
  shoot: () => void
  free: (id: LocationId, index: number) => void
  portraitScene: string | undefined
  resume: (() => void) | undefined
  terms: () => void
  start: BeginLesson
  progress: Progress
  current: Lesson
  close: () => void
}) {
  const { lang, t } = useLocale()
  const [history, log] = useState(false)
  const [section, setSection] = useState(initial)
  const [chapter, select] = useState(portraitScene ? directionCourse.id : current.chapter)
  const [query, search] = useState('')
  const [location, chooseLocation] = useState(portraitScene ?? '')
  const [status, filter] = useState<'all' | 'unpassed' | 'passed' | 'guided'>('all')
  const passed = (lesson: Lesson) => (progress[lesson.id]?.best ?? 0) >= 80
  const chapterInfo = chapters.find((c) => c.id === chapter)!
  const term = query.trim().toLowerCase()
  const portraits = chapter === directionCourse.id && !term
  const sites =
    !term && (portraits || chapter === landscape.id)
      ? [...new Set(lessons.filter((l) => l.chapter === chapter).map((l) => l.scene))]
      : []
  function openSection(section: Section) {
    search('')
    filter('all')
    chooseLocation('')
    setSection(section)
  }
  const matches = (term ? findLessons(term) : lessons.filter((l) => l.chapter === chapter)).filter(
    (l) => {
      if (!term && location && l.scene !== location) return false
      if (status === 'guided') return passed(l) && progress[l.id]!.independent < 80
      return status === 'all' || passed(l) === (status === 'passed')
    },
  )
  const completed = lessons.filter(passed).length
  const independent = lessons.filter((l) => (progress[l.id]?.independent ?? 0) >= 80).length
  return (
    <div className="library courses">
      {history && <StudyLog progress={progress} start={start} close={() => log(false)} />}
      <aside className="chapters">
        <div className="progress-block">
          <div>
            <b>{t('学习进度', 'Progress')}</b>
            <span className="mono">
              {completed} / {lessons.length}
            </span>
          </div>
          <progress max={lessons.length} value={completed} />
          <button className="path-link" onClick={() => openSection('path')}>
            <Compass size={16} />
            {t('学习路线与问题速查', 'Paths and quick fixes')}
          </button>
          <button className="study-link" onClick={() => log(true)}>
            <NotebookTabs size={15} />
            {t('学习记录', 'Practice log')} · {t('独立 ', 'Solo ')}
            {independent}
            <ChevronRight size={14} />
          </button>
        </div>
        <div className="chapter-list scroll">
          {chapters.map((c) => {
            const unit = lessons.filter((l) => l.chapter === c.id),
              n = unit.filter(passed).length
            return (
              <button
                key={c.id}
                data-chapter={c.id}
                ref={
                  c.id === chapter
                    ? (node) => {
                        node?.scrollIntoView({ block: 'nearest' })
                      }
                    : undefined
                }
                aria-pressed={!section && chapter === c.id && !term}
                onClick={() => {
                  chooseLocation('')
                  setSection(null)
                  select(c.id)
                  search('')
                  filter('all')
                }}
              >
                <span className="chapter-n mono">
                  {n === unit.length ? <Check size={14} /> : number(c.id)}
                </span>
                <span>{c.title[lang]}</span>
                <small>
                  {n}/{unit.length}
                </small>
              </button>
            )
          })}
        </div>
        <button className="subtle course-dictionary" onClick={terms}>
          <BookA size={16} />
          {t('摄影词典', 'Glossary')} · {glossary.length}
        </button>
        <div className="offline-lessons">
          <a
            className="course-guide"
            href={'./' + guides.field}
            download
            title={t(
              '保存随身练习册 · 全部 ' + lessons.length + ' 节课和示范',
              'Save all ' + lessons.length + ' lessons, examples and button maps',
            )}
          >
            <Download size={15} />
            {t('保存随身练习册', 'Save field guide')}
          </a>
          <a
            className="pocket-guide"
            href={'./' + guides.pocket}
            download
            title={t(
              '中英双语 · 9 组 45 步 · 手机浏览器离线打开',
              '9 bilingual drills, 45 steps. Open offline in a phone browser.',
            )}
          >
            <Download size={15} />
            {t('保存手机按键练习', 'Save mobile button drills')}
          </a>
        </div>
        <button className="primary" onClick={resume ?? (() => start(current))}>
          <Play size={14} fill="currentColor" />
          {completed || current.id !== 1 || resume
            ? t('继续学习 · ' + current.id, 'Resume · ' + current.id)
            : t('从第一课开始', 'Start lesson 1')}
        </button>
      </aside>
      <main className="course-view">
        <div className="library-head">
          <div className="left-hed">
            <button className="text-button" onClick={close}>
              <ArrowLeft size={15} />
              {t('回到拍摄台', 'Back to studio')}
            </button>
            <span className="vline" />
            {t(
              chapters.length + ' 章 · ' + lessons.length + ' 节实拍练习',
              chapters.length + ' chapters · ' + lessons.length + ' lessons',
            )}
          </div>
          <label className="search">
            <Search size={16} />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                search(e.target.value)
                filter('all')
              }}
              placeholder={t('拍糊了、逆光脸黑或课号', 'Blur, backlight or lesson #')}
              aria-label={t('搜索课程', 'Search courses')}
            />
          </label>
        </div>
        <div className="scroll lesson-scroll" key={term ? 'search' : (section ?? chapter)}>
          {section && !term ? (
            <LearningPath
              section={section}
              choose={openSection}
              begin={begin}
              progress={progress}
              free={shoot}
              search={search}
            />
          ) : (
            <>
              <div className="course-title">
                <small className="overline">
                  {term
                    ? t('课程搜索', 'Search')
                    : t('第 ' + number(chapter) + ' 章', 'CHAPTER ' + number(chapter))}
                </small>
                <div className="course-heading">
                  <h1>{term ? t('搜索结果', 'Results') : chapterInfo.title[lang]}</h1>
                  {portraits && (
                    <a className="cue-download" href={'./' + guides.portraits} download>
                      <Download size={15} />
                      {t('保存手机外拍提词卡', 'Save phone cue cards')}
                    </a>
                  )}
                </div>
                {!term && <p>{chapterInfo.description[lang]}</p>}
                {term && (
                  <div className="search-examples">
                    {t(matches.length + ' 节匹配', 'Matches · ' + matches.length)}
                    {symptoms.slice(0, 4).map((q) => (
                      <button
                        key={q.en}
                        className="text-button"
                        onClick={() => {
                          search(q[lang])
                          filter('all')
                        }}
                      >
                        {q[lang]}
                      </button>
                    ))}
                    {section && (
                      <button className="text-button" onClick={() => openSection(section)}>
                        {t('返回选课', 'Back to paths')}
                      </button>
                    )}
                  </div>
                )}
              </div>
              {!term && chapter === styleCourse.id && <PictureStyleFiles />}
              <div className="course-filters">
                <div className="pills">
                  <button aria-pressed={status === 'all'} onClick={() => filter('all')}>
                    {t('全部课程', 'All lessons')}
                  </button>
                  <button aria-pressed={status === 'unpassed'} onClick={() => filter('unpassed')}>
                    {t('待练习', 'In progress')}
                  </button>
                  <button aria-pressed={status === 'passed'} onClick={() => filter('passed')}>
                    {t('已通过', 'Passed')}
                  </button>
                  <button aria-pressed={status === 'guided'} onClick={() => filter('guided')}>
                    {t('待独立完成', 'Needs a solo pass')}
                  </button>
                </div>
                {sites.length > 0 && (
                  <label className="location-filter">
                    {t('外拍地点', 'Location')}
                    <select
                      value={location}
                      onChange={(event) => chooseLocation(event.target.value)}
                    >
                      <option value="">{t('全部地点', 'All locations')}</option>
                      {sites.map((site) => (
                        <option key={site} value={site}>
                          {SCENES[site].name[lang]}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
              <div className="lesson-list">
                {matches.map((lesson, i) => {
                  const score = progress[lesson.id]
                  const site =
                    lesson.look !== undefined && isPortrait(lesson.scene) ? lesson.scene : undefined
                  const row = (
                    <button className="lesson-row" key={lesson.id} onClick={() => start(lesson)}>
                      <span className="row-n mono">{String(lesson.id).padStart(3, '0')}</span>
                      <img
                        loading="lazy"
                        src={
                          site ||
                          lesson.chapter === landscape.id ||
                          lesson.chapter === styleCourse.id
                            ? './examples/' + lesson.id + '.jpg'
                            : sceneThumb(lesson.scene)
                        }
                        alt=""
                      />
                      <span className="lesson-text">
                        <b>{lesson.title[lang]}</b>
                        <span>{lesson.task[lang]}</span>
                      </span>
                      <span className={'row-score ' + (passed(lesson) ? 'pass' : '')}>
                        {passed(lesson) ? <CheckCircle2 size={16} /> : <Circle size={14} />}
                        {score
                          ? (score.independent >= 80
                              ? t('独立 ', 'Solo ')
                              : passed(lesson)
                                ? t('练习 ', 'Guided ')
                                : '') +
                            (score.independent >= 80 ? score.independent : score.best) +
                            t(' 分', ' pts')
                          : t('未拍摄', 'New')}
                      </span>
                      <ChevronRight size={17} />
                    </button>
                  )
                  if (!site) return row
                  const model = CAST[site]
                  return (
                    <div key={lesson.id} data-portrait={lesson.id}>
                      {matches[i - 1]?.scene !== site && (
                        <h2 className="lesson-site">
                          {model.place[lang]} <small>{model.name[lang]}</small>
                        </h2>
                      )}
                      <div className="portrait-row">
                        {row}
                        <div className="portrait-actions">
                          <PortraitSteps
                            site={site}
                            index={lesson.look!}
                            start={() => start(lesson)}
                          />
                          <button
                            className="text-button free-pose"
                            onClick={() => free(site, lesson.look!)}
                          >
                            {t('自由调姿与取景', 'Free practice')}
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
              {!matches.length && (
                <p className="empty">
                  {t(
                    '没有符合条件的课程。试试其他关键词或筛选条件。',
                    'No matching lessons. Try another keyword or filter.',
                  )}
                </p>
              )}
              {chapter < chapters.length && !term && (
                <button
                  className="subtle next-chapter"
                  onClick={() => {
                    chooseLocation('')
                    select(chapter + 1)
                    filter('all')
                  }}
                >
                  {t('下一章', 'Next chapter')} <ArrowRight size={16} />
                </button>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}

export function Glossary({ close, start }: { close: () => void; start: (lesson: Lesson) => void }) {
  const { lang, t } = useLocale()
  const [value, change] = useState('')
  const query = value.trim().toLowerCase()
  const matches = glossary
    .map((entry) => {
      const terms = Object.values(entry.term).map((s) => s.toLowerCase())
      const rank = terms.includes(query)
        ? 0
        : terms.some((s) => s.includes(query))
          ? 1
          : Object.values(entry.definition).some((s) => s.toLowerCase().includes(query))
            ? 2
            : 3
      return { entry, rank }
    })
    .filter((item) => item.rank < 3)
    .sort((a, b) => a.rank - b.rank)
    .map((item) => item.entry)
  const [selection, select] = useState(0)
  const term = matches[selection]
  const lesson = term && lessons.find((l) => l.id === term.lesson)!
  return (
    <Modal title={t('摄影词典', 'Photography glossary')} close={close} className="dictionary">
      <div className="terms">
        <div className="term-search">
          <label className="search">
            <Search size={16} />
            <input
              autoFocus
              type="search"
              value={value}
              placeholder={t('搜索中英文术语', 'Search terms in either language')}
              onChange={(e) => {
                change(e.target.value)
                select(0)
              }}
              aria-label={t('搜索术语', 'Find a term')}
            />
          </label>
          <div className="scroll term-list" key={value}>
            {matches.map((entry, i) => (
              <button key={entry.term.en} aria-pressed={i === selection} onClick={() => select(i)}>
                {entry.term[lang]}
              </button>
            ))}
          </div>
        </div>
        {term && lesson ? (
          <article className="term-detail scroll" key={term.term.en}>
            <small className="overline">{term.term[lang === 'zh' ? 'en' : 'zh']}</small>
            <h2>{term.term[lang]}</h2>
            <p>{term.definition[lang]}</p>
            <h3>{t('相机上试一试', 'Try it on the camera')}</h3>
            <p>{term.practice[lang]}</p>
            <button onClick={() => start(lesson)} className="term-lesson">
              <img alt="" src={sceneThumb(lesson.scene)} />
              <span>
                <small>{t('打开第 ' + lesson.id + ' 课', 'Open lesson ' + lesson.id)}</small>
                {lesson.title[lang]}
              </span>
              <ChevronRight size={17} />
            </button>
          </article>
        ) : (
          <p className="empty">
            {t('没有找到术语，试试另一个关键词。', 'No matching terms. Try a different word.')}
          </p>
        )}
      </div>
    </Modal>
  )
}

export interface LessonProps {
  stage: 'A' | 'B' | null
  restore: (() => void) | undefined
  terms: () => void
  checks: LessonResult | null
  pathStep: number
  mode: PracticeMode
  test: () => void
  coach: boolean
  toggleCoach: () => void
  lesson: Lesson
  demo: () => void
  restart: () => void
  pause: () => void
  open: () => void
  practice: () => void
  manualFocus: boolean
  backFocus: boolean
  highScore: number
  busy: boolean
}

export function Guide({
  lesson: l,
  stage,
  restore,
  pathStep,
  mode,
  test,
  toggleCoach,
  restart,
  practice,
  highScore,
  busy,
  terms,
  checks,
}: LessonProps) {
  const { lang, t } = useLocale()
  const solo = mode === 'solo'
  const slot = lessons[l.id - 1]!.demo.style
  const operationIndex = l.goals.findIndex((goal) => goal.type === 'operation')
  const operation = l.goals[operationIndex]
  return (
    <article className="lesson-guide">
      <div className="guide-scroll scroll" key={l.id}>
        <div className="part-title">
          <span>
            {t('第 ' + l.id + ' 课', 'Lesson ' + l.id)} · {practiceLabels[mode][lang]}
          </span>
          {highScore > 0 && (
            <span>
              {t('最高', 'Best')} {highScore} / 100
            </span>
          )}
        </div>
        {pathStep > 0 && (
          <small className="overline">
            {t('入门路线 · 第 ' + pathStep + ' 步', 'Beginner path · Step ' + pathStep)}
          </small>
        )}
        <h2>{l.title[lang]}</h2>
        {stage && (
          <div className="trial-stage">
            <b>
              {stage === 'A'
                ? t('1/2 · A 对照样本，不计分', '1/2 · A reference, ungraded')
                : t('2/2 · B 实拍，拍完自动对比', '2/2 · B scored, compare after capture')}
            </b>
            {restore && (
              <button className="text-button" onClick={restore} disabled={busy}>
                {t('还原 A 取景', 'Restore A framing')}
              </button>
            )}
          </div>
        )}
        <p className="goal-line">
          <Flag size={16} />
          {l.task[lang]}
        </p>
        {solo ? (
          <div className="test-brief">
            <h3>{t('从初始设置独立完成', 'Work from the initial setup')}</h3>
            <p>
              {t(
                '本次关闭步骤、示范、机身提示和目标框。拍摄后查看评分，达到 80 分计为独立通过。求助将把本次转为引导练习。',
                'Steps, examples, button cues and targets are hidden. Score 80 after capture to pass. Asking for help switches this attempt to guided practice.',
              )}
            </p>
            {operation && <p>{goalLabel(operation)[lang]}</p>}
            {l.movie && (
              <p>
                {t('实际录制至少 ', 'Record at least ')}
                {l.movie.seconds} s
              </p>
            )}
            <button className="text-button" disabled={busy} onClick={restart}>
              <RefreshCcw size={13} />
              {t('重新考核', 'Restart test')}
            </button>
          </div>
        ) : (
          <>
            <p className="concept">{l.concept[lang]}</p>
            <h3 className="guide-heading">
              {l.look !== undefined
                ? t('引导模特', 'Direct the model')
                : t('在机身上练', 'Practise on the camera')}
            </h3>
            {operation && (
              <p className="guide-operation">
                {checks?.grades[operationIndex]?.passed ? (
                  <strong>{t('本次按键操作已完成', 'Control practised on this attempt')}</strong>
                ) : (
                  <strong>{t('拍摄前请亲自完成', 'Before shooting, do this yourself')}</strong>
                )}
                {goalLabel(operation)[lang]}
                {t('。', '. ')}
                {t('查看示范不会代替这次操作。', 'Viewing the example leaves this action for you.')}
              </p>
            )}
            {l.movie && (
              <p className="concept">
                {t(
                  '机顶左肩拨至短片。右肩的红色短片按钮按一次开始，再按停止。训练文件默认输出 720p，可在偏好里更改。',
                  'Select movies on the left shoulder. Press the red button on the right to start and again to stop. Training files default to 720p. Change this in Preferences.',
                )}
              </p>
            )}
            <ol>
              {l.steps.map((s, i) => (
                <li key={i}>
                  <span>{i + 1}</span>
                  <p>{s[lang]}</p>
                </li>
              ))}
            </ol>
            <h3 className="guide-heading">{t('为什么这样设', 'Why these settings work')}</h3>
            <p className="guide-why">{l.why[lang]}</p>
            {slot && isUserStyle(slot) && <PictureStyleFiles slot={slot} />}
            <details>
              <summary>
                {stage === 'A'
                  ? t('对照要求 · 全部满足后进入 B', 'Reference · meet all to unlock B')
                  : t('评分目标 · 80 分通过', 'Targets · 80 to pass')}
              </summary>
              {l.goals.map((g, i) => {
                const grade = checks?.grades[i]
                return (
                  <div className={'check-item' + (grade?.passed ? ' pass' : '')} key={i}>
                    {grade?.passed ? <CheckCircle2 size={15} /> : <Circle size={14} />}
                    <div>
                      <b>{goalLabel(g)[lang]}</b>
                      {grade && <p>{grade.passed ? grade.actual[lang] : grade.hint[lang]}</p>}
                    </div>
                  </div>
                )
              })}
            </details>
            <div className="guide-foot">
              <a href={guideUrl(lang, l.manual)} target="_blank" rel="noreferrer">
                {t('佳能官方指南', 'Canon guide')}
                <ExternalLink size={13} />
              </a>
              <button className="text-button" disabled={busy} onClick={terms}>
                <BookA size={14} />
                {t('摄影词典', 'Glossary')}
              </button>
              <button className="text-button" disabled={busy} onClick={restart}>
                <RefreshCcw size={13} />
                {t('重练', 'Restart')}
              </button>
            </div>
          </>
        )}
      </div>
      <div className="guide-actions">
        <button
          className="subtle"
          disabled={busy}
          onClick={solo ? toggleCoach : test}
          title={
            solo
              ? t('转为引导练习', 'Switch to guided practice')
              : t('复位机位和设置，关闭引导', 'Reset camera and turn off coaching')
          }
        >
          {solo ? t('求助', 'Get help') : practiceLabels.solo[lang]}
        </button>
        <button className="primary" onClick={practice}>
          <Play fill="currentColor" size={13} />
          {t('动手调节', 'Try it')}
        </button>
      </div>
    </article>
  )
}

export function TaskBar({
  lesson: l,
  stage,
  mode,
  test,
  restart,
  demo,
  pause,
  open,
  busy,
  checks,
  coach,
  toggleCoach,
  backFocus,
  manualFocus,
  lookingAway,
}: LessonProps & { lookingAway: boolean }) {
  const { lang, t } = useLocale()
  const solo = mode === 'solo'
  const label =
    t('第 ' + l.id + ' 课', 'Lesson ' + l.id) +
    ' · ' +
    practiceLabels[mode][lang] +
    (stage ? ' · ' + (stage === 'A' ? t('A 对照', 'A reference') : t('B 实拍', 'B test')) : '')
  const pending = checks?.grades.filter((g) => !g.passed)
  const goal = pending?.[0]
  const active = coach && checks
  const all = l.goals.length
  const action = l.goals.find((g, i) => g.type === 'operation' && !checks?.grades[i]?.passed)
  return (
    <div className="task-bar">
      <button className="task-title" onClick={open} title={t('打开本课步骤', 'Read lesson steps')}>
        {active && pending ? (
          <>
            <span className={goal ? '' : 'ready-shot'}>
              {goal ? <Lightbulb size={15} /> : <CheckCircle2 size={15} />}
              {label} · {all - pending.length}/{all} ·{' '}
              {lookingAway
                ? t('环顾中 · 课程主体在画面外', 'Exploring · lesson subject out of frame')
                : goal
                  ? goal.label[lang]
                  : stage === 'A'
                    ? t('可拍对照样本', 'Ready for reference')
                    : l.movie
                      ? t('开录设置已就绪', 'Ready to record')
                      : t('各项目标已满足', 'All targets met')}
            </span>
            <small>
              {lookingAway
                ? t(
                    '按 R 返回原机位。点右侧 × 退出练习，可保留当前构图自由拍摄。',
                    'R resets your position. Exit the lesson with × to keep this view for free shooting.',
                  )
                : goal
                  ? goal.hint[lang]
                  : stage === 'A'
                    ? t(
                        '现在拍 A，保留对照效果。这张不计分，之后原位拍 B。',
                        'Take A now. This reference is ungraded. Stay in place for B.',
                      )
                    : l.movie
                      ? t(
                          '按机顶红色短片按钮开始，录满 ' +
                            l.movie.seconds +
                            ' 秒再按一次停止。以实际录制时间计分。',
                          'Press the red movie button on top. Record at least ' +
                            l.movie.seconds +
                            ' s, then press again. Recording time counts.',
                        )
                      : manualFocus
                        ? t(
                            '放大检查纹理，恢复整幅取景。半按快门测光，保持焦点不变，平稳按到底。',
                            'Magnify to check texture. Return to full view. Half-press to meter and press fully without changing focus.',
                          )
                        : backFocus
                          ? t(
                              '按机背右上 AF-ON 确认焦点，食指半按快门测光，再平稳按到底。',
                              'Focus with AF-ON at the upper right of the back. Half-press the shutter to meter, then press fully.',
                            )
                          : t(
                              '食指半按快门确认对焦，保持构图，平稳按到底。评分取自释放快门的瞬间。',
                              'Half-press to focus. Keep the framing steady and press fully. Scoring uses the moment of release.',
                            )}
            </small>
          </>
        ) : (
          <>
            <span>
              <BookOpen size={15} />
              {label} · {l.title[lang]}
            </span>
            <small>
              {action && !solo
                ? t('拍摄前请亲自操作', 'Before shooting, practise on the body') +
                  ' · ' +
                  goalLabel(action)[lang]
                : l.task[lang]}
            </small>
          </>
        )}
      </button>
      <button
        className="coach-toggle"
        aria-pressed={coach}
        onClick={toggleCoach}
        disabled={busy}
        title={
          solo
            ? t('求助后本次转为引导练习', 'Asking for help switches to guided practice')
            : t(
                '切换实时提示。关闭提示仍属练习。',
                'Toggle live cues. Hiding hints keeps this attempt guided.',
              )
        }
      >
        <Lightbulb size={16} />
        {solo ? t('求助', 'Help') : t('提示', 'Hints')}
      </button>
      {!solo && (
        <button className="subtle" onClick={demo} disabled={busy}>
          <Eye size={16} />
          {t('查看示范', 'Example')}
        </button>
      )}
      <button
        className="test-action"
        onClick={solo ? restart : test}
        disabled={busy}
        title={t(
          '复位机位和设置，关闭引导并开始独立考核',
          'Reset the camera and start without coaching',
        )}
      >
        {solo ? t('重新考核', 'Restart test') : practiceLabels.solo[lang]}
      </button>
      <IconButton label={t('退出练习', 'Exit lesson')} icon={X} onClick={pause} disabled={busy} />
    </div>
  )
}
