import { eyesClosed } from '../../portrait/types'
import { useLocale } from '../shared'
import type { RecordInfo } from '../../studio/album'
import type { PortraitFrame } from '../../portrait/scene/framing'
import { CAST, isPortrait } from '../../portrait/catalog'
import { stories } from '../../portrait/stories'
import { lightNames } from '../../portrait/session'
import { phrases } from '../../portrait/direction/phrases'
import { poseMatches } from '../../portrait/direction/coaching'
import { notice } from '../../portrait/direction/observe'
import { duration, smileAt, timing, timingTips } from '../../portrait/rig/reaction'

export function Timing({ second }: { second: number }) {
  const { lang } = useLocale()
  return (
    <div className="timing-mark">
      <span>{timing[smileAt(second).stage]![lang]}</span>
      <i>
        <i style={{ width: (100 * second) / duration + '%' }} />
      </i>
      <span>{second.toFixed(2)} s</span>
    </div>
  )
}

export function PoseLabel({ frame: d }: { frame: PortraitFrame }) {
  const { lang, t } = useLocale()
  const { model } = d
  const labels = [phrases.stance[model.stance], phrases.hands[model.hands]]
  const words = labels.map((l) => l.label[lang])
  if (!eyesClosed(model.expression)) words.push(phrases.gaze[model.gaze].label[lang])
  words.push(phrases.expression[model.expression].label[lang])
  return (
    <div
      className="shot-direction"
      data-light={d.light}
      data-focus-target={d.headFocus ? 'head' : 'eye'}
      data-hands={model.hands}
      data-stance={model.stance}
    >
      <p>{words.join(' · ')}</p>
      {d.light && (
        <p>
          {lightNames[d.light][lang]} ·{' '}
          {d.obstructed
            ? t('伞杆遮挡', 'Blocked by umbrella pole')
            : d.headFocus
              ? t('后脑轮廓', 'Head outline')
              : t('近眼', 'Near eye')}
        </p>
      )}
      {model.moment !== undefined && <Timing second={model.moment} />}
    </div>
  )
}

export function AfterPortrait({ item }: { item: RecordInfo }) {
  const { lang, t } = useLocale()
  const { direction: d, scene } = item.frame
  if (!d || !isPortrait(scene)) return null
  const story = stories[scene]
  const look = story.looks[d.look]!
  const { model } = d
  const match = poseMatches(model, look.pose)
  const independent = !item.result
  const changed = match.findIndex((value) => !value)
  const complete = changed < 0 && (independent || d.step === 3)
  const next = changed < 0 ? d.step : Math.min(changed, d.step)
  const personal = independent && (!complete || model.moment !== undefined)
  const angle =
    d.faceAngle < 16
      ? t('近正面', 'Front view')
      : d.faceAngle < 63
        ? t('侧前方', 'Three-quarter view')
        : d.faceAngle <= 100
          ? t('侧面', 'Profile')
          : t('侧后方', 'From behind')
  const cue =
    model.moment !== undefined
      ? timingTips[smileAt(model.moment).stage]!
      : notice(model, changed === 0 ? 'stance' : changed === 1 ? 'hands' : 'expression', d)
  return (
    <section className="after-portrait">
      <h4>
        {t('人像复盘', 'Directing review')} · {personal ? CAST[scene].name[lang] : look.title[lang]}
      </h4>
      <PoseLabel frame={d} />
      <div className="director-fine">
        {angle} · {t('镜头高', 'Height')} {d.height.toFixed(2)} m · {t('机距', 'Radius')}{' '}
        {d.radius.toFixed(2)} m · {t('头顶留白', 'Headroom')} {Math.round(d.top * 100)}%
      </div>
      {personal ? (
        <>
          <strong>
            {model.moment !== undefined
              ? t('按下快门的瞬间', 'Timing the shutter')
              : t('观察你选择的动作', 'Study your pose')}
          </strong>
          <p>{cue[lang]}</p>
          <details>
            <summary>{t('这组动作可以怎么说', 'How to describe your pose')}</summary>
            {[
              phrases.stance[model.stance],
              phrases.hands[model.hands],
              phrases.expression[model.expression],
            ].map((item) => (
              <p key={item.label.en}>{item.line[lang]}</p>
            ))}
          </details>
        </>
      ) : (
        <>
          <strong>
            {complete
              ? t('拍完给一句具体的反馈', 'Give specific feedback')
              : t('下一次先试这一句', 'Try this line on the next take')}
          </strong>
          <blockquote>{(complete ? look.encourage : look.cues[next]!)[lang]}</blockquote>
          {d.retried && <p>{look.quiz.explain[lang]}</p>}
          <details>
            <summary>{t('想微调时怎么说', 'A gentle adjustment')}</summary>
            <p>{look.correction[lang]}</p>
          </details>
        </>
      )}
      <details>
        <summary>{t('一起选片与结束拍摄', 'Review together and wrap up')}</summary>
        <p>{story.close[lang]}</p>
      </details>
    </section>
  )
}
