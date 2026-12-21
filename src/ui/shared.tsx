import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type ButtonHTMLAttributes,
} from 'react'
import { X, type LucideIcon } from 'lucide-react'
import type { Lang } from '../i18n'
import { describeHistogram, type Histogram } from '../optics/histogram'
import { readMedia } from '../studio/album'

export const LocaleContext = createContext<Lang>('zh')
export function useLocale() {
  const lang = useContext(LocaleContext)
  return { lang, t: (zh: string, en: string) => (lang === 'zh' ? zh : en) }
}

export function IconButton({
  icon: Icon,
  label,
  size = 18,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: LucideIcon
  label: string
  size?: number
}) {
  return (
    <button
      type="button"
      className={'icon-button ' + className}
      title={label}
      aria-label={label}
      {...props}
    >
      <Icon size={size} />
    </button>
  )
}

export function Modal({
  title,
  children,
  close,
  className = '',
  subtitle,
}: {
  title: string
  children: ReactNode
  close: () => void
  className?: string
  subtitle?: string
}) {
  const { t } = useLocale()
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = dialog.current!
    node.showModal()
    return () => node.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      className={'modal ' + className}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <div className="dialog-shell">
        <header className="dialog-head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <IconButton icon={X} label={t('关闭', 'Close')} onClick={close} />
        </header>
        {children}
      </div>
    </dialog>
  )
}

export function HistogramGraph({ histogram: h }: { histogram: Histogram }) {
  const { t } = useLocale()
  const tone =
    h.meanLuminance < 0.25 ? '暗调为主' : h.meanLuminance > 0.7 ? '亮调为主' : '中间调为主'
  const label = t(
    '亮度直方图。' +
      (h.total
        ? tone + '，纯黑 ' + percent(h.clippedShadows) + '，纯白 ' + percent(h.clippedHighlights)
        : '暂无图像'),
    'Luminance histogram. ' + describeHistogram(h),
  )
  return <Curve bins={h.bins} label={label} />
}

export function Curve({ bins, label }: { bins: readonly number[]; label: string }) {
  const max = Math.max(...bins, 1)
  const points = bins.map((v, i) => i + ' ' + (28 - 27 * Math.sqrt(v / max))).join(' ')
  return (
    <svg
      className="histogram"
      viewBox="0 0 63 28"
      preserveAspectRatio="none"
      role="img"
      aria-label={label}
    >
      <path
        d="M 15.75,0 V28 M31.5,0 V28 M47.25,0 V28 M0,14 H63"
        stroke="currentColor"
        strokeWidth=".18"
        opacity=".35"
      />
      <polygon points={'0,28 ' + points + ' 63,28'} fill="currentColor" fillOpacity=".75" />
    </svg>
  )
}

export function useMedia(source: number | string | Blob | undefined) {
  const [media, show] = useState<{ source: number | string | Blob; url: string }>()
  useEffect(() => {
    let link = '',
      active = true
    // A hidden playback surface can reopen with the same record ID.
    // Discard the previous URL as soon as its object URL is released.
    if (source === undefined) show(undefined)
    else
      void Promise.resolve(source instanceof Blob ? source : readMedia(source)).then((blob) => {
        if (active) {
          link = URL.createObjectURL(blob)
          show({ source, url: link })
        }
      })
    return () => {
      active = false
      if (link) URL.revokeObjectURL(link)
    }
  }, [source])
  return media && media.source === source ? media.url : ''
}

export function useLocal<T>(key: string, initial: T) {
  const name = 'r8.' + key
  const [state, setState] = useState<T>(() => {
    const saved = localStorage.getItem(name)
    return saved === null ? initial : JSON.parse(saved)
  })
  useEffect(() => localStorage.setItem(name, JSON.stringify(state)), [name, state])
  return [state, setState] as const
}

// The full LCD and the smaller rear display share a selection. Scroll just
// the option list in each copy, without shifting the camera controls.
export function revealOption(node: HTMLButtonElement | null) {
  if (!node) return
  const list = node.parentElement!
  const r = node.getBoundingClientRect()
  const box = list.getBoundingClientRect()
  const overlap = r.top < box.top ? r.top - box.top : Math.max(0, r.bottom - box.bottom)
  if (overlap) list.scrollTop += overlap
}

export const metres = (distance: number) => (distance >= 999 ? '∞' : +distance.toFixed(2) + ' m')
export const percent = (n: number) => +(n * 100).toFixed(1) + '%'
export const number = (n: number) => String(n).padStart(2, '0')
export const sceneThumb = (id: string) => './thumbs/' + id + '.jpg'
export const timeCode = (s: number) => number(Math.floor(s / 60)) + ':' + number(Math.floor(s % 60))
