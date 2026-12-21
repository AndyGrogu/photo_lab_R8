import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Focus,
  Maximize,
  Minimize,
  Scan,
  Sun,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import type { RecordInfo } from '../../studio/album'
import { SCENES } from '../../world/catalog'
import { IconButton, useLocale } from '../shared'

export const reviewZoom = [1, 2, 4, 8, 10]
const centre = { x: 0.5, y: 0.5 }
const fitView = { ...centre, level: 1 as number | 'pixels' }
export function limit(value: number, span: number) {
  const margin = Math.min(0.5, span / 2)
  return Math.max(margin, Math.min(1 - margin, value))
}

export function HighlightMask({ id }: { id: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const worker = new Worker(
      new URL('../../studio/render/highlights.worker.ts', import.meta.url),
      {
        type: 'module',
      },
    )
    worker.onmessage = ({ data }: MessageEvent<ImageBitmap>) => {
      const canvas = ref.current!
      canvas.width = data.width
      canvas.height = data.height
      canvas.getContext('bitmaprenderer')!.transferFromImageBitmap(data)
      worker.terminate()
    }
    worker.postMessage(id)
    return () => worker.terminate()
  }, [id])
  return <canvas className="highlight-mask" ref={ref} aria-hidden="true" />
}

interface Props {
  item: RecordInfo
  src: string
  video: boolean
  full: boolean
  toggle: () => void
  multiple: boolean
  step: (direction: number) => void
}
export function ReviewStage({ item, src, video, full, toggle, multiple, step }: Props) {
  const { lang, t } = useLocale()
  const viewport = useRef<HTMLDivElement>(null)
  const [bounds, resize] = useState({ w: 1, h: 1 })
  const [view, set] = useState(fitView)
  const [points, af] = useState(false)
  const [highlights, warn] = useState(false)
  const f = item.frame
  const hasAF = f.settings.af !== 'mf' && !f.tooClose && !f.panorama && !f.layer?.merged
  const subject = hasAF ? f.afPoint : centre
  useLayoutEffect(() => {
    const watch = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry!.contentRect
      resize({ w, h })
    })
    watch.observe(viewport.current!)
    return () => watch.disconnect()
  }, [])
  const fit = Math.min(bounds.w / item.width, bounds.h / item.height)
  const pixels = view.level === 'pixels'
  const level = view.level === 'pixels' ? 1 / (devicePixelRatio * fit) : view.level
  const scale = fit * level
  const w = item.width * scale,
    h = item.height * scale
  const x = limit(view.x, bounds.w / w),
    y = limit(view.y, bounds.h / h)
  const magnified = level > 1
  const pan = (dx: number, dy: number) =>
    set({
      level: view.level,
      x: limit(x + dx / w, bounds.w / w),
      y: limit(y + dy / h, bounds.h / h),
    })
  const zoom = (next: typeof view.level, event?: MouseEvent<HTMLDivElement>) => {
    if (next === 1) {
      set(fitView)
      return
    }
    if (!event) {
      set({ level: next, ...(magnified ? { x, y } : subject) })
      return
    }
    // The pixel under the pointer stays there unless an image edge intervenes.
    const box = event.currentTarget.getBoundingClientRect()
    const ratio = next === 'pixels' ? 1 / (devicePixelRatio * fit) : next
    const factor = 1 - level / ratio
    set({
      level: next,
      x: x + ((event.clientX - box.left - box.width / 2) * factor) / w,
      y: y + ((event.clientY - box.top - box.height / 2) * factor) / h,
    })
  }
  const zoomIn = reviewZoom.find((n) => n > level + 0.001)
  const zoomOut = reviewZoom.findLast((n) => n < level - 0.001)
  useEffect(() => {
    if (video) return
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey || document.querySelector('dialog[open]')) return
      if (e.code === 'KeyZ') {
        if (!e.repeat) zoom(pixels ? 1 : 'pixels')
      } else if (view.level !== 1 && e.key === 'Escape') set(fitView)
      else if (magnified && e.key.startsWith('Arrow')) {
        const dir = e.key
        pan(
          ((dir === 'ArrowLeft' ? -1 : dir === 'ArrowRight' ? 1 : 0) * bounds.w) / 8,
          ((dir === 'ArrowUp' ? -1 : dir === 'ArrowDown' ? 1 : 0) * bounds.h) / 8,
        )
      } else return
      e.preventDefault()
      e.stopPropagation()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })
  const hint = t(
    '双击切换实际像素，滚轮缩放，拖动或用方向键查看细节',
    'Double-click for actual pixels. Zoom with the wheel and pan with the mouse or arrows.',
  )
  const actual = t('实际大小 · Z', 'Actual size · Z')
  return (
    <div className="review-stage">
      <div
        className={'photo-viewport' + (video ? ' movie' : magnified ? ' enlarged' : '')}
        ref={viewport}
        title={video ? undefined : hint}
        onDoubleClick={(e) => {
          if (!video) zoom(view.level === 1 ? 'pixels' : 1, e)
        }}
        onWheel={(e) => {
          const next = e.deltaY < 0 ? zoomIn : zoomOut
          if (!video && next) zoom(next, e)
        }}
        onPointerDown={(e) => {
          if (!video && magnified && e.button === 0) e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (!video && e.currentTarget.hasPointerCapture(e.pointerId))
            pan(-e.movementX, -e.movementY)
        }}
      >
        {video ? (
          <video src={src || undefined} controls muted playsInline autoPlay loop />
        ) : (
          <>
            <div
              className="zoom-space"
              style={{
                width: w,
                height: h,
                transform:
                  'translate(' + (bounds.w / 2 - x * w) + 'px,' + (bounds.h / 2 - y * h) + 'px)',
              }}
            >
              <img src={src || item.thumb} alt={SCENES[f.scene].name[lang]} />
              {highlights && <HighlightMask id={item.id} />}
              {points && hasAF && (
                <i
                  className="review-focus"
                  style={{ left: subject.x * 100 + '%', top: subject.y * 100 + '%' }}
                />
              )}
            </div>
            {magnified && (
              <div
                className="review-map"
                aria-hidden="true"
                style={{
                  width: Math.min(110, (95 * item.width) / item.height),
                  height: Math.min(95, (110 * item.height) / item.width),
                }}
              >
                <img src={item.thumb} alt="" />
                <i
                  style={{
                    left: Math.max(0, x - bounds.w / 2 / w) * 100 + '%',
                    top: Math.max(0, y - bounds.h / 2 / h) * 100 + '%',
                    width: Math.min(100, (bounds.w / w) * 100) + '%',
                    height: Math.min(100, (bounds.h / h) * 100) + '%',
                  }}
                />
              </div>
            )}
          </>
        )}
      </div>
      <div className="zoom-tools">
        {multiple && (
          <IconButton icon={ChevronLeft} label={t('上一张', 'Previous')} onClick={() => step(-1)} />
        )}
        {!video && (
          <>
            <IconButton
              icon={Scan}
              label={t('适合窗口', 'Fit image')}
              aria-pressed={view.level === 1}
              onClick={() => set(fitView)}
            />
            <IconButton
              icon={ZoomOut}
              label={t('缩小', 'Zoom out')}
              disabled={!zoomOut}
              onClick={() => zoom(zoomOut!)}
            />
            <span className="mono">{pixels ? '100%' : level + '×'}</span>
            <IconButton
              icon={ZoomIn}
              label={t('放大', 'Zoom in')}
              disabled={!zoomIn}
              onClick={() => zoom(zoomIn!)}
            />
            <button
              className="icon-button pixels mono"
              aria-pressed={pixels}
              title={actual}
              aria-label={actual}
              onClick={() => zoom(pixels ? 1 : 'pixels')}
            >
              1:1
            </button>
            <span className="vline" />
            <IconButton
              icon={Focus}
              label={t('显示自动对焦点', 'Show AF point')}
              disabled={!hasAF}
              aria-pressed={points}
              onClick={() => af(!points)}
            />
            <IconButton
              icon={Sun}
              label={t('高光警告', 'Highlight alert')}
              aria-pressed={highlights}
              onClick={() => warn(!highlights)}
            />
          </>
        )}
        <IconButton
          icon={full ? Minimize : Maximize}
          label={t('查看大图', 'Full image')}
          onClick={toggle}
        />
        {multiple && (
          <IconButton icon={ChevronRight} label={t('下一张', 'Next')} onClick={() => step(1)} />
        )}
      </div>
    </div>
  )
}
