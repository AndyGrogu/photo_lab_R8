import { experiments, type Experiment } from '../../courses/experiments'
import { practiceLabels } from '../../courses/progress'
import { longExposure } from '../../camera/longExposure'
import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  CircleAlert,
  Download,
  Eye,
  Heart,
  Image as ImageIcon,
  Info,
  ScanSearch,
  SlidersHorizontal,
  SplitSquareHorizontal,
  Trash2,
  Video,
  X,
} from 'lucide-react'
import {
  movieModeLabel,
  movieMode,
  movieLabel,
  moviePlaybackRate,
  apertureLabel,
  focusLabel,
  macroLabel,
  cameraLabel,
  evLabel,
  isoLabel,
  LENSES,
  shutterLabel,
} from '../../camera'
import { SCENES } from '../../world/catalog'
import { AfterPortrait, PoseLabel } from '../portrait/PortraitFeedback'
import { backgroundBlurPx } from '../../optics/optics'
import { FULL_FRAME } from '../../optics/types'
import { rateLabel } from '../../studio/panning'
import { observations } from '../../studio/analysis'
import { digestKey, labelId, exportImage, type RecordInfo } from '../../studio/album'
import type { Picture } from '../../studio/sensor'
import type { Lesson } from '../../courses'
import { ReviewStage } from './ReviewStage'
import { HistogramGraph, IconButton, Modal, metres, percent, useLocale, useMedia } from '../shared'

type Photo = Pick<RecordInfo, 'frame' | 'histogram' | 'width' | 'height' | 'recordedSeconds'> & {
  duration?: number
}
function Summary({ photo }: { photo: Photo }) {
  const { settings: s } = photo.frame
  return (
    <div className="photo-strip mono">
      <b>{s.mode}</b>
      <span>{s.focalLengthMm} mm</span>
      <span>{apertureLabel(s.aperture)}</span>
      <span>{shutterLabel(s.shutterSeconds)}</span>
      <span>ISO {isoLabel(s.iso)}</span>
    </div>
  )
}

export function PhotoDetails({ photo, compact = false }: { photo: Photo; compact?: boolean }) {
  const { lang, t } = useLocale()
  const { frame: f, histogram: h } = photo
  const s = f.settings
  const blur = backgroundBlurPx(s, f.backgroundDistanceM, FULL_FRAME, 1500 * f.crop)
  return (
    <>
      <h3 className="photo-lens">
        EOS R8 <span>·</span> {LENSES[s.lens].name}
      </h3>
      <Summary photo={photo} />
      {!compact && (
        <div className="graph-box">
          <h4>{t('亮度直方图', 'Luminance histogram')}</h4>
          <HistogramGraph histogram={h} />
          <div>
            <span>
              {t('纯黑', 'Black')} {percent(h.clippedShadows)}
            </span>
            <span>
              {t('纯白', 'White')} {percent(h.clippedHighlights)}
            </span>
          </div>
        </div>
      )}
      <dl className="meta">
        {f.movie && (
          <>
            <dt>{t('记录模式', 'Movie mode')}</dt>
            <dd>{movieModeLabel(movieMode(f.state), lang)}</dd>
            <dt>{t('机身记录设置', 'Camera setting')}</dt>
            <dd>
              {f.movie.system} · {movieLabel('resolution', f.movie.resolution, lang)} ·{' '}
              {movieLabel('fps', f.movie.fps, lang)}
            </dd>
            <dt>{t('裁切 / 数码 IS', 'Crop / Digital IS')}</dt>
            <dd>
              {movieLabel('crop', f.movie.crop, lang)} /{' '}
              {movieLabel('digitalIs', f.movie.digitalIs, lang)}
            </dd>
            {movieMode(f.state) === 'Filter' && (
              <>
                <dt>{t('短片创意滤镜', 'Movie filter')}</dt>
                <dd>{movieLabel('movieFilter', f.movie.movieFilter, lang)}</dd>
              </>
            )}
            {moviePlaybackRate(f.state, f.movie) !== 1 && (
              <>
                <dt>{t('回放速度', 'Playback speed')}</dt>
                <dd>
                  {f.movie.fps >= 100
                    ? '1/' + Math.round(1 / moviePlaybackRate(f.state, f.movie))
                    : f.movie.miniatureSpeed}
                  ×
                </dd>
              </>
            )}
            {photo.recordedSeconds !== undefined && (
              <>
                <dt>{t('录制 / 回放时长', 'Recorded / Playback')}</dt>
                <dd>
                  {photo.recordedSeconds.toFixed(2)} s / {photo.duration!.toFixed(2)} s
                </dd>
              </>
            )}
          </>
        )}
        <dt>{t('主体曝光偏差', 'Subject exposure')}</dt>
        <dd>{evLabel(f.exposureStops)} EV</dd>
        <dt>{t('测光读数', 'Meter reading')}</dt>
        <dd>EV {+f.meter.toFixed(1)} · ISO 100</dd>
        <dt>{t('测光 / 补偿', 'Meter / bias')}</dt>
        <dd>
          {cameraLabel('metering', s.metering, lang)} · {evLabel(s.compensation)}
        </dd>
        {s.effectiveShutterSeconds !== s.shutterSeconds && (
          <>
            <dt>{t('内部计时估计', 'Effective exposure')}</dt>
            <dd>{+(s.effectiveShutterSeconds * 1000).toFixed(3)} ms</dd>
          </>
        )}
        {f.layer && (
          <>
            <dt>{t('对焦包围', 'Focus bracket')}</dt>
            <dd>
              {f.layer.merged
                ? t('深度合成', 'Depth composite')
                : f.layer.index + 1 + ' / ' + f.layer.count}
            </dd>
            <dt>{t('焦平面跨度', 'Focus span')}</dt>
            <dd>
              {focusLabel(s, f.layer.startM)} – {focusLabel(s, f.layer.endM)}
            </dd>
          </>
        )}
        {s.aeb !== 0 && (
          <>
            <dt>{t('本张包围偏移', 'Bracket offset')}</dt>
            <dd>{evLabel(f.bracketEV)} EV</dd>
          </>
        )}
        {s.hdr !== 'off' && (
          <>
            <dt>HDR</dt>
            <dd>
              {cameraLabel('hdr', s.hdr, lang)}
              {s.hdr === 'range' ? ' · ' + cameraLabel('hdrRange', s.hdrRange, lang) : ''}
            </dd>
          </>
        )}
        <dt>{t('对焦方式', 'Focus')}</dt>
        <dd>{cameraLabel('af', s.af, lang)}</dd>
        {!f.movie && s.af === 'oneShot' && (
          <>
            <dt>{t('单次 AF 优先', 'One-Shot priority')}</dt>
            <dd>{cameraLabel('releasePriority', s.releasePriority, lang)}</dd>
          </>
        )}
        <dt>{t('对焦距离', 'Focused at')}</dt>
        <dd>{focusLabel(s)}</dd>
        <dt>{t('景深范围', 'Depth of field')}</dt>
        <dd>
          {focusLabel(s, s.dof.nearM)} – {focusLabel(s, s.dof.farM)}
        </dd>
        {s.lens === 'rf85' && s.focusDistanceM < 1 && (
          <>
            <dt>{t('近摄估算', 'Macro estimate')}</dt>
            <dd>{macroLabel(s, lang)}</dd>
          </>
        )}
        <dt>{t('白平衡', 'White balance')}</dt>
        <dd>
          {cameraLabel('wb', s.wb, lang)} · {Math.round(s.wbKelvin)} K
        </dd>
        {(s.wbAB !== 0 || s.wbGM !== 0 || s.wbBracket !== 0) && (
          <>
            <dt>{s.wbBracket ? t('白平衡包围', 'WB bracketing') : t('白平衡偏移', 'WB shift')}</dt>
            <dd>
              {cameraLabel('wbAB', s.wbAB, lang)} / {cameraLabel('wbGM', s.wbGM, lang)}
              {s.wbBracket ? ' · ' + cameraLabel('wbBracket', s.wbBracket, lang) : ''}
            </dd>
          </>
        )}
        <dt>{t('照片风格', 'Picture Style')}</dt>
        <dd>{cameraLabel('style', s.style, lang)}</dd>
        {(f.manualPan || !!f.panSpeed) && (
          <>
            <dt>{t('主体角速度', 'Subject rate')}</dt>
            <dd>{rateLabel(f.panTarget)}</dd>
            <dt>{f.manualPan ? t('手动摇摄', 'Manual pan') : t('辅助摇摄', 'Assisted pan')}</dt>
            <dd>{rateLabel(f.panSpeed)}</dd>
          </>
        )}
        {f.lighting && (
          <>
            <dt>{t('主灯水平角 / 仰角', 'Key angle / elevation')}</dt>
            <dd>
              {f.lighting.azimuth}° / {f.lighting.elevation}°
            </dd>
            <dt>{t('主灯亮度 / 色温', 'Key light / temperature')}</dt>
            <dd>
              EV {f.lighting.ev100} · {f.lighting.kelvin} K
            </dd>
            <dt>{t('辅灯 / 轮廓灯', 'Fill / rim light')}</dt>
            <dd>
              {evLabel(-f.lighting.fillStops)} EV ·{' '}
              {f.lighting.rim ? t('开', 'On') : t('关', 'Off')}
            </dd>
          </>
        )}
        {f.panorama && (
          <>
            <dt>{t('全景扫描', 'Panorama sweep')}</dt>
            <dd>
              {cameraLabel('panoDirection', s.panoDirection, lang)} ·{' '}
              {Math.round((f.panorama.travel * 180) / Math.PI)}°
            </dd>
          </>
        )}
        {s.mode === 'SCN' && !f.movie && (
          <>
            <dt>SCN</dt>
            <dd>{cameraLabel('scn', s.scn, lang)}</dd>
          </>
        )}
        {s.mode === 'Filter' && !f.movie && (
          <>
            <dt>{t('滤镜', 'Filter')}</dt>
            <dd>{cameraLabel('filter', s.filter, lang)}</dd>
          </>
        )}
        {!compact && (
          <>
            {!f.movie && (
              <>
                <dt>{t('高 ISO 降噪', 'High ISO NR')}</dt>
                <dd>{cameraLabel('highIsoNR', s.highIsoNR, lang)}</dd>
                {s.shutterSeconds >= 1 && (
                  <>
                    <dt>{t('长曝降噪', 'Long exposure NR')}</dt>
                    <dd>
                      {cameraLabel('longExposureNR', s.longExposureNR, lang)} ·{' '}
                      {+longExposure(s).processing.toFixed(2)} s
                    </dd>
                  </>
                )}
              </>
            )}
            <dt>{t('防抖 / 脚架', 'IS / tripod')}</dt>
            <dd>
              {cameraLabel('isOn', s.isOn, lang)} / {cameraLabel('tripod', s.tripod, lang)}
            </dd>
            <dt>{t('画幅尺寸', 'Image size')}</dt>
            <dd>
              {f.movie
                ? '16:9'
                : f.panorama
                  ? 'PAN'
                  : f.portrait && f.area !== '1.6×'
                    ? f.area.split(':').reverse().join(':')
                    : f.area}{' '}
              · {photo.width} × {photo.height}
            </dd>
            <dt>{t('机位高度', 'Height')}</dt>
            <dd>{metres(f.pose.y)}</dd>
            <dt>{t('运动 / 机震', 'Motion / shake')}</dt>
            <dd>
              {+f.motionPx.toFixed(1)} / {+f.shakePx.toFixed(1)} px
            </dd>
            <dt>{t('背景弥散圈', 'Background blur')}</dt>
            <dd>{+blur.toFixed(1)} px</dd>
          </>
        )}
      </dl>
      {!compact && (
        <p className="fine-print">
          {f.movie
            ? t(
                '参数与亮度直方图对应开录画面。输出为无声 WebM。',
                'Settings and histogram refer to the opening frame. Output is silent WebM.',
              )
            : t(
                '模糊量按 1500 像素宽度估算，直方图取自成片。',
                'Blur estimates at 1500 px width. Histogram from the rendered image.',
              )}
        </p>
      )}
    </>
  )
}

function Swipe({
  left,
  right,
  a = 'A',
  b = 'B',
}: {
  left: string
  right: string
  a?: string
  b?: string
}) {
  const { t } = useLocale()
  const [split, move] = useState(50)
  return (
    <div className="swipe-images">
      <img src={right} alt={b} />
      <img src={left} alt={a} style={{ clipPath: 'inset(0 ' + (100 - split) + '% 0 0)' }} />
      <i style={{ left: split + '%' }} />
      <span>{a}</span>
      <span>{b}</span>
      <input
        type="range"
        aria-label={t('分割位置', 'Comparison position')}
        min={0}
        max={100}
        value={split}
        onChange={(e) => move(+e.target.value)}
      />
    </div>
  )
}

export function Demo({
  lesson: l,
  picture,
  original,
  apply,
  close,
}: {
  lesson: Lesson
  picture: Picture | null
  original: RecordInfo | undefined
  apply: () => void
  close: () => void
}) {
  const { lang, t } = useLocale()
  const url = useMedia(picture?.image)
  const own = useMedia(original?.id)
  const [compare, show] = useState(false)
  return (
    <Modal
      className="wide demo"
      title={t('示范拍摄', 'Worked example') + ' · ' + l.title[lang]}
      close={close}
    >
      <div className="demo-body">
        <div className="example-image">
          {l.movie ? (
            <video
              key={String(compare)}
              src={compare ? own || undefined : './examples/' + l.id + '.webm'}
              controls
              autoPlay
              loop
              muted
              playsInline
              aria-label={compare ? t('本次录制', 'My recording') : l.title[lang]}
            />
          ) : url ? (
            compare && original ? (
              <Swipe
                left={own || original.thumb}
                right={url}
                a={t('本次', 'Your shot')}
                b={t('示范', 'Example')}
              />
            ) : (
              <img alt={l.title[lang]} src={url} />
            )
          ) : (
            <div className="empty">{t('正在用示范设置拍摄…', 'Rendering the example…')}</div>
          )}
          {compare && original ? (
            <div className="example-original">
              <span>{t('本次', 'Your shot')}</span>
              <Summary photo={original} />
            </div>
          ) : (
            <p>{l.task[lang]}</p>
          )}
        </div>
        <div className="scroll demo-facts">
          {picture && <PhotoDetails photo={picture} compact />}
          <h3>
            {l.look !== undefined
              ? t('分三次说，等她回应', 'Give one cue at a time')
              : t('拍摄步骤', 'Steps')}
          </h3>
          <ol>
            {l.steps.map((step, i) => (
              <li key={i}>{step[lang]}</li>
            ))}
          </ol>
          {l.look !== undefined && (
            <>
              <h3>{t('取景与机位', 'Framing and viewpoint')}</h3>
              <p>{l.concept[lang]}</p>
            </>
          )}
          <h3>{t('为什么这样拍', 'Why this works')}</h3>
          <p>{l.why[lang]}</p>
        </div>
      </div>
      <div className="dialog-actions">
        <span className="subnote">
          {t(
            '示范是一种可行解法，不会自动记分。',
            'One valid approach. Previewing the example does not earn a score.',
          )}
        </span>
        {original && (
          <button className="subtle" disabled={!url} onClick={() => show(!compare)}>
            <SplitSquareHorizontal size={15} />
            {l.movie
              ? compare
                ? t('切回示范', 'Play example')
                : t('回看本次', 'Play my clip')
              : compare
                ? t('仅看示范', 'Example only')
                : t('与本次对比', 'Compare my shot')}
          </button>
        )}
        <button className="subtle" onClick={close}>
          {t('自己试试', 'Try it myself')}
        </button>
        <button className="primary" onClick={apply} disabled={!picture}>
          <SlidersHorizontal size={15} />
          {l.look !== undefined
            ? t('重新引导', 'Rehearse again')
            : l.goals.some((g) => g.type === 'operation')
              ? t('跟着示范练', 'Practise the steps')
              : t('应用示范设置', 'Apply example')}
        </button>
      </div>
    </Modal>
  )
}

function LinkedDetail({
  a,
  b,
  left,
  right,
}: {
  a: RecordInfo
  b: RecordInfo
  left: string
  right: string
}) {
  const [point, aim] = useState({ x: 0.5, y: 0.5 })
  const [pinned, hold] = useState(false)
  const { t } = useLocale()
  return (
    <div className="side-by-side linked-detail">
      {[a, b].map((item, i) => {
        const x = point.x * 100 + '%',
          y = point.y * 100 + '%'
        return (
          <button
            key={item.id}
            className="detail-view"
            aria-pressed={pinned}
            onClick={() => hold(!pinned)}
            title={
              pinned
                ? t('点击恢复联动', 'Click to move both views')
                : t('点击固定位置', 'Click to pin position')
            }
            onPointerMove={(e) => {
              if (pinned) return
              const box = e.currentTarget.getBoundingClientRect()
              aim({ x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height })
            }}
          >
            <img
              src={i ? right : left}
              alt={labelId(item)}
              style={{
                width: item.width / devicePixelRatio,
                height: item.height / devicePixelRatio,
                left: x,
                top: y,
                transform: 'translate(-' + x + ',-' + y + ')',
              }}
            />
            <i style={{ left: x, top: y }} />
            <span>
              {pinned ? t('已固定', 'Pinned') : '1:1'} · {percent(point.x)} × {percent(point.y)}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function CompareQuestion({ exercise }: { exercise: Experiment }) {
  const { t, lang } = useLocale()
  const [answer, choose] = useState<number>()
  return (
    <section className="pair-question">
      <div>
        <strong>{exercise.question[lang]}</strong>
        {answer !== undefined && (
          <p role="status">
            <b>
              {answer === exercise.correct
                ? t('答对了。', 'Correct. ')
                : t('再看一次。', 'Look again. ')}
            </b>
            {exercise.explain[lang]}
          </p>
        )}
      </div>
      <div>
        {exercise.choices.map((option, i) => (
          <button
            key={i}
            className="subtle"
            aria-pressed={answer === i}
            data-correct={answer === i ? i === exercise.correct : undefined}
            onClick={() => choose(i)}
          >
            {option[lang]}
          </button>
        ))}
      </div>
    </section>
  )
}

export function Compare({ a, b, close }: { a: RecordInfo; b: RecordInfo; close: () => void }) {
  const { t, lang } = useLocale()
  const left = useMedia(a.id),
    right = useMedia(b.id)
  const exercise = b.baselineId === a.id ? experiments[b.lessonId!] : undefined
  const [view, show] = useState<'pair' | 'swipe' | 'detail'>(exercise?.detail ? 'detail' : 'pair')
  return (
    <Modal
      title={
        exercise
          ? t(
              '第 ' + b.lessonId + ' 课 · A 对照 / B 实拍',
              'Lesson ' + b.lessonId + ' · A reference / B result',
            )
          : t('对比照片', 'Compare photographs')
      }
      close={close}
      className="wide compare"
    >
      <div className="compare-body scroll">
        {exercise &&
          (b.result?.passed ? (
            <CompareQuestion exercise={exercise} />
          ) : (
            <p className="compare-retry">
              {t(
                'B 还未通过。查看评分后可保留 A，再拍一次 B。',
                'B needs another try. Review the scores, keep A and take B again.',
              )}
            </p>
          ))}
        {view === 'swipe' ? (
          <Swipe left={left || a.thumb} right={right || b.thumb} />
        ) : view === 'detail' ? (
          left && right ? (
            <LinkedDetail a={a} b={b} left={left} right={right} />
          ) : (
            <p role="status">{t('正在读取原图…', 'Loading originals…')}</p>
          )
        ) : (
          <div className="side-by-side">
            <img src={left || a.thumb} alt="A" />
            <img src={right || b.thumb} alt="B" />
          </div>
        )}
        <div className="side-by-side">
          {[a, b].map((p, i) => {
            const { frame: f } = p
            const { settings: s } = f
            return (
              <div className="compare-data" key={p.id}>
                <h3>
                  {i ? 'B' : 'A'} · {labelId(p)}
                </h3>
                <Summary photo={p} />
                {exercise && (
                  <div className="pair-caption">
                    <b>{cameraLabel('style', s.style, lang)}</b> · {cameraLabel('wb', s.wb, lang)}
                    {' · '}
                    {cameraLabel('metering', s.metering, lang)}
                    {f.lighting && ' · ' + f.lighting.azimuth + '° · ' + f.lighting.kelvin + ' K'}
                  </div>
                )}
                {f.direction && <PoseLabel frame={f.direction} />}
                <HistogramGraph histogram={p.histogram} />
                <div className="compare-facts">
                  <span>
                    {t('焦点', 'Focus')} {focusLabel(s)}
                  </span>
                  <span>
                    {t('主体曝光', 'Subject')} {evLabel(f.exposureStops)} EV
                  </span>
                  <span>
                    {t('运动', 'Motion')} {+f.motionPx.toFixed(1)} px
                  </span>
                  <span>
                    {t('背景虚化', 'BG blur')}{' '}
                    {
                      +backgroundBlurPx(
                        s,
                        f.backgroundDistanceM,
                        FULL_FRAME,
                        1500 * f.crop,
                      ).toFixed(1)
                    }{' '}
                    px
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <div className="dialog-actions">
        <span className="subnote">
          {view === 'detail'
            ? t('移动指针同步验焦，点击固定位置。', 'Move to inspect both images. Click to pin.')
            : t('模糊量按 1500 像素宽估算。', 'Blur estimates at a width of 1500 pixels.')}
        </span>
        <div className="pills">
          <button aria-pressed={view === 'pair'} onClick={() => show('pair')}>
            {t('并排', 'Side by side')}
          </button>
          <button aria-pressed={view === 'swipe'} onClick={() => show('swipe')}>
            {t('滑动对比', 'Swipe to compare')}
          </button>
          <button
            aria-pressed={view === 'detail'}
            disabled={!left || !right}
            onClick={() => show('detail')}
          >
            {t('联动验焦', 'Linked detail')} 1:1
          </button>
        </div>
        {exercise && (
          <button className="primary" onClick={close}>
            {t('查看评分', 'Review score')}
          </button>
        )}
      </div>
    </Modal>
  )
}

function ReferenceCheck({ item }: { item: RecordInfo }) {
  const { t, lang } = useLocale()
  const { accepted, grades } = item.reference!
  const exercise = experiments[item.lessonId!]!
  return (
    <div className="reference-check">
      <small className="overline">
        {t(
          '第 ' + item.lessonId + ' 课 · 对照样本 · 不计分',
          'Lesson ' + item.lessonId + ' · Reference · Ungraded',
        )}
      </small>
      <h2>
        {accepted
          ? t('A 已记录', 'A captured')
          : t('还需要一张符合条件的 A', 'Retake the reference')}
      </h2>
      <p>
        {accepted
          ? t('保留机位和焦距，接下来拍 B。', 'Keep the same view for B.')
          : t(
              '先完成 A，再拍 B。本次不记为失败。',
              'Complete A before moving on to B. No failure recorded.',
            )}
      </p>
      <p className="trial-stage">{(accepted ? exercise.b : exercise.a)[lang]}</p>
      {item.practice !== 'solo' &&
        grades
          .filter((g) => !g.passed)
          .map((g) => (
            <div key={g.label.en} className="grade">
              <CircleAlert size={17} />
              <div>
                <b>{g.label[lang]}</b>
                <p>
                  {t('本次', 'Your shot')} · {g.actual[lang]}
                </p>
                <p className="feedback">{g.hint[lang]}</p>
              </div>
            </div>
          ))}
    </div>
  )
}

export interface PlaybackProps {
  item: RecordInfo
  close: () => void
  gallery: () => void
  star: () => void
  erase: () => void
  step: (direction: number) => void
  multiple: boolean
  retake: () => void
  recall: () => void
  compare: (() => void) | undefined
  continuing: boolean
  path: 'next' | 'end' | null
  test: (() => void) | undefined
  next: (() => void) | undefined
  demo: (() => void) | undefined
}
export function Playback({
  item,
  close,
  gallery,
  star,
  erase,
  step,
  multiple,
  retake,
  compare,
  continuing,
  path,
  test,
  recall,
  next,
  demo,
}: PlaybackProps) {
  const { lang, t } = useLocale()
  const [clip, playClip] = useState(false)
  const url = useMedia(clip ? digestKey(item.id) : item.id)
  const video = clip || item.video
  const [full, toggle] = useState(false)
  const [confirm, ask] = useState(false)
  const [tab, select] = useState(item.result || item.reference ? 'score' : 'tips')
  const s = SCENES[item.frame.scene],
    score = item.result
  const tips = observations(item)
  return (
    <div className={'playback' + (full ? ' inspect' : '')}>
      <div className="playback-top">
        <button className="text-button" onClick={close}>
          <ArrowLeft size={16} />
          {t('返回', 'Back')}
        </button>
        <span className="vline" />
        <b>{s.name[lang]}</b>
        <span className="mono">{labelId(item)}</span>
        <small>
          {new Date(item.takenAt).toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-GB', {
            hour12: false,
          })}
        </small>
        <div className="actions">
          <IconButton
            icon={Heart}
            label={t('收藏', 'Favourite')}
            aria-pressed={item.favorite}
            onClick={star}
          />
          <IconButton icon={ImageIcon} label={t('相册', 'Album')} onClick={gallery} />
          <IconButton
            icon={Trash2}
            disabled={item.protected}
            label={
              item.protected
                ? t(
                    '图像受保护。请在机背回放菜单中取消保护。',
                    'Protected. Unprotect in the camera playback menu.',
                  )
                : t('删除', 'Delete')
            }
            onClick={() => ask(true)}
          />
          {item.hasDigest && (
            <button className="subtle clip-button" onClick={() => playClip(!clip)}>
              {clip ? <ImageIcon size={16} /> : <Video size={16} />}
              {clip ? t('查看照片', 'Show still') : t('摘要片段', 'Play digest')}
            </button>
          )}
          <button className="subtle" onClick={() => void exportImage(item, clip)}>
            <Download size={16} />
            {video ? t('导出短片', 'Export clip') : t('导出 JPEG', 'Export JPEG')}
          </button>
        </div>
      </div>
      <ReviewStage
        key={video ? 'clip' : 'still'}
        item={item}
        src={url}
        video={video}
        full={full}
        toggle={() => toggle(!full)}
        multiple={multiple}
        step={step}
      />
      {!full && (
        <aside className="review-aside">
          <div className="inspector-tabs">
            {(score || item.reference) && (
              <button aria-pressed={tab === 'score'} onClick={() => select('score')}>
                {item.reference ? t('对照记录', 'Reference') : t('任务评分', 'Score')}
              </button>
            )}
            {!item.reference && (
              <button aria-pressed={tab === 'tips'} onClick={() => select('tips')}>
                <ScanSearch size={16} />
                {t('分析', 'Critique')}
              </button>
            )}
            <button aria-pressed={tab === 'info'} onClick={() => select('info')}>
              <Info size={16} />
              {t('参数', 'Details')}
            </button>
          </div>
          <div className="review-info scroll" key={tab}>
            {tab === 'info' ? (
              <>
                <PhotoDetails photo={item} />
                {!item.video && (
                  <button className="subtle" onClick={recall}>
                    <SlidersHorizontal size={15} />
                    {t('在拍摄台复现参数和机位', 'Restore camera and viewpoint')}
                  </button>
                )}
              </>
            ) : (
              <>
                {item.reference ? (
                  <ReferenceCheck item={item} />
                ) : tab === 'score' && score ? (
                  <div>
                    <div className={'score-head' + (score.passed ? ' pass' : '')}>
                      <b>{score.score}</b> / 100{' '}
                      <span>
                        {score.passed ? t('已通过', 'Passed') : t('再试一次', 'Try again')}
                      </span>
                    </div>
                    <p className="score-desc">
                      {t(
                        '第 ' + item.lessonId + ' 课 · 80 分通过',
                        'Lesson ' + item.lessonId + ' · 80 to pass',
                      )}
                      {item.practice && ' · ' + practiceLabels[item.practice][lang]}
                    </p>
                    {compare && (
                      <button className="subtle solo-retry" onClick={compare}>
                        {t('重看 A / B 对比', 'Compare A / B again')}
                      </button>
                    )}
                    {item.baselineId && !compare && (
                      <p className="score-desc">
                        {t('对照样本已删除，保留 B 的评分。', 'A was deleted. B keeps its score.')}
                      </p>
                    )}
                    {test && item.practice !== 'solo' && (
                      <button className="subtle solo-retry" onClick={test}>
                        {t('从初始设置独立重拍', 'Start a solo test from scratch')}
                      </button>
                    )}
                    {item.video && (
                      <p className="score-desc">
                        {t(
                          '以开录画面和实际录制时长评分。',
                          'Scored on the opening frame and time spent recording.',
                        )}
                      </p>
                    )}
                    {item.lessonId && <AfterPortrait item={item} />}
                    {score.grades.map((g, i) => (
                      <div className={'grade' + (g.passed ? ' pass' : '')} key={i}>
                        {g.passed ? <CheckCircle2 size={17} /> : <CircleAlert size={17} />}
                        <div>
                          <b>{g.label[lang]}</b>
                          <p>
                            {t('本次', 'Your shot')} · {g.actual[lang]}
                          </p>
                          {!g.passed && <p className="feedback">{g.hint[lang]}</p>}
                        </div>
                      </div>
                    ))}
                    {demo && (
                      <button className="subtle" onClick={demo}>
                        <Eye size={15} />
                        {t('查看示范', 'See example')}
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    <Summary photo={item} />
                    <AfterPortrait item={item} />
                    {item.frame.movie && (
                      <p className="fine-print">
                        {item.frame.movie.resolution} · {item.frame.movie.fps}p ·{' '}
                        {t('录制', 'Recorded')} {item.recordedSeconds!.toFixed(2)} s ·{' '}
                        {t('回放', 'Playback')} {item.duration.toFixed(2)} s
                      </p>
                    )}
                    <div className="graph-box">
                      <HistogramGraph histogram={item.histogram} />
                      <div>
                        <span>
                          {t('纯黑', 'Black')} {percent(item.histogram.clippedShadows)}
                        </span>
                        <span>
                          {t('纯白', 'White')} {percent(item.histogram.clippedHighlights)}
                        </span>
                      </div>
                    </div>
                    {tips.map((n) => (
                      <div
                        className={'note ' + (n.tone === 'note' ? 'neutral' : n.tone)}
                        key={n.title.en}
                      >
                        {n.tone === 'good' ? (
                          <CheckCircle2 size={17} />
                        ) : n.tone === 'note' ? (
                          <Info size={17} />
                        ) : (
                          <CircleAlert size={17} />
                        )}
                        <div>
                          <b>{n.title[lang]}</b>
                          <p>{n.detail[lang]}</p>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </>
            )}
          </div>
          <div className="review-footer">
            <button className={score?.passed && next ? 'subtle' : 'primary'} onClick={retake}>
              <Camera size={16} />
              {item.reference
                ? continuing
                  ? t('继续拍 B', 'Take B')
                  : t('重拍 A', 'Retake A')
                : item.practice === 'solo'
                  ? t('重新考核', 'Test again')
                  : item.baselineId && continuing
                    ? t('重拍 B', 'Retake B')
                    : score
                      ? t('再练一次', 'Retake')
                      : t('继续拍摄', 'Keep shooting')}
            </button>
            {score?.passed && next && (
              <button className="primary" onClick={next}>
                {path === 'end'
                  ? t('回到路线', 'Back to path')
                  : path
                    ? t('路线下一课', 'Next on path')
                    : t('下一课', 'Next lesson')}
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </aside>
      )}
      {confirm && (
        <Modal
          title={t('删除本机作品？', 'Delete this file?')}
          subtitle={
            labelId(item) +
            ' · ' +
            t(
              '此操作无法撤销，已获得的学习分数会保留。',
              'This cannot be undone. Your lesson scores will remain.',
            )
          }
          close={() => ask(false)}
        >
          <div className="dialog-actions">
            <button className="subtle" onClick={() => ask(false)}>
              <X size={15} />
              {t('取消', 'Cancel')}
            </button>
            <button className="primary" onClick={erase}>
              {t('确认删除', 'Delete')}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
