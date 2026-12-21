import type { CameraState } from '../camera'
import { projectionMm } from '../optics/rf85'
import type { Frame, Pose } from './frame'

type Direction = CameraState['panoDirection']

export interface Panorama {
  travel: number
  elapsed: number
  manual: boolean
}

export const verticalSweep = (direction: Direction) => direction === 'up' || direction === 'down'
const sign = (d: Direction) => (d === 'left' || d === 'up' ? 1 : -1)
export const angleOfView = (s: CameraState) =>
  2 * Math.atan((verticalSweep(s.panoDirection) ? 12 : 18) / projectionMm(s))

export function autoPanorama(state: CameraState): Panorama {
  return { travel: 2 * angleOfView(state), elapsed: 3, manual: false }
}

/** The central pose is used by the lesson scorer and by the saved camera
 * settings. Only the sampled instant changes with the direction of travel. */
export function panoramaSlices(frame: Frame) {
  const { state, pose } = frame
  const direction = state.panoDirection
  const vertical = verticalSweep(direction)
  const { travel, elapsed } = frame.panorama ?? autoPanorama(state)
  const field = angleOfView(state)
  const span = travel + field
  const n = Math.round((span / field) * 1.5 - 0.5) * 2 + 1
  const angle = span / n
  const fullWidth = 1800,
    fullHeight = 1200
  const pixelsPerMm = fullWidth / 36
  const across = Math.round(2 * Math.tan(angle * 0.5) * projectionMm(state) * pixelsPerMm)
  const width = vertical ? fullWidth : across,
    height = vertical ? across : fullHeight
  const slices = Array.from({ length: n }, (_, i) => {
    const offset = (0.5 * n - i - 0.5) * angle
    const time = frame.time - ((sign(direction) * offset) / span) * elapsed
    const location = vertical
      ? { ...pose, pitch: pose.pitch + offset }
      : { ...pose, yaw: pose.yaw + offset }
    return { time, pose: location }
  })
  return { width, height, fullWidth, fullHeight, slices }
}

export class Sweep {
  readonly direction: Direction
  readonly vertical: boolean
  readonly field: number
  readonly limit: number
  readonly started = performance.now()
  travel = 0
  wrong = false
  constructor(readonly first: Frame) {
    this.direction = first.state.panoDirection
    this.vertical = verticalSweep(this.direction)
    this.field = angleOfView(first.state)
    this.limit = this.vertical
      ? Math.min(2 * this.field, 1.56 - first.pose.pitch * sign(this.direction))
      : 2 * this.field
  }
  get progress() {
    return this.travel / this.limit
  }
  pose(fraction = 1): Pose {
    const pose = this.first.pose
    const theta = sign(this.direction) * this.travel * fraction
    return this.vertical
      ? { ...pose, pitch: pose.pitch + theta }
      : { ...pose, yaw: pose.yaw + theta }
  }
  turn(yaw: number, pitch: number) {
    const amount = sign(this.direction) * (this.vertical ? pitch : yaw)
    this.wrong = amount < 0
    this.travel = Math.min(this.limit, this.travel + Math.max(0, amount))
    return this.pose()
  }
}
