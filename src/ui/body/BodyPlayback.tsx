import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { ChevronLeft, ChevronRight, LockKeyhole, Pause, Play, Star, ZoomIn } from 'lucide-react'
import {
  LENSES,
  apertureLabel,
  shutterLabel,
  isoLabel,
  evLabel,
  cameraLabel,
  focusLabel,
} from '../../camera'
import { labelId, type RecordInfo, type Tags } from '../../studio/album'
import { indexTiles, movieFrameRate } from '../../studio/playback'
import { HighlightMask, limit, reviewZoom } from '../gallery/ReviewStage'
import { HistogramGraph, timeCode, useLocale, useMedia } from '../shared'
import { delta, wrap } from '../quick/Layout'
import type { BodyKey } from '../../camera/controls'
import type { CameraScreen } from '../view'
import './body-playback.css'

export const playbackDefaults = {
  zoom: 2,
  jump: 10,
  grid: 0,
  resume: false,
  af: false,
  alert: false,
}
export type PlaybackPrefs = typeof playbackDefaults
export type PlaybackAction = 'browse' | 'protect' | 'remove' | 'rating'
export interface PlaybackBridge {
  album: RecordInfo[]
  tag: (item: RecordInfo, patch: Tags) => Promise<void>
  remove: (item: RecordInfo) => Promise<void>
  analyse: (item: RecordInfo) => void
}

const centre = { x: 0.5, y: 0.5 }
const grids = [2, 3, 6, 10]
const arrows = ['left', 'right', 'up', 'down']
const onDials = ['main', 'quick', 'left', 'right', 'up', 'down']

export function useBodyPlayback(
  display: CameraScreen,
  bridge: PlaybackBridge,
  prefs: PlaybackPrefs,
  exit: () => void,
  menu: () => void,
) {
  const { t } = useLocale()
  const { album } = bridge
  const action = display?.type === 'play' ? display.action : null
  const [chosen, choose] = useState(0)
  const [details, cycle] = useState(1)
  const [sheet, more] = useState(0)
  const [level, scale] = useState<number | null>(null)
  const [pos, pan] = useState(centre)
  const [erase, confirm] = useState(false)
  const [pending, mark] = useState(false)
  const [rating, rate] = useState<number | null>(null)
  const [movie, playback] = useState(false)
  const [playing, play] = useState(false)
  const [time, clock] = useState(0)
  const film = useRef<HTMLVideoElement>(null)
  const touch = useRef(centre)
  const browsing = action === 'browse'
  const index = album.length - 1 - Math.min(chosen, album.length - 1)
  const item = action ? album[index] : undefined
  const grid = level !== null && level < 0 ? grids[-level - 1]! : 0
  const factor = level !== null && level > 0 ? reviewZoom[level]! : 1
  const source = useMedia(grid || !item || (item.video && !movie) ? undefined : item.id)
  function restore() {
    scale(null)
    pan(centre)
    playback(false)
    play(false)
    clock(0)
    confirm(false)
    mark(false)
    rate(null)
  }
  useLayoutEffect(() => {
    if (action) {
      restore()
      if (!prefs.resume || !browsing) choose(Math.max(0, album.length - 1))
      else choose(Math.max(0, Math.min(chosen, album.length - 1)))
    }
  }, [action])
  if (!action) return null
  const finish = () => (browsing ? exit() : menu())
  const title =
    action === 'protect'
      ? t('保护图像', 'Protect images')
      : action === 'rating'
        ? t('评分', 'Rating')
        : action === 'remove'
          ? t('删除图像', 'Erase images')
          : t('机背回放', 'Camera playback')
  const zoom = () => {
    scale(level === null ? (item?.video ? 0 : reviewZoom.indexOf(prefs.zoom)) : null)
    pan(centre)
  }
  function changeZoom(d: number) {
    if (level === null) return
    const next = Math.max(
      -grids.length,
      Math.min(item?.video ? 0 : reviewZoom.length - 1, level + d),
    )
    scale(next)
    if (next <= 0) pan(centre)
  }
  const frame = film.current
  const move = (offset: number) => {
    if (!item) return
    const n = wrap(index - offset, album.length)
    if (level !== null && level > 0 && album[n]!.video) scale(0)
    choose(album.length - 1 - n)
    playback(false)
    play(false)
    clock(0)
  }
  const advance = (distance: number) => {
    if (!film.current || !Number.isFinite(film.current.duration)) return
    film.current.pause()
    film.current.currentTime = Math.max(
      0,
      Math.min(film.current.duration, film.current.currentTime + distance),
    )
  }
  const toggle = () => {
    if (!film.current) return
    if (film.current.paused) void film.current.play()
    else film.current.pause()
  }
  function scroll(dx: number, dy: number) {
    pan({ x: limit(pos.x + dx / factor, 1 / factor), y: limit(pos.y + dy / factor, 1 / factor) })
  }
  async function remove() {
    if (!item || item.protected) return
    await bridge.remove(item)
    restore()
    choose(Math.min(selected, Math.max(0, album.length - 2)))
  }
  function input(key: BodyKey, direction = 1): boolean {
    if (key === 'play') {
      exit()
      return true
    }
    if (
      key === 'half' ||
      key === 'shutter' ||
      key === 'power' ||
      key === 'movie' ||
      key === 'mode'
    ) {
      exit()
      return false
    }
    const set = key === 'set' || key === 'q'
    if (!item) {
      if (key === 'menu' || set) finish()
      return true
    }
    const d = delta(key, direction)
    if (erase) {
      if (key === 'menu' || (set && (!pending || item.protected))) confirm(false)
      else if (set) void remove()
      else if (!item.protected && onDials.includes(key)) mark(!pending)
    } else if (rating !== null) {
      if (key === 'menu') rate(null)
      else if (set) {
        void bridge.tag(item, { rating })
        rate(null)
      } else if (onDials.includes(key)) rate(wrap(rating + d, 6))
    } else if (movie) {
      if (key === 'menu') restore()
      else if (set) toggle()
      else if (key === 'left' || key === 'right') advance(d)
      else if (key === 'main' || key === 'quick')
        advance((key === 'main' ? -d : d) / movieFrameRate(item.frame.movie!))
    } else if (key === 'menu') {
      if (level !== null) restore()
      else menu()
    } else if (key === 'erase' || key === 'eraseAll' || (set && action === 'remove')) {
      mark(false)
      confirm(true)
    } else if (key === 'afPoint') zoom()
    else if (key === 'main' && level !== null) changeZoom(direction)
    else if (key === 'quick') move(direction)
    else if (grid) {
      if (arrows.includes(key)) move(d * (key === 'up' || key === 'down' ? grid : 1))
      else if (set) restore()
    } else if (level !== null && arrows.includes(key)) {
      if (key === 'left' || key === 'right') scroll(d * 0.18, 0)
      else scroll(0, d * 0.18)
    } else if (set && action === 'protect') void bridge.tag(item, { protected: !item.protected })
    else if (set && action === 'rating') rate(item.rating)
    else if (set && item.video) {
      playback(true)
      scale(null)
    } else if (key === 'info') {
      cycle(wrap(details + 1, 3))
      more(0)
    } else if (key === 'main') move(direction * prefs.jump)
    else if (key === 'right' || key === 'left') move(d)
    else if (details === 2 && (key === 'up' || key === 'down')) more(wrap(sheet + d, 3))
    return true
  }
  const hint = !item
    ? t('按蓝色三角形回放键返回拍摄。', 'Press the blue playback button to return to shooting.')
    : erase
      ? t('十字键选取消或删除，按 Q/SET 确认。', 'Choose Cancel or Erase, then press Q/SET.')
      : rating !== null
        ? t(
            '机背十字键调整星数，按 Q/SET 再次确认。',
            'Use cross keys to rate. Press Q/SET again to save.',
          )
        : movie
          ? t(
              'Q/SET 播放或暂停。速控转盘逐帧，左右键跳转一秒。',
              'Q/SET plays or pauses. Quick Control steps frames. Left/right skips a second.',
            )
          : grid
            ? t(
                '十字键选择，Q/SET 显示单张。主拨盘改变索引数量。',
                'Cross keys select. Q/SET opens a frame. Main changes the index size.',
              )
            : level !== null
              ? t(
                  '主拨盘改变放大倍率，十字键移动，速控转盘换片。',
                  'Main zooms. Cross keys pan. Quick Control changes the image.',
                )
              : action === 'protect'
                ? t(
                    '速控转盘选照片，Q/SET 保护或取消保护，MENU 返回。',
                    'Quick Control selects an image. Q/SET toggles protection. MENU returns.',
                  )
                : action === 'rating'
                  ? t(
                      '速控转盘选图，Q/SET 开始手动评分。星级与练习得分分开保存。',
                      'Select with Quick Control, then press Q/SET to rate. Your stars are separate from lesson scores.',
                    )
                  : action === 'remove'
                    ? t(
                        '速控转盘选图，按 Q/SET 查看删除确认。',
                        'Select one image with Quick Control. Q/SET opens the erase confirmation.',
                      )
                    : item.video
                      ? t(
                          'Q/SET 打开短片回放面板，再按一次开始播放。',
                          'Press Q/SET for movie controls. Press it again to play.',
                        )
                      : details === 2
                        ? t(
                            '机背上下键切换拍摄资料。INFO 切换信息页，蓝色回放键返回取景。',
                            'Up/down changes the shooting data. INFO cycles displays. Playback returns to shooting.',
                          )
                        : t(
                            '速控转盘选照片，按 INFO 查看拍摄信息。按星号下方的放大键检查焦点。',
                            'Use Quick Control to browse. INFO shows shooting details. Press Magnify below the star to check focus.',
                          )
  const selected = album.length - index - 1
  const style = {
    transform:
      'scale(' + factor + ') translate(' + (50 - pos.x * 100) + '%,' + (50 - pos.y * 100) + '%)',
  }
  function start(e: PointerEvent<HTMLElement>) {
    e.stopPropagation()
    if ((e.target as HTMLElement).closest('button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    touch.current = { x: e.clientX, y: e.clientY }
  }
  function stop(e: PointerEvent<HTMLElement>) {
    e.stopPropagation()
    if (
      !e.currentTarget.hasPointerCapture(e.pointerId) ||
      erase ||
      rating !== null ||
      movie ||
      grid
    )
      return
    const dx = (touch.current.x - e.clientX) / e.currentTarget.clientWidth,
      dy = (touch.current.y - e.clientY) / e.currentTarget.clientHeight
    if (factor > 1) scroll(dx, dy)
    else if (Math.abs(dx) > 0.1) move(Math.sign(dx))
  }
  const screen = (
    <section
      className="body-playback"
      aria-label={title}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerMove={(e) => e.stopPropagation()}
      onWheel={(e) => {
        e.stopPropagation()
        input(
          level === null ? 'quick' : 'main',
          level === null ? Math.sign(e.deltaY) : -Math.sign(e.deltaY),
        )
      }}
    >
      {!item ? (
        <button onClick={finish} className="no-records">
          {t('没有图像', 'No image')}
        </button>
      ) : movie ? (
        <div className="lcd-film">
          <video
            ref={film}
            src={source || undefined}
            playsInline
            muted
            onClick={toggle}
            onPlay={() => play(true)}
            onPause={() => play(false)}
            onTimeUpdate={(e) => clock(e.currentTarget.currentTime)}
          />
          <footer>
            <button onClick={() => advance(-1)}>
              <ChevronLeft />
            </button>
            <button aria-label={t('播放或暂停', 'Play or pause')} onClick={toggle}>
              {playing ? <Pause /> : <Play />}
            </button>
            <button onClick={() => advance(1)}>
              <ChevronRight />
            </button>
            <input
              type="range"
              min={0}
              max={frame?.duration || item.duration}
              step={0.01}
              value={time}
              onChange={(e) => {
                film.current!.currentTime = Number(e.target.value)
              }}
              aria-label={t('回放进度', 'Playback position')}
            />
            {timeCode(time)}
            <button onClick={restore}>MENU ↶</button>
          </footer>
        </div>
      ) : grid ? (
        <div
          className="play-index"
          style={{
            gridTemplateColumns: 'repeat(' + grid + ',1fr)',
            gridTemplateRows: 'repeat(' + grid + ',1fr)',
          }}
        >
          {indexTiles(album, selected, grid).map(({ item: tile, position }) => {
            return (
              <button
                key={tile.id}
                aria-pressed={selected === position}
                className={tile.video ? 'film-tile' : ''}
                onClick={() => {
                  choose(position)
                  restore()
                }}
              >
                <img alt={labelId(tile)} src={tile.thumb} />
              </button>
            )
          })}
        </div>
      ) : (
        <>
          {details === 2 && level === null && browsing && !erase ? (
            <DataPage
              item={item}
              index={selected}
              total={album.length}
              sheet={sheet}
              next={() => more(wrap(sheet + 1, 3))}
            />
          ) : (
            <>
              <div className="play-frame" style={style} onDoubleClick={zoom}>
                <div
                  style={{
                    aspectRatio: item.width / item.height,
                    width: 'min(100cqw, ' + (100 * item.width) / item.height + 'cqh)',
                  }}
                  className="play-photo"
                >
                  <img draggable="false" src={source || item.thumb} alt={labelId(item)} />
                  {!item.video && prefs.alert && level === null && (
                    <HighlightMask id={item.id} key={item.id} />
                  )}
                  {!item.video &&
                    prefs.af &&
                    item.frame.settings.af !== 'mf' &&
                    !item.frame.tooClose && (
                      <span
                        className="review-focus"
                        style={{
                          left: item.frame.afPoint.x * 100 + '%',
                          top: item.frame.afPoint.y * 100 + '%',
                        }}
                      />
                    )}
                  {!item.video && prefs.grid > 0 && level === null && (
                    <span className={'grid-overlay grid-' + prefs.grid} />
                  )}
                </div>
              </div>
              {level === null && (details > 0 || !browsing) && (
                <>
                  <div className="play-line">
                    <span>
                      {selected + 1}/{album.length}
                    </span>
                    {!browsing && <b>{title}</b>}
                    {item.protected && <LockKeyhole />}
                    {item.rating > 0 && <b>{'★'.repeat(item.rating)}</b>}
                    <span>{labelId(item)}</span>
                  </div>
                  {!erase && rating === null && (
                    <div className="play-line bottom">
                      <Exposure item={item} />
                    </div>
                  )}
                </>
              )}
              {item.video && !erase && level === null && browsing && (
                <button className="play-film" onClick={() => input('set')}>
                  SET <Play />
                </button>
              )}
            </>
          )}
          {level !== null && (
            <div className="play-map">
              {factor > 1 && (
                <div>
                  <i
                    style={{
                      left: 100 * (pos.x - 0.5 / factor) + '%',
                      top: 100 * (pos.y - 0.5 / factor) + '%',
                      width: 100 / factor + '%',
                      height: 100 / factor + '%',
                    }}
                  />
                </div>
              )}
              <span>
                {factor}× <ZoomIn />
              </span>
              <button onClick={restore}>MENU ↶</button>
            </div>
          )}
        </>
      )}
      {item && erase && (
        <div className="play-choices">
          {item.protected ? (
            <button onClick={() => confirm(false)}>
              <LockKeyhole />
              {t('受保护的图像', 'Protected image')}　OK
            </button>
          ) : (
            <>
              <button aria-pressed={!pending} onClick={() => confirm(false)}>
                {t('取消', 'Cancel')}
              </button>
              <button aria-pressed={pending} onClick={() => void remove()}>
                {t('删除', 'Erase')}
              </button>
            </>
          )}
        </div>
      )}
      {rating !== null && (
        <div className="play-choices play-rating">
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <button key={n} aria-pressed={rating === n} onClick={() => rate(n)}>
              <Star />
              {n || '—'}
            </button>
          ))}
          <button onClick={() => input('set')}>SET</button>
        </div>
      )}
    </section>
  )
  return {
    screen,
    input,
    hint,
    item,
    title: title + (item ? ' · ' + labelId(item) : ''),
    main: level === null ? t('图像跳转', 'Jump') : t('放大倍率', 'Zoom'),
    quick: t('选择图像', 'Browse'),
    highlight: (!item
      ? 'play'
      : erase || rating !== null || grid || movie || !browsing
        ? 'set'
        : level !== null
          ? 'main'
          : 'info') as BodyKey,
  }
}

function Exposure({ item }: { item: RecordInfo }) {
  const a = item.frame.settings
  return (
    <>
      <strong>{a.mode}</strong>
      <span>{shutterLabel(a.shutterSeconds)}</span>
      <span>{apertureLabel(a.aperture)}</span>
      <span>{evLabel(a.compensation)}</span>
      <span>ISO {isoLabel(a.iso)}</span>
      <span>{item.video ? 'WebM' : 'JPEG'}</span>
    </>
  )
}

function DataPage({
  item,
  index,
  total,
  sheet,
  next,
}: {
  item: RecordInfo
  index: number
  total: number
  sheet: number
  next: () => void
}) {
  const { t, lang } = useLocale()
  const { settings: a, afPoint } = item.frame
  const label = (id: 'af' | 'afArea' | 'subject' | 'wb' | 'style' | 'metering') =>
    cameraLabel(id, a[id], lang, a)
  const secondary = [
    [
      label('wb'),
      a.wb === 'kelvin' && !a.wbBracket ? a.kelvin + ' K' : 'WB ± ' + a.wbAB + ', ' + a.wbGM,
      label('style'),
      label('metering'),
    ],
    [
      label('af'),
      label('afArea'),
      label('subject'),
      Math.round(afPoint.x * 100) + '% / ' + Math.round(afPoint.y * 100) + '%',
    ],
    [LENSES[a.lens].name, a.focalLengthMm + ' mm', focusLabel(a)],
  ]
  return (
    <div className="play-data">
      <header>
        <span>
          {index + 1}/{total}　{item.protected && <LockKeyhole />}{' '}
          {item.rating > 0 && '★'.repeat(item.rating)}
        </span>
        <b>{labelId(item)}</b>
      </header>
      <div className="play-chart">
        <img src={item.thumb} alt={labelId(item)} />
        <div>
          <small>
            {new Date(item.takenAt).toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-GB', {
              hour12: false,
            })}
          </small>
          <HistogramGraph histogram={item.histogram} />
        </div>
      </div>
      <div className="play-line">
        <Exposure item={item} />
      </div>
      <button
        className="play-meta"
        title={t('下一组拍摄信息', 'Next shooting data')}
        onClick={next}
      >
        {secondary[sheet]!.map((text, i) => (
          <span key={i}>{text}</span>
        ))}
      </button>
      <footer>
        {sheet + 1} / 3　{' '}
        {item.video ? timeCode(item.duration) : item.frame.jpegFine ? 'FINE' : 'NORM'}　{item.width}{' '}
        × {item.height}
      </footer>
    </div>
  )
}
