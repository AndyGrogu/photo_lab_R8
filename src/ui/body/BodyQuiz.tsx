import { useState } from 'react'
import { ArrowRight, CheckCircle2, CircleAlert, RefreshCw } from 'lucide-react'
import { Body } from './diagram'
import { BODY_LABELS, type BodyKey } from '../../camera/controls'
import { type Studio } from '../../studio/Studio'
import { Modal, useLocal, useLocale } from '../shared'

const tasks: [BodyKey, string, string, string, string][] = [
  [
    'shutter',
    '先半按合焦，再按到底拍照。',
    'Half-press to focus, then press fully to take a picture.',
    '右手食指自然落在手柄顶部。',
    'Your right index finger rests at the top of the grip.',
  ],
  [
    'mode',
    '要从 A+ 切到 Av，应该转哪里？',
    'Which control changes A+ to Av?',
    '机顶右肩，带有拍摄模式标记。',
    'The engraved dial on the right shoulder.',
  ],
  [
    'main',
    '在 Av 中改变光圈，使用食指下的拨盘。',
    'Change the aperture in Av with the dial under your index finger.',
    '主拨盘在快门后方。M 下它默认改变快门速度。',
    'The Main dial is behind the shutter. In M it normally controls shutter speed.',
  ],
  [
    'quick',
    '在 M 中用拇指改变光圈。',
    'In M, change the aperture with your thumb.',
    '速控转盘在机顶右后方。Av 下用它调曝光补偿。',
    'The Quick Control dial sits on the rear edge. In Av it controls compensation.',
  ],
  [
    'movie',
    '我要切换到短片记录，先拨哪个开关？',
    'Which switch selects movie recording mode?',
    '机顶左肩的静止图像／短片切换开关。',
    'The stills/movie switch sits on the left shoulder.',
  ],
  [
    'record',
    '开始或停止短片记录。',
    'Start or stop recording a movie.',
    '机顶的红色按钮，静止图像模式下也可以按。',
    'The red button also starts a clip from stills mode.',
  ],
  [
    'mfn',
    '要用同一按钮连续切换多组拨盘功能。',
    'Cycle through groups of dial functions with one button.',
    'M-Fn 在快门和主拨盘之间。',
    'M-Fn sits between the shutter and Main dial.',
  ],
  [
    'power',
    '防止误碰拨盘，找到 LOCK 所在的开关。',
    'Find the switch marked LOCK to prevent accidental dial changes.',
    '电源开关围绕速控转盘。',
    'The power switch wraps around the Quick Control dial.',
  ],
  [
    'afOn',
    '不用快门，直接用拇指启动自动对焦。',
    'Start autofocus with your thumb, independently of the shutter.',
    'AF-ON 在机背靠右上方，位于星号左侧。',
    'AF-ON is at the upper right of the back, left of the star.',
  ],
  [
    'aeLock',
    '测好脸部亮度后锁住曝光，再重新构图。',
    'Lock exposure on the face before recomposing.',
    '机背右上角的星号键。',
    'The star key at the top right of the back.',
  ],
  [
    'afPoint',
    '手动对焦时，找出可以放大细节的键。',
    'Find the key that magnifies the view in manual focus.',
    '星号下方的对焦点选择键也有蓝色放大镜标记。',
    'Below the star, look for the AF point button and blue magnifier.',
  ],
  [
    'menu',
    '进入机身的多页设置菜单。',
    'Open the camera’s multi-page settings.',
    'MENU 位于取景器左侧。',
    'MENU is to the left of the viewfinder.',
  ],
  [
    'set',
    '用实体键打开速控或确认选项。',
    'Use the physical button that opens Quick Control and confirms choices.',
    '十字键中间的 Q/SET。',
    'Q/SET sits at the centre of the cross keys.',
  ],
  [
    'info',
    '改变取景信息显示。',
    'Cycle through viewfinder information.',
    'INFO 位于屏幕右侧、十字键上方。',
    'INFO is to the right of the screen, above the cross keys.',
  ],
  [
    'play',
    '查看刚拍下的照片。',
    'Review the picture you just took.',
    '机背下方的蓝色三角形标记。',
    'Look for a blue triangle below the cross keys.',
  ],
  [
    'erase',
    '在 Fv 中短按重设当前项目，长按恢复全部自动。',
    'In Fv, tap to reset one exposure setting or hold to reset all.',
    '回放键右边的删除键，在 Fv 有另一个用途。',
    'The Erase button beside playback has this second role in Fv.',
  ],
]

export function BodyQuiz({ studio: s, close }: { studio: Studio; close: () => void }) {
  const { lang, t } = useLocale()
  const [order, setOrder] = useState(tasks)
  const [best, remember] = useLocal('bodyScore', 0)
  const [answers, answer] = useState<BodyKey[]>([])
  const [index, step] = useState(0)
  const correct = answers.filter((key, i) => order[i]![0] === key).length
  const finished = index === order.length
  const task = order[index]
  const key = answers[index]
  function pick(input: BodyKey) {
    if (key || finished) return
    const choice = input === 'half' ? 'shutter' : input === 'eraseAll' ? 'erase' : input
    const marks = [...answers, choice]
    answer(marks)
    if (marks.length === tasks.length)
      remember(Math.max(best, correct + Number(choice === task![0])))
  }
  function restart(missed: boolean) {
    setOrder(missed ? order.filter(([key], i) => answers[i] !== key) : tasks)
    answer([])
    step(0)
  }
  return (
    <Modal
      className="wide body-quiz"
      title={t('机身认键练习', 'Find the controls')}
      close={close}
      subtitle={t(
        '在图中点选对应的按键或拨盘。这里的操作不会改变拍摄设置。',
        'Pick a button or dial on the diagram. Your shooting settings stay unchanged.',
      )}
    >
      <div className="quiz-grid">
        <div className="quiz-body">
          <Body
            state={s.state}
            frame={s.frame}
            lang={lang}
            power="on"
            onPress={pick}
            highlight={key ? task![0] : null}
          />
        </div>
        <div className="quiz-task scroll">
          <div className="part-title">
            <b>
              {t('答对 ', 'Correct ')}
              {correct} / {order.length}
            </b>
            <span>
              {t('整套最佳 ', 'Best full set ')}
              {best} / {tasks.length}
            </span>
          </div>
          <progress value={answers.length} max={order.length} />
          {finished ? (
            <>
              <h2>
                {correct === order.length
                  ? t('全部答对', 'Perfect round')
                  : t('练习完成', 'Round complete')}
              </h2>
              <p>
                {correct === order.length
                  ? t(
                      '拿起自己的 R8，试着不看机背找到 AF-ON 和曝光锁。',
                      'Pick up your R8 and find AF-ON and AE lock by touch.',
                    )
                  : t('可以再练一次没找到的按键。', 'Try the controls you missed once more.')}
              </p>
              {correct < order.length && (
                <button className="primary" onClick={() => restart(true)}>
                  {t('只练错题', 'Review misses')} <ArrowRight size={15} />
                </button>
              )}
              <button className="subtle" onClick={() => restart(false)}>
                <RefreshCw size={15} />
                {t('再练整套', 'Full set again')}
              </button>
            </>
          ) : (
            task && (
              <>
                <small className="overline">
                  {t('第 ' + (index + 1) + ' 题', 'Question ' + (index + 1))}
                </small>
                <h2>{t(task[1], task[2])}</h2>
                {key ? (
                  <>
                    <div className={'quiz-answer ' + (key === task[0] ? 'pass' : 'miss')}>
                      {key === task[0] ? <CheckCircle2 size={18} /> : <CircleAlert size={18} />}
                      <b>
                        {key === task[0]
                          ? t('答对了', 'Correct')
                          : t('你点了 ', 'You chose ') + BODY_LABELS[key][lang]}
                      </b>
                    </div>
                    <h3>{BODY_LABELS[task[0]][lang]}</h3>
                    <p>{t(task[3], task[4])}</p>
                    <button className="primary" onClick={() => step(index + 1)}>
                      {index === order.length - 1 ? t('查看结果', 'Results') : t('下一题', 'Next')}
                      <ArrowRight size={15} />
                    </button>
                  </>
                ) : (
                  <p>
                    {t(
                      '点击图中的实体控件作答。',
                      'Click a physical control in the drawing to answer.',
                    )}
                  </p>
                )}
              </>
            )
          )}
        </div>
      </div>
    </Modal>
  )
}
