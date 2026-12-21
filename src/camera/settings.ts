import { isUserStyle, userStyles } from './pictureStyles'
import { apertures, LENSES, LENS_IDS, minFocusDistance } from './lenses'
import { EFCS, ELECTRONIC, FAST_ELECTRONIC, nearestStep } from './increments'
import { isoSettings, manualIsoOptions, stillIsoOptions } from './iso'
import { adjustAssist, assistOptions, NEUTRAL_ASSIST, resetAssist } from './creative'
import type {
  Af,
  BasicMode,
  CameraOptions,
  CameraState,
  CreativeMode,
  Drive,
  ExposureStep,
  Metering,
  Mode,
  ResolvedCamera,
} from './types'

export const DEFAULT_CAMERA: CameraState = {
  mode: 'A+',
  customMode: 'P',
  scn: 'portrait',
  filter: 'grainy',
  shootFilter: 'off',
  filterLevel: 0,
  toyTone: 'standard',
  miniatureAxis: 'horizontal',
  miniaturePosition: 0.5,
  panoDirection: 'right',
  panEffect: 'med',
  foodTone: 0,
  ...NEUTRAL_ASSIST,
  assistKeep: false,
  lens: 'standard',
  focalLengthMm: 50,
  isOn: true,
  tripod: false,
  shutterSeconds: 1 / 250,
  aperture: 2.8,
  iso: 0,
  extendedIso: false,
  manualIsoMin: 100,
  manualIsoMax: 102400,
  autoIsoMin: 100,
  autoIsoMax: 25600,
  minShutter: 0,
  minShutterBias: 0,
  compensation: 0,
  programShift: 0,
  focusDistanceM: 3,
  af: 'servo',
  afArea: 'whole',
  servoWhole: true,
  subject: 'auto',
  vehicleSpot: true,
  eye: 'auto',
  drive: 'single',
  timerCount: 2,
  shutterMode: 'efcs',
  releasePriority: 'focus',
  highIsoNR: 'standard',
  longExposureNR: 'off',
  antiFlicker: false,
  displaySimulation: 'exposureDof',
  exposureStep: 'third',
  isoStep: 'third',
  aeb: 0,
  aebCount: 3,
  aebOrder: '0-+',
  aebAutoCancel: true,
  hdr: 'off',
  hdrRange: 0,
  hdrEach: false,
  hdrAlign: true,
  focusBracket: false,
  focusCount: 100,
  focusIncrement: 5,
  focusSmooth: true,
  focusComposite: false,
  focusCrop: true,
  metering: 'evaluative',
  wb: 'auto',
  kelvin: 5200,
  customKelvin: 5200,
  wbAB: 0,
  wbGM: 0,
  wbBracket: 0,
  alo: 'standard',
  aloDisableManual: true,
  clarity: 0,
  style: 'auto',
}

export const CREATIVE_MODES = ['Fv', 'P', 'Tv', 'Av', 'M', 'B'] as const
export const MODES: readonly Mode[] = [
  'A+',
  'Hybrid',
  'SCN',
  'Filter',
  ...CREATIVE_MODES,
  'C1',
  'C2',
]

export const COMPENSATION = {
  third: Array.from({ length: 19 }, (_, i) => (i - 9) / 3),
  half: Array.from({ length: 13 }, (_, i) => (i - 6) / 2),
}
const SHIFT = Array.from({ length: 37 }, (_, i) => i - 18)
const KELVIN = Array.from({ length: 76 }, (_, i) => 2500 + i * 100)
const WB_GRID = Array.from({ length: 19 }, (_, i) => i - 9)
const TIMERS = ['timer10', 'timer2', 'timerContinuous'] as const
const DRIVES: readonly Drive[] = ['single', 'highPlus', 'high', 'low', ...TIMERS]
const PAN_AF = ['point', 'zone1', 'zone2', 'zone3'] as const
const FOCUS_COUNTS = Array.from({ length: 998 }, (_, i) => i + 2)
export const MINIATURE = {
  miniatureAxis: ['horizontal', 'vertical'],
  miniaturePosition: Array.from({ length: 17 }, (_, i) => (i + 2) / 20),
} as const

export function actualMode(s: CameraState): CreativeMode | BasicMode {
  return s.mode === 'C1' || s.mode === 'C2' ? s.customMode : s.mode
}

export function isBasic(s: CameraState): boolean {
  return s.mode === 'A+' || s.mode === 'Hybrid' || s.mode === 'SCN' || s.mode === 'Filter'
}

export function activeFilter(s: CameraState) {
  if (s.mode === 'Filter') return s.filter
  return isBasic(s) ? 'off' : s.shootFilter
}

/** The INFO checkbox suspends correction without erasing the selected level. */
export function effectiveAlo(s: CameraState | ResolvedCamera) {
  const mode = 'actualMode' in s ? s.actualMode : actualMode(s)
  if (s.aloDisableManual && (mode === 'M' || mode === 'B')) return 'off'
  return isBasic(s) ? 'standard' : s.alo
}

function filterLocksPoint(s: CameraState) {
  const filter = activeFilter(s)
  return filter === 'fisheye' || filter === 'miniature'
}

export function shutterValues(s: CameraState): readonly number[] {
  if (s.focusBracket) return ELECTRONIC[s.exposureStep]
  if (s.shutterMode === 'efcs') return EFCS[s.exposureStep]
  const mode = actualMode(s)
  const times =
    (mode === 'M' || mode === 'Tv') && s.drive !== 'highPlus' && s.hdr === 'off'
      ? FAST_ELECTRONIC
      : ELECTRONIC
  return times[s.exposureStep]
}

function hasMinShutter(s: CameraState): boolean {
  const mode = actualMode(s)
  return s.iso === 0 && (mode === 'P' || mode === 'Av')
}

/** Target exposure duration in P or Av with Auto ISO. Zero means not in effect. */
export function autoIsoMinShutter(s: CameraState): number {
  if (!hasMinShutter(s)) return 0
  if (s.minShutter) return s.minShutter
  return nearestStep(shutterValues(s), 1 / (s.focalLengthMm * 2 ** s.minShutterBias))
}

export function displayPreview(s: CameraState, dofPressed = false) {
  const sim = isBasic(s) ? 'exposureDof' : s.displaySimulation
  return {
    exposure:
      s.hdr === 'off' &&
      (sim === 'exposureDof' || sim === 'exposure' || (sim === 'dofOnly' && dofPressed)),
    dof: sim === 'exposureDof' || dofPressed,
  }
}

export function snapCompensation(value: number, step: ExposureStep) {
  const scale = step === 'third' ? 3 : 2
  return clamp(Math.round(value * scale), -3 * scale, 3 * scale) / scale
}

function aebSpacing(s: CameraState) {
  const stops = COMPENSATION[s.exposureStep]
  if (s.aebCount === 2) return stops
  const radius = (s.aebCount - 1) / 2
  return stops.filter((ev) => ev >= 0 && ev * radius <= 3)
}

/** Relative to the metered exposure after compensation. Never changes the user's settings. */
export function aebOffsets(s: CameraState): number[] {
  if (
    !s.aeb ||
    s.focusBracket ||
    s.hdr !== 'off' ||
    isBasic(s) ||
    s.shootFilter !== 'off' ||
    actualMode(s) === 'B'
  )
    return [0]
  return orderedOffsets(s, s.aeb)
}

function orderedOffsets(s: Pick<CameraState, 'aebCount' | 'aebOrder'>, step: number) {
  const n = (s.aebCount - 1) / 2
  const series =
    s.aebCount === 2 ? [0, step] : Array.from({ length: s.aebCount }, (_, i) => (i - n) * step)
  if (s.aebOrder === '-0+') return series.sort((a, b) => a - b)
  if (s.aebOrder === '+0-') return series.sort((a, b) => b - a)
  return [0, ...series.filter((ev) => ev !== 0)]
}

export type BalanceSettings = Pick<
  CameraState,
  'wbAB' | 'wbGM' | 'wbBracket' | 'aebCount' | 'aebOrder'
>
// The two-shot WB sequence always moves to B or M for the second tone.
// Camera pitch is integral. Keep all points inside the 19 x 19 shift grid.
export function balanceSeries(s: BalanceSettings) {
  const amount = Math.abs(s.wbBracket)
  const offsets = amount === 0 ? [0] : orderedOffsets(s, s.aebCount === 2 ? -amount : amount)
  return offsets.map((step) => ({
    wbAB: s.wbAB + (s.wbBracket > 0 ? step : 0),
    wbGM: s.wbGM + (s.wbBracket < 0 ? step : 0),
  }))
}
export function balanceGrid(s: BalanceSettings) {
  const amount = clamp(Math.round(s.wbBracket), -3, 3)
  const extent = (count: number) => (count === 2 ? 1 : (count - 1) / 2)
  function axis(value: number, pitch: number) {
    const minimum = -9 + pitch * extent(s.aebCount)
    const maximum = s.aebCount === 2 ? 9 : -minimum
    return clamp(Math.round(value), minimum, maximum)
  }
  return {
    wbBracket: amount,
    wbAB: axis(s.wbAB, Math.max(0, amount)),
    wbGM: axis(s.wbGM, Math.max(0, -amount)),
  }
}

export function canCompensate(s: CameraState): boolean {
  const mode = actualMode(s)
  if (mode === 'M') return s.iso === 0
  if (mode === 'Fv') return !s.shutterSeconds || !s.aperture || !s.iso
  return mode === 'P' || mode === 'Tv' || mode === 'Av'
}

function driveChoices(s: CameraState): readonly Drive[] {
  if (
    actualMode(s) === 'B' ||
    s.hdr === 'range' ||
    s.focusBracket ||
    s.mode === 'Hybrid' ||
    s.mode === 'Filter'
  )
    return ['single', 'timer10', 'timer2']
  if (s.mode === 'SCN') {
    switch (s.scn) {
      case 'panorama':
        return ['single']
      case 'panning':
        return ['single', 'low', 'timer10', 'timer2']
      case 'silent':
      case 'hdrBacklight':
      case 'handheldNight':
        return ['single', 'timer10', 'timer2']
    }
  }
  return DRIVES
}

function defaultDrive(s: CameraState): Drive {
  if (s.mode !== 'SCN') return 'single'
  switch (s.scn) {
    case 'portrait':
    case 'panning':
      return 'low'
    case 'sports':
    case 'kids':
      return 'high'
    default:
      return 'single'
  }
}

/** These are the effective values for the Basic Zone, independent of Creative Zone controls. */
export function basicAf(s: CameraState): Af {
  if (s.mode === 'A+' || s.mode === 'Hybrid') return 'aiFocus'
  if (s.mode === 'SCN' && ['sports', 'kids', 'panning'].includes(s.scn)) return 'servo'
  return 'oneShot'
}

export function effectiveMetering(s: CameraState): Metering {
  if (!isBasic(s)) return s.metering
  return s.mode === 'Filter' && s.filter === 'fisheye' ? 'center' : 'evaluative'
}

/** A missing field is locked in this mode, or uses a continuous control (focus / zoom). */
export function cameraOptions(s: CameraState, medium: 'still' | 'movie' = 'still'): CameraOptions {
  const mode = actualMode(s)
  const choices: CameraOptions = {
    mode: MODES,
    lens: LENS_IDS,
    isOn: [false, true],
    tripod: [false, true],
    drive: driveChoices(s),
  }
  if (s.drive === 'timerContinuous') choices.timerCount = [2, 3, 4, 5, 6, 7, 8, 9, 10]
  if (medium === 'still' && s.af !== 'mf' && (isBasic(s) ? basicAf(s) : s.af) === 'servo')
    choices.servoWhole = [true, false]
  if (mode === 'A+' && medium === 'still') Object.assign(choices, assistOptions(s))
  if (mode === 'SCN') {
    choices.scn = [
      'portrait',
      'group',
      'landscape',
      'panorama',
      'sports',
      'kids',
      'panning',
      'closeup',
      'food',
      'nightPortrait',
      'handheldNight',
      'hdrBacklight',
      'silent',
    ]
    if (s.scn === 'panorama') choices.panoDirection = ['right', 'left', 'up', 'down']
    if (s.scn === 'panning') {
      choices.panEffect = ['min', 'med', 'max']
      if (s.af !== 'mf') choices.afArea = PAN_AF
      delete choices.isOn
    }
    if (s.scn === 'food') choices.foodTone = [-2, -1, 0, 1, 2]
    if (s.scn === 'portrait' && s.af !== 'mf') choices.eye = ['off', 'auto', 'right', 'left']
  }
  if (mode === 'Filter') {
    choices.filter = [
      'grainy',
      'soft',
      'fisheye',
      'watercolor',
      'toy',
      'miniature',
      'hdrStandard',
      'hdrVivid',
      'hdrBold',
      'hdrEmbossed',
    ]
  }
  if (medium === 'still') {
    switch (activeFilter(s)) {
      case 'grainy':
      case 'soft':
      case 'fisheye':
      case 'oil':
      case 'watercolor':
        choices.filterLevel = [-1, 0, 1]
        break
      case 'toy':
        choices.toyTone = ['cool', 'standard', 'warm']
        break
      case 'miniature':
        Object.assign(choices, MINIATURE)
        break
    }
  }
  if (isBasic(s)) {
    choices.af = [basicAf(s), 'mf']
    return choices
  }

  if (!s.focusBracket) choices.shutterMode = ['efcs', 'electronic']
  choices.exposureStep = ['third', 'half']
  choices.isoStep = ['third', 'full']
  if (medium === 'still') {
    choices.releasePriority = ['focus', 'release']
    choices.highIsoNR = ['off', 'low', 'standard', 'high']
    choices.longExposureNR = ['off', 'auto', 'on']
    if (s.shutterMode === 'efcs') choices.antiFlicker = [false, true]
    if (s.hdr === 'off' && !s.focusBracket)
      choices.shootFilter = [
        'off',
        'grainy',
        'soft',
        'fisheye',
        'oil',
        'watercolor',
        'toy',
        'miniature',
      ]
    choices.displaySimulation = ['exposureDof', 'exposure', 'dofOnly', 'off']
    choices.aebAutoCancel = [true, false]
    choices.aebOrder = ['0-+', '-0+', '+0-']
    choices.aebCount = [3, 2, 5, 7]
    if (mode !== 'B' && s.shootFilter === 'off') {
      if (s.af !== 'mf') choices.focusBracket = [false, true]
      if (s.focusBracket) {
        choices.focusCount = FOCUS_COUNTS
        choices.focusIncrement = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
        choices.focusSmooth = [true, false]
        choices.focusComposite = [false, true]
        if (s.focusComposite) choices.focusCrop = [true, false]
      } else {
        choices.hdr = ['off', 'moving', 'range']
        if (s.hdr === 'off') choices.aeb = aebSpacing(s)
      }
      if (s.hdr === 'range') {
        choices.hdrRange = [0, 1, 2, 3]
        choices.hdrEach = [false, true]
        choices.hdrAlign = [true, false]
      }
    }
  }
  choices.af = s.focusBracket
    ? ['oneShot', 'servo', 'aiFocus']
    : ['oneShot', 'servo', 'aiFocus', 'mf']
  if (s.af !== 'mf') {
    if (!filterLocksPoint(s))
      choices.afArea = ['spot', 'point', 'expand', 'around', 'zone1', 'zone2', 'zone3', 'whole']
    choices.subject = ['auto', 'people', 'animals', 'vehicles', 'none']
    if (s.subject === 'vehicles') choices.vehicleSpot = [true, false]
    if (s.subject !== 'none') choices.eye = ['off', 'auto', 'right', 'left']
  }
  choices.metering = ['evaluative', 'partial', 'spot', 'center']
  choices.wb = [
    'auto',
    'white',
    'daylight',
    'shade',
    'cloudy',
    'tungsten',
    'fluorescent',
    'flash',
    'custom',
    'kelvin',
  ]
  if (s.wb === 'kelvin') choices.kelvin = KELVIN
  choices.wbAB = WB_GRID
  choices.wbGM = WB_GRID
  if (medium === 'still' && s.hdr === 'off' && !s.focusBracket && s.shootFilter === 'off')
    choices.wbBracket = [-3, -2, -1, 0, 1, 2, 3]
  choices.alo = ['off', 'low', 'standard', 'high']
  choices.aloDisableManual = [true, false]
  choices.clarity = [-4, -3, -2, -1, 0, 1, 2, 3, 4]
  choices.style =
    s.hdr !== 'off'
      ? ['standard', 'monochrome']
      : [
          'auto',
          'standard',
          'portrait',
          'landscape',
          'fineDetail',
          'neutral',
          'faithful',
          'monochrome',
          ...(medium === 'still' && s.shootFilter === 'off' ? userStyles : []),
        ]
  choices.iso = manualIsoOptions(s)
  if (medium === 'still') Object.assign(choices, stillIsoOptions(s, hasMinShutter(s)))
  if (canCompensate(s)) choices.compensation = COMPENSATION[s.exposureStep]
  if (mode === 'P') choices.programShift = SHIFT
  if (mode === 'Fv' || mode === 'Tv' || mode === 'M') {
    const times = shutterValues(s)
    choices.shutterSeconds = mode === 'Fv' ? [0, ...times] : times
  }
  if (mode === 'Fv' || mode === 'Av' || mode === 'M' || mode === 'B') {
    const stops = apertures(s.lens, s.focalLengthMm, s.exposureStep)
    choices.aperture = mode === 'Fv' ? [0, ...stops] : stops
  }
  return choices
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n))
}

export function updateCamera(previous: CameraState, patch: Partial<CameraState>): CameraState {
  const leavingAssist =
    previous.mode === 'A+' && patch.mode && patch.mode !== 'A+' && !previous.assistKeep
  const s = { ...(leavingAssist ? resetAssist(previous) : previous), ...patch }
  const mode = actualMode(s)
  const modeChanged = previous.mode !== s.mode || actualMode(previous) !== mode
  const scnChanged = mode === 'SCN' && s.scn !== previous.scn
  const glass = LENSES[s.lens]
  s.focalLengthMm = clamp(Math.round(s.focalLengthMm), glass.minMm, glass.maxMm)
  if (mode === 'A+') adjustAssist(s)
  s.focusCount = clamp(Math.round(s.focusCount), 2, 999)
  s.focusIncrement = clamp(Math.round(s.focusIncrement), 1, 10)
  if (isBasic(s) || mode === 'B' || s.af === 'mf') s.focusBracket = false
  if (s.focusBracket) s.shutterMode = 'electronic'
  if (isBasic(s) || s.shutterMode === 'electronic') s.antiFlicker = false
  if (mode === 'B' || isBasic(s) || s.focusBracket) s.hdr = 'off'
  if (isBasic(s) || s.hdr !== 'off' || s.focusBracket) s.shootFilter = 'off'
  if (s.hdr !== 'off' && s.style !== 'monochrome') s.style = 'standard'
  if (s.shootFilter !== 'off' && isUserStyle(s.style)) s.style = 'standard'
  if ((scnChanged || modeChanged) && isBasic(s)) {
    s.drive = patch.drive ?? defaultDrive(s)
    s.afArea = patch.afArea ?? (s.mode === 'SCN' && s.scn === 'panning' ? 'zone1' : 'whole')
  }
  if (mode === 'SCN' && s.scn === 'panning' && !PAN_AF.some((area) => area === s.afArea))
    s.afArea = 'zone1'
  if (filterLocksPoint(s)) s.afArea = 'point'
  if (!driveChoices(s).includes(s.drive)) s.drive = defaultDrive(s)
  s.timerCount = clamp(Math.round(s.timerCount), 2, 10)
  s.foodTone = clamp(Math.round(s.foodTone), -2, 2)
  s.miniaturePosition = clamp(Math.round(s.miniaturePosition * 20), 2, 18) / 20
  s.focusDistanceM = Math.max(minFocusDistance(s), s.focusDistanceM)
  s.kelvin = clamp(Math.round(s.kelvin / 100) * 100, 2500, 10000)
  s.customKelvin = clamp(Math.round(s.customKelvin), 2000, 10000)
  if (isBasic(s) || s.hdr !== 'off' || s.focusBracket || s.shootFilter !== 'off') s.wbBracket = 0
  Object.assign(s, balanceGrid(s))
  s.clarity = clamp(Math.round(s.clarity), -4, 4)

  if (modeChanged && mode === 'Fv') {
    s.shutterSeconds = patch.shutterSeconds ?? 0
    s.aperture = patch.aperture ?? 0
    s.iso = patch.iso ?? 0
    s.compensation = patch.compensation ?? 0
  }
  if (mode === 'B') {
    if (modeChanged) s.shutterSeconds = patch.shutterSeconds ?? 1
  } else if (mode !== 'Fv' || s.shutterSeconds !== 0) {
    s.shutterSeconds = nearestStep(
      shutterValues(s),
      s.shutterSeconds || DEFAULT_CAMERA.shutterSeconds,
    )
  }
  if (mode !== 'Fv' || s.aperture !== 0) {
    s.aperture = nearestStep(
      apertures(s.lens, s.focalLengthMm, s.exposureStep),
      s.aperture || DEFAULT_CAMERA.aperture,
    )
  }
  Object.assign(s, isoSettings(s, patch))
  s.compensation = canCompensate(s) ? snapCompensation(s.compensation, s.exposureStep) : 0
  if (mode === 'B' || isBasic(s) || s.hdr !== 'off' || s.focusBracket || s.shootFilter !== 'off')
    s.aeb = 0
  else if (s.aeb) {
    const spacing = aebSpacing(s)
    const value = s.aebCount === 2 ? s.aeb : Math.abs(s.aeb)
    s.aeb = Math.min(spacing[spacing.length - 1]!, snapCompensation(value, s.exposureStep))
  }
  s.programShift = mode === 'P' ? clamp(Math.round(s.programShift), -18, 18) : 0
  return s
}
