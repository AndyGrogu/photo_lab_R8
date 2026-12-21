import { MathUtils, Vector3, type PerspectiveCamera } from 'three'
import { frameTarget, project, type Pose as CameraPose } from '../../studio/frame'
import type { Point } from '../../courses/types'
import { offsetAngle } from '../session'
import { CAST } from '../catalog'
import { alignment, type Alignment } from './alignment'
import type { Actor } from '../actor'
import type { Directing, Direction, LocationId, Viewpoint, Stance } from '../types'

export const STAGE_Z = -3.6
export const cropSize = { full: 1.25, threeQuarter: 0.82, waist: 0.66, bust: 0.465, close: 0.305 }
const eyeLine = { full: 0.158, threeQuarter: 0.187, waist: 0.216, bust: 0.27, close: 0.357 }
export function pairHorizontal(id: LocationId, { pose, view }: Direction, step: number) {
  if (step >= 3) return !view.vertical
  if (step < 2 && (pose.stance === 'sand' || pose.stance === 'recline')) return true
  return step === 1 && pose.hands === 'hold' && (id === 'summer-palace' || id === 'sunset-court')
}
export function frameSpan(crop: Viewpoint['crop'], stance: Stance) {
  if (crop === 'full') {
    if (stance === 'chair') return 1.08
    if (stance === 'sand' || stance === 'recline') return 0.77
  }
  if (crop === 'threeQuarter' && (stance === 'sand' || stance === 'recline')) return 0.65
  return cropSize[crop]
}
export function eyePoint(id: LocationId, view: Viewpoint, stance: Stance) {
  if (
    (stance === 'sand' || stance === 'recline') &&
    (view.crop === 'full' || view.crop === 'threeQuarter')
  )
    return { x: view.eyeX, y: stance === 'sand' ? 0.215 : 0.245 }
  const extra = id === 'palace-snow' ? 0.025 : id === 'ditan' ? 0.012 : 0
  return { x: view.eyeX, y: eyeLine[view.crop] + extra / cropSize[view.crop] }
}
export interface Position {
  bearing: number
  height: number
  radius: number
}
export function station(pose: CameraPose): Position {
  return {
    bearing: MathUtils.radToDeg(Math.atan2(pose.x, pose.z - STAGE_Z)),
    height: pose.y,
    radius: Math.hypot(pose.x, pose.z - STAGE_Z),
  }
}
export function placeCamera({ bearing, radius, height }: Position): CameraPose {
  const angle = MathUtils.degToRad(bearing)
  return {
    x: Math.sin(angle) * radius,
    y: height,
    z: STAGE_Z + Math.cos(angle) * radius,
    pitch: 0,
    yaw: angle,
    roll: 0,
  }
}
export function planPosition(id: LocationId, view: Viewpoint, stance: Stance): Position {
  const { height, bearing, lens, vertical } = view
  const h = CAST[id].height
  const distance = (frameSpan(view.crop, stance) * h * lens) / (vertical ? 36 : 24)
  const eyeHeight =
    stance === 'chair' ? 1.16 : stance === 'sand' ? 0.74 : stance === 'recline' ? 0.61 : h * 0.931
  // An elevated camera and horizontal distance both contribute to framing.
  const radius = 0.104 + Math.sqrt(Math.max(0.65, distance ** 2 - (height - eyeHeight) ** 2))
  return { bearing, height, radius }
}
export function aimAt(
  model: Actor,
  position: Position,
  point: Point,
  focal: number,
  aspect: number,
  crop: number,
) {
  const pose = placeCamera(position)
  model.watch(new Vector3(pose.x, pose.y, pose.z))
  return frameTarget(pose, model.subject, point, focal, aspect, crop)
}

export interface PortraitFrame extends Directing, Position {
  vertical: boolean
  span: number
  top: number
  chin: number
  footroom: number
  elbowMargin: number
  wristMargin: number
  handMargin: number
  propMargin: number | undefined
  focusPlaneM: number
  headFocus: boolean
  obstructed: boolean
  faceAngle: number
  alignment: Alignment | undefined
}
function margin(p: Point) {
  return Math.min(p.x, 1 - p.x, p.y, 1 - p.y)
}
export function observations(
  actor: Actor,
  camera: PerspectiveCamera,
  pose: CameraPose,
  directing: Directing,
): PortraitFrame {
  const p = station(pose)
  const { crown, chin, hands, wrists, elbows, feet } = actor.landmarks()
  const where = (v: Vector3) => project(camera, v)
  const distance = where(actor.subject).distance
  let propMargin: number | undefined
  if (actor.item?.visible) {
    const corner = new Vector3()
    propMargin = 1
    for (const vertex of actor.outline) {
      corner.copy(vertex).applyMatrix4(actor.item.matrixWorld)
      propMargin = Math.min(propMargin, margin(where(corner)))
    }
  }
  const h = actor.height
  const span = (2 * distance * Math.tan(MathUtils.degToRad(camera.fov / 2))) / h
  return {
    ...directing,
    ...p,
    vertical: camera.aspect < 1,
    span,
    alignment: alignment(actor, directing.look, camera, span),
    top: where(crown).y,
    chin: where(chin).y,
    footroom: Math.min(...feet.map((f) => 1 - where(f).y)),
    elbowMargin: Math.min(...elbows.map((f) => margin(where(f)))),
    wristMargin: Math.min(...wrists.map((f) => margin(where(f)))),
    propMargin,
    handMargin: Math.min(...hands.map((f) => margin(where(f)))),
    headFocus: actor.headFocus,
    obstructed: !!actor.foreground,
    focusPlaneM: actor.headFocus
      ? distance
      : Math.min(where(actor.eyes.left).distance, where(actor.eyes.right).distance),
    faceAngle: Math.abs(offsetAngle(p.bearing, directing.model.face)),
  }
}
