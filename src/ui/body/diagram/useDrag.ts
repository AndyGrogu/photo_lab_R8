import { useCallback, useEffect, useLayoutEffect, useRef, type PointerEvent } from 'react'
import { dragStep, isArrow, isWheel, powerAt, type BodyKey } from '../../../camera/controls'
import type { BodyProps } from '.'

type Input = PointerEvent<HTMLButtonElement>
interface Drag {
  key: BodyKey
  element: HTMLButtonElement
  id: number
  x: number
  y: number
  start: number
}

function switchValue(e: Input) {
  const view = e.currentTarget.parentElement!.getBoundingClientRect()
  return powerAt(
    (400 * (e.clientX - view.left)) / view.width,
    (247 * (e.clientY - view.top)) / view.height,
  )
}

/** Only the active pointer owns a drag. Distances stay in CSS pixels so an
 * expanded illustration and the compact panel use the same fine adjustments. */
export function useDrag(onPress: BodyProps['onPress'], hold: () => void, movie: boolean) {
  const active = useRef<Drag | null>(null)
  const repeat = useRef<number>(undefined)
  const handled = useRef(false)
  const send = useRef(onPress)
  useLayoutEffect(() => {
    send.current = onPress
  }, [onPress])

  const cancel = useCallback(() => {
    window.clearTimeout(repeat.current)
    const drag = active.current
    if (!drag) return
    active.current = null
    delete drag.element.dataset.turn
    delete drag.element.dataset.stage
    if (drag.element.hasPointerCapture(drag.id)) drag.element.releasePointerCapture(drag.id)
  }, [])

  useEffect(() => {
    window.addEventListener('blur', cancel)
    return () => {
      window.removeEventListener('blur', cancel)
      cancel()
    }
  }, [cancel])

  function begin(e: Input, key: BodyKey) {
    handled.current = false
    const touch = key === 'shutter' && e.pointerType !== 'mouse' && !e.shiftKey
    if (!touch && !isWheel(key) && !isArrow(key) && !['set', 'mfn', 'power', 'movie'].includes(key))
      return false
    const element = e.currentTarget
    active.current = {
      element,
      key,
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      start: e.timeStamp,
    }
    element.setPointerCapture(e.pointerId)
    if (touch) {
      handled.current = true
      element.dataset.stage = 'half'
      onPress('half')
    } else if (key === 'power') {
      element.dataset.stage = String(switchValue(e))
    } else if (isArrow(key)) {
      const step = () => {
        handled.current = true
        send.current(key)
        repeat.current = window.setTimeout(step, 125)
      }
      repeat.current = window.setTimeout(step, 390)
    }
    return true
  }

  function move(e: Input) {
    const drag = active.current
    if (!drag || e.pointerId !== drag.id) return
    const { element, key } = drag
    if (key === 'shutter') {
      if (element.dataset.stage === 'half' && e.clientY - drag.y >= 12) {
        element.dataset.stage = 'full'
        hold()
      }
      return
    }
    if (key === 'power') {
      element.dataset.stage = String(switchValue(e))
      return
    }
    if (key === 'movie') return
    const dx = e.clientX - drag.x
    const dy = e.clientY - drag.y
    const step = dragStep(key, dx, dy, e.shiftKey)
    if (!step) return
    window.clearTimeout(repeat.current)
    handled.current = true
    element.dataset.turn = String(step.direction)
    // Retain sub-step travel along the active axis without accumulating
    // sideways drift on an imprecise touch screen.
    drag.x = step.x ? drag.x + step.x : e.clientX
    drag.y = step.y ? drag.y + step.y : e.clientY
    if (isArrow(step.target)) onPress(step.target)
    else onPress(step.target, step.direction)
  }

  function finish(e: Input) {
    const drag = active.current
    if (!drag || drag.id !== e.pointerId) return
    if (drag.key === 'power') {
      handled.current = true
      onPress('power', switchValue(e))
    } else if (drag.key === 'movie' && Math.abs(e.clientX - drag.x) > 7) {
      handled.current = true
      if (movie !== e.clientX > drag.x) onPress('movie')
    } else if (drag.key === 'shutter' && drag.element.dataset.stage === 'half') {
      if (e.timeStamp - drag.start < 260 && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 10)
        onPress('shutter')
    }
    cancel()
  }

  function blur(element: HTMLButtonElement) {
    if (active.current?.element === element) cancel()
  }
  return { begin, move, finish, cancel, blur, handled }
}
