import { Vector3, type Quaternion } from 'three'
import { angularFrequency, effectiveSpeedMps, PENDULUM_RIG } from '../world/labs/pendulum'
import { foxApproach, foxSpeed } from '../world/sets/wildlife/fox-motion'
import { hoopMotion, kiteMotion, tennisMotion } from '../world/sets/motion/action-motion'
import type { SceneInfo } from '../world/types'

// Camera rotation is positive to the right. A rightward drag moves the
// picture right, so it pans the camera left. Average recent hand movement
// over scene time so the slow-motion practice control leaves exposure intact.
export class PanMotion {
  private last = 0
  private rate = 0
  turn(delta: number, now: number, scale: number) {
    const dt = (now - this.last) / 1000
    if (dt <= 0 || dt > 0.12) this.rate = 0
    else this.rate += (delta / (dt * scale) - this.rate) * (1 - Math.exp(-dt / 0.042))
    this.last = now
  }
  arrow(direction: number, shift: boolean, now: number) {
    this.last = now
    this.rate = direction * (shift ? Math.PI / 8 : Math.PI / 4)
    return this.rate
  }
  current(now: number) {
    return now - this.last > 120 ? 0 : this.rate
  }
  reset() {
    this.last = 0
    this.rate = 0
  }
}

/** Horizontal angular speed d(atan(x/d))/dt about the optical centre.
 * The frame may be aimed obliquely across the subject's path. */
export function movingTarget(
  info: SceneInfo,
  orientation: Quaternion,
  time: number,
  shutter: number,
  distance: number,
  slope: number,
  slopeY = 0,
) {
  let side = info.speed,
    up = 0,
    toward = 0
  if (info.id === 'pendulum') {
    const direction = Math.sign(Math.cos(angularFrequency(PENDULUM_RIG) * time))
    side = direction * effectiveSpeedMps(PENDULUM_RIG, shutter, time)
  }
  if (info.id === 'wildlife') {
    side = foxSpeed(time)
    toward = foxApproach(time)
  }
  if (info.id === 'hoop' || info.id === 'tennis') {
    const ball = info.id === 'hoop' ? hoopMotion(time) : tennisMotion(time)
    side = ball.vx
    up = ball.vy
  }
  if (info.id === 'kites') side = kiteMotion(time).vx
  const v = new Vector3(side, up, toward).applyQuaternion(orientation.clone().invert())
  const lateral = v.x + v.z * slope
  const vertical = v.y + v.z * slopeY
  const radius = Math.max(0.1, distance) * (1 + slope * slope)
  // Accumulation rotates around local Y. Away from the optical axis this
  // changes projected height as well as horizontal position.
  const verticalRadius = distance * slope * slopeY
  return { approachMps: v.z, lateral, vertical, radius, verticalRadius, rate: lateral / radius }
}

export function rateLabel(speed: number) {
  const deg = Math.round((Math.abs(speed) * 180) / Math.PI)
  return (deg === 0 ? '' : speed > 0 ? '→ ' : '← ') + deg + '°/s'
}
