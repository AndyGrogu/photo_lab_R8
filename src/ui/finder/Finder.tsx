import { useLayoutEffect, useRef, type PointerEvent } from 'react'
import {
  SquareDashed,
  Aperture,
  Camera,
  ChevronDown,
  ChartNoAxesCombined,
  Crosshair,
  Expand,
  Grid3x3,
  Maximize,
  Minimize,
  Mouse,
  MousePointer2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Scan,
  Video,
  WandSparkles,
  Move3D,
  Timer,
  Sun,
  MoonStar,
  CloudSun,
  Focus,
  ZoomIn,
  Hand,
  LampDesk,
  RotateCw,
} from 'lucide-react'
import {
  apertureLabel,
  cameraLabel,
  evLabel,
  isoLabel,
  shutterLabel,
  movieMode,
} from '../../camera'
import { rateLabel } from '../../studio/panning'
import type { Studio } from '../../studio/Studio'
import { exposureDisplay } from '../../studio/frame'
import { afIndicator } from './afIndicator'
import {
  IconButton,
  Curve,
  HistogramGraph,
  useLocale,
  metres,
  sceneThumb,
  timeCode,
} from '../shared'

import { patchProfile, type CameraScreen, type ViewOptions } from '../view'
import { StatusLCD } from '../quick/StatusLCD'
import { CardTarget } from '../camera/WhiteSource'
import { ManualFocus } from '../Sliders'
import { FocusGuide, guideText } from './FocusGuide'
import { ExposureScale } from './ExposureScale'
import { quickEntry, type Field, quickFields, quickSplit } from '../quick/items'
import { Glyph } from '../quick/Glyph'
import { focusLabel, isBasic } from '../../camera'
import { projectionMm } from '../../optics/rf85'

export function Finder({
  studio: s,
  frozen,
  displayScreen,
  layout,
  touchRelease,
  screen,
  view,
  setView,
  onMove,
  lights,
  openScenes,
  videoProgress,
  cancelCapture,
  elapsed,
  delay,
  lessonBar,
  flash,
  burst,
  sequence,
  digest,
  target,
  showAlignment,
}: {
  showAlignment: boolean
  videoProgress: number | null
  cancelCapture: () => void
  target: { x: number; y: number; tolerance: number } | null
  studio: Studio
  frozen: boolean
  layout: Field[]
  touchRelease: () => void
  displayScreen: (value: CameraScreen) => void
  screen: CameraScreen
  view: ViewOptions
  setView: (v: Partial<ViewOptions>) => void
  onMove: () => void
  lights: () => void
  openScenes: () => void
  elapsed: number
  delay: number
  lessonBar: React.ReactNode
  flash: number
  burst: number
  sequence: number
  digest: boolean
}) {
  const { t, lang } = useLocale()
  const host = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = host.current!
    el.append(s.canvas)
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      if (!s.ready || s.locked || s.sweep) return
      const direction = e.deltaY < 0 ? 1 : -1
      if (s.canTurnRing && !e.altKey) {
        s.controlStep(direction)
      } else if (e.altKey && s.state.af === 'mf') {
        s.set({ focusDistanceM: s.state.focusDistanceM * (1 + direction * 0.025) })
      } else if (s.state.lens !== 'rf85') {
        const step = s.state.lens === 'standard' ? 1 : e.shiftKey ? 1 : 5
        s.set({ focalLengthMm: s.state.focalLengthMm + direction * step })
      }
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('wheel', wheel)
      s.canvas.remove()
    }
  }, [s])
  const gesture = useRef<{ x: number; y: number; moved: boolean; button: number } | null>(null)
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const previous = gesture.current
    if (!previous || !s.ready || (frozen && !s.sweep)) return
    const { clientX: x, clientY: y } = event
    const dx = x - previous.x,
      dy = y - previous.y
    if (!previous.moved && Math.hypot(dx, dy) < 3) return
    const size = event.currentTarget.clientHeight
    if (magnify > 1) s.panView(-dx / event.currentTarget.clientWidth, -dy / size)
    else if (previous.button === 2 && !s.sweep) {
      const step =
        ((s.lookout
          ? Math.min(4, s.frame.settings.focusDistanceM)
          : s.frame.settings.focusDistanceM) *
          36) /
        (s.aspect * s.frame.crop * projectionMm(s.frame.settings) * size)
      s.nudge(-dx * step, dy * step, 0)
    } else s.rotate(dx / size, dy / size)
    gesture.current = { x, y, moved: true, button: previous.button }
  }
  const focus = (event: PointerEvent<HTMLDivElement>) => {
    if (
      !frozen &&
      gesture.current &&
      !gesture.current.moved &&
      event.button === 0 &&
      !s.locked &&
      !s.sweep &&
      !s.card
    ) {
      const bounds = s.canvas.getBoundingClientRect()
      const region = s.magnifier
      s.chooseAF({
        x: region.x + ((event.clientX - bounds.left) / bounds.width) * region.width,
        y: region.y + ((event.clientY - bounds.top) / bounds.height) * region.width,
      })
      if (view.touchShutter && !s.movie && s.magnification === 1) touchRelease()
    }
    gesture.current = null
  }
  const { frame: f, scene: info } = s
  const a = f.settings
  const meter = exposureDisplay(f)
  const reading = (auto: boolean, limit: boolean) =>
    (auto && s.mode === 'Fv' ? 'fv-auto ' : '') + (limit ? 'exposure-limit' : '')
  const tools = s.canPlay && !s.recording
  const profile = view.profiles[view.info - 1]!
  const showDistance =
    view.distance === 'always' ||
    (view.distance === 'focusing' && (s.afActive || a.af === 'mf')) ||
    (view.distance === 'mf' && a.af === 'mf')
  const display = profile.basic
  const black = view.info === 5 && !s.movie && !s.half && !frozen
  const gridTab = s.movie ? 7 : isBasic(s.state) ? 3 : 9
  const row = s.movie ? 7 : isBasic(s.state) ? 4 : 3
  const gridPath = t(
    '机背左上 MENU → 主拨盘到拍摄 ' +
      gridTab +
      ' → 速控转盘选第 ' +
      row +
      ' 项「拍摄信息显示」→ Q/SET → 第 4 项「显示网格线」',
    'Rear MENU → Main dial to Shoot ' +
      gridTab +
      ' → Quick Control to row ' +
      row +
      ', Shooting info. disp. → Q/SET → row 4, Grid display',
  )
  const quick = () => displayScreen({ type: 'quick', field: null })
  const touchLive = !frozen && s.ready && !black && !screen && profile.touch
  const magnify = s.magnification,
    region = s.magnifier
  const vertical = a.miniatureAxis === 'vertical'
  const point = { x: (f.afPoint.x - region.x) * magnify, y: (f.afPoint.y - region.y) * magnify }
  const Weather = info.lighting
    ? LampDesk
    : info.ev100 < 6
      ? MoonStar
      : info.ev100 < 11
        ? CloudSun
        : Sun
  const mainMode = s.movie ? movieMode(s.state) : a.mode
  const mode =
    mainMode === 'Filter' ? (
      <WandSparkles size={16} />
    ) : mainMode === 'Hybrid' ? (
      <Video size={16} />
    ) : (
      mainMode
    )
  const indicator = afIndicator(s)
  return (
    <section className={'workbench' + (view.expanded ? ' expanded' : '')}>
      <div className="scene-bar" inert={frozen}>
        <div className="scene-left">
          <button className="scene-name" onClick={openScenes}>
            <Weather size={19} />
            {info.name[lang]} <ChevronDown size={15} />
          </button>
          {info.lighting && (
            <button className="lighting-button" disabled={!s.ready || s.recording} onClick={lights}>
              <Sun size={15} />
              {t('布光', 'Lighting')}
            </button>
          )}
          <span className="light-info mono">
            EV {info.ev100} <b>·</b> {info.kelvin} K
          </span>
        </div>
        <div className="finder-tools">
          {tools && (
            <>
              <IconButton
                icon={s.playing ? Pause : Play}
                label={s.playing ? t('暂停场景', 'Pause scene') : t('播放场景', 'Play scene')}
                onClick={() => s.play(!s.playing)}
              />
              {s.scene.speed > 0 && !s.movie && (
                <button
                  className={'speed mono' + (s.slow ? ' selected' : '')}
                  aria-pressed={s.slow}
                  title={t(
                    `切换 1× 与 ${s.slowRate}× 取景慢放。快门和连拍按实际速度计算。`,
                    `Switch between 1× and ${s.slowRate}× in live view. Exposure and bursts use real time.`,
                  )}
                  onClick={() => {
                    s.slow = !s.slow
                    s.notify()
                  }}
                >
                  {s.previewRate}×
                </button>
              )}
              <span className="vline" />
            </>
          )}
          {!s.movie && !isBasic(s.state) && (
            <IconButton
              icon={SquareDashed}
              className="grey-card"
              disabled={!s.ready || !s.canPlaceCard || !!screen}
              aria-pressed={!!s.card}
              label={
                s.card
                  ? t('移走灰卡', 'Remove grey card')
                  : s.canPlaceCard
                    ? t('在主体光线下放入 18% 灰卡', 'Insert an 18% grey card in the subject light')
                    : t(
                        '放灰卡前请关闭包围、HDR、单色风格和滤镜',
                        'Disable bracketing, HDR, Monochrome and filters before using a grey card',
                      )
              }
              onClick={() => s.placeCard(s.card ? undefined : 'grey')}
            />
          )}
          <IconButton
            icon={Move3D}
            label={
              s.lookout
                ? t('360° 环顾与移动', '360° views and position')
                : t('移动机位', 'Move camera')
            }
            onClick={onMove}
          />
          <IconButton
            icon={RotateCcw}
            label={t('复位机位 (R)', 'Reset view (R)')}
            onClick={() => s.resetView()}
          />
          <span className="vline" />
          {!s.movie && !s.panorama && (
            <IconButton
              icon={RotateCw}
              label={
                s.portrait
                  ? t('转回横拍 (O)', 'Landscape orientation (O)')
                  : t('切换竖拍 (O)', 'Portrait orientation (O)')
              }
              aria-pressed={s.portrait}
              disabled={!s.canTurn}
              onClick={() => s.turnCamera()}
            />
          )}
          <IconButton
            icon={Grid3x3}
            className="grid-shortcut"
            label={gridPath + ' (G)'}
            aria-pressed={view.grid > 0}
            onClick={() => displayScreen({ type: 'grid' })}
          />
          <IconButton
            icon={ChartNoAxesCombined}
            disabled={s.creativeFilter || black}
            label={t('机背 INFO 切换到柱状图画面 (H)', 'Rear INFO · histogram view (H)')}
            aria-pressed={profile.histogram && !s.creativeFilter}
            onClick={() => setView(patchProfile(view, { histogram: !profile.histogram }))}
          />
          <IconButton
            icon={view.expanded ? Minimize : Maximize}
            label={t('专注取景 (Tab)', 'Focus view (Tab)')}
            onClick={() => setView({ expanded: !view.expanded })}
          />
        </div>
      </div>
      <div className="stage-slot">
        <div className="rear-host" />
        <div
          className={'finder ' + (s.movie ? 'movie' : s.portrait ? 'portrait' : '')}
          style={
            {
              width: 'min(100cqw,' + s.aspect * 100 + 'cqh)',
              aspectRatio: s.aspect,
              '--lcd-width': Math.min(165, 110 * s.aspect) / 350,
            } as React.CSSProperties
          }
        >
          <div
            ref={host}
            inert={frozen && !s.sweep}
            className="canvas-host"
            role="application"
            aria-label={t(
              '三维取景器，点击对焦，拖动转向，滚轮变焦',
              '3D finder. Click to focus, drag to look, scroll to zoom.',
            )}
            onContextMenu={(e) => e.preventDefault()}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              gesture.current = { x: e.clientX, y: e.clientY, button: e.button, moved: false }
            }}
            onPointerMove={drag}
            onPointerUp={focus}
            onPointerCancel={() => {
              gesture.current = null
            }}
          />
          {black && !screen && s.ready && (
            <StatusLCD
              studio={s}
              customize={() => displayScreen({ type: 'buttons' })}
              choose={(field) => displayScreen({ type: 'quick', field })}
              leave={() => setView({ info: 1 })}
            />
          )}
          {touchLive && magnify === 1 && !s.recording && (
            <button
              className="touch-q"
              aria-label={t('触摸屏速控 Q', 'Touchscreen Quick Control Q')}
              title={t('机背十字键中央 Q/SET', 'Q/SET at the centre of the rear cross keys')}
              onClick={quick}
            >
              Q
            </button>
          )}
          {touchLive && !s.recording && !s.half && s.canMagnify && (
            <button
              className="lcd-magnify"
              aria-label={t('取景放大', 'Magnify view')}
              title={
                s.guideVisible
                  ? t(
                      '轻触放大镜核对细节，放大时隐藏向导和峰值。',
                      'Tap to check detail. Magnification hides the guide and peaking.',
                    )
                  : t('机背星号下方 · 放大 (Z)', 'Below the star · Magnify (Z)')
              }
              onClick={() => s.cycleZoom()}
            >
              <ZoomIn />
            </button>
          )}
          {touchLive && s.movie && (
            <button
              className={'lcd-record' + (s.recording ? ' active' : '')}
              onClick={touchRelease}
              aria-label={t('触摸屏短片拍摄', 'Touchscreen movie recording')}
            >
              <i />
            </button>
          )}
          {touchLive && !s.movie && !s.half && profile.detailed && magnify === 1 && (
            <button
              className="lcd-touch"
              title={t('触摸快门', 'Touch Shutter')}
              aria-pressed={view.touchShutter}
              onClick={() => setView({ touchShutter: !view.touchShutter })}
            >
              <Hand />
              {view.touchShutter ? 'ON' : 'OFF'}
            </button>
          )}
          {profile.detailed &&
            !screen &&
            !frozen &&
            !s.recording &&
            !s.half &&
            !black &&
            s.ready &&
            magnify === 1 && (
              <div className="info-sides">
                {quickFields(s, layout).map((id, i, fields) => {
                  const split = quickSplit(s, fields)
                  const e = quickEntry(s, id, lang)
                  return (
                    <button
                      key={id}
                      onClick={() => displayScreen({ type: 'quick', field: id })}
                      style={{
                        gridRow: i < split ? i + 1 : i - split + 1 + (s.movie ? 1 : 0),
                        gridColumn: i < split ? 1 : 2,
                      }}
                      title={e.name + ' · ' + e.text}
                    >
                      <Glyph id={id} text={e.text} value={e.value} />
                    </button>
                  )
                })}
              </div>
            )}
          {s.movie && delay > 0 && (
            <button
              className="cancel-countdown"
              onClick={cancelCapture}
              aria-label={t('取消短片定时', 'Cancel movie timer')}
            />
          )}
          <div className="overlay">
            {s.card === 'register' && <CardTarget />}
            <FocusGuide studio={s} />
            {!s.card && target && (!s.direction || s.direction.step === 3) && magnify === 1 && (
              <div
                className="composition-goal"
                style={{
                  left: target.x * 100 + '%',
                  top: target.y * 100 + '%',
                  width: target.tolerance * 200 + '%',
                  height: target.tolerance * 200 + '%',
                }}
              >
                <span>
                  {s.direction
                    ? f.direction?.headFocus
                      ? t('后脑轮廓', 'Head outline')
                      : t('双眼位置', 'Eye line')
                    : t('目标', 'Target')}
                </span>
              </div>
            )}
            {showAlignment &&
              !s.card &&
              !s.half &&
              magnify === 1 &&
              f.direction?.step === 3 &&
              f.direction.alignment && (
                <div
                  className="alignment-mark"
                  aria-hidden="true"
                  style={{
                    left: f.direction.alignment.prop.x * 100 + '%',
                    top: f.direction.alignment.prop.y * 100 + '%',
                  }}
                />
              )}
            {view.grid > 0 && !s.recording && magnify === 1 && (
              <div className={'grid-overlay grid-' + view.grid} />
            )}
            {profile.level && !s.recording && !s.half && magnify === 1 && (
              <div className="level" style={{ rotate: -f.pose.roll + 'rad' }}>
                <i />
                <i />
              </div>
            )}
            {display && (
              <>
                <div className="top-line">
                  <div className="finder-top-left">
                    <span className={'mode-mini ' + (mode === 'A+' ? 'green' : '')}>{mode}</span>
                    <span>{indicator.label}</span>
                    {s.locked && <span>LOCK</span>}
                    {view.touchShutter && !s.movie && <span>{t('触摸快门', 'Touch shutter')}</span>}
                    {a.antiFlicker && f.flicker.detected && <span>Flicker!</span>}
                    {magnify !== 1 && <span>×{magnify}</span>}
                    {mainMode === 'Hybrid' && (
                      <span className={digest ? 'digest-on' : ''}>
                        {digest ? t('摘要就绪', 'Digest ready') : t('摘要预录中', 'Buffering')}
                      </span>
                    )}
                    {a.focusBracket && <span>FB · {a.focusCount}</span>}
                    {!!a.wbBracket && (
                      <span className="wb-blink">
                        WB-B {a.wbBracket > 0 ? 'BA' : 'MG'} ±{Math.abs(a.wbBracket)}
                      </span>
                    )}
                    {a.hdr !== 'off' && <span>HDR</span>}
                    {s.previewing && <span className="dof-live">DOF</span>}
                    {s.brackets.length > 1 && (
                      <span>
                        AEB {s.bracketIndex + 1}/{s.brackets.length}
                      </span>
                    )}
                  </div>
                  <div className="finder-top-right">
                    {s.movie ? (
                      <>
                        <Video size={15} />
                        {s.movie.resolution} {s.movie.fps}p
                      </>
                    ) : (
                      <>
                        {a.isOn && <span className="finder-is">IS</span>}
                        <span>
                          {s.panorama
                            ? 'PAN'
                            : s.portrait && s.area !== '1.6×'
                              ? s.area.split(':').reverse().join(':')
                              : s.area}
                        </span>
                        <span className="jpg">JPEG {s.outputSize}</span>
                      </>
                    )}
                  </div>
                </div>
                {magnify === 1 && (a.metering === 'spot' || a.metering === 'partial') && (
                  <div
                    className="meter-circle"
                    title={t('测光范围', 'Metering area')}
                    style={{
                      width:
                        200 *
                          Math.sqrt((a.metering === 'spot' ? 0.03 : 0.059) / Math.PI / s.aspect) +
                        '%',
                    }}
                  />
                )}
                {!s.card && a.af !== 'mf' && (
                  <div
                    className={
                      'af-box area-' +
                      a.afArea +
                      ' ' +
                      indicator.box +
                      (f.eyeTarget ? ' eye-target' : '')
                    }
                    style={{ left: 100 * point.x + '%', top: 100 * point.y + '%' }}
                  >
                    <div />
                    <div />
                    {f.eyeTarget && a.eye !== 'auto' && (
                      <small>{f.eyeTarget === 'left' ? 'L' : 'R'}</small>
                    )}
                  </div>
                )}
                <div className="bottom-line">
                  <div className="finder-data mono">
                    <span className={reading(a.autoShutter, meter.shutterSeconds)}>
                      {s.aeLocked && <b className="ae-lock">✱ </b>}
                      {s.mode === 'Tv' || s.mode === 'M' ? <i className="dial-mark" /> : null}
                      {s.mode === 'B' ? 'BULB' : shutterLabel(a.shutterSeconds)}
                    </span>
                    <span className={reading(a.autoAperture, meter.aperture)}>
                      {s.mode === 'Av' || s.mode === 'M' || s.mode === 'B' ? (
                        <i className="dial-mark" />
                      ) : null}
                      {apertureLabel(a.aperture).replace('f/', 'F')}
                    </span>
                  </div>
                  <div className="finder-ev mono" title={evLabel(meter.stops) + ' EV'}>
                    <ExposureScale studio={s} />
                    <small>{evLabel(meter.stops)}</small>
                  </div>
                  <span className="finder-iso">
                    <small>ISO</small>
                    <span className={reading(a.autoIso, meter.iso)}>
                      {a.autoIso && !s.half && !s.recording ? 'AUTO' : isoLabel(a.iso)}
                    </span>
                  </span>
                </div>
                {(showDistance || view.focal) && (
                  <div className={'finder-distance mono' + (magnify > 1 ? ' zoomed' : '')}>
                    {showDistance && (
                      <>
                        <Focus size={15} />
                        {view.feet
                          ? +(a.focusDistanceM / 0.3048).toFixed(
                              a.lens === 'rf85' && a.focusDistanceM < 1 ? 4 : 2,
                            ) + ' ft'
                          : focusLabel(a)}
                      </>
                    )}
                    {view.focal && <span className="finder-zoom">{a.focalLengthMm} mm</span>}
                  </div>
                )}
              </>
            )}
            {magnify > 1 && (
              <div className="focus-map" style={{ aspectRatio: s.aspect }}>
                <span
                  style={{
                    left: region.x * 100 + '%',
                    top: region.y * 100 + '%',
                    width: region.width * 100 + '%',
                    height: region.width * 100 + '%',
                  }}
                />
              </div>
            )}
            {s.miniature && (
              <div
                className={'miniature-band ' + (vertical ? 'vertical' : 'horizontal')}
                style={{ [vertical ? 'left' : 'top']: a.miniaturePosition * 100 + '%' }}
              />
            )}
            {profile.histogram && !s.recording && !s.creativeFilter && magnify === 1 && (
              <div
                className={
                  'live-hist' +
                  (view.largeHistogram ? ' large-hist' : '') +
                  (view.rgb ? ' hist-rgb' : '')
                }
              >
                {view.rgb ? (
                  s.rgbHistogram.map((bins, i) => (
                    <Curve key={i} bins={bins} label={['R', 'G', 'B'][i]!} />
                  ))
                ) : (
                  <HistogramGraph histogram={s.histogram} />
                )}
              </div>
            )}
            {!s.card && !f.tooClose && f.direction?.obstructed && (
              <div className="af-warning">
                {t('伞杆挡住了人物，请左右挪动机位', 'Umbrella pole in the way. Move sideways.')}
              </div>
            )}
            {!s.card && f.tooClose && (
              <div className="af-warning">
                {s.rejected
                  ? t('未合焦，未拍摄 · 请退至', 'No focus, no shot · Step back to')
                  : a.releasePriority === 'release' && a.af === 'oneShot' && !view.touchShutter
                    ? t(
                        '释放优先，照片会失焦 · 请退至',
                        'Release priority, expect blur · Step back to',
                      )
                    : t('距离太近，请退至', 'Too close. Step back to')}{' '}
                {metres(a.minFocusM)}
              </div>
            )}
            {s.manualPan && display && (
              <div className="sweep-guide pan-guide">
                <span>
                  {t('主体', 'Subject')} {rateLabel(f.panTarget)}
                </span>
                <b className={f.motionPx <= 8 ? 'on-speed' : ''}>
                  {t('机身', 'Camera')} {rateLabel(f.panSpeed)}
                </b>
                <span>{Math.round(f.motionPx)} px</span>
              </div>
            )}
            {s.panorama && (
              <div className="sweep-guide">
                <b>{cameraLabel('panoDirection', a.panoDirection, lang)}</b>
                {s.sweep ? (
                  <>
                    <progress max={1} value={s.sweep.progress} />
                    <span>
                      {s.sweep.wrong
                        ? t('请沿箭头方向移动', 'Follow the arrow')
                        : Math.round(s.sweep.progress * 100) + '%'}
                    </span>
                  </>
                ) : (
                  <span>
                    {s.autoPan
                      ? t('辅助扫描', 'Assisted sweep')
                      : t('按住快门沿箭头平移', 'Hold the shutter and pan')}
                  </span>
                )}
              </div>
            )}
            {delay > 0 && (
              <div className="timer">
                <Timer size={28} />
                {delay} <small>2×</small>
              </div>
            )}
            {(sequence > 1 || burst > 0) && (
              <div className="exposing-pill">
                {sequence
                  ? Math.min(sequence, burst + 1) + ' / ' + sequence
                  : t('连拍 ', 'Burst ') + (burst + 1)}{' '}
                {t('（Esc 取消）', '(Esc to cancel)')}
              </div>
            )}
            {s.recording && (
              <div className="record-pill">
                <i />
                {timeCode(elapsed)}
              </div>
            )}
            {flash > 0 && <div className="flash" key={flash} />}
          </div>
          {s.exposure && (
            <div className="exposure-wait" role="status">
              <Aperture size={26} />
              <strong>
                {s.exposure.phase === 'nr'
                  ? t('BUSY · 长时间曝光降噪', 'BUSY · Long exposure NR')
                  : t('曝光中 · 保持稳定', 'Exposing · Hold steady')}
              </strong>
              <b className="mono">{s.exposure.remaining.toFixed(1)} s · 2×</b>
              {s.exposure.phase === 'open' && s.mode === 'B' && (
                <span>
                  {t('再按快门可提前结束并保存', 'Press the shutter again to finish and save')}
                </span>
              )}
              <button className="subtle" onClick={cancelCapture}>
                {t('取消本张 (Esc)', 'Cancel shot (Esc)')}
              </button>
            </div>
          )}
          {videoProgress !== null && (
            <div className="video-progress">
              <span>
                <Video size={20} />
                {t('正在生成短片', 'Rendering movie')} · {s.movieWidth} × {(s.movieWidth * 9) / 16}
              </span>
              <div>
                <progress value={videoProgress} max={100} />{' '}
                <b className="mono">{videoProgress}%</b>
              </div>
              <button className="subtle" onClick={cancelCapture}>
                {t('取消输出（Esc）', 'Cancel render (Esc)')}
              </button>
            </div>
          )}
          {s.loading ? (
            <div className="loading scene-loading" role="status">
              <img src={sceneThumb(info.id)} alt="" />
              <Aperture size={26} className="spin" />
              <b>{info.name[lang]}</b>
              <span>
                {t('准备三维场景', 'Loading 3D scene')}　·　{info.focalLengthMm} mm　·　
                {info.kelvin} K
              </span>
            </div>
          ) : s.failed ? (
            <div className="loading">
              <button onClick={() => void s.load(s.scene.id)}>
                <RefreshCw size={18} />
                {t('重新载入场景', 'Reload scene')}
              </button>
            </div>
          ) : !s.powered ? (
            <div className="loading">
              <button onClick={() => s.power(true)}>
                <Camera size={18} />
                {t('开启相机', 'Power on')}
              </button>
            </div>
          ) : null}
        </div>
      </div>
      <div className="movement-hints" inert={frozen}>
        {s.card ? (
          <>
            <span>
              <SquareDashed size={16} />
              18% {t('灰卡', 'grey card')}
            </span>
            <span className="wb-card-tip">
              {a.af === 'mf'
                ? t('检查标准曝光，再完全按下快门', 'Meter at zero and fully press the shutter')
                : t('将镜筒左侧开关拨至 MF', 'Set the switch on the left of the lens to MF')}
            </span>
            <button onClick={() => s.placeCard(undefined)}>{t('移走', 'Remove')}</button>
          </>
        ) : (
          <>
            <span>
              <MousePointer2 size={14} />
              {s.guide
                ? guideText(s.guide.direction, lang)
                : a.af === 'mf'
                  ? magnify > 1
                    ? t('转动对焦环', 'Turn focus ring')
                    : t('轻触选择放大区', 'Tap to set zoom centre')
                  : t('触屏对焦', 'Touch AF')}
            </span>
            {a.af === 'mf' ? (
              <fieldset className="live-ring" disabled={!s.ready || s.locked}>
                <ManualFocus studio={s} />
              </fieldset>
            ) : (
              <>
                <span>
                  <Scan size={15} />
                  {magnify > 1 ? t('拖动放大区', 'Pan detail') : t('拖动取景', 'Drag to look')}
                </span>
                <span>
                  {a.lens === 'rf85' ? (
                    s.canTurnRing ? (
                      t('滚轮调控制环', 'Control ring')
                    ) : (
                      t('85 mm 定焦', '85 mm prime')
                    )
                  ) : (
                    <>
                      <Mouse size={14} />
                      {t('转动变焦环', 'Zoom ring')}
                    </>
                  )}
                </span>
              </>
            )}
            <button onClick={onMove}>
              <Move3D size={15} />
              {s.lookout ? t('360° 环顾', '360° views') : t('移动与升降', 'Move & height')}
            </button>
            <button
              onClick={() => displayScreen({ type: 'menu' })}
              title={t('机背左上角 MENU', 'MENU, upper left of rear panel')}
            >
              <b>MENU</b>
              {t('机背菜单', 'Menu')}
            </button>
            {!s.movie && (
              <button
                className="preview-dof"
                title={t('按住看景深 (V)', 'Hold to preview depth of field (V)')}
                aria-pressed={s.previewing}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  s.preview(true)
                }}
                onPointerUp={() => s.preview(false)}
                onPointerCancel={() => s.preview(false)}
              >
                <Aperture size={15} />
                {t('景深预览', 'DOF preview')}
              </button>
            )}
            {a.af === 'mf' ? (
              <button className="reset-af" onClick={() => s.cycleZoom()} disabled={!s.canMagnify}>
                <Maximize size={15} />
                {t('放大', 'Zoom')} ×{magnify}
              </button>
            ) : (
              <button
                className="reset-af"
                disabled={s.centreOnly}
                onClick={() => s.chooseAF(null)}
                title={t('恢复自动选点', 'Auto-select focus point')}
              >
                <Crosshair size={15} />
                {t('自动选点', 'Auto AF')}
              </button>
            )}
          </>
        )}
      </div>
      {!view.expanded && lessonBar}
      {view.expanded && (
        <button className="exit-expanded" onClick={() => setView({ expanded: false })}>
          <Expand size={15} />
          {t('退出专注（Esc）', 'Exit focus view (Esc)')}
        </button>
      )}
    </section>
  )
}
