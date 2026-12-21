import { useState } from 'react'
import { Check, Hand, Repeat2 } from 'lucide-react'
import type { Studio } from '../../studio/Studio'
import { CAST } from '../../portrait/catalog'
import { stories } from '../../portrait/stories'
import { alternatives } from '../../portrait/direction/alternatives'
import { waiting, type LocationId } from '../../portrait/types'
import { useLocale } from '../shared'

type Phase = 'start' | 'ask' | 'rest' | 'resume' | 'finish'

export function ChangePose({ studio: s, site }: { studio: Studio; site: LocationId }) {
  const { t, lang } = useLocale()
  const [phase, set] = useState<Phase>('start')
  const index = s.direction!.look
  const look = stories[site].looks[index]!
  const option = alternatives[site][index]!
  function begin() {
    s.adjustModel(look.pose)
    set('ask')
  }
  return (
    <div className="adapt-pose">
      <h3>{t('如果她想换个动作', 'When she wants a change')}</h3>
      {phase === 'start' ? (
        <>
          <p>
            {t(
              '从这组的示范姿势开始。先听她怎么说，再决定能不能继续。两种结局都可以，这段不打分。',
              'Start with this example pose. Listen first, then find out if she wants to continue. Either ending is fine. This exercise is ungraded.',
            )}
          </p>
          <button className="subtle" onClick={begin}>
            <Repeat2 size={15} />
            {t('从示范动作开始', 'Start from the example pose')}
          </button>
        </>
      ) : (
        <>
          <div className="model-line">
            <span>{CAST[site].name[lang]}</span>
            {option.request[lang]}
          </div>
          {phase === 'ask' && (
            <>
              <p>
                {t(
                  '先放下相机，不需要她保持原来的动作。',
                  'Lower your camera. Let her drop the pose.',
                )}
              </p>
              <button
                className="subtle"
                disabled={s.posing}
                onClick={() => {
                  s.adjustModel(waiting)
                  set('rest')
                }}
              >
                <Hand size={15} />
                {t('好，咱们先停一下。', 'Of course. Let’s take a break.')}
              </button>
            </>
          )}
          {phase === 'rest' && (
            <>
              <h3>{t('等她休息好，再这样邀请', 'After a break, try this invitation')}</h3>
              <blockquote>{option.answer[lang]}</blockquote>
              <p>
                {t(
                  '实拍时由她决定。这里可以练习两种回应。',
                  'Let her decide in real life. Practise either response here.',
                )}
              </p>
              <button className="subtle" disabled={s.posing} onClick={() => set('finish')}>
                {t('她想今天先拍到这儿', 'She wants to finish for today')}
              </button>
              <button
                className="subtle"
                disabled={s.posing}
                onClick={() => {
                  s.adjustModel({ ...look.pose, ...option.pose })
                  set('resume')
                }}
              >
                {t('她愿意试试新动作', 'She wants to try the new pose')}
              </button>
            </>
          )}
          {phase === 'resume' && (
            <>
              <strong>
                <Check size={15} />
                {t('换好动作，再检查取景', 'Recheck the new framing')}
              </strong>
              <p>
                {t(
                  '先看看她现在站得舒不舒服，再查画面边缘。需要腾出空间时先移动相机。拍下新动作，可以在相册和原片对比。',
                  'Check that she feels comfortable. Inspect the frame edges and move yourself to make room. Take the new picture and compare it in the album.',
                )}
              </p>
              <blockquote>
                {t(
                  '这样站舒服些吗？你觉得可以了咱们再拍。',
                  'Is that more comfortable? We’ll shoot when you feel ready.',
                )}
              </blockquote>
            </>
          )}
          {phase === 'finish' && (
            <>
              <strong>
                <Check size={15} />
                {t('到这里就好', 'Finish here')}
              </strong>
              <blockquote>
                {t(
                  '好，今天就到这儿。谢谢你告诉我。要不要现在一起看两张，还是晚点再选？',
                  'Let’s finish here. Thanks for telling me. Would you like to look at a couple now or choose later?',
                )}
              </blockquote>
              <p>
                {t(
                  '放下相机，不补拍。先问她想保留哪些，再单独确认是否可以分享。',
                  'Put the camera away. Ask which photos she wants to keep, then ask separately about sharing.',
                )}
              </p>
            </>
          )}
          {(phase === 'finish' || phase === 'resume') && (
            <button className="text-button" onClick={begin}>
              <Repeat2 size={14} />
              {t('再练一次', 'Try again')}
            </button>
          )}
        </>
      )}
    </div>
  )
}
