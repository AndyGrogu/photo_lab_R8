import {
  Aperture,
  ChevronDown,
  ChevronRight,
  Crosshair,
  Focus,
  LockKeyhole,
  Timer,
  Sun,
  GalleryVerticalEnd,
  Camera,
  SlidersHorizontal,
  Video,
  Scan,
  ArrowRightLeft,
  RotateCcw,
  Square,
  SwitchCamera,
  BookOpen,
  PlaySquare,
  Image as Picture,
  type LucideIcon,
  Hand,
  Triangle,
  ChevronsUpDown,
  WandSparkles,
} from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import {
  actualMode,
  apertureLabel,
  cameraLabel,
  fieldLabel,
  evLabel,
  isoLabel,
  LENSES,
  modeHint,
  modeLabel,
  movieLabel,
  movieMode,
  movieModeHint,
  movieModeLabel,
  shutterLabel,
  type CameraField,
  type Mode,
} from '../camera'
import type { Studio } from '../studio/Studio'
import { exposureDisplay } from '../studio/frame'
import type { Release } from '../studio/release'
import type { RecordInfo } from '../studio/album'
import { ExposureScale } from './finder/ExposureScale'
import { ManualFocus, PrimeReadout, Range } from './Sliders'
import { useLocale, timeCode } from './shared'

import { effectFields } from './camera/assigned'

export type Drawer =
  | CameraField
  | 'isoSettings'
  | 'lensControls'
  | 'focusSeries'
  | 'assist'
  | 'hdrOptions'
  | 'custom'
  | 'bracketing'
  | 'advanced'
  | 'movieSettings'
  | 'bulb'
  | 'register'
  | 'afPoint'
export interface InspectorProps {
  switchMedia: () => void
  studio: Studio
  open: (drawer: Drawer) => void
  quick: () => void
  menu: () => void
  shutter: Release
  last: RecordInfo | undefined
  playback: () => void
  body: ReactNode
  directing: ReactNode
  lesson: ReactNode
  panel: 'controls' | 'body' | 'lesson'
  setPanel: (tab: 'controls' | 'body' | 'lesson') => void
}

export function ModeCode({ mode }: { mode: Mode }) {
  return (
    <span className={'mode-code mode-' + (mode === 'A+' ? 'auto' : mode)}>
      {mode === 'Filter' ? <WandSparkles /> : mode === 'Hybrid' ? <Video /> : mode}
    </span>
  )
}

const abbreviations: Record<string, string> = {
  auto: 'AWB',
  white: 'AWB W',
  daylight: '5200 K',
  shade: '7000 K',
  cloudy: '6000 K',
  tungsten: '3200 K',
  fluorescent: '4000 K',
  flash: 'Flash',
  custom: 'Custom',
  kelvin: 'K',
  oneShot: 'ONE SHOT',
  servo: 'SERVO',
  aiFocus: 'AI FOCUS',
  mf: 'MF',
}

function Meter({ studio: s, open }: Pick<InspectorProps, 'studio' | 'open'>) {
  const { t } = useLocale()
  const canChange = !!s.options.compensation
  const { stops } = exposureDisplay(s.frame)
  return (
    <button
      className="meter"
      onClick={() => open('compensation')}
      title={canChange ? t('设置曝光补偿', 'Set exposure compensation') : t('测光表', 'Meter')}
    >
      <span className="ev-glyph">±</span>
      <ExposureScale studio={s} />
      <strong className="mono">{evLabel(stops)}</strong>
    </button>
  )
}

function Exposure({ studio: s, open }: Pick<InspectorProps, 'studio' | 'open'>) {
  const { t } = useLocale()
  const a = s.frame.settings
  const meter = exposureDisplay(s.frame)
  const specs = [
    ['shutterSeconds', t('快门', 'Shutter'), shutterLabel(a.shutterSeconds), a.autoShutter],
    ['aperture', t('光圈', 'Aperture'), apertureLabel(a.aperture), a.autoAperture],
    ['iso', 'ISO', isoLabel(a.iso), a.autoIso],
  ] as const
  return (
    <div className="exposure-block">
      <div className="trinity">
        {specs.map(([field, label, value, auto]) => {
          const bulb = s.mode === 'B' && field === 'shutterSeconds'
          const allowed = !!s.options[field] || bulb
          return (
            <button
              key={field}
              className={'exposure-item' + (allowed ? '' : ' auto-only')}
              data-field={field}
              onClick={() => open(bulb ? 'bulb' : field)}
              onWheel={(e) => {
                if (allowed && !s.locked) s.step(field, e.deltaY < 0 ? 1 : -1)
              }}
            >
              <span className="exp-label">
                {label}
                {auto ? (
                  <small>A</small>
                ) : allowed ? (
                  <ChevronsUpDown size={13} />
                ) : (
                  <LockKeyhole size={11} />
                )}
              </span>
              <strong
                className={
                  'mono' +
                  (value.length > 6 ? ' small-value' : '') +
                  (meter[field] ? ' exposure-limit' : '')
                }
              >
                {value}
              </strong>
              <span className="knurl" />
            </button>
          )
        })}
      </div>
      <Meter studio={s} open={open} />
      {!!meter.error && (
        <p className="limit-hint">
          {meter.error < 0
            ? t(
                '曝光不足。放慢快门、开大光圈或提高 ISO。',
                'Underexposure. Slow the shutter, open up or raise ISO.',
              )
            : t(
                '曝光过度。加快快门、收小光圈或降低 ISO。',
                'Overexposure. Speed up the shutter, stop down or lower ISO.',
              )}
        </p>
      )}
    </div>
  )
}

export function LensControls({ studio: s, open }: Pick<InspectorProps, 'studio' | 'open'>) {
  const { t } = useLocale()
  const a = s.frame.settings
  const lens = LENSES[a.lens]
  const ticks = a.lens === 'standard' ? [28, 35, 50, 70] : [100, 135, 200, 300, 400]
  const mf = a.af === 'mf'
  const [editing, setEditing] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  return (
    <section className="glass">
      <div className="glass-head">
        <button
          type="button"
          className="plain lens-button"
          data-field="lens"
          onClick={() => open('lens')}
          title={t('更换镜头', 'Switch lens')}
        >
          <Aperture size={17} />
          <span>{lens.name}</span>
          <ArrowRightLeft size={14} />
        </button>
        <button
          data-field="lensControls"
          className="lens-switch"
          onClick={() => open('lensControls')}
          title={t('镜头开关与控制环', 'Lens switches and control ring')}
        >
          {s.lensMode === 'CONTROL' ? 'CTRL' : s.lensMode}
        </button>
      </div>
      {a.lens === 'rf85' ? (
        <PrimeReadout studio={s} />
      ) : (
        <div className="zoom-line">
          <div className="zoom-slider">
            <Range
              value={a.focalLengthMm}
              min={lens.minMm}
              max={lens.maxMm}
              label={t('焦距', 'Focal length')}
              onChange={(v) => s.set({ focalLengthMm: v })}
            />
            <div className="zoom-ticks mono">
              {ticks.map((v) => (
                <button
                  key={v}
                  onClick={() => s.set({ focalLengthMm: v })}
                  style={{ left: ((v - lens.minMm) / (lens.maxMm - lens.minMm)) * 100 + '%' }}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
          {editing ? (
            <input
              className="mm-input"
              autoFocus
              type="number"
              ref={input}
              min={lens.minMm}
              max={lens.maxMm}
              defaultValue={a.focalLengthMm}
              aria-label="mm"
              onFocus={(e) => e.target.select()}
              onKeyDown={(e) => {
                if (e.key === 'Enter') input.current?.blur()
              }}
              onBlur={() => {
                if (input.current?.value) s.set({ focalLengthMm: +input.current.value })
                setEditing(false)
              }}
            />
          ) : (
            <button className="mm-input mono" onClick={() => setEditing(true)}>
              {a.focalLengthMm}
              <small> mm</small>
            </button>
          )}
        </div>
      )}
      {mf && <ManualFocus studio={s} fine={() => open('focusDistanceM')} />}
      <div className="switch-row">
        <button
          aria-pressed={a.isOn}
          disabled={!s.options.isOn}
          onClick={() => s.set({ isOn: !a.isOn })}
        >
          <Hand size={15} />
          {t('镜头防抖', 'Lens IS')}
          <i />
        </button>
        <button aria-pressed={s.state.tripod} onClick={() => s.set({ tripod: !s.state.tripod })}>
          <Triangle size={15} />
          {t('三脚架', 'Tripod')}
          <i />
        </button>
      </div>
    </section>
  )
}

function ControlView({
  studio: s,
  open,
  quick,
  menu,
}: Pick<InspectorProps, 'studio' | 'open' | 'quick' | 'menu'>) {
  const { lang, t } = useLocale()
  const a = s.frame.settings
  const mode = s.movie ? movieMode(s.state) : s.state.mode
  const sub: CameraField | undefined = s.movie
    ? undefined
    : mode === 'SCN'
      ? 'scn'
      : mode === 'Filter'
        ? 'filter'
        : undefined
  function label(key: CameraField) {
    if (key === 'wb' && a.wb === 'kelvin') return a.kelvin + ' K'
    if (key === 'af' || key === 'wb') return abbreviations[a[key]]
    return cameraLabel(key, a[key], lang, s.state)
  }
  const items: [CameraField, LucideIcon, string][] = [
    ['af', Focus, t('对焦', 'Focus')],
    ['afArea', Scan, t('区域', 'Area')],
    ['wb', Sun, t('白平衡', 'WB')],
    s.movie
      ? ['style', Picture, t('风格', 'Style')]
      : ['drive', GalleryVerticalEnd, t('驱动', 'Drive')],
  ]
  return (
    <div className="main-controls">
      <div className="mode-block">
        <button className="mode-line" data-field="mode" onClick={() => open('mode')}>
          <ModeCode mode={s.state.mode} />
          <span>
            {s.movie ? movieModeLabel(movieMode(s.state), lang) : modeLabel(s.state.mode, lang)}
            {(mode === 'C1' || mode === 'C2') && ' · ' + actualMode(s.state)}
          </span>
          <ChevronDown size={18} />
        </button>
        {sub ? (
          <button onClick={() => open(sub)} className="submode">
            {label(sub)} <ChevronRight size={15} />
          </button>
        ) : s.movie ? (
          <button onClick={() => open('movieSettings')} className="submode">
            <Video size={15} />
            {s.movie.resolution} · {movieLabel('fps', s.movie.fps, lang)} · {s.movie.system}{' '}
            <ChevronRight size={15} />
          </button>
        ) : (
          <p className="mode-tip">{modeHint(s.state, lang)}</p>
        )}
        {(sub || s.miniature) &&
          effectFields
            .filter((k) => s.options[k])
            .map((k) => (
              <button key={k} data-field={k} className="effect-setting" onClick={() => open(k)}>
                <span>{fieldLabel(k, lang, s.state)}</span>
                <b>{label(k)}</b>
                <ChevronRight size={13} />
              </button>
            ))}
        {s.canPan && (
          <>
            <div className="pills sweep-select">
              <button aria-pressed={!s.manualPan} onClick={() => s.setManualPan(false)}>
                {s.mode === 'SCN' ? t('辅助摇摄', 'Assisted pan') : t('固定机位', 'Fixed view')}
              </button>
              <button aria-pressed={s.manualPan} onClick={() => s.setManualPan(true)}>
                {t('手动摇摄', 'Manual pan')}
              </button>
            </div>
            {s.manualPan && (
              <p className="mode-tip">
                {t(
                  `先用 ${s.slowRate}× 慢放练习。水平转动相机跟住主体，速度接近时按快门。上下运动仍会产生拖影。`,
                  `Try ${s.slowRate}× playback. Pan horizontally and shoot when the speeds match. Vertical movement can still cause blur.`,
                )}
              </p>
            )}
          </>
        )}
        {s.panorama && (
          <>
            <div className="pills sweep-select">
              <button
                aria-pressed={s.autoPan}
                onClick={() => {
                  s.autoPan = true
                  s.notify()
                }}
              >
                {t('辅助扫描', 'Assisted')}
              </button>
              <button
                aria-pressed={!s.autoPan}
                onClick={() => {
                  s.autoPan = false
                  s.notify()
                }}
              >
                {t('手动扫描', 'Manual sweep')}
              </button>
            </div>
            <p className="mode-tip">
              {s.autoPan
                ? t(
                    '对准中间构图拍一张，模拟器向两侧取景并拼接。',
                    'Frame the middle of the panorama. The trainer captures both sides.',
                  )
                : t(
                    '在起点按住快门，沿箭头方向匀速转动相机，松开快门结束（模拟器可用空格和方向键）。',
                    'Hold the shutter at the start. Sweep steadily along the arrow, then release (Space and arrow keys).',
                  )}
            </p>
          </>
        )}
        {s.options.assistBlur && (
          <button data-field="assist" className="submode" onClick={() => open('assist')}>
            <WandSparkles size={14} />
            {t('创意辅助', 'Creative Assist')}
            <ChevronRight size={14} />
          </button>
        )}
        {a.focusBracket && (
          <button className="effect-setting" onClick={() => open('focusSeries')}>
            <span>{t('对焦包围', 'Focus bracket')}</span>
            <b>
              {a.focusCount} · {t('增量', 'Step')} {a.focusIncrement}
            </b>
            <ChevronRight size={13} />
          </button>
        )}
        {a.hdr !== 'off' && (
          <button className="effect-setting" onClick={() => open('hdrOptions')}>
            <span>HDR</span>
            <b>{label('hdr')}</b>
            <ChevronRight size={13} />
          </button>
        )}
        {s.brackets.length > 1 && (
          <button className="effect-setting" onClick={() => open('bracketing')}>
            <span>
              AEB · {s.bracketIndex + 1}/{s.brackets.length}
            </span>
            <b>{label('aeb')}</b>
            <ChevronRight size={13} />
          </button>
        )}
        {mode === 'P' && !s.movie && (
          <button className="program-shift" onClick={() => open('programShift')}>
            <RotateCcw size={12} />
            {t('程序偏移', 'Program shift')} {a.programShift}
          </button>
        )}
        {mode === 'Fv' && !s.movie && (
          <button
            className="program-shift"
            onClick={() => s.set({ aperture: 0, iso: 0, shutterSeconds: 0, compensation: 0 })}
          >
            <RotateCcw size={12} />
            {t('全部自动', 'All auto')}
          </button>
        )}
      </div>
      <Exposure studio={s} open={open} />
      <LensControls studio={s} open={open} />
      <section className="quick-area">
        <div className="quick-list">
          {items.map(([field, Icon, title]) => (
            <button key={field} data-field={field} onClick={() => open(field)}>
              <div>
                <Icon size={14} />
                {title}
              </div>
              <b>{label(field)}</b>
              <ChevronRight size={13} />
            </button>
          ))}
        </div>
        <div className="camera-actions">
          <button onClick={quick}>
            <b>Q</b>
            {t('机身速控', 'Quick Control')}
          </button>
          <button className="body-menu-link" onClick={menu}>
            <b>MENU</b>
            {t('机背菜单', 'Camera menu')}
          </button>
          <button
            className="bottom-menu"
            onClick={() => open(s.movie ? 'movieSettings' : 'advanced')}
          >
            <SlidersHorizontal size={14} />
            {s.movie ? t('短片设置总览', 'Movie settings') : t('拍摄设置总览', 'Settings overview')}
          </button>
        </div>
        {s.movie && <p className="mode-tip">{movieModeHint(s.state, s.movie, lang)}</p>}
      </section>
    </div>
  )
}

export function Shutter({
  studio: s,
  shutter: r,
  last,
  playback,
}: Pick<InspectorProps, 'studio' | 'shutter' | 'last' | 'playback'>) {
  const { t } = useLocale()
  const video = !!s.movie
  return (
    <div className="shutter-bar">
      <button
        className={'half-button' + (s.half ? ' on' : '')}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          s.startHalf()
        }}
        onPointerUp={() => s.startHalf(true)}
        onPointerCancel={() => s.endHalf()}
        onClick={(e) => {
          if (e.detail === 0) s.startHalf(true)
        }}
        disabled={!s.ready || r.active}
        title={t('机顶右前方 · 半按快门 (F)', 'Front right · half-press shutter (F)')}
      >
        <Crosshair size={20} />
        <span>
          {s.movie || s.controls.still.half === 'afOn'
            ? t('半按对焦', 'Half-press')
            : s.controls.still.half === 'meter'
              ? t('半按测光', 'Meter')
              : t('半按锁定', 'AE lock')}
        </span>
      </button>
      <div className="release-wrap">
        <button
          className={'shutter' + (video ? ' red' : '') + (s.recording ? ' filming' : '')}
          disabled={!s.powered || s.loading || s.failed}
          aria-label={
            video
              ? s.recording
                ? t('停止录制', 'Stop recording')
                : t('录制短片', 'Record movie')
              : t('拍摄', 'Capture')
          }
          title={t('按下快门 (空格)', 'Shutter (Space)')}
          onPointerDown={(e) => {
            if (e.button === 0) {
              e.currentTarget.setPointerCapture(e.pointerId)
              r.down()
            }
          }}
          onPointerUp={() => r.up()}
          onPointerCancel={() => r.up()}
          onClick={(e) => {
            if (e.detail === 0) {
              r.down()
              r.up()
            }
          }}
        >
          <span>
            {s.recording ? (
              <Square size={20} fill="currentColor" />
            ) : r.delay ? (
              <Timer size={20} />
            ) : null}
          </span>
        </button>
        <span>
          {s.exposure
            ? s.exposure.phase === 'nr'
              ? 'BUSY'
              : t('曝光中', 'Exposing')
            : r.exposing
              ? timeCode(r.elapsed)
              : s.recording
                ? t('停止', 'Stop')
                : r.videoProgress !== null
                  ? t('取消输出', 'Cancel render')
                  : s.sweep
                    ? t('松开结束', 'Release to finish')
                    : r.merging
                      ? t('合成中', 'Merging')
                      : r.sequence > 1 && s.state.focusBracket
                        ? t('停止包围', 'Stop stack')
                        : s.busy
                          ? t('成像中', 'Saving')
                          : r.delay
                            ? t('取消自拍', 'Cancel')
                            : video
                              ? t('录制', 'Record')
                              : t('拍摄', 'Capture')}{' '}
        </span>
      </div>
      <button
        className="last-shot"
        onClick={playback}
        title={t('回放', 'Playback')}
        disabled={r.active}
      >
        {last ? <img src={last.thumb} alt="" /> : <PlaySquare size={21} />}
        <span>{t('回放', 'Playback')}</span>
      </button>
    </div>
  )
}

export function Inspector(props: InspectorProps) {
  const { t } = useLocale()
  const { studio: s, panel, setPanel, open, shutter: r } = props
  return (
    <aside className="inspector">
      <div className="inspector-head">
        <div className="model-name">
          <Camera size={19} />
          <b>EOS R8</b>
        </div>
        <div className="shoot-switch">
          <button
            aria-pressed={!s.movie}
            disabled={r.active || !!props.lesson || !s.ready}
            onClick={() => {
              if (s.movie) props.switchMedia()
            }}
            title={t('静止图像', 'Stills')}
          >
            <Camera size={15} />
            {t('照片', 'Photo')}
          </button>
          <button
            aria-pressed={!!s.movie}
            disabled={r.active || !!props.lesson || !s.ready}
            onClick={() => {
              if (!s.movie) props.switchMedia()
            }}
            title={t('短片', 'Movie')}
          >
            <Video size={16} />
            {t('短片', 'Movie')}
          </button>
        </div>
      </div>
      <div className="inspector-tabs">
        <button aria-pressed={panel === 'controls'} onClick={() => setPanel('controls')}>
          <SlidersHorizontal size={15} />
          {t('参数调节', 'Controls')}
        </button>
        <button aria-pressed={panel === 'body'} onClick={() => setPanel('body')}>
          <SwitchCamera size={16} />
          {t('机身操作', 'Camera body')}
        </button>
        {(props.lesson || props.directing) && (
          <button aria-pressed={panel === 'lesson'} onClick={() => setPanel('lesson')}>
            <BookOpen size={15} />
            {props.directing ? t('引导模特', 'Direct') : t('本课', 'Guide')}
          </button>
        )}
      </div>
      <div
        className={'panel-scroll' + (props.directing && panel === 'lesson' ? ' director-wrap' : '')}
        key={panel}
      >
        {panel === 'lesson' ? (
          (props.directing ?? props.lesson)
        ) : panel === 'body' ? (
          props.body
        ) : (
          <fieldset disabled={!s.ready || s.locked || r.active} className="controls-field">
            <ControlView studio={s} open={open} quick={props.quick} menu={props.menu} />
          </fieldset>
        )}
        {(!s.powered || s.locked) && panel === 'controls' && (
          <button
            className="unlock"
            onClick={() => {
              s.locked = false
              s.power(true)
            }}
          >
            {t('恢复相机操作', 'Enable controls')}
          </button>
        )}
      </div>
      <Shutter {...props} />
    </aside>
  )
}
