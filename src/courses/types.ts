import type { Intent, LocationId } from '../portrait/types'
import type { PortraitFrame } from '../portrait/scene/framing'
import type { Operation } from './chapters/operations'
import type { MovieSettings } from '../camera/movie'
import type { CameraState } from '../camera/types'
import type { Localized } from '../i18n'
import type { CameraSettings } from '../optics/types'
import type { SceneId } from '../world/types'
import type { Pose } from '../studio/frame'
import type { SensorArea } from '../studio/format'
import type { StudioLighting } from '../world/lighting'

export interface Chapter {
  id: number
  title: Localized
  description: Localized
}

export interface Point {
  /** Normalized subject location, measured from the top left of the picture. */
  x: number
  y: number
}

export interface Lesson {
  id: number
  chapter: number
  scene: SceneId
  look?: number
  title: Localized
  task: Localized
  concept: Localized
  steps: [Localized, Localized, Localized]
  why: Localized
  /** File name in Canon's EOS R8 (C013) Advanced User Guide. */
  manual: string
  /** Both presets are applied independently to the initial state for the scene. */
  start: Partial<CameraState>
  demo: Partial<CameraState>
  /** Movie briefs start with the stills/movie switch in its movie position. */
  movie?: { start: Partial<MovieSettings>; demo: Partial<MovieSettings>; seconds: number }
  /** The studio lights are set independently of the camera. */
  startLighting?: Partial<StudioLighting>
  demoLighting?: Partial<StudioLighting>
  demoPoint?: Point
  /** Move the camera along its initial view direction before framing the subject. */
  demoDistanceM?: number
  /** Lock a centred meter reading before moving to demoPoint. */
  demoMeterLock?: boolean
  demoTime?: number
  goals: Goal[]
}

export interface Unit extends Chapter {
  lessons: Omit<Lesson, 'chapter'>[]
}

export type Metric =
  | 'focalLengthMm'
  | 'shutterSeconds'
  | 'aperture'
  | 'iso'
  | 'kelvin'
  | 'compensation'
  | 'programShift'
  | 'exposure'
  | 'bracketError'
  | 'motion'
  | 'background'
  | 'distance'
  | 'focusError'
  | 'nearM'
  | 'farM'

type Control = {
  [K in keyof CameraState]: { type: 'control'; field: K; value: CameraState[K] }
}[keyof CameraState]

type MovieControl = {
  [K in keyof MovieSettings]: { type: 'movie'; field: K; value: MovieSettings[K] }
}[keyof MovieSettings]

export type Goal =
  | { type: 'portrait'; intent: Intent; location: LocationId; index: number }
  | Control
  | MovieControl
  | { type: 'lighting'; field: Exclude<keyof StudioLighting, 'rim'>; min: number; max: number }
  | { type: 'rim'; on: boolean }
  | { type: 'wbMatch'; tolerance: number }
  | { type: 'range'; metric: Metric; min: number; max: number }
  | { type: 'travel'; direction: 'toward' | 'away' | 'across' }
  | { type: 'place'; x: number; y: number; tolerance: number }
  | { type: 'operation'; action: Operation }
  | { type: 'prefocus' }
  | { type: 'sharp' }
  | { type: 'sail' }
  | { type: 'sameView'; pose: Pose; area: SensorArea; portrait: boolean; mm: number }

export interface LessonShot extends Point {
  pose: Pose
  area: SensorArea
  portrait: boolean
  direction?: PortraitFrame
  sailMargins?: { top: number; bottom: number; left: number; right: number }
  /** Switches and manual values before AE, including AUTO (0). */
  state: CameraState
  movie: MovieSettings | null
  lighting?: StudioLighting
  prefocused: boolean
  operations: readonly Operation[]
  /** Resolved values used to render this frame. */
  settings: CameraSettings
  subjectDistanceM: number
  backgroundDistanceM: number
  /** Deviation from the desired subject tone. This can differ from the meter. */
  exposureStops: number
  /** Planned offset of this frame in the active exposure bracket. */
  bracketEV: number
  /** Ratio of full-frame to active sensor width. */
  crop: number
  /** Image-plane displacements at 1500 px wide. */
  motionPx: number
  shakePx: number
  /** Signed subject velocity along the optical axis, positive toward the camera. */
  approachMps: number
}

export interface Grade {
  label: Localized
  actual: Localized
  hint: Localized
  passed: boolean
}

export interface LessonResult {
  score: number
  passed: boolean
  grades: Grade[]
}
