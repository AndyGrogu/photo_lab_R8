import { useState } from 'react'
import { ArrowRight, CheckCircle2, CircleAlert, Lightbulb, RefreshCw } from 'lucide-react'
import { Modal, sceneThumb, useLocal, useLocale } from '../shared'
import { Glyph } from './Glyph'
import { Sides } from './Layout'
import { slotLocation } from './items'
import { entries, label, tips, type IconField } from './reference'
import { iconTasks } from './iconTasks'
import './quiz.css'

export function QuickQuiz({ close }: { close: () => void }) {
  const { lang, t } = useLocale()
  const [best, record] = useLocal('quickScore', 0)
  const [round, begin] = useState<typeof iconTasks>([])
  const [current, go] = useState(0)
  const [mistakes, mark] = useState<number[]>([])
  const [hint, reveal] = useState(false)
  const [active, choose] = useState<IconField | null>('subject')
  const [response, answer] = useState<string | null>(null)
  const task = round[current]
  const exploring = !round.length
  const end = !exploring && !task
  const right = !!task && active === task.field && response === task.value
  const point = entries.find((e) => e.id === active)
  const expected = task && entries.find((e) => e.id === task.field)!
  const missed = mistakes.includes(current)
  const score = current + Number(right) - mistakes.filter((n) => n < current || right).length
  const name = point?.[lang]
  const highlighted = point?.values.find((v) => String(v) === (response ?? point.value))
  function reset(i: number) {
    choose(null)
    go(i)
    reveal(false)
    answer(null)
  }
  function start(retry = false) {
    begin(retry ? round.filter((_, i) => mistakes.includes(i)) : iconTasks)
    mark([])
    reset(0)
  }
  function learn() {
    if (!missed) mark([...mistakes, current])
    reveal(true)
  }
  function pick(field: IconField) {
    if (right) return
    choose(field)
    answer(null)
    if (task && task.field !== field) learn()
  }
  function set(value: string) {
    if (right) return
    answer(value)
    if (!task) return
    if (active !== task.field || value !== task.value) {
      learn()
      return
    }
    if (current === iconTasks.length - 1 && round.length === iconTasks.length)
      record(Math.max(best, current + 1 - mistakes.length))
  }
  function location(id: IconField) {
    const index = entries.findIndex((e) => e.id === id)
    return slotLocation(index, 6, lang) + (index >= 6 ? t('（含返回）', ' including Return') : '')
  }
  const action =
    right || exploring
      ? null
      : task && active === task.field
        ? t('第 2 步 · 点选下方的目标值', '2 · Select the value below')
        : t('第 1 步 · 点选左列或右列的图标', '1 · Pick the control on either side')
  return (
    <Modal
      title={t('Q 速控认图练习', 'Read the Quick Control screen')}
      className="wide icon-practice"
      close={close}
      subtitle={t(
        '照片 · Av 默认布局。每题单独演示，不会改变拍摄台设置。',
        'Stills in Av, default layout. Each question is independent and leaves your settings unchanged.',
      )}
    >
      <div className="icon-round">
        <section className="quiz-lcd">
          <img alt="" src={sceneThumb(task?.scene ?? 'keyboard')} />
          <div className="r8-q">
            <Sides
              back={() => {
                if (!right) {
                  choose(null)
                  answer(null)
                }
              }}
              buttons={entries.map((e) => {
                const currentValue = e.id === active ? (response ?? e.value) : e.value
                return (
                  <button
                    key={e.id}
                    data-q={e.id}
                    title={exploring ? e[lang] : location(e.id)}
                    aria-label={location(e.id) + ' · ' + e[lang]}
                    aria-pressed={e.id === active}
                    className={hint && !right && e.id === task?.field ? 'target-slot' : ''}
                    onClick={() => pick(e.id)}
                  >
                    <Glyph id={e.id} value={currentValue} text={e[lang]} />
                  </button>
                )
              })}
            />
            {point && (
              <>
                <div className="qc-banner">
                  <strong>{name}</strong>
                </div>
                <div className="qc-strip" data-options={point.id}>
                  {point.values.map((v) => (
                    <button
                      key={String(v)}
                      title={label(point.id, v, lang)}
                      aria-label={label(point.id, v, lang)}
                      data-value={String(v)}
                      aria-pressed={String(v) === (response ?? point.value)}
                      onClick={() => set(String(v))}
                    >
                      <Glyph
                        id={point.id}
                        value={String(v)}
                        text={label(point.id, v, lang)}
                        inOption
                      />
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
        <div className="icon-coach scroll" aria-live="polite">
          <div className="part-title">
            <b>
              {exploring
                ? t('自由认图', 'Explore icons')
                : t('首次答对 ', 'First try ') + score + ' / ' + round.length}
            </b>
            <span>
              {t('最佳 ', 'Best ')}
              {best} / {iconTasks.length}
            </span>
          </div>
          {!exploring && <progress max={round.length} value={current + Number(right)} />}
          {end ? (
            <>
              <h2>
                {score === round.length
                  ? t('全部答对', 'Perfect round')
                  : t('练习完成', 'Round complete')}
              </h2>
              <p>
                {t(
                  '回到 R8 的取景画面，按机背十字键中央 Q/SET。用拇指转速控转盘选项目，食指转主拨盘改设置。',
                  'On the R8, press Q/SET in the centre of the cross keys. Select with Quick Control under your thumb and adjust with Main under your index finger.',
                )}
              </p>
              {mistakes.length > 0 && (
                <button className="primary quiz-retry" onClick={() => start(true)}>
                  {t('只练错题', 'Review misses')} · {mistakes.length}
                </button>
              )}
              <button className="subtle" onClick={() => start()}>
                <RefreshCw size={14} />
                {t('再练整套', 'Full set again')}
              </button>
            </>
          ) : (
            <>
              <h2>
                {task ? task[lang] : t('从「检测的被摄体」开始', 'Start with Subject to detect')}
              </h2>
              {action && <b className="icon-step">{action}</b>}
              {point && (
                <div className="icon-tip">
                  <b>
                    {location(point.id)} · {name}
                  </b>
                  {highlighted !== undefined && (
                    <strong>{label(point.id, highlighted, lang)}</strong>
                  )}
                  <p>{right && task ? t(...task.reason) : t(...tips[point.id]!)}</p>
                </div>
              )}
              {exploring && (
                <>
                  <p>
                    {t(
                      '先点两侧图标，再点下方选项看含义。按机身操作时，用十字键上下选项目、左右改值。',
                      'Tap a side icon and inspect its options below. On the camera use Up/Down to select a setting, Left/Right to change it.',
                    )}
                  </p>
                  <button className="primary quiz-begin" onClick={() => start()}>
                    {t('开始 11 道情境题', 'Start 11 questions')} <ArrowRight size={15} />
                  </button>
                </>
              )}
              {task &&
                (right ? (
                  <>
                    <div className="quiz-answer pass">
                      <CheckCircle2 size={17} />
                      {missed ? t('已纠正', 'Corrected') : t('首次答对', 'Right first time')}
                    </div>
                    <button className="primary quiz-next" onClick={() => reset(current + 1)}>
                      {current + 1 === round.length
                        ? t('查看结果', 'Results')
                        : t('下一题', 'Next')}
                      <ArrowRight size={15} />
                    </button>
                  </>
                ) : hint && expected ? (
                  <>
                    <div className="quiz-answer miss">
                      <CircleAlert size={17} />
                      {active === task.field
                        ? t('项目正确，再选一次数值。', 'Right control. Try the value again.')
                        : t('试试绿色框中的项目。', 'Try the item in green.')}
                    </div>
                    <p>
                      {location(expected.id)} · {expected[lang]} →{' '}
                      {label(
                        expected.id,
                        expected.values.find((v) => String(v) === task.value)!,
                        lang,
                      )}
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      {t(
                        '两个步骤都首次答对得 1 分。用提示的题目会加入错题练习。',
                        'Get both steps right on the first attempt for one point. Hints add the question to your review list.',
                      )}
                    </p>
                    <button className="subtle" onClick={learn}>
                      <Lightbulb size={15} />
                      {t('看提示', 'Hint')}
                    </button>
                  </>
                ))}
            </>
          )}
        </div>
      </div>
    </Modal>
  )
}
