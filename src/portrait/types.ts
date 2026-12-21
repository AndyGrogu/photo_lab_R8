import type { Localized } from '../i18n'

export const locations = [
  'yuyuantan',
  'summer-palace',
  'ditan',
  'palace-snow',
  'beidaihe',
  'gallery-798',
  'sanlitun',
  'hutong-cafe',
  'orchard',
  'book-aisle',
  'sunset-court',
  'atelier',
] as const
export type LocationId = (typeof locations)[number]
export type Stance =
  'easy' | 'weightL' | 'weightR' | 'stepL' | 'stepR' | 'cross' | 'chair' | 'sand' | 'recline'
export type HandSide = 'L' | 'R'
export type OneHand =
  'point' | 'chin' | 'heart' | 'cover' | 'call' | 'hip' | 'hair' | 'collar' | 'palm' | 'swing'
export type Hands =
  | `${OneHand}${HandSide}`
  | 'loose'
  | 'doubleV'
  | 'flower'
  | 'ears'
  | 'nest'
  | 'fold'
  | 'elbow'
  | 'back'
  | 'shade'
  | 'hold'
  | 'rest'
export type Expression =
  | 'calm'
  | 'spark'
  | 'glance'
  | 'puff'
  | 'cool'
  | 'smile'
  | 'laugh'
  | 'curious'
  | 'serene'
  | 'wink'
  | 'smirk'
  | 'surprise'
  | 'pout'
  | 'focused'
  | 'bliss'
export const eyesClosed = (expression: Expression) =>
  expression === 'serene' || expression === 'bliss'
export type Gaze = 'lens' | 'ahead' | 'left' | 'right' | 'down' | 'up'
/** L / R in poses are the model's own left / right. From the original view her
 * left hand is on the right of the photo. Absolute yaw points to +x for positive values. */
export interface Pose {
  stance: Stance
  body: number
  hands: Hands
  face: number
  chin: number
  tilt: number
  gaze: Gaze
  expression: Expression
  /** Seconds into an optional expression-timing take, frozen on exposure. */
  moment?: number
}
export const waiting: Pose = {
  stance: 'easy',
  body: 0,
  hands: 'loose',
  face: 0,
  chin: 0,
  tilt: 0,
  gaze: 'lens',
  expression: 'calm',
}
export type PortraitLight = 'ambient' | 'back' | 'reflector'
export interface Directing {
  light: PortraitLight
  look: number
  model: Pose
  step: number
  retried: boolean
}
export type Intent = 'stance' | 'hands' | 'mood' | 'angle' | 'framing' | 'alignment' | 'light'
export interface Viewpoint {
  light?: PortraitLight
  crop: 'full' | 'threeQuarter' | 'waist' | 'bust' | 'close'
  vertical: boolean
  lens: number
  f: number
  bearing: number
  height: number
  eyeX: number
}
export interface Direction {
  title: Localized
  brief: Localized
  pose: Pose
  view: Viewpoint
  cues: [Localized, Localized, Localized]
  framing: Localized
  reason: Localized
  encourage: Localized
  correction: Localized
  quiz: {
    question: Localized
    reply: Localized
    step: 0 | 1 | 2
    alternative: Localized
    explain: Localized
  }
}
export interface Story {
  welcome: Localized
  close: Localized
  looks: [Direction, Direction, Direction, Direction]
}
