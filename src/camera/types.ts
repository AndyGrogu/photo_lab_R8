import type { UserStyle } from './pictureStyles'
import type { CameraSettings, LensId } from '../optics/types'
import type { DepthOfField } from '../optics/optics'
import type { ExposureResult } from '../optics/exposure'

export type { LensId }
export type CreativeMode = 'Fv' | 'P' | 'Tv' | 'Av' | 'M' | 'B'
export type BasicMode = 'A+' | 'Hybrid' | 'SCN' | 'Filter'
export type Mode = BasicMode | CreativeMode | 'C1' | 'C2'
export type Scn =
  | 'portrait'
  | 'group'
  | 'landscape'
  | 'panorama'
  | 'sports'
  | 'kids'
  | 'panning'
  | 'closeup'
  | 'food'
  | 'nightPortrait'
  | 'handheldNight'
  | 'hdrBacklight'
  | 'silent'
type SharedFilter = 'grainy' | 'soft' | 'fisheye' | 'watercolor' | 'toy' | 'miniature'
export type ShootFilter = 'off' | SharedFilter | 'oil'
export type Filter = SharedFilter | 'hdrStandard' | 'hdrVivid' | 'hdrBold' | 'hdrEmbossed'
export type Af = 'oneShot' | 'servo' | 'aiFocus' | 'mf'
export type AfArea = 'spot' | 'point' | 'expand' | 'around' | 'zone1' | 'zone2' | 'zone3' | 'whole'
export type Subject = 'auto' | 'people' | 'animals' | 'vehicles' | 'none'
export type Eye = 'auto' | 'left' | 'right' | 'off'
export type Drive =
  'single' | 'highPlus' | 'high' | 'low' | 'timer10' | 'timer2' | 'timerContinuous'
export type Metering = 'evaluative' | 'partial' | 'spot' | 'center'
export type ShutterMode = 'efcs' | 'electronic'
export type ExposureStep = 'third' | 'half'
export type DisplaySimulation = 'exposureDof' | 'exposure' | 'dofOnly' | 'off'
export type AssistMono = 'off' | 'bw' | 'sepia' | 'blue' | 'purple' | 'green'
export type HdrMode = 'off' | 'moving' | 'range'
export type Alo = 'off' | 'low' | 'standard' | 'high'
export type Wb =
  | 'auto'
  | 'white'
  | 'daylight'
  | 'shade'
  | 'cloudy'
  | 'tungsten'
  | 'fluorescent'
  | 'flash'
  | 'custom'
  | 'kelvin'
export type Style =
  | 'auto'
  | 'standard'
  | 'portrait'
  | 'landscape'
  | 'fineDetail'
  | 'neutral'
  | 'faithful'
  | 'monochrome'
  | UserStyle

/** Physical controls and selected values. ISO 0 = AUTO. Only Fv uses 0 for AUTO Tv/Av. */
export interface CameraState extends CameraSettings {
  mode: Mode
  customMode: CreativeMode
  scn: Scn
  filter: Filter
  /** Creative Zone shooting menu. The Basic Zone Filter dial has its own list. */
  shootFilter: ShootFilter
  filterLevel: -1 | 0 | 1
  toyTone: 'cool' | 'standard' | 'warm'
  miniatureAxis: 'horizontal' | 'vertical'
  /** Fraction from the top for a horizontal band or from the left for a vertical band. */
  miniaturePosition: number
  panoDirection: 'left' | 'right' | 'up' | 'down'
  panEffect: 'min' | 'med' | 'max'
  foodTone: number
  /** In A+, zero leaves the aperture on Auto. Higher levels sharpen the background. */
  assistBlur: number
  assistBrightness: number
  assistContrast: number
  assistSaturation: number
  assistAB: number
  assistGM: number
  assistMono: AssistMono
  assistKeep: boolean
  lens: LensId
  isOn: boolean
  tripod: boolean
  af: Af
  afArea: AfArea
  servoWhole: boolean
  subject: Subject
  vehicleSpot: boolean
  eye: Eye
  drive: Drive
  timerCount: number
  metering: Metering
  shutterMode: ShutterMode
  releasePriority: 'focus' | 'release'
  highIsoNR: 'off' | 'low' | 'standard' | 'high'
  longExposureNR: 'off' | 'auto' | 'on'
  antiFlicker: boolean
  displaySimulation: DisplaySimulation
  exposureStep: ExposureStep
  isoStep: 'third' | 'full'
  /** AEB spacing in EV. Two-shot brackets can point in either direction. */
  aeb: number
  aebCount: 2 | 3 | 5 | 7
  aebOrder: '0-+' | '-0+' | '+0-'
  aebAutoCancel: boolean
  hdr: HdrMode
  /** Dynamic range offsets. Zero lets the camera pick an interval. */
  hdrRange: 0 | 1 | 2 | 3
  hdrEach: boolean
  hdrAlign: boolean
  focusBracket: boolean
  focusCount: number
  focusIncrement: number
  focusSmooth: boolean
  focusComposite: boolean
  focusCrop: boolean
  wb: Wb
  kelvin: number
  customKelvin: number
  /** WB grid, positive toward amber and green. Independent of A+ Creative Assist. */
  wbAB: number
  wbGM: number
  /** 1–3 steps on blue/amber, or −1…−3 for magenta/green. */
  wbBracket: number
  alo: Alo
  aloDisableManual: boolean
  clarity: number
  style: Style
  /** Compensation in EV, not number of clicks. */
  compensation: number
  /** P program shift in dial clicks. Positive = faster shutter. */
  programShift: number
  /** Enables the expanded movie ISO range. Still photos have separate endpoints. */
  extendedIso: boolean
  manualIsoMin: number
  manualIsoMax: number
  autoIsoMin: number
  autoIsoMax: number
  /** Seconds, or zero for the focal-length-dependent Auto setting. */
  minShutter: number
  /** Whole stops from standard. Positive values prefer faster shutter speeds. */
  minShutterBias: number
}

/** Resolved exposure and scene-dependent diagnostics for display, rendering and grading. */
export interface ResolvedCamera extends CameraState, ExposureResult {
  actualMode: CreativeMode | BasicMode
  autoShutter: boolean
  autoAperture: boolean
  autoIso: boolean
  /** Internal exposure duration. The marked shutter value remains in shutterSeconds. */
  effectiveShutterSeconds: number
  dof: DepthOfField
  /** Estimated handheld shake at 1500 pixels across the sensor. */
  shakePx: number
  safeShutterSeconds: number
  minFocusM: number
  wbKelvin: number
  /** Movie capture frame rate or continuous still drive cadence. Single/self-timer shots return 0. */
  fps: number
}

export type CameraField = keyof CameraState
export type CameraOptions = { -readonly [K in CameraField]?: readonly CameraState[K][] }
