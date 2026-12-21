import { practiceLabels } from '../../courses/progress'
import { LockKeyhole } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Heart,
  Images,
  Search,
  SplitSquareHorizontal,
  Video,
} from 'lucide-react'
import { apertureLabel, isoLabel, shutterLabel, LENSES } from '../../camera'
import { lessons } from '../../courses'
import { SCENES } from '../../world/catalog'
import { digestKey, labelId, type RecordInfo } from '../../studio/album'
import { IconButton, Modal, timeCode, useLocale, useMedia } from '../shared'

function matches(item: RecordInfo, query: string) {
  if (!query) return true
  if (/^\d+$/.test(query)) return item.lessonId === Number(query)
  const scene = SCENES[item.frame.scene]
  const title = item.lessonId ? Object.values(lessons[item.lessonId - 1]!.title) : []
  const settings = item.frame.settings
  return (
    [
      scene.id,
      ...Object.values(scene.name),
      ...Object.values(scene.subject),
      ...title,
      labelId(item),
      LENSES[settings.lens].name,
      settings.focalLengthMm + 'mm',
      apertureLabel(settings.aperture),
      shutterLabel(settings.shutterSeconds),
      'ISO ' + isoLabel(settings.iso),
    ]
      .join(' ')
      .toLowerCase()
      .includes(query) || settings.mode.toLowerCase() === query
  )
}

function DailyDigest({ items, close }: { items: RecordInfo[]; close: () => void }) {
  const { t, lang } = useLocale()
  const dates = (item: RecordInfo) =>
    new Date(item.takenAt).toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-GB')
  const [day, setDay] = useState(dates(items[0]!))
  const [index, seek] = useState(0)
  const [still, showStill] = useState(false)
  const [includePhotos, setPhotos] = useState(true)
  const clips = items.filter((item) => dates(item) === day).reverse()
  const current = clips[index]!
  const movie = useMedia(digestKey(current.id))
  const photo = useMedia(current.id)
  const jump = (i: number) => {
    showStill(false)
    seek(i)
  }
  const next = () => jump((index + 1) % clips.length)
  useEffect(() => {
    if (!still) return
    const timer = window.setTimeout(next, 1350)
    return () => window.clearTimeout(timer)
  }, [still, index, day])
  return (
    <Modal className="wide digest" title={t('当日摘要', 'Daily digest')} close={close}>
      <div className="digest-screen">
        {still ? (
          <img alt={labelId(current)} src={photo || current.thumb} />
        ) : (
          <video
            src={movie || undefined}
            muted
            playsInline
            autoPlay
            controls
            loop={clips.length === 1 && !includePhotos}
            onEnded={() => (includePhotos ? showStill(true) : next())}
          />
        )}
      </div>
      <div className="dialog-actions">
        <select
          aria-label={t('拍摄日期', 'Date')}
          value={day}
          onChange={(e) => {
            setDay(e.target.value)
            jump(0)
          }}
        >
          {Array.from(new Set(items.map(dates))).map((date) => (
            <option key={date}>{date}</option>
          ))}
        </select>
        <label>
          <input
            type="checkbox"
            checked={includePhotos}
            onChange={(e) => setPhotos(e.target.checked)}
          />
          {t('包含照片', 'Include stills')}
        </label>
        <span className="subnote">{SCENES[current.frame.scene].name[lang]}</span>
        <IconButton
          icon={ChevronLeft}
          label={t('上一段', 'Previous clip')}
          onClick={() => jump((index + clips.length - 1) % clips.length)}
        />
        <span>
          {index + 1} / {clips.length}
        </span>
        <IconButton icon={ChevronRight} label={t('下一段', 'Next clip')} onClick={next} />
      </div>
    </Modal>
  )
}

interface GalleryProps {
  album: RecordInfo[]
  hidden: boolean
  open: (item: RecordInfo, order: number[]) => void
  comparePair: (a: RecordInfo, b: RecordInfo) => void
  close: () => void
  star: (item: RecordInfo) => void
}

export default function Gallery({ album, hidden, open, comparePair, close, star }: GalleryProps) {
  const { t, lang } = useLocale()
  const [filter, setFilter] = useState('all')
  const [query, search] = useState('')
  const [lens, choose] = useState('all')
  const term = query.toLowerCase().trim()
  const reset = () => {
    search('')
    choose('all')
    setFilter('all')
  }
  const limited = filter !== 'all' || term || lens !== 'all'
  const [playing, play] = useState(false)
  const digests = album.filter((item) => item.hasDigest)
  const [compare, setCompare] = useState<number[]>([])
  const [select, setSelect] = useState(false)
  const first = album.find((a) => a.id === compare[0]),
    second = album.find((a) => a.id === compare[1])
  const entries = album.filter(
    (item) =>
      (filter === 'all' ||
        (filter === 'stars'
          ? item.favorite
          : filter === 'tasks'
            ? !!item.lessonId
            : item.video || item.hasDigest)) &&
      (lens === 'all' || item.frame.state.lens === lens) &&
      matches(item, term),
  )
  return (
    <main className="gallery library" hidden={hidden}>
      <div className="album-head">
        <div>
          <h1>
            {t('我的相册', 'My album')}{' '}
            <span>
              {limited ? entries.length + ' / ' : ''}
              {album.length}
            </span>
          </h1>
          <p>
            {select
              ? t(
                  '选两张同一题材的照片，对照焦点、快门和光圈。',
                  'Pick two stills of the same subject to compare focus, speed and aperture.',
                )
              : t('本机保存 · 按拍摄时间排序', 'Stored locally · Newest first')}
          </p>
        </div>
        <div className="actions">
          {!!digests.length && !select && (
            <button className="subtle" onClick={() => play(true)}>
              <Video size={15} />
              {t('当日摘要', 'Daily digest')}
            </button>
          )}
          {select && (
            <button
              className="subtle"
              onClick={() => {
                setSelect(false)
                setCompare([])
              }}
            >
              {t('取消', 'Cancel')}
            </button>
          )}
          <button
            className="subtle"
            disabled={select && compare.length < 2}
            onClick={() => (first && second ? comparePair(first, second) : setSelect(true))}
          >
            <SplitSquareHorizontal size={16} />
            {t('对比照片', 'Compare')}
            {select ? ' ' + compare.length + '/2' : ''}
          </button>
          <button className="primary" onClick={close}>
            <Camera size={16} />
            {t('去拍摄', 'Shoot')}
          </button>
        </div>
      </div>
      <div className="pills">
        {Object.entries({
          all: t('全部', 'All'),
          stars: t('收藏', 'Favourites'),
          tasks: t('课程练习', 'Lessons'),
          movies: t('短片', 'Movies'),
        }).map(([key, name]) => (
          <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
            {name}
          </button>
        ))}
        <select
          aria-label={t('按镜头筛选', 'Filter by lens')}
          value={lens}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="all">{t('全部镜头', 'All lenses')}</option>
          <option value="standard">RF28–70mm</option>
          <option value="tele">RF100–400mm</option>
          <option value="rf85">RF85mm F2</option>
        </select>
        <label className="search">
          <Search size={16} />
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
            aria-label={t('搜索相册', 'Search album')}
            placeholder={t('场景、课号、参数或文件名', 'Scene, lesson, setting or file')}
          />
        </label>
      </div>
      {entries.length ? (
        <div className="album-grid scroll">
          {entries.map((item) => (
            <div
              className={'album-card' + (compare.includes(item.id) ? ' chosen' : '')}
              key={item.id}
            >
              <button
                className="album-image"
                disabled={select && item.video}
                onClick={() => {
                  if (!select) {
                    open(
                      item,
                      entries.map((e) => e.id),
                    )
                    return
                  }
                  setCompare(
                    compare.includes(item.id)
                      ? compare.filter((i) => i !== item.id)
                      : [...compare.slice(-1), item.id],
                  )
                }}
              >
                <span className="album-thumb">
                  <img src={item.thumb} alt={labelId(item)} loading="lazy" />
                  {item.reference && (
                    <b className="score-badge">
                      {item.reference.accepted
                        ? t('A · 对照', 'A · Reference')
                        : t('A · 待重拍', 'A · Retry')}
                    </b>
                  )}
                  {item.result && (
                    <b className={'score-badge' + (item.result.passed ? ' pass' : '')}>
                      {item.baselineId && 'B · '}
                      {item.result.score}
                    </b>
                  )}
                  {(item.protected || item.rating > 0) && (
                    <span
                      className="photo-tags"
                      aria-label={item.protected ? t('保护图像', 'Protected') : t('评分', 'Rating')}
                    >
                      {item.protected && <LockKeyhole size={14} />}
                      {item.rating > 0 && '★'.repeat(item.rating)}
                    </span>
                  )}
                  {item.frame.layer && (
                    <span className="digest-badge">
                      {item.frame.layer.merged
                        ? t('深度合成', 'Composite')
                        : 'FB ' + (item.frame.layer.index + 1) + '/' + item.frame.layer.count}
                    </span>
                  )}
                  {item.hasDigest && (
                    <span className="digest-badge">
                      <Video size={14} />
                      {t('摘要', 'Digest')}
                    </span>
                  )}
                  {item.video && <b className="digest-badge">{timeCode(item.duration)}</b>}
                  {compare.includes(item.id) && (
                    <span className="check-badge">{compare.indexOf(item.id) + 1}</span>
                  )}
                </span>
                <span className="album-caption">
                  <b>{SCENES[item.frame.scene].name[lang]}</b>
                  <small className="mono">
                    {item.lessonId ? '#' + String(item.lessonId).padStart(3, '0') + ' · ' : ''}
                    {item.practice && practiceLabels[item.practice][lang] + ' · '}
                    {labelId(item)}
                  </small>
                </span>
                <span className="album-exposure mono">
                  <span>{item.frame.settings.mode}</span>
                  <span>{item.frame.settings.focalLengthMm}mm</span>
                  <span>{apertureLabel(item.frame.settings.aperture)}</span>
                  <span>{shutterLabel(item.frame.settings.shutterSeconds)}</span>
                  <span>ISO {isoLabel(item.frame.settings.iso)}</span>
                </span>
              </button>
              <IconButton
                className="star-button"
                icon={Heart}
                aria-pressed={item.favorite}
                label={t('收藏', 'Favourite')}
                onClick={() => star(item)}
              />
            </div>
          ))}
        </div>
      ) : limited ? (
        <div className="empty large">
          <Images size={43} />
          <h2>{t('没有符合条件的作品', 'No matching shots')}</h2>
          <button className="subtle" onClick={reset}>
            {t('清除筛选', 'Clear filters')}
          </button>
        </div>
      ) : (
        <div className="empty large">
          <Images size={43} />
          <h2>{t('这里还没有作品', 'No photos here yet')}</h2>
          <p>
            {t(
              '到拍摄台，食指半按机顶右前方的快门确认对焦，再按到底。第一张照片会保存在这里。',
              'In the studio, half-press the shutter at the front right to focus. Press fully and your first photo will appear here.',
            )}
          </p>
          <button className="primary" onClick={close}>
            {t('打开拍摄台', 'Open studio')}
            <ArrowRight size={15} />
          </button>
        </div>
      )}
      {playing && <DailyDigest items={digests} close={() => play(false)} />}
    </main>
  )
}
