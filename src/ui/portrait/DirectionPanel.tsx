import { eyesClosed, type Expression, type OneHand } from '../../portrait/types'
import { PosePicker, type PoseChoice } from './PoseWheel'
import { useLayoutEffect, useRef, useState } from 'react'
import {
  Check,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  MessageCircle,
  MapPin,
  RefreshCcw,
  Lightbulb,
  RotateCcw,
  Smile,
  Play,
} from 'lucide-react'
import type { Studio } from '../../studio/Studio'
import { CAST } from '../../portrait/catalog'
import { cueNames, cuePose, startDirecting } from '../../portrait/direction/coaching'
import { handNames, phrases } from '../../portrait/direction/phrases'
import {
  supportsHands,
  supportsStance,
  pairedGesture,
  expressionCue,
  adjustPose,
  propNames,
  offsetAngle,
  seated,
  fromBehind,
} from '../../portrait/session'
import { station } from '../../portrait/scene/framing'
import { stories } from '../../portrait/stories'
import type { Direction, LocationId, Pose, Hands, Stance } from '../../portrait/types'
import { lessonNumber } from '../../courses/chapters/direction'
import type { LessonProps } from '../learning/Courses'
import { Range } from '../Sliders'
import { useLocale } from '../shared'
import { DirectionView } from './DirectionView'
import { ChangePose } from './ChangePose'
import { PortraitSteps } from './PortraitSteps'
import { notice } from '../../portrait/direction/observe'
import { invitation } from '../../portrait/rig/reaction'
import { Timing } from './PortraitFeedback'

type Step = 'speak' | 'fine' | 'view' | 'listen'
type Discrete = keyof typeof phrases
type Adjustment = Exclude<keyof Pose, 'moment'>
interface Props {
  studio: Studio
  site: LocationId
  practice: LessonProps | null
  assist: () => void
  library: () => void
  locked: boolean
}

function SmilePractice({ studio: s, site }: { studio: Studio; site: LocationId }) {
  const { lang, t } = useLocale()
  const { moment } = s.direction!.model
  return (
    <details className="smile-practice">
      <summary>
        <Smile size={15} />
        {t('抓拍练习 · 笑意刚起', 'Timing exercise · First smile')}
      </summary>
      <div>
        <p>
          {t(
            '先取好景，跟她聊一句。点下方按钮，看她从听你说话到笑开，再放松。试着在笑意刚起时全按快门。',
            'Frame first. Say your line and start the reaction. Watch the model listen, smile and relax. Try to catch the first smile.',
          )}
        </p>
        <blockquote>{invitation[site][lang]}</blockquote>
        <button className="subtle start-smile" disabled={s.reacting} onClick={() => s.startSmile()}>
          <Play size={13} />
          {s.reacting
            ? t('观察表情，按快门', 'Watch and shoot')
            : moment !== undefined
              ? t('再来一次', 'Try again')
              : t('说完这句，开始抓拍', 'Start the reaction')}
        </button>
        {moment !== undefined && <Timing second={moment} />}
        <p>
          {t(
            '这里放慢了表情变化。实拍时跟着她的节奏，别让她一直保持笑容。',
            'This is a slowed exercise. In person, follow her timing and let the smile go.',
          )}
        </p>
      </div>
    </details>
  )
}

function Gestures({
  studio: s,
  look,
  free,
  site,
}: {
  studio: Studio
  look: Direction
  free: boolean
  site: LocationId
}) {
  const { lang, t } = useLocale()
  const [last, highlight] = useState<Adjustment>('expression')
  const [change, setChange] = useState(0)
  const model = s.direction!.model
  const tip = () => {
    switch (last) {
      case 'body':
        return change < 0
          ? t(
              '身子朝你右手边侧一点，肩膀放松。',
              'Ease your body to your right. Let your shoulders relax.',
            )
          : change > 0
            ? t(
                '往你左手边转一点，让肩膀自然落下来。',
                'Turn a little to your left. Relax your shoulders.',
              )
            : t('慢慢转回来，肩膀朝我就好。', 'Come back to face me with your shoulders.')
      case 'face':
        return change < 0
          ? t(
              '肩膀先留着，脸往你右边带一点。',
              'Keep your shoulders still and turn your face a little to your right.',
            )
          : change > 0
            ? t(
                '肩膀不动，脸轻轻转向你左边。',
                'Leave your shoulders there. Let your face turn to your left.',
              )
            : t(
                '身子不用动，脸慢慢转回正前方。',
                'Keep your stance and bring your face back to the front.',
              )
      case 'chin':
        return change < 0
          ? t(
              '下巴稍微收一点，肩膀松着。',
              'Ease your chin down a little, keeping your shoulders soft.',
            )
          : change > 0
            ? t(
                '鼻尖轻轻抬一点，好，就到这儿。',
                'Let the tip of your nose lift just a little. There.',
              )
            : t('回到最放松的高度就好。', 'Bring your chin back to a comfortable level.')
      case 'tilt':
        return change === 0
          ? t('头轻轻回正，肩膀别跟着动。', 'Bring your head upright. Leave the shoulders there.')
          : change > 0
            ? t(
                '右耳轻轻往右肩靠一点点。',
                'Let the right ear drift slightly towards your right shoulder.',
              )
            : t('左耳稍稍往左肩这儿靠。', 'Let your left ear float towards your left shoulder.')
      case 'stance':
        return phrases.stance[model.stance].line[lang]
      case 'hands':
        return phrases.hands[model.hands].line[lang]
      case 'gaze':
        return phrases.gaze[model.gaze].line[lang]
      case 'expression': {
        const gesture = pairedGesture(model, model.expression)
        const prompt =
          gesture?.hands === model.hands ? phrases.hands[model.hands].line[lang] + ' ' : ''
        return prompt + phrases.expression[model.expression].line[lang]
      }
    }
  }
  const image = (name: string) => './posing/' + site + '/' + name + '.webp'
  function options(key: Discrete, title: string) {
    const choices: PoseChoice[] = []
    for (const [value, item] of Object.entries(phrases[key])) {
      if (key === 'stance' && !supportsStance(site, value as Stance)) continue
      if (key === 'hands') {
        if (!supportsHands(model.stance, value as Hands) || value.endsWith('R')) continue
        if (value.endsWith('L')) {
          const group = value.slice(0, -1) as OneHand
          const right = `${group}R` as const
          const both = supportsHands(model.stance, right)
          choices.push({
            value,
            label: item.label[lang],
            image: image(value),
            rimLabel: handNames[group][lang],
            ...(both && {
              right: { value: right, image: image(right), label: phrases.hands[right].label[lang] },
            }),
          })
          continue
        }
      }
      const label = value === 'hold' ? t('手持', 'Hold ') + propNames[site][lang] : item.label[lang]
      const pair = key === 'expression' && pairedGesture(model, value as Expression)
      choices.push({
        value,
        label,
        image: image(value),
        ...(value === 'hold' && { rimLabel: t('手持道具', 'Prop') }),
        ...(value === 'back' && { rimLabel: t('双手背后', 'Behind') }),
        ...(value === 'bliss' && { rimLabel: t('闭眼笑', 'Bliss') }),
        ...(value === 'puff' && { rimLabel: t('俏皮鼓腮', 'Puff') }),
        ...(value === 'glance' && { rimLabel: t('侧眸浅笑', 'Glance') }),
        ...(pair && {
          pair: {
            label: /[LR]$/.test(pair.hands)
              ? handNames[pair.hands.slice(0, -1) as OneHand][lang]
              : phrases.hands[pair.hands].label[lang],
            image: image(pair.hands),
            available: supportsHands(model.stance, pair.hands),
            active: model.hands === pair.hands,
          },
        }),
      })
    }
    return (
      <PosePicker
        field={key}
        title={title}
        value={model[key]}
        choices={choices}
        disabled={key === 'gaze' && eyesClosed(model.expression)}
        studio={s}
        next={(value, paired) => ({
          ...s.direction!,
          model: adjustPose(
            model,
            key === 'expression'
              ? expressionCue(model, value as Expression, paired)
              : { [key]: value },
          ),
        })}
        applied={() => highlight(key)}
      />
    )
  }
  const motion = (
    key: 'body' | 'face' | 'chin' | 'tilt',
    label: string,
    min: number,
    max: number,
    low: string,
    high: string,
  ) => (
    <div className="pose-range">
      <div>
        <small>{low}</small>
        <b>{label}</b>
        <small>{high}</small>
      </div>
      <Range
        min={min}
        max={max}
        step={1}
        value={model[key]}
        label={label}
        onChange={(v) => {
          highlight(key)
          setChange(v === 0 ? 0 : v - model[key])
          s.adjustModel({ [key]: v })
        }}
      />
    </div>
  )
  return (
    <>
      <div
        className="pose-pickers"
        role="group"
        aria-label={t('神态与动作转盘', 'Pose and expression wheels')}
      >
        {options('expression', t('表情', 'Expression'))}
        {options('hands', t('手势', 'Hands'))}
        {options('stance', t('姿态', 'Stance'))}
        {options('gaze', t('视线', 'Gaze'))}
      </div>
      <div className="words-sample" aria-live="polite">
        <MessageCircle size={15} />
        <span>{tip()}</span>
      </div>
      <p className="director-fine">
        {last === 'body' || last === 'face' || last === 'tilt' || last === 'chin'
          ? t(
              '左右按她自己的方向。肩和脸可以分开转，观察鼻尖与远侧脸颊的轮廓。',
              'Use her own left and right. Turn the face independently and check the outline of the nose against the far cheek.',
            )
          : notice(model, last, s.frame.direction)[lang]}
      </p>
      {free && (
        <>
          <div className="shoot-options" role="group" aria-label={t('换个动作', 'Try a pose')}>
            <button
              data-setup="hold"
              aria-pressed={model.hands === 'hold'}
              onClick={() => {
                highlight('hands')
                if (model.hands === 'hold')
                  s.adjustModel({ hands: seated(model.stance) ? 'rest' : 'loose' })
                else
                  s.adjustModel({
                    hands: 'hold',
                    stance: supportsHands(model.stance, 'hold') ? model.stance : 'weightL',
                  })
              }}
            >
              {model.hands === 'hold' ? t('放下', 'Put down ') : t('拿起', 'Hold ')}
              {propNames[site][lang]}
            </button>
            {stories[site].looks.map(
              ({ pose }, i) =>
                seated(pose.stance) &&
                stories[site].looks.findIndex((l) => l.pose.stance === pose.stance) === i && (
                  <button
                    key={pose.stance}
                    data-setup={pose.stance}
                    aria-pressed={model.stance === pose.stance}
                    onClick={() => {
                      highlight('stance')
                      s.adjustModel(pose)
                    }}
                  >
                    {phrases.stance[pose.stance].label[lang]}
                  </button>
                ),
            )}
            <button
              data-setup="reverse"
              aria-pressed={s.frame.direction?.headFocus}
              onClick={() => {
                const reverse = !s.frame.direction!.headFocus
                const body = offsetAngle(
                  Math.round(station(s.pose).bearing) + (reverse ? 172 : 0),
                  0,
                )
                s.adjustModel({
                  body,
                  face: body + (reverse ? 8 : 0),
                  gaze: reverse ? 'ahead' : 'lens',
                  chin: 0,
                  tilt: 0,
                })
                highlight('gaze')
              }}
            >
              {s.frame.direction?.headFocus ? t('转回来', 'Face camera') : t('拍背影', 'Back view')}
            </button>
          </div>
        </>
      )}
      <div className="gaze-timing">
        {eyesClosed(model.expression) && (
          <small className="director-fine">
            {t(
              '闭眼时先选另一种表情，才能看见视线变化。',
              'Choose an open-eyed expression to see the gaze.',
            )}
          </small>
        )}
        {model.gaze === 'lens' &&
          !eyesClosed(model.expression) &&
          s.frame.direction &&
          s.frame.direction.faceAngle > 26 && (
            <small className="director-fine">
              {t(
                '从这里很难只靠眼神看向镜头。你可以绕到她面前，或者请她把脸往你这边带一点。',
                'This angle makes eye contact difficult. Arc towards her face or invite a slight turn towards you.',
              )}
            </small>
          )}
        {free && <SmilePractice studio={s} site={site} />}
      </div>
      <section className="pose-group">
        <h3>{t('角度微调', 'Fine adjustments')}</h3>
        {motion(
          'body',
          t('身体朝向', 'Body'),
          -180,
          180,
          t('她的右边', 'Her right'),
          t('她的左边', 'Her left'),
        )}
        {motion(
          'face',
          t('面部朝向', 'Face'),
          model.body - 70,
          model.body + 70,
          t('她的右边', 'Her right'),
          t('她的左边', 'Her left'),
        )}
        {motion('chin', t('下巴', 'Chin'), -17, 17, t('轻收', 'Lower'), t('稍抬', 'Lift'))}
        {motion(
          'tilt',
          t('歪头', 'Head tilt'),
          -16,
          16,
          t('向左肩', 'Left ear'),
          t('向右肩', 'Right ear'),
        )}
      </section>
      {!free && (
        <button
          className="subtle undo-look"
          onClick={() => {
            s.adjustModel(look.pose)
            highlight('expression')
          }}
        >
          <RotateCcw size={13} />
          {t('还原姿态，保留机位', 'Reset pose only')}
        </button>
      )}
      <p className="director-fine">
        {free
          ? t(
              '想把两次调姿放在一起看，可以在相册选两张对比。',
              'Select two shots in the album to compare poses.',
            )
          : t(
              '直接调姿可自由试拍。课程会另行检查有没有完成三句引导。',
              'Explore freely. Lessons check that you worked through all three cues.',
            )}
      </p>
    </>
  )
}

function Conversation({
  solo,
  studio: s,
  site,
  look,
  view,
  reset,
}: {
  studio: Studio
  site: LocationId
  look: Direction
  view: () => void
  reset: () => void
  solo: boolean
}) {
  const { lang, t } = useLocale()
  const [miss, wrong] = useState(false)
  const [thinking, pause] = useState(false)
  const { step, retried, look: index } = s.direction!
  const feedbackBox = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (miss) feedbackBox.current?.scrollIntoView({ block: 'nearest' })
  }, [miss])
  const n = lessonNumber(site, index)
  const { quiz, cues } = look
  const choice = step === quiz.step
  const correctFirst = (n + Math.floor((n - 1) / 4)) % 2 === 0
  const options = choice ? (correctFirst ? [true, false] : [false, true]) : [true]
  const feedback = step === quiz.step + 1
  const model = CAST[site].name[lang]
  const task =
    step === 0
      ? phrases.stance[look.pose.stance].label
      : step === 1
        ? phrases.hands[look.pose.hands].label
        : phrases.expression[look.pose.expression].label
  function speak(right: boolean) {
    wrong(!right)
    if (right) pause(false)
    s.say(step + 1, right)
  }
  return (
    <div className="dialogue">
      <p className="cue-brief">{look.brief[lang]}</p>
      <div className="cue-path">
        {cueNames.map((title, i) => (
          <button
            key={i}
            aria-current={step === i ? 'step' : undefined}
            data-passed={i < step}
            disabled={i >= step}
            title={i < step ? t('重新练这一步', 'Rehearse this step again') : title[lang]}
            onClick={() => {
              wrong(false)
              pause(false)
              s.say(i)
            }}
          >
            <i>{i < step ? <Check size={13} /> : i + 1}</i>
            {i === 2 && fromBehind(look.pose.face, look.view.bearing)
              ? t('头部朝向', 'Head turn')
              : title[lang]}
          </button>
        ))}
      </div>
      {(choice || feedback) && (
        <div className="model-line" role="status">
          <span>{model}</span>
          <q>{(choice ? quiz.question : quiz.reply)[lang]}</q>
        </div>
      )}
      {step < 3 ? (
        <div className="current-cue" key={step}>
          <div className="direct-subtitle">
            <b>
              {choice
                ? t('你会怎么回应她？', 'How would you reply?')
                : t('这句可以这样说', 'Try saying this')}
            </b>
            {!thinking && (
              <button className="text-button" onClick={() => pause(true)}>
                {t('先自己说', 'Try first')}
              </button>
            )}
          </div>
          {thinking ? (
            <button className="think-first" onClick={() => pause(false)}>
              <b>{task[lang]}</b>
              {t(
                '先用自己的话说一句，留点时间等她回应。点这里看例句。',
                'Try it in your own words. Leave time for a response. Tap for an example.',
              )}
            </button>
          ) : (
            options.map((right, i) => (
              <button
                key={i}
                className="cue-option"
                data-cue={right ? 'cue' : 'alternative'}
                disabled={s.posing || (miss && !right)}
                onClick={() => speak(right)}
              >
                <i>{choice ? String.fromCharCode(65 + i) : <MessageCircle size={16} />}</i>
                <span>{(right ? cues[step]! : quiz.alternative)[lang]}</span>
                <ChevronRight size={14} />
              </button>
            ))
          )}
          {miss && !solo && (
            <div className="cue-explain" ref={feedbackBox} role="status">
              <b>{t('换个更好理解的说法', 'Try a clearer cue')}</b>
              {quiz.explain[lang]}
            </div>
          )}
          {feedback && !miss && !solo && (
            <div className="cue-explain success">
              <b>{t('刚才这句为什么有效', 'Why the last cue worked')}</b>
              {quiz.explain[lang]}
            </div>
          )}
          <p className="director-fine">
            {t(
              '读一遍再点句子，观察她的回应。无需麦克风。',
              'Say a line and click it to see her response. No microphone needed.',
            )}
          </p>
        </div>
      ) : (
        <div className="cue-done">
          <strong>
            <CheckCircle2 size={17} />
            {t('三句已练完，轮到你移动了', 'Now move the camera')}
          </strong>
          {!solo && <p>{look.framing[lang]}</p>}
          <button className="primary direct-frame" onClick={view}>
            <MapPin size={15} />
            {t('练习找角度', 'Work the angle')}
            <ChevronRight size={14} />
          </button>
          {!solo && (
            <>
              <details open={feedback}>
                <summary>{t('换句话为什么更好', 'Why the wording works')}</summary>
                <p>{quiz.explain[lang]}</p>
              </details>
              <details>
                <summary>{t('动作不舒服时怎么接', 'When a pose feels awkward')}</summary>
                <p>{look.correction[lang]}</p>
              </details>
            </>
          )}
          {retried && !solo && (
            <p className="director-fine">
              {t(
                '已修正表达。拍完再练一次，试着不用提示。',
                'You revised a cue. Try once more without hints after the shot.',
              )}
            </p>
          )}
        </div>
      )}
      <details className="spoken-lines">
        <summary>{t('开场和已说过的句子', 'Opening and past cues')}</summary>
        <p>{stories[site].welcome[lang]}</p>
        {cues.slice(0, step).map((cue, i) => (
          <p key={i}>{cue[lang]}</p>
        ))}
      </details>
      {step > 0 && (
        <button
          className="text-button reset-cues"
          onClick={() => {
            wrong(false)
            pause(false)
            reset()
          }}
        >
          <RefreshCcw size={13} />
          {t('重说三句', 'Repeat cues')}
        </button>
      )}
    </div>
  )
}

export default function DirectionPanel({
  studio: s,
  site,
  practice,
  assist,
  library,
  locked,
}: Props) {
  const { lang, t } = useLocale()
  const [mode, select] = useState<Step>(practice ? 'speak' : 'fine')
  if (!s.direction || s.loading)
    return <p className="director-fine">{t('正在布置现场…', 'Preparing the location…')}</p>
  const d = s.direction
  const look = stories[site].looks[d.look]!
  const tabs: [Step, string][] = [
    ['speak', t('说什么', 'Direct')],
    ['fine', t('调姿态', 'Fine-tune')],
    ['view', t('找角度', 'Frame')],
  ]
  if (!practice) tabs.push(['listen', t('临场应变', 'Adapt')])
  return (
    <fieldset disabled={locked} className="direction-panel">
      <div className="director-header">
        <button className="open-location" onClick={library}>
          <ChevronLeft size={14} />
          {CAST[site].name[lang]}
        </button>
        {practice?.mode !== 'solo' && <PortraitSteps site={site} index={d.look} />}
        {!practice && (
          <button
            className="text-button"
            onClick={() => {
              s.adjustModel(look.pose)
              select('fine')
            }}
          >
            {t('还原动作', 'Reset pose')}
          </button>
        )}
      </div>
      {practice ? (
        <>
          <h2>{look.title[lang]}</h2>
          {practice.mode === 'solo' && (
            <p className="director-fine">{practice.lesson.task[lang]}</p>
          )}
        </>
      ) : (
        <PosePicker
          field="look"
          title={t('动作组合', 'Pose set')}
          value={String(d.look)}
          choices={stories[site].looks.map((l, i) => ({
            value: String(i),
            label: l.title[lang],
            rimLabel: t('第 ' + lessonNumber(site, i) + ' 课', 'Lesson ' + lessonNumber(site, i)),
            image: './examples/' + lessonNumber(site, i) + '.jpg',
          }))}
          studio={s}
          next={(value) => {
            const i = Number(value)
            return { ...startDirecting(i, stories[site].looks[i]!.pose), light: d.light }
          }}
          applied={() => select('fine')}
        />
      )}
      <div className="direction-tabs">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            aria-pressed={mode === key}
            data-direct={key}
            onClick={() => select(key)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="scroll direct-body" key={mode + d.look}>
        {mode === 'speak' ? (
          <Conversation
            solo={practice?.mode === 'solo'}
            studio={s}
            site={site}
            look={look}
            view={() => select('view')}
            reset={() => s.chooseLook(d.look, cuePose(look.pose, 0))}
          />
        ) : mode === 'fine' ? (
          <Gestures studio={s} look={look} free={!practice} site={site} />
        ) : mode === 'listen' ? (
          <ChangePose studio={s} site={site} />
        ) : (
          <DirectionView
            studio={s}
            site={site}
            look={look}
            free={!practice}
            hints={practice?.coach ?? true}
            assist={assist}
          />
        )}
        {practice && practice.mode !== 'solo' && (
          <details className="direct-checks">
            <summary>
              <Lightbulb size={14} />
              {t('本课目标与重练', 'Targets and retry')}
            </summary>
            {practice.checks?.grades.map((g) => (
              <p key={g.label.en} data-met={g.passed}>
                {g.passed ? '✓ ' : '○ '}
                {g.label[lang]}
              </p>
            ))}
            <button
              className="subtle"
              onClick={() => {
                practice.restart()
                select('speak')
              }}
            >
              {t('重置整课', 'Restart lesson')}
            </button>
          </details>
        )}
      </div>
    </fieldset>
  )
}
