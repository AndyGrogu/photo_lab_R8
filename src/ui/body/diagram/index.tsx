import {
  useCallback,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { Back } from './Back'
import { Top } from './Top'
import { Finishes, type Paint } from './materials'
import { useDrag } from './useDrag'
import {
  BACK_KEYS,
  BODY_LABELS,
  isArrow,
  isWheel,
  TOP_KEYS,
  type BodyKey,
  type HitArea,
} from '../../../camera/controls'
import type { CameraState } from '../../../camera'
import type { Lang } from '../../../i18n'
import type { Frame } from '../../../studio/frame'
import './body.css'

export interface BodyProps {
  state: CameraState
  frame: Frame
  lang: Lang
  power: 'off' | 'lock' | 'on'
  recording?: boolean
  /** Fill the 3:2 live-view area. The upper-right Q overlay belongs to the body. */
  lcd?: ReactNode
  rearHost?: Element | null
  highlight?: BodyKey | null
  label?: (key: BodyKey) => string | undefined
  onHold?: (key: BodyKey) => (() => void) | undefined
  onPress: (key: BodyKey, direction?: number) => void
  onShutterHold?: (down: boolean) => void
}

interface ViewProps extends Pick<
  BodyProps,
  'onPress' | 'onHold' | 'label' | 'onShutterHold' | 'lang' | 'highlight' | 'lcd' | 'power'
> {
  view: 'top' | 'back'
  width: number
  height: number
  areas: readonly HitArea[]
  movie: boolean
  children: ReactNode
  setHint: (key: BodyKey | null) => void
}

const arrows = new Map<string, BodyKey>([
  ['ArrowUp', 'up'],
  ['ArrowDown', 'down'],
  ['ArrowLeft', 'left'],
  ['ArrowRight', 'right'],
])

/** Native buttons provide activation and focus semantics independently of SVG geometry. */
function View({
  children,
  view,
  width,
  height,
  areas,
  lang,
  lcd,
  power,
  movie,
  onPress,
  onShutterHold,
  onHold,
  label,
  highlight,
  setHint,
}: ViewProps) {
  const held = useRef<BodyProps['onShutterHold']>(undefined)
  const heldClick = useRef(false)
  const releaseAction = useRef<(() => void) | undefined>(undefined)
  const eraseTimer = useRef<number>(undefined)
  const drag = useDrag(onPress, hold, movie)

  function press(e: MouseEvent<HTMLButtonElement>, key: BodyKey) {
    // Pointer and keyboard releases are handled separately for press-and-hold.
    // Keep the zero-detail click available to assistive technology.
    if (e.detail > 0 && (heldClick.current || key === 'erase' || drag.handled.current)) return
    if (key === 'shutter') {
      if (e.shiftKey) return onPress('half')
      if (onShutterHold && e.detail > 0) return
    }
    if (key === 'main' || key === 'quick') {
      const box = e.currentTarget.getBoundingClientRect()
      const left = e.detail > 0 && e.clientX < box.left + box.width / 2 - 1
      onPress(key, left || e.shiftKey ? -1 : 1)
    } else onPress(key)
  }

  function hold() {
    held.current = onShutterHold
    onShutterHold?.(true)
  }

  const cancelErase = useCallback(() => {
    window.clearTimeout(eraseTimer.current)
    eraseTimer.current = undefined
  }, [])

  function startErase() {
    eraseTimer.current = window.setTimeout(() => {
      eraseTimer.current = undefined
      onPress('eraseAll')
    }, 600)
  }

  function finishErase() {
    if (eraseTimer.current === undefined) return
    cancelErase()
    onPress('erase')
  }

  const release = useCallback(() => {
    releaseAction.current?.()
    releaseAction.current = undefined
    const end = held.current
    held.current = undefined
    end?.(false)
  }, [])

  useEffect(() => {
    const cancel = () => {
      release()
      cancelErase()
    }
    window.addEventListener('blur', cancel)
    return () => {
      window.removeEventListener('blur', cancel)
      cancel()
    }
  }, [release, cancelErase, view])

  function pressPointer(e: PointerEvent<HTMLButtonElement>, key: BodyKey) {
    if (e.button !== 0 || !e.isPrimary) return
    const end = onHold?.(key)
    heldClick.current = !!end
    if (end) {
      releaseAction.current = end
      e.currentTarget.setPointerCapture(e.pointerId)
      return
    }
    if (drag.begin(e, key)) return
    if (key === 'erase') startErase()
    if (key === 'shutter' && onShutterHold && !e.shiftKey) {
      e.currentTarget.setPointerCapture(e.pointerId)
      hold()
    }
  }

  function pressKey(e: KeyboardEvent<HTMLButtonElement>, key: BodyKey) {
    if (e.key === 'Escape') {
      drag.cancel()
      release()
      cancelErase()
      return
    }
    const arrow = arrows.get(e.key)
    if (
      arrow &&
      (isWheel(key) || key === 'set' || isArrow(key) || key === 'mfn' || key === 'power')
    ) {
      e.preventDefault()
      e.stopPropagation()
      const direction = arrow === 'up' || arrow === 'right' ? 1 : -1
      if (key === 'power') {
        const position = power === 'off' ? -1 : power === 'on' ? 1 : 0
        onPress(key, Math.max(-1, Math.min(1, position + direction)))
      } else if (isWheel(key) || key === 'mfn') onPress(key, direction)
      else onPress(arrow)
      return
    }
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.stopPropagation()
    if (!e.repeat) releaseAction.current = onHold?.(key)
    if (releaseAction.current) {
      e.preventDefault()
      return
    }
    if (key === 'erase') {
      e.preventDefault()
      if (!e.repeat) startErase()
    }
    if (key === 'shutter' && (e.shiftKey || onShutterHold)) {
      e.preventDefault()
      if (!e.repeat) {
        if (e.shiftKey) onPress('half')
        else hold()
      }
    }
  }

  const title =
    view === 'top'
      ? lang === 'zh'
        ? '机身顶部'
        : 'Top controls'
      : lang === 'zh'
        ? '机身背面'
        : 'Rear controls'
  return (
    <div className={'r8-body-view r8-body-' + view} role="group" aria-label={title}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true"
        focusable="false"
        textAnchor="middle"
      >
        {children}
      </svg>
      {view === 'back' && power !== 'off' && (
        <div className="r8-body-lcd" aria-hidden="true">
          {lcd}
          <span className="r8-lcd-q">Q</span>
        </div>
      )}
      {areas.map(([key, x, y, w, h = w]) => (
        <button
          type="button"
          key={key}
          className="r8-body-key"
          data-body-key={key}
          data-highlight={
            highlight === key ||
            (highlight === 'half' && key === 'shutter') ||
            (highlight === 'eraseAll' && key === 'erase') ||
            undefined
          }
          data-drag={
            isWheel(key) ||
            isArrow(key) ||
            ['power', 'mfn', 'set', 'shutter', 'movie'].includes(key) ||
            undefined
          }
          aria-label={label?.(key) ?? BODY_LABELS[key][lang]}
          style={{
            left: ((x - w / 2) * 100) / width + '%',
            top: ((y - h / 2) * 100) / height + '%',
            width: (w * 100) / width + '%',
            height: (h * 100) / height + '%',
            borderRadius:
              key === 'q' || key === 'lens'
                ? '4px'
                : key === 'main' || key === 'power'
                  ? '20%'
                  : '50%',
          }}
          onPointerEnter={() => setHint(key)}
          onPointerLeave={() => {
            setHint(null)
            if (key === 'erase') cancelErase()
          }}
          onFocus={() => setHint(key)}
          onBlur={(e) => {
            setHint(null)
            drag.blur(e.currentTarget)
            if (key === 'shutter' || releaseAction.current) release()
            if (key === 'erase') cancelErase()
          }}
          onPointerDown={(e) => pressPointer(e, key)}
          onPointerMove={drag.move}
          onPointerUp={(e) => {
            drag.finish(e)
            if (key === 'erase') finishErase()
            else release()
          }}
          onLostPointerCapture={(e) => {
            drag.blur(e.currentTarget)
            release()
          }}
          onPointerCancel={() => {
            drag.cancel()
            cancelErase()
            release()
          }}
          onClick={(e) => press(e, key)}
          onKeyDown={(e) => pressKey(e, key)}
          onKeyUp={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.stopPropagation()
              if (key === 'shutter' || releaseAction.current) release()
              if (key === 'erase') {
                e.preventDefault()
                finishErase()
              }
            }
          }}
          onContextMenu={(e) => {
            if (key === 'shutter') {
              e.preventDefault()
              if (!drag.handled.current || e.button === 2) onPress('half')
            }
          }}
        />
      ))}
    </div>
  )
}

export function Body(props: BodyProps) {
  const id = useId()
  const [hint, setHint] = useState<BodyKey | null>(null)
  const paint = useCallback<Paint>((name) => 'url(#' + id + name + ')', [id])
  const body = useRef<HTMLDivElement>(null)
  const wheel = useRef({ key: '', at: 0, delta: 0 })
  const { frame, state, power, lang, onPress } = props
  const turn = useEffectEvent((event: WheelEvent) => {
    if (!(event.target instanceof HTMLButtonElement)) return
    const key = event.target.dataset.bodyKey as BodyKey
    if (!isWheel(key) && key !== 'mfn') return
    event.preventDefault()
    event.stopPropagation()
    const step = wheel.current
    const delta = event.deltaX || -event.deltaY
    if (step.key !== key || event.timeStamp - step.at > 160 || step.delta * delta < 0)
      step.delta = 0
    step.at = event.timeStamp
    step.key = key
    step.delta += delta * (event.deltaMode ? 32 : 1)
    if (Math.abs(step.delta) >= 28) {
      onPress(key, Math.sign(step.delta))
      step.delta = 0
    }
  })
  useEffect(() => {
    const node = body.current!
    // A native non-passive listener keeps the enclosing inspector still while turning a dial.
    node.addEventListener('wheel', turn, { passive: false })
    return () => node.removeEventListener('wheel', turn)
  }, [])

  const rear = (
    <View
      {...props}
      movie={!!frame.movie}
      setHint={setHint}
      view="back"
      width={350}
      height={240}
      areas={BACK_KEYS}
    >
      <Back
        paint={paint}
        power={power}
        frame={frame}
        hasLcd={!!props.rearHost || props.lcd != null}
        lang={lang}
        recording={props.recording ?? false}
      />
    </View>
  )
  return (
    <div className="r8-camera-body" ref={body}>
      <View
        {...props}
        movie={!!frame.movie}
        setHint={setHint}
        view="top"
        width={400}
        height={247}
        areas={TOP_KEYS}
      >
        <Finishes id={id} />
        <Top paint={paint} state={state} movie={!!frame.movie} power={power} />
      </View>
      <div className="r8-body-gap">
        {hint && (
          <span className="r8-body-tip" aria-hidden="true">
            {props.label?.(hint) ?? BODY_LABELS[hint][lang]}
          </span>
        )}
      </div>
      {props.rearHost
        ? createPortal(<div className="r8-camera-body enhanced-back">{rear}</div>, props.rearHost)
        : rear}
    </div>
  )
}
