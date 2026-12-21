import { eyesClosed } from '../../portrait/types'
import { useState } from 'react'
import { ArrowLeft, ArrowRight, Images } from 'lucide-react'
import { lessonNumber } from '../../courses/chapters/direction'
import { CAST } from '../../portrait/catalog'
import { cueNames } from '../../portrait/direction/coaching'
import { reflectorNotes } from '../../portrait/stories/lightStudy'
import { pairHorizontal } from '../../portrait/scene/framing'
import { fromBehind } from '../../portrait/session'
import { notice } from '../../portrait/direction/observe'
import { stories } from '../../portrait/stories'
import type { LocationId } from '../../portrait/types'
import { Modal, useLocale } from '../shared'

interface Props {
  site: LocationId
  index: number
  start?: () => void
}

export function PortraitSteps({ site, index, start }: Props) {
  const { lang, t } = useLocale()
  const [open, toggle] = useState(false)
  const [step, show] = useState(0)
  const model = CAST[site].name[lang]
  const { looks, welcome } = stories[site]
  const look = looks[index]!
  const { pose, cues, quiz } = look
  const n = lessonNumber(site, index)
  const compare = step === 3
  const lighting = step === 4
  const wide = pairHorizontal(site, look, step)
  const back = fromBehind(pose.face, look.view.bearing)
  const captions = lighting
    ? [t('收起反光板', 'Backlight only'), t('加反光板', 'Reflector added')]
    : compare
      ? [t('换位前', 'From another side'), t('示范机位', 'Suggested angle')]
      : [t('引导前', 'Before'), t('听完这句', 'After the cue')]
  const text = lighting
    ? t(
        '在「找角度」切到侧逆光。用 M 档固定光圈、快门和 ISO，拍一张，再选「逆光＋反光板」拍第二张。',
        'In Frame, choose Backlight. Use M with fixed aperture, shutter speed and ISO. Shoot again with Backlight + fill.',
      )
    : compare
      ? look.framing[lang]
      : cues[step]![lang]
  const observation = lighting
    ? reflectorNotes[site][lang]
    : compare
      ? look.reason[lang]
      : back && step === 2
        ? t(
            '先从斜后方看颈肩线和帽檐或发尾。退回原机位，再给人物面向的方向留出空间。',
            'Study the neck, shoulder and hair or hat from the rear quarter. Return to the shooting position and leave room ahead of the subject.',
          )
        : notice(pose, step === 0 ? 'stance' : step === 1 ? 'hands' : 'expression')[lang]
  const names = [
    ...cueNames.map((item) => item[lang]),
    t('换机位', 'Viewpoint'),
    t('比用光', 'Lighting'),
  ]
  if (back) names[2] = t('头部朝向', 'Head turn')
  function close() {
    toggle(false)
  }
  return (
    <>
      <button
        className="text-button show-steps"
        onClick={() => {
          show(0)
          toggle(true)
        }}
      >
        <Images size={15} />
        {t('分步对照', 'Before & after')}
      </button>
      {open && (
        <Modal
          title={look.title[lang] + ' · ' + t('分步对照', 'Before & after')}
          close={close}
          className="wide portrait-steps"
        >
          <div className="step-comparison">
            <div className="step-photos">
              <div className="pair-title">
                {lighting
                  ? t(
                      '同一动作与机位，曝光不变。先看阴影，再看远处的背景。',
                      'Same pose, camera and exposure. Compare the shadows, then the distant background.',
                    )
                  : compare
                    ? t(
                        '动作和焦段保持不变，绕到另一侧重新取景。',
                        'Same pose and lens. Walk around her, then reframe.',
                      )
                    : t(
                        '这两张固定机位，看看她听完这句话有什么变化。',
                        'Same camera position. Compare her response to this single cue.',
                      )}
              </div>
              <div className={'portrait-pair' + (wide ? ' stacked' : '')} key={step}>
                {captions.map((caption, i) => (
                  <figure key={i} data-light={lighting ? (i ? 'reflector' : 'back') : undefined}>
                    <img
                      alt={caption + ' · ' + names[step]}
                      src={
                        compare && i === 1
                          ? './examples/' + n + '.jpg'
                          : './direction/' + n + '-' + step + (i ? 'b' : 'a') + '.jpg'
                      }
                    />
                    <figcaption>{caption}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
            <div className="step-script">
              <div className="step-select">
                {names.map((name, i) => (
                  <button key={i} aria-pressed={step === i} onClick={() => show(i)}>
                    <i>0{i + 1}</i>
                    {name}
                  </button>
                ))}
              </div>
              <div className="scroll step-lines" key={step} aria-live="polite">
                {step === 0 && (
                  <details>
                    <summary>{t('先和她打个招呼', 'Start with a greeting')}</summary>
                    <p>{welcome[lang]}</p>
                  </details>
                )}
                {step === quiz.step && (
                  <div className="model-line">
                    <span>{model}</span>
                    {quiz.question[lang]}
                  </div>
                )}
                <h3>
                  {lighting
                    ? t('现场怎么试', 'Try it on set')
                    : compare
                      ? t('摄影师怎么走', 'Moving the camera')
                      : t('摄影师可以这样说', 'Try saying this')}
                </h3>
                <blockquote>{text}</blockquote>
                {step === quiz.step && (
                  <div className="model-line">
                    <span>{model}</span>
                    {quiz.reply[lang]}
                  </div>
                )}
                <h3>
                  {lighting
                    ? t('用光观察', 'Read the light')
                    : compare
                      ? t('这样取景的理由', 'Why frame this way?')
                      : t('对照照片，留意这里', 'What to look for')}
                </h3>
                <p>{observation}</p>
                {step === 2 && !back && !eyesClosed(pose.expression) && (
                  <p>{notice(pose, 'gaze')[lang]}</p>
                )}
                {step === quiz.step && (
                  <details>
                    <summary>{t('两种说法的区别', 'Compare two phrases')}</summary>
                    <p>{quiz.alternative[lang]}</p>
                    <p>{quiz.explain[lang]}</p>
                  </details>
                )}
                {compare && (
                  <>
                    <h3>{t('把照片给她看看', 'Show her the picture')}</h3>
                    <blockquote>{look.encourage[lang]}</blockquote>
                  </>
                )}
              </div>
              <footer>
                <button className="subtle" onClick={() => show(step - 1)} disabled={step === 0}>
                  <ArrowLeft size={15} />
                  {t('上一步', 'Back')}
                </button>
                {lighting ? (
                  <button
                    className="primary"
                    onClick={() => {
                      close()
                      start?.()
                    }}
                  >
                    {start
                      ? t('开始这组引导', 'Start directing')
                      : t('回到现场', 'Back to practice')}
                    <ArrowRight size={15} />
                  </button>
                ) : (
                  <button className="primary" onClick={() => show(step + 1)}>
                    {t('下一步', 'Next')}
                    <ArrowRight size={15} />
                  </button>
                )}
              </footer>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
