import { isUserStyle } from './pictureStyles'
import { local as l, type Lang, type Localized } from '../i18n'
import { NEUTRAL_ASSIST } from './creative'
import { ELECTRONIC, nearestStep } from './increments'
import { isoRange, movieManualLimits } from './iso'
import { solveExposure } from './exposure'
import {
  actualMode,
  cameraOptions,
  canCompensate,
  COMPENSATION,
  MINIATURE,
  snapCompensation,
  updateCamera,
} from './settings'
import type { CameraOptions, CameraState, ExposureStep, ResolvedCamera } from './types'

export type MovieRate = 23.98 | 25 | 29.97 | 50 | 59.94 | 100 | 119.88 | 150 | 179.82
export type MovieFilter = 'dream' | 'old' | 'memory' | 'dramatic' | 'miniature'
export type MovieMode = 'A+' | 'P' | 'Tv' | 'Av' | 'M' | 'SCN' | 'Filter'
export interface MovieSettings {
  system: 'PAL' | 'NTSC'
  resolution: '4K' | 'FHD'
  fps: MovieRate
  crop: boolean
  /** Total center magnification, before Movie digital IS. Zero switches digital zoom off. */
  digitalZoom: number
  digitalIs: 'off' | 'on' | 'enhanced'
  movieTimer: 0 | 10 | 2
  autoSlow: boolean
  movieIsoMin: number
  movieIsoMax: number
  autoIsoMax: number
  movieFilter: MovieFilter
  shootMovieFilter: 'off' | MovieFilter
  movieFilterLevel: -1 | 0 | 1
  miniatureSpeed: 5 | 10 | 20
}
export type MovieField = keyof MovieSettings
export type MovieSettingOptions = { [K in MovieField]?: readonly MovieSettings[K][] }

export const DEFAULT_MOVIE: MovieSettings = {
  system: 'PAL',
  resolution: '4K',
  fps: 25,
  crop: false,
  digitalZoom: 0,
  digitalIs: 'off',
  movieTimer: 0,
  autoSlow: true,
  movieIsoMin: 100,
  movieIsoMax: 25600,
  autoIsoMax: 25600,
  movieFilter: 'dream',
  shootMovieFilter: 'off',
  movieFilterLevel: 0,
  miniatureSpeed: 5,
}

/** While the still/movie switch is on stills the red button bypasses most dial settings. */
export function movieMode(s: CameraState, fromStills = false): MovieMode {
  const mode = actualMode(s)
  if (mode === 'A+' || mode === 'Hybrid') return 'A+'
  return fromStills || mode === 'Fv' || mode === 'B' ? 'P' : mode
}

function basicMovie(mode: MovieMode): boolean {
  return mode === 'A+' || mode === 'SCN' || mode === 'Filter'
}

export function activeMovieFilter(s: CameraState, m: MovieSettings): MovieFilter | 'off' {
  const mode = movieMode(s)
  if (mode === 'Filter') return m.movieFilter
  return basicMovie(mode) ? 'off' : m.shootMovieFilter
}

function hasMovieFilter(mode: MovieMode, m: MovieSettings) {
  return mode === 'Filter' || (!basicMovie(mode) && m.shootMovieFilter !== 'off')
}

function zoomAvailable(mode: MovieMode, m: MovieSettings) {
  return m.resolution === 'FHD' && m.fps < 30 && !hasMovieFilter(mode, m)
}

function rates(mode: MovieMode, m: MovieSettings): readonly MovieRate[] {
  const pal = m.system === 'PAL'
  if (mode === 'SCN') return pal ? [25] : [29.97]
  if (hasMovieFilter(mode, m)) return pal ? [25] : [29.97, 23.98]
  if (m.resolution === '4K' || m.crop) return pal ? [25, 50] : [29.97, 59.94, 23.98]
  return pal ? [25, 50, 100, 150] : [29.97, 59.94, 23.98, 119.88, 179.82]
}

function slowAvailable(mode: MovieMode, m: MovieSettings): boolean {
  return (mode === 'P' || mode === 'Av') && (m.fps === 50 || m.fps === 59.94)
}

const MOVIE_ISO_LIMITS = [6400, 12800, 25600, 51200, 102400]
const MOVIE_FILTERS = ['dream', 'old', 'memory', 'dramatic', 'miniature'] as const
const ZOOM = [0, ...Array.from({ length: 91 }, (_, i) => (i + 10) / 10)]
const CROP_ZOOM = ZOOM.filter((value) => value === 0 || value >= 1.6)

export function movieSettingOptions(s: CameraState, m: MovieSettings): MovieSettingOptions {
  const mode = movieMode(s)
  const filter = activeMovieFilter(s, m)
  const choices: MovieSettingOptions = {
    system: ['PAL', 'NTSC'],
    resolution: filter !== 'off' || mode === 'SCN' ? ['FHD'] : ['4K', 'FHD'],
    fps: rates(mode, m),
    movieTimer: [0, 10, 2],
  }
  if (m.fps < 100) choices.crop = [false, true]
  if (zoomAvailable(mode, m)) choices.digitalZoom = m.crop ? CROP_ZOOM : ZOOM
  if (s.isOn) choices.digitalIs = ['off', 'on', 'enhanced']
  if (slowAvailable(mode, m)) choices.autoSlow = [false, true]
  if (!basicMovie(mode)) {
    if (mode === 'M') {
      const manual = movieManualLimits(!m.digitalZoom && !hasMovieFilter(mode, m))
      choices.movieIsoMin = manual.min
      choices.movieIsoMax = manual.max
    }
    choices.autoIsoMax = movieIsoLimits(mode, m)
    if (!m.digitalZoom) choices.shootMovieFilter = ['off', ...MOVIE_FILTERS]
  }
  if (mode === 'Filter') choices.movieFilter = MOVIE_FILTERS
  if (filter === 'miniature') choices.miniatureSpeed = [5, 10, 20]
  else if (filter !== 'off') choices.movieFilterLevel = [-1, 0, 1]
  return choices
}

/** Match recording cadence across PAL/NTSC (including 4× and 6× slow motion). */
const PAL_EQUIVALENT: Record<MovieRate, MovieRate> = {
  23.98: 25,
  25: 25,
  29.97: 25,
  50: 50,
  59.94: 50,
  100: 100,
  119.88: 100,
  150: 150,
  179.82: 150,
}
const NTSC_EQUIVALENT: Record<MovieRate, MovieRate> = {
  23.98: 23.98,
  25: 29.97,
  29.97: 29.97,
  50: 59.94,
  59.94: 59.94,
  100: 119.88,
  119.88: 119.88,
  150: 179.82,
  179.82: 179.82,
}

export function updateMovieSettings(
  s: CameraState,
  previous: MovieSettings,
  patch: Partial<MovieSettings>,
): MovieSettings {
  const m = { ...previous, ...patch }
  const mode = movieMode(s)
  m.fps = (m.system === 'PAL' ? PAL_EQUIVALENT : NTSC_EQUIVALENT)[m.fps]
  if (basicMovie(mode)) m.shootMovieFilter = 'off'
  const special = mode === 'SCN' || hasMovieFilter(mode, m)
  if (special) m.resolution = 'FHD'
  // An explicit high frame rate chooses full-width FHD. Selecting crop or 4K
  // instead leaves high frame rate recording.
  if (patch.fps && patch.fps >= 100 && !special) {
    m.resolution = 'FHD'
    m.crop = false
  }
  const allowed = rates(mode, m)
  if (!allowed.includes(m.fps)) m.fps = allowed[0]!
  if (!zoomAvailable(mode, m)) m.digitalZoom = 0
  else if (m.digitalZoom)
    m.digitalZoom = Math.max(m.crop ? 1.6 : 1, Math.min(10, Math.round(m.digitalZoom * 10) / 10))
  if (!s.isOn) m.digitalIs = 'off'
  const manual = isoRange(
    m.movieIsoMin,
    m.movieIsoMax,
    movieManualLimits(!m.digitalZoom && !hasMovieFilter(mode, m)),
    patch.movieIsoMin !== undefined,
  )
  m.movieIsoMin = manual.min
  m.movieIsoMax = manual.max
  m.autoIsoMax = nearestStep(movieIsoLimits(mode, m), m.autoIsoMax)
  return m
}

/** Horizontal crop relative to the uncropped 16:9 frame. Digital IS factors are estimates. */
export function movieCrop(s: CameraState, m: MovieSettings): number {
  const base = m.digitalZoom || (m.crop ? 1.6 : 1)
  if (!s.isOn || m.digitalIs === 'off') return base
  return base * (m.digitalIs === 'enhanced' ? 1.4 : 1.1)
}

/** Ratio of elapsed scene time to displayed clip time. */
export function moviePlaybackRate(s: CameraState, m: MovieSettings): number {
  if (activeMovieFilter(s, m) === 'miniature') return m.miniatureSpeed
  if (m.fps >= 150) return 1 / 6
  return m.fps >= 100 ? 1 / 4 : 1
}

function movieTimes(seconds: readonly number[]) {
  // Retain the explicit slow limit for each frame rate, even between half stops.
  const from = (d: number) => [1 / d, ...seconds.filter((t) => t < 1 / d)]
  return {
    8: from(8),
    25: from(25),
    30: from(30),
    50: from(50),
    60: from(60),
    100: from(100),
    125: from(125),
    160: from(160),
    200: from(200),
  }
}

const MOVIE_TIMES = { third: movieTimes(ELECTRONIC.third), half: movieTimes(ELECTRONIC.half) }

function shutterRange(mode: MovieMode, m: MovieSettings, step: ExposureStep) {
  const range = MOVIE_TIMES[step]
  switch (m.fps) {
    case 179.82:
      return range[200]
    case 150:
      return range[160]
    case 119.88:
      return range[125]
    case 100:
      return range[100]
  }
  if (mode === 'M' || mode === 'Tv') return range[8]
  const slow = slowAvailable(mode, m) && m.autoSlow
  if (mode === 'SCN' || (m.fps >= 50 && !slow)) return range[m.system === 'PAL' ? 50 : 60]
  return range[m.fps === 29.97 || m.fps === 59.94 ? 30 : 25]
}

function movieIsoLimits(mode: MovieMode, m: MovieSettings) {
  return m.digitalZoom || hasMovieFilter(mode, m) ? MOVIE_ISO_LIMITS.slice(0, 3) : MOVIE_ISO_LIMITS
}

function movieIso(mode: MovieMode, m: MovieSettings, expanded: boolean) {
  // The body remembers H(102400) when 4K 50/59.94p caps actual ISO at 51200.
  const cap =
    m.digitalZoom || hasMovieFilter(mode, m)
      ? 25600
      : m.resolution === '4K' && m.fps >= 50
        ? 51200
        : 102400
  const requestedMax = expanded && m.movieIsoMax === 25600 ? 102400 : m.movieIsoMax
  const manualIsoMax = mode === 'M' ? Math.min(requestedMax, cap) : 25600
  return {
    manualIsoMin: mode === 'M' ? Math.min(m.movieIsoMin, manualIsoMax) : 100,
    manualIsoMax,
    autoIsoMin: 100,
    autoIsoMax: basicMovie(mode) ? 25600 : Math.min(m.autoIsoMax, cap),
    minShutter: 0,
    minShutterBias: 0,
  }
}

export function movieOptions(s: CameraState, m: MovieSettings): CameraOptions {
  const mode = movieMode(s)
  const basic = basicMovie(mode)
  const tiny = activeMovieFilter(s, m) === 'miniature'
  const choices = cameraOptions(
    {
      ...s,
      ...movieIso(mode, m, s.extendedIso),
      mode: basic ? 'A+' : mode,
      drive: 'single',
      shootFilter: 'off',
      hdr: 'off',
      focusBracket: false,
    },
    'movie',
  )
  delete choices.drive
  delete choices.metering
  delete choices.shutterMode
  delete choices.programShift
  if (choices.compensation) choices.compensation = COMPENSATION.third
  if (tiny) Object.assign(choices, MINIATURE)
  if (tiny || m.digitalZoom) delete choices.afArea
  choices.af = tiny ? ['oneShot', 'mf'] : basic ? ['servo', 'mf'] : ['oneShot', 'servo', 'mf']
  if (mode === 'Tv' || mode === 'M') choices.shutterSeconds = shutterRange(mode, m, s.exposureStep)
  if (mode === 'M') {
    if (!m.digitalZoom && m.shootMovieFilter === 'off') choices.extendedIso = [false, true]
  } else {
    delete choices.iso
    delete choices.isoStep
  }
  return choices
}

/** Share mechanical lens adjustment, WB and dial increments with stills.
 * The physical dial position stays available even when the movie program differs.
 */
export function updateMovieCamera(
  previous: CameraState,
  patch: Partial<CameraState>,
  m: MovieSettings,
): CameraState {
  const s = { ...previous, ...patch }
  const mode = movieMode(s)
  const basic = basicMovie(mode)
  const tiny = activeMovieFilter(s, m) === 'miniature'
  const projected: CameraState = {
    ...s,
    ...movieIso(mode, m, s.extendedIso),
    ...(!s.assistKeep && NEUTRAL_ASSIST),
    mode: basic ? 'A+' : mode,
    drive: 'single',
    shootFilter: 'off',
    antiFlicker: false,
    shutterMode: 'electronic',
    programShift: 0,
    aeb: 0,
    hdr: 'off',
    focusBracket: false,
    metering: 'evaluative',
    iso: mode === 'M' ? s.iso : 0,
    af: s.af === 'mf' ? 'mf' : tiny ? 'oneShot' : basic || s.af === 'aiFocus' ? 'servo' : s.af,
    afArea: tiny || m.digitalZoom ? 'point' : basic ? 'whole' : s.afArea,
    subject: basic ? 'auto' : s.subject,
    eye: basic ? 'auto' : s.eye,
    wb: basic ? 'auto' : s.wb,
    wbAB: basic ? 0 : s.wbAB,
    wbGM: basic ? 0 : s.wbGM,
    wbBracket: 0,
    alo: basic ? 'standard' : s.alo,
    clarity: basic ? 0 : s.clarity,
    style: basic || isUserStyle(s.style) ? 'auto' : s.style,
  }
  const adjusted = updateCamera(projected, {})
  return {
    ...adjusted,
    // A stored H(51200)–H(102400) range leaves one usable value at 4K 50/59.94p.
    manualIsoMin: projected.manualIsoMin,
    iso: adjusted.iso ? Math.max(projected.manualIsoMin, adjusted.iso) : 0,
    extendedIso: projected.manualIsoMax > 25600,
    mode: s.mode,
    compensation: canCompensate(projected) ? snapCompensation(s.compensation, 'third') : 0,
    shutterSeconds: nearestStep(
      shutterRange(mode, m, s.exposureStep),
      s.shutterSeconds || adjusted.shutterSeconds,
    ),
  }
}

export function resolveMovie(
  state: CameraState,
  ev100: number,
  sceneKelvin: number,
  m: MovieSettings,
): ResolvedCamera {
  const mode = movieMode(state)
  const s = updateMovieCamera(state, {}, m)
  const result = solveExposure(
    { ...s, ...NEUTRAL_ASSIST, mode },
    ev100,
    sceneKelvin,
    shutterRange(mode, m, s.exposureStep),
    0,
    m.fps,
  )
  return { ...result, mode: state.mode }
}

const movieFields: Record<MovieField, Localized> = {
  system: l('视频制式', 'Video system'),
  resolution: l('短片记录尺寸', 'Movie size'),
  fps: l('记录帧频', 'Frame rate'),
  crop: l('短片裁切', 'Movie cropping'),
  digitalZoom: l('数字变焦', 'Digital zoom'),
  digitalIs: l('短片数码 IS', 'Movie digital IS'),
  movieTimer: l('短片自拍定时器', 'Movie self-timer'),
  autoSlow: l('自动低速快门', 'Auto slow shutter'),
  movieIsoMin: l('短片手动 ISO 下限', 'Movie manual ISO minimum'),
  movieIsoMax: l('短片手动 ISO 上限', 'Movie manual ISO maximum'),
  autoIsoMax: l('短片自动 ISO 上限', 'Movie Auto ISO limit'),
  movieFilter: l('创意滤镜', 'Movie filter'),
  shootMovieFilter: l('拍摄创意滤镜', 'Shooting creative filters'),
  movieFilterLevel: l('滤镜效果等级', 'Filter effect level'),
  miniatureSpeed: l('微缩回放速度', 'Miniature playback'),
}
const filters: Record<MovieFilter, Localized> = {
  dream: l('梦幻', 'Dream'),
  old: l('老电影', 'Old movies'),
  memory: l('回忆', 'Memory'),
  dramatic: l('黑白分明', 'Dramatic B&W'),
  miniature: l('微缩景观效果短片', 'Miniature effect movie'),
}
const movieModes: Record<MovieMode, Localized> = {
  'A+': l('场景智能自动短片', 'Scene Intelligent Auto'),
  P: l('短片自动曝光', 'Movie autoexposure'),
  Av: l('光圈优先短片', 'Aperture-priority movie'),
  Tv: l('快门优先短片', 'Shutter-priority movie'),
  M: l('短片手动曝光', 'Movie manual exposure'),
  SCN: l('HDR 短片记录', 'HDR movie recording'),
  Filter: l('短片创意滤镜', 'Movie creative filters'),
}

export function movieFieldLabel(field: MovieField, lang: Lang) {
  return movieFields[field][lang]
}

export function movieModeLabel(mode: MovieMode, lang: Lang) {
  return movieModes[mode][lang]
}

export function movieLabel(
  field: MovieField,
  value: MovieSettings[MovieField],
  lang: Lang,
): string {
  if (field === 'movieFilter' || (field === 'shootMovieFilter' && value !== 'off'))
    return filters[value as MovieFilter][lang]
  if (field === 'movieFilterLevel') {
    if (value === 0) return lang === 'zh' ? '标准' : 'Standard'
    return lang === 'zh' ? (value === -1 ? '低' : '高') : value === -1 ? 'Low' : 'High'
  }
  if ((field === 'digitalZoom' || field === 'movieTimer') && value === 0)
    return lang === 'zh' ? '关' : 'Off'
  if (field === 'movieTimer') return value + (lang === 'zh' ? ' 秒' : ' sec')
  if (field === 'digitalZoom') return Number(value).toFixed(1) + '×'
  if (field === 'fps') return Number(value).toFixed(2) + 'p'
  if (field === 'miniatureSpeed') return value + '×'
  if (
    (field === 'autoIsoMax' || field === 'movieIsoMin' || field === 'movieIsoMax') &&
    Number(value) > 25600
  )
    return 'H (' + value + ')'
  if (value === '4K') return '4K UHD'
  if (value === 'FHD') return 'Full HD'
  if (value === 'enhanced') return lang === 'zh' ? '增强' : 'Enhanced'
  if (value === 'off' || value === false) return lang === 'zh' ? '关' : 'Off'
  if (value === 'on' || value === true) return lang === 'zh' ? '开' : 'On'
  return String(value)
}

export function movieModeHint(s: CameraState, m: MovieSettings, lang: Lang): string {
  const mode = movieMode(s)
  if (m.digitalZoom)
    return lang === 'zh'
      ? '用上下键调数字变焦，半按快门以中央单点对焦。放大越多，细节损失越明显。'
      : 'Use Up and Down to zoom digitally. Half-press to focus at the center point. Higher magnification costs detail.'
  if (activeMovieFilter(s, m) === 'miniature')
    return lang === 'zh'
      ? '微缩短片使用单点，关闭伺服对焦。让焦点与清晰带重叠，选择快放速度。'
      : 'Miniature movies disable Servo AF and use a single point. Align focus with the sharp band and choose a playback speed.'
  if (m.fps >= 100) {
    const divisor = m.fps >= 150 ? 6 : 4
    return lang === 'zh'
      ? '高帧频采用全宽 Full HD，实机不录音。回放速度为 1/' + divisor + '，请留足光线。'
      : 'High frame rate uses uncropped Full HD with no audio on the R8. Playback runs at 1/' +
          divisor +
          ' speed. Use plenty of light.'
  }
  switch (mode) {
    case 'A+':
      return lang === 'zh'
        ? '相机自动选择曝光，默认持续对焦。按红色短片按钮开始或结束记录。'
        : 'Exposure and continuous focus are automatic. Press the red movie button to start or stop recording.'
    case 'P':
      return lang === 'zh'
        ? '短片开关下，P、Fv 和 B 均自动曝光。转速控转盘调曝光补偿。'
        : 'In movie mode P, Fv and B all use autoexposure. Turn Quick Control for exposure compensation.'
    case 'Av':
      return lang === 'zh'
        ? '主拨盘调光圈，快门与 ISO 自动。录制时调整光圈会留下亮度变化。'
        : 'Set aperture with the Main dial. Shutter and ISO are automatic. Changing aperture while recording can cause visible brightness shifts.'
    case 'Tv':
      return lang === 'zh'
        ? '主拨盘调快门，光圈与 ISO 自动。可以从帧率两倍的倒数开始观察运动模糊。'
        : 'Set shutter with the Main dial. Aperture and ISO are automatic. Try one over twice the frame rate to study motion blur.'
    case 'M':
      return lang === 'zh'
        ? '主拨盘调快门，速控转盘调光圈，点 ISO 切换自动或手动。慢于单帧周期会影响动作流畅度。'
        : 'Use Main for shutter speed and Quick Control for aperture. Tap ISO for Auto or manual. Exposures longer than a frame reduce motion smoothness.'
    case 'SCN':
      return lang === 'zh'
        ? 'SCN 对应 HDR 短片。高反差环境下观察高光，使用三脚架减少重影。'
        : 'SCN records HDR movies. Inspect highlights in a high-contrast scene. Use a tripod to reduce ghosting.'
    case 'Filter':
      return lang === 'zh'
        ? '短片有五种专用滤镜。切换效果时观察画面边缘、颜色与明暗。'
        : 'Movies have five dedicated filters. Compare the edges, colors and tones as you switch effects.'
  }
}
