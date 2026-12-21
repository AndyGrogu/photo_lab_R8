import { useLayoutEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Undo2 } from 'lucide-react'
import type { BodyKey } from '../../camera/controls'
import { cameraLabel, type Wb } from '../../camera'
import { whiteBalance } from '../../camera/exposure'
import type { Studio } from '../../studio/Studio'
import type { lessonTarget } from '../body/bodyGuide'
import { Glyph, AFSelectGlyph } from '../quick/Glyph'
import { delta, wrap } from '../quick/Layout'
import { useLocale } from '../shared'
import { returnScreen } from './BalanceShift'
import type { CameraScreen } from '../view'
import './white-balance.css'

const isAutomatic = (v: Wb) => v === 'white' || v === 'auto'
const awb = ['auto', 'white'] as const
// C013 → Shooting → White balance. The two AWB priorities share one slot.
// The live preview remains separate from the saved setting until Q/SET.
export function useBalance(
  s: Studio,
  display: CameraScreen,
  show: (value: CameraScreen) => void,
  target: ReturnType<typeof lessonTarget>,
) {
  const { t, lang } = useLocale()
  const active = display?.type === 'balance'
  const [current, select] = useState(s.state.wb)
  const [priority, remember] = useState<'auto' | 'white'>('auto')
  const [choosing, choose] = useState(false)
  const [kelvin, adjust] = useState(s.state.kelvin)
  useLayoutEffect(() => {
    if (!active) return
    const { wb, kelvin } = s.state
    choose(!!display.from && isAutomatic(wb))
    select(wb)
    remember(isAutomatic(wb) ? wb : s.awbPriority)
    adjust(kelvin)
  }, [active])
  useLayoutEffect(() => {
    if (!active) return
    s.previewBalance({
      wbKelvin: whiteBalance({ ...s.state, wb: current, kelvin }, s.scene.kelvin),
    })
    return () => s.previewBalance(null)
  }, [active, current, kelvin, s])
  if (!active) return
  const from = display.from
  const back = () => show(returnScreen(from))
  const label = (id: Wb) =>
    id === 'auto'
      ? t('自动：氛围优先', 'Auto: Ambience priority')
      : id === 'white'
        ? t('自动：白色优先', 'Auto: White priority')
        : cameraLabel('wb', id, lang)
  const automatic = isAutomatic(current)
  const available = s.options
    .wb!.filter((v) => v !== 'white')
    .map((v) => (v === 'auto' ? priority : v))
  const goal = target && target !== 'ready' ? target : undefined
  const asked =
    goal?.goal.type === 'control' && goal.goal.field === 'wb' ? goal.goal.value : goal?.demo?.wb
  const wanted = goal?.demo?.kelvin
  function finish() {
    if (isAutomatic(current)) remember(current)
    s.set({ wb: current, kelvin })
    back()
  }
  function pick(v: Wb) {
    if (!choosing && isAutomatic(v)) remember(v)
    select(v)
  }
  function change(direction: number) {
    if (choosing) {
      pick(current === 'white' ? 'auto' : 'white')
      return
    }
    pick(available[wrap(available.indexOf(current) + direction, available.length)]!)
  }
  function temperature(d: number) {
    adjust(Math.min(10000, Math.max(2500, kelvin + 100 * d)))
  }
  function input(key: BodyKey, d = 1) {
    if (key === 'menu') {
      if (choosing && !from) {
        select(priority)
        choose(false)
      } else back()
    } else if (key === 'set' || key === 'q') finish()
    else if (key === 'afPoint' && automatic) choose(!choosing)
    else if (key === 'main' && current === 'kelvin') temperature(d)
    else if (['main', 'quick', 'left', 'right', 'up', 'down'].includes(key)) change(delta(key, d))
    else return false
    return true
  }
  let highlight: BodyKey = 'quick'
  let hint = t(
    '转机顶速控转盘或按十字键左右选择，按 Q/SET 确认。',
    'Turn Quick Control or use Left/Right. Press Q/SET to confirm.',
  )
  if (choosing) {
    highlight = asked === current ? 'set' : current === 'auto' ? 'right' : 'left'
    hint =
      asked === current
        ? t(
            '按机背十字键中央 Q/SET 确认。',
            'Press Q/SET at the centre of the cross keys to confirm.',
          )
        : t(
            '用机背十字键左右选择氛围优先或白色优先。观察色调，按 Q/SET。',
            'Choose ambience or white priority with Left/Right. Check the tint and press Q/SET.',
          )
  } else if (asked && asked !== current && !(isAutomatic(asked) && automatic)) {
    hint = t(
      '转机顶速控转盘到「' + label(asked) + '」。',
      'Turn Quick Control under your thumb to ' + label(asked) + '.',
    )
  } else if (automatic && asked !== current) {
    highlight = 'afPoint'
    hint = t(
      '按机背星号下方的自动对焦点选择键，比较氛围优先和白色优先。',
      'Press AF point selection below the rear star to compare ambience and white priority.',
    )
  } else if (current === 'kelvin' && kelvin !== wanted) {
    highlight = 'main'
    hint =
      t(
        '食指转快门后的主拨盘，每格 100 K。按 Q/SET 确认。',
        'Turn Main behind the shutter in 100 K steps. Press Q/SET to confirm.',
      ) + (wanted ? t(' 本课示范 ', ' Example ') + wanted + ' K' : '')
  } else if (asked === current) {
    highlight = 'set'
    hint = t(
      '按十字键中央 Q/SET 确认，半按快门回到取景。',
      'Press Q/SET to save. Half-press for live view.',
    )
  }
  function option(id: Wb) {
    return (
      <button
        key={id}
        data-balance={id}
        aria-label={label(id)}
        title={label(id)}
        aria-pressed={id === current}
        onClick={() => (id === current ? finish() : pick(id))}
      >
        <Glyph id="wb" text={label(id)} value={id} />
      </button>
    )
  }
  return {
    title:
      t('白平衡', 'White balance') +
      ' · ' +
      (current === 'kelvin' ? kelvin + ' K' : label(current)),
    highlight,
    hint,
    input,
    field: 'wb',
    wb: current,
    kelvin,
    screen: (
      <div
        className={'r8-q wb-popup' + (choosing ? ' wb-priority' : '')}
        onWheel={(e) => {
          e.stopPropagation()
          input(current === 'kelvin' ? 'main' : 'quick', Math.sign(e.deltaY))
        }}
      >
        {choosing ? (
          <>
            <div className="wb-prompt">{label(current)}</div>
            <div className="wb-pair">{awb.map(option)}</div>
          </>
        ) : (
          <div className="wb-shelf">
            <div className="wb-prompt">
              {current === 'kelvin' ? t('色温', 'Color temperature') : label(current)}
              <i className="dial-mark" />
            </div>
            <div className="wb-row">{available.map(option)}</div>
            {automatic ? (
              <button className="wb-sub" onClick={() => choose(true)}>
                <b>
                  <AFSelectGlyph />
                </b>
                <span>AWB</span> ⇄ <span>AWBᵂ</span>
              </button>
            ) : current === 'kelvin' ? (
              <div className="wb-temperature">
                <button onClick={() => temperature(-1)}>
                  <ChevronLeft />
                </button>
                <span>{kelvin}</span>
                <button onClick={() => temperature(1)}>
                  <ChevronRight />
                </button>
                <i className="dial-mark" />
              </div>
            ) : null}
          </div>
        )}
        <button className="wb-back" onClick={() => input('menu')} aria-label={t('返回', 'Back')}>
          <Undo2 />
        </button>
      </div>
    ),
  }
}
