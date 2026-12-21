import type { PerspectiveCamera, Scene, Vector3 } from 'three'
import type { LocationId, Directing } from '../portrait/types'
import type { Actor } from '../portrait/actor'
import type { Localized } from '../i18n'
import type { StudioLighting } from './lighting'

export type SetId =
  | 'portrait'
  | 'group'
  | 'food'
  | 'flower'
  | 'race'
  | 'bird'
  | 'street'
  | 'neon'
  | 'night-portrait'
  | 'wildlife'
  | 'waterfall'
  | 'skyline'
  | 'studio-portrait'
  | 'butterfly'
  | 'cat'
  | 'crane'
  | 'reef'
  | 'gondola'
  | 'tennis'
  | 'hoop'
  | 'tram'
  | 'arcade'
  | 'viaduct'
  | 'lantern'
  | 'bookshop'
  | 'lighthouse'
  | 'regatta'
  | 'kites'
  | 'pagoda'
  | 'balloon'
  | 'windmill'
  | 'zhangjiajie'
  | 'huangshan'
  | 'yellowstone'
  | 'arches'
  | 'tiantan'
  | 'golden-gate'
  | 'bund'
  | 'manhattan'
export type LabId =
  | 'pendulum'
  | 'depth-row'
  | 'depth-row-overcast'
  | 'dim-interior'
  | 'dim-interior-evening'
  | 'backlit-portrait'
  | 'snow-field'
export type LakeId = 'lake' | 'dusk' | 'stars'
export type StillId =
  | 'keyboard'
  | 'watch'
  | 'ceramics'
  | 'tea'
  | 'fruits'
  | 'perfume'
  | 'guitar'
  | 'terrarium'
  | 'bouquet'
  | 'chess'
  | 'workbench'
  | 'paper-cranes'
export type SceneId = SetId | LakeId | LabId | StillId | LocationId

export interface World {
  scene: Scene
  actor?: Actor
  stagePortrait?: (directing: Directing, camera: Vector3) => { changed: boolean; bearing: number }
  /** Main AF target, in world space. Animated sets update this same point. */
  subject: Vector3
  /** Wildlife in addition to the landmark. The order is stable for Servo AF. */
  animals?: readonly Vector3[]
  /** The main person comes first. Eye sides are anatomical, in world space. */
  eyes?: readonly { left: Vector3; right: Vector3; hidden?: 'left' | 'right' | null }[]
  /** Render-time effects that integrate across an exposure, e.g. star trails. */
  setExposure?: (seconds: number, samples: number) => void
  setTime?: (seconds: number) => void
  /** Visible secondary motion in radians per second, independent of the lesson target. */
  motionRate?: (camera: PerspectiveCamera, seconds: number) => number
  setFlash?: (active: boolean) => void
  setLighting?: (settings: StudioLighting) => void
  dispose?: () => void
}

export interface SceneInfo {
  id: SceneId
  lighting?: StudioLighting
  name: Localized
  subject: Localized
  theme: 'landscape' | 'nature' | 'people' | 'still' | 'action' | 'lab'
  /** Subject illumination; intentionally different from the reading in metering drills. */
  ev100: number
  kelvin: number
  focalLengthMm: number
  subjectDistanceM: number
  backgroundDistanceM: number
  /** Initial camera height in metres and elevation in degrees. */
  height: number
  pitch: number
  speed: number
}
