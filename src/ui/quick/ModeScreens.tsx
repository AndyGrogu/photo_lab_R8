import { Triangle, Video } from 'lucide-react'
import { DIAL_MODES, type BodyKey } from '../../camera/controls'
import { modeHint, modeLabel, type Mode } from '../../camera'
import { local, type Localized } from '../../i18n'
import type { Studio } from '../../studio/Studio'
import { useLocale, sceneThumb } from '../shared'
import type { CameraScreen } from '../view'
import type { lessonTarget } from '../body/bodyGuide'
import { Glyph } from './Glyph'
import { quickEntry, visibleRange } from './items'
import { delta, wrap } from './Layout'
import './mode-screens.css'

const examples: Record<Mode, string[]> = {
  'A+': ['portrait', 'food', 'viaduct', 'dusk', 'flower', 'lake'],
  Hybrid: ['street', 'food', 'tram', 'portrait', 'dusk', 'viaduct'],
  SCN: ['portrait', 'lake', 'race', 'flower', 'food', 'lantern'],
  Filter: ['grainy', 'soft', 'fisheye', 'watercolor', 'toy', 'miniature'],
  Av: ['portrait', 'flower'],
  Tv: ['race', 'waterfall'],
  Fv: ['street', 'studio-portrait'],
  P: ['lake', 'gondola'],
  M: ['lantern', 'skyline'],
  B: ['stars', 'waterfall'],
  C1: [],
  C2: [],
}
const introductions: Partial<Record<Mode, Localized>> = {
  'A+': local('按场景自动设定曝光和对焦', 'Automatic exposure and focus for the scene'),
  Hybrid: local('随静止照片一起记录短片摘要', 'Capture a short digest with each photo'),
  SCN: local('按被摄体或拍摄环境选择', 'Choose a scene to match the subject'),
  Filter: local('选择一种效果后拍摄', 'Choose an effect for your photo'),
}
const movieHints: Record<string, Localized> = {
  dream: local(
    '让边缘变柔。把主要细节放在中央。',
    'Soft edges. Keep important details in the centre.',
  ),
  old: local('用划痕和画面抖动表现旧胶片质感。', 'Flicker and scratches suggest old film.'),
  memory: local(
    '柔和色彩，压暗四角。注意保留人脸亮度。',
    'Faded colour and darker corners. Watch faces in the shadows.',
  ),
  dramatic: local(
    '用高反差的黑白画面突出轮廓。',
    'High-contrast black and white brings out silhouettes.',
  ),
  miniature: local(
    '清晰带和对焦点对准同一层，再选择回放速度。',
    'Place the AF point inside the sharp band. Choose playback speed.',
  ),
}

function DialGuide({ s, confirm }: { s: Studio; confirm: () => void }) {
  const { lang, t } = useLocale()
  const p = s.state
  const mode = p.mode
  const position = DIAL_MODES.indexOf(mode)
  const action =
    mode === 'SCN'
      ? t('选择场景', 'Select scene')
      : mode === 'Filter'
        ? t('选择滤镜', 'Select filter')
        : 'OK'
  const photos = examples[mode]
  return (
    <section className="r8-q mode-guide" aria-label={t('模式指南', 'Mode guide')}>
      <div className="mg-dial">
        {[2, 1, 0, -1, -2].map((d) => {
          const code = DIAL_MODES[wrap(position + d, DIAL_MODES.length)]!
          return (
            <b key={code} className={d === 0 ? 'selected' : ''} data-mode={code}>
              {code === 'Filter' ? (
                <span className="mg-filter" />
              ) : code === 'Hybrid' ? (
                <Video />
              ) : (
                code
              )}
            </b>
          )
        })}
      </div>
      <strong>{modeLabel(mode, lang)}</strong>
      <p>{introductions[mode]?.[lang] ?? modeHint(p, lang)}</p>
      <button className="mg-ok" onClick={confirm}>
        {action}
      </button>
      <div className={'mg-photos' + (photos.length === 2 ? ' pair' : '')}>
        {photos.map((name) => (
          <img
            key={name}
            alt=""
            src={mode === 'Filter' ? './modes/' + name + '.jpg' : sceneThumb(name)}
          />
        ))}
      </div>
    </section>
  )
}

export function useModeScreen(
  s: Studio,
  screen: CameraScreen,
  show: (next: CameraScreen) => void,
  target: ReturnType<typeof lessonTarget>,
) {
  const { t, lang } = useLocale()
  if (screen?.type === 'dialGuide') {
    const mode = s.state.mode
    const confirm = () =>
      show(
        mode === 'SCN'
          ? { type: 'selector', field: 'scn' }
          : mode === 'Filter'
            ? { type: 'selector', field: 'filter' }
            : null,
      )
    return {
      title: modeLabel(mode, lang),
      highlight: 'set' as BodyKey,
      hint:
        mode === 'SCN' || mode === 'Filter'
          ? t(
              '按机背十字键中央 Q/SET 打开列表，再转快门后方的主拨盘。',
              'Press rear Q/SET to open the list, then turn the Main dial behind the shutter.',
            )
          : t(
              '按机背 Q/SET 确认模式，或半按快门回到取景画面。',
              'Press Q/SET to confirm, or half-press the shutter for live view.',
            ),
      screen: <DialGuide s={s} confirm={confirm} />,
      input: (key: BodyKey) => {
        if (key !== 'set' && key !== 'q') return false
        confirm()
        return true
      },
    }
  }
  if (screen?.type !== 'selector') return
  const entry = quickEntry(s, screen.field, lang)
  const { id, options } = entry
  const count = options.length
  const start = options.findIndex((o) => o.value === entry.value)
  const cursor = wrap(start + (screen.step ?? 0), count)
  const select = (index: number) => show({ ...screen, step: index - start })
  const active = options[cursor]!
  const range = visibleRange(count, cursor, 4)
  const step = (d: number) => select(wrap(cursor + d, count))
  const confirm = () => {
    active.apply()
    show(null)
  }
  const cancel = () => show(null)
  const note =
    id === 'movieFilter'
      ? movieHints[active.value]![lang]
      : modeHint({ ...s.state, [id]: active.value }, lang)
  const source = './modes/' + (id === 'movieFilter' ? 'movie-' : '') + active.value + '.jpg'
  const lesson = target && target !== 'ready' ? target : undefined
  const required =
    screen.field === 'movieFilter'
      ? lesson?.goal.type === 'movie' && lesson.goal.field === 'movieFilter'
        ? lesson.goal.value
        : undefined
      : lesson?.demo?.[screen.field]
  const wanted = options.find((o) => o.value === required)
  const reached = wanted === active
  const hint = reached
    ? t(
        '已选中「' + active.label + '」。按机背十字键中央 Q/SET 确认。',
        'Press Q/SET in the centre of the cross keys to confirm ' + active.label + '.',
      )
    : wanted
      ? t(
          '转机顶快门后方的主拨盘到「' + wanted.label + '」，再按 Q/SET。',
          'Turn Main behind the shutter to ' + wanted.label + ', then press Q/SET.',
        )
      : t(
          '转快门后方的主拨盘或按十字键上下，按 Q/SET 确认，MENU 取消。',
          'Turn Main behind the shutter or use Up/Down. Q/SET confirms, MENU cancels.',
        )
  return {
    title: entry.name + ' · ' + active.label,
    hint,
    highlight: (reached ? 'set' : 'main') as BodyKey,
    input: (key: BodyKey, d = 1) => {
      if (key === 'set' || key === 'q') confirm()
      else if (key === 'menu') cancel()
      else if (['main', 'quick', 'up', 'down', 'left', 'right'].includes(key)) step(delta(key, d))
      else return false
      return true
    },
    screen: (
      <section
        className="r8-q mode-selector"
        aria-label={entry.name}
        onWheel={(e) => {
          e.stopPropagation()
          step(Math.sign(e.deltaY))
        }}
      >
        <div className="ms-column" data-select={id}>
          <button aria-label={t('上一个', 'Previous')} onClick={() => step(-1)}>
            <Triangle fill="currentColor" />
          </button>
          {options.slice(range.left, range.right).map(({ value, label }, i) => (
            <button
              key={value}
              title={label}
              aria-label={label}
              data-value={value}
              aria-pressed={range.left + i === cursor}
              onClick={() => (range.left + i === cursor ? confirm() : select(range.left + i))}
            >
              <Glyph id={id} value={value} text={label} inOption />
            </button>
          ))}
          <button aria-label={t('下一个', 'Next')} onClick={() => step(1)}>
            <Triangle fill="currentColor" />
          </button>
        </div>
        <div className="ms-description">
          <strong>{active.label}</strong>
          <p>{note}</p>
          <button className="mg-ok" onClick={confirm}>
            OK
          </button>
        </div>
        <img src={source} alt={active.label} />
      </section>
    ),
  }
}
