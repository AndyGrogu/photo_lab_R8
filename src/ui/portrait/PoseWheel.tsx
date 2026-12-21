import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type WheelEvent,
} from 'react'
import { Check, ChevronLeft, ChevronRight, CircleDotDashed, Hand } from 'lucide-react'
import type { Studio } from '../../studio/Studio'
import type { Directing, HandSide } from '../../portrait/types'
import type { phrases } from '../../portrait/direction/phrases'
import { IconButton, Modal, useLocale } from '../shared'
import './pose-wheel.css'

interface Photo {
  value: string
  label: string
  image: string
}

export interface PoseChoice extends Photo {
  rimLabel?: string
  right?: Photo
  pair?: { label: string; image: string; available: boolean; active: boolean }
}

interface Picker {
  field: keyof typeof phrases | 'look'
  title: string
  choices: PoseChoice[]
  value: string
  disabled?: boolean
  studio: Studio
  next: (value: string, paired: boolean) => Directing
  applied: () => void
}

interface Session {
  preview: (value: string, paired: boolean) => void
  close: (apply: boolean) => void
}

export function PosePicker(props: Picker) {
  const { field, title, choices, value, disabled } = props
  const [session, setSession] = useState<Session>()
  const current = choices.findIndex(
    (choice) => choice.value === value || choice.right?.value === value,
  )
  const choice = choices[current]!
  const selected = choice.right?.value === value ? choice.right : choice
  function begin() {
    const original = props.studio.direction!
    const preview = props.studio.previewPoses()
    setSession({
      preview(nextValue, paired) {
        const initial = nextValue === value && paired === !!choice.pair?.active
        preview.show(initial ? original : props.next(nextValue, paired))
      },
      close(apply) {
        preview.finish(apply)
        setSession(undefined)
        if (apply) props.applied()
      },
    })
  }
  return (
    <>
      <button
        type="button"
        className="pose-picker"
        data-pose={field}
        value={value}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={!!session}
        title={title + ' · ' + selected.label}
        onClick={begin}
      >
        <img src={selected.image} alt="" draggable={false} />
        <span>
          <small>{title}</small>
          <strong>{selected.label}</strong>
        </span>
        <CircleDotDashed size={15} />
      </button>
      {session && <PoseWheel {...props} current={current} session={session} />}
    </>
  )
}

const turn = Math.PI * 2
const wrap = (n: number, total: number) => ((n % total) + total) % total

function PoseWheel({
  field,
  title,
  choices,
  value,
  session,
  current,
}: Picker & { session: Session; current: number }) {
  const { t } = useLocale()
  const count = choices.length
  // Leave the angle unwrapped, including across the last/first item.
  const [position, rotate] = useState(current)
  const [side, setSide] = useState<HandSide>(choices[current]!.right?.value === value ? 'R' : 'L')
  const [couple, link] = useState(() => choices[position]!.pair?.active ?? true)
  const index = wrap(position, count)
  const option = choices[index]!
  const photo = side === 'R' && option.right ? option.right : option
  const pair = option.pair
  const paired = !!pair?.available && couple
  useLayoutEffect(() => session.preview(photo.value, paired), [session, photo.value, paired])
  const ring = useRef<HTMLDivElement>(null)
  const drag = useRef<{
    id: number
    x: number
    y: number
    last: number
    distance: number
    start: number
  } | null>(null)
  const dragged = useRef(false)
  const delta = useRef(0)
  const step = turn / count
  const move = (n: number) => rotate((p) => p + n)
  function focusRing() {
    ring.current!.focus({ preventScroll: true })
  }
  function accept() {
    session.close(true)
  }
  function pointAt(i: number) {
    const offset = wrap(i - index, count)
    move(offset > count / 2 ? offset - count : offset)
  }
  function keyDown(e: KeyboardEvent) {
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        move(1)
        break
      case 'ArrowUp':
      case 'ArrowLeft':
        move(-1)
        break
      case 'Home':
        pointAt(0)
        break
      case 'End':
        pointAt(count - 1)
        break
      case 'Enter':
        if (e.target instanceof HTMLButtonElement && e.target.tabIndex === 0) return
        accept()
        break
      case ' ':
        if (e.target !== ring.current) return
        accept()
        break
      default:
        return
    }
    e.preventDefault()
  }
  function spin(e: WheelEvent) {
    if (e.ctrlKey) return
    const amount = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
    if (delta.current * amount < 0) delta.current = 0
    delta.current += amount
    if (Math.abs(delta.current) >= (e.deltaMode === 0 ? 40 : 1)) {
      move(Math.sign(delta.current))
      delta.current = 0
    }
  }
  function begin(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || !e.isPrimary) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = rect.left + rect.width / 2,
      y = rect.top + rect.height / 2
    dragged.current = false
    drag.current = {
      id: e.pointerId,
      x,
      y,
      last: Math.atan2(e.clientY - y, e.clientX - x),
      distance: 0,
      start: position,
    }
    const target = e.target as Element
    target.setPointerCapture(e.pointerId)
  }
  function slide(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d || d.id !== e.pointerId || !e.buttons) return
    const angle = Math.atan2(e.clientY - d.y, e.clientX - d.x)
    const diff = angle - d.last
    d.last = angle
    d.distance += Math.atan2(Math.sin(diff), Math.cos(diff))
    const offset = Math.round(d.distance / step)
    if (offset !== 0) dragged.current = true
    rotate(d.start - offset)
  }
  useEffect(focusRing, [])
  return (
    <Modal
      title={t(title + '转盘', title)}
      close={() => session.close(false)}
      className="pose-wheel"
    >
      <div className="pose-wheel-body" data-wheel={field} onKeyDown={keyDown} onWheel={spin}>
        <div className="pose-orbit">
          <div
            ref={ring}
            className="pose-ring"
            data-density={count > 15 ? 'dense' : count > 9 ? 'regular' : 'sparse'}
            role="listbox"
            aria-label={title}
            aria-activedescendant={'pose-choice-' + index}
            tabIndex={0}
            onPointerDown={begin}
            onPointerMove={slide}
            onLostPointerCapture={() => {
              drag.current = null
            }}
          >
            {choices.map((choice, i) => {
              const angle = ((i - position) * 360) / count
              const item = side === 'R' && choice.right ? choice.right : choice
              return (
                <button
                  key={choice.value}
                  id={'pose-choice-' + i}
                  type="button"
                  role="option"
                  title={item.label}
                  aria-label={item.label}
                  aria-selected={i === index}
                  tabIndex={-1}
                  className="pose-choice"
                  data-choice={choice.value}
                  data-right={choice.right?.value}
                  style={{
                    transform:
                      'translate(-50%, -50%) rotate(' +
                      angle +
                      'deg) translateY(-42cqw) rotate(' +
                      -angle +
                      'deg)',
                  }}
                  onClick={(e) => {
                    if (e.detail && dragged.current) return
                    pointAt(i)
                    focusRing()
                  }}
                >
                  <img
                    src={choice.pair?.available && couple ? choice.pair.image : item.image}
                    alt=""
                    draggable={false}
                  />
                  <span>{choice.rimLabel ?? choice.label}</span>
                </button>
              )
            })}
          </div>
          <div className="pose-hub">
            <div className="pose-preview">
              <IconButton
                icon={ChevronLeft}
                label={t('上一项', 'Previous')}
                onClick={() => {
                  move(-1)
                  focusRing()
                }}
              />
              <img src={paired ? pair.image : photo.image} alt={photo.label} draggable={false} />
              <IconButton
                icon={ChevronRight}
                label={t('下一项', 'Next')}
                onClick={() => {
                  move(1)
                  focusRing()
                }}
              />
            </div>
            <div className="wheel-name" aria-live="polite">
              <strong>{option.right ? option.rimLabel : option.label}</strong>
              <small className="mono">
                {index + 1} / {count}
              </small>
            </div>
            {option.right && (
              <div
                role="group"
                className="hand-side"
                aria-label={t('模特的左右手', 'Model’s hand')}
              >
                {(['L', 'R'] as const).map((s) => (
                  <button
                    type="button"
                    key={s}
                    data-side={s}
                    aria-pressed={side === s}
                    onClick={() => {
                      setSide(s)
                      focusRing()
                    }}
                  >
                    {s === 'L' ? t('左手', 'Left') : t('右手', 'Right')}
                  </button>
                ))}
              </div>
            )}
            {pair &&
              (pair.available ? (
                <label className="pose-pair">
                  <input
                    type="checkbox"
                    checked={couple}
                    onChange={(e) => link(e.target.checked)}
                  />
                  <Hand size={14} />
                  {t('搭配', 'Add ')}
                  {pair.label}
                </label>
              ) : (
                <small className="pair-limit">
                  {t(
                    '右手正在撑地，站立后可搭配' + pair.label,
                    'Stand up to add ' + pair.label + '.',
                  )}
                </small>
              ))}
            <div className="pose-actions">
              <button type="button" className="cancel-pose" onClick={() => session.close(false)}>
                {t('取消', 'Cancel')}
              </button>
              <button type="button" className="primary use-pose" onClick={accept}>
                <Check size={16} />
                {t('应用' + title, 'Apply')}
              </button>
            </div>
          </div>
        </div>
        <p className="wheel-help">
          {t(
            '点选、拖动、滚动或按 ← → 实时预览。Enter 应用，Esc 还原。',
            'Click, drag, scroll or use ← → to preview. Enter applies, Esc restores.',
          )}
        </p>
      </div>
    </Modal>
  )
}
