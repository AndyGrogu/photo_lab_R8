import { MathUtils } from 'three'
import { SCENES } from '../../catalog'

// Scene time is in seconds, even during practice in slow motion. The renderer,
// AF anchor and blur calculation all use the same trajectory and derivative.
const gravity = 9.81
const arc = (height: number, vy: number, t: number) => ({
  y: height + t * (vy - (gravity * t) / 2),
  vy: vy - gravity * t,
})
const phase = (seconds: number, period: number) =>
  MathUtils.euclideanModulo(seconds + period / 2, period) - period / 2

// Neighbouring feeds stay outside the normal telephoto framing, keeping the
// arc continuous if the photographer walks back or switches to a wider lens.
const feed = 0.36
const height = 1.078
const radius = 0.0335
const descent = 1.118
const bounce = (Math.sqrt(descent ** 2 + 2 * gravity * (height - radius)) - descent) / gravity
export function tennisMotion(seconds: number, neighbour = 0) {
  const t = phase(seconds, feed) + feed * neighbour
  const vx = SCENES.tennis.speed
  const vertical =
    t < bounce
      ? arc(height, -descent, t)
      : arc(radius, (descent + gravity * bounce) * 0.73, t - bounce)
  return { t, x: vx * t, vx, ...vertical }
}

export const rimX = 0.188
export const rimHeight = 3.05
export const rimTime = (rimX + 0.32) / SCENES.hoop.speed
export function hoopMotion(seconds: number) {
  const t = phase(seconds, 1.02) - rimTime
  const speed = SCENES.hoop.speed
  // A clean shot. The net arrests the sideward motion while the ball drops.
  const drag = Math.exp(-Math.max(0, t) / 0.014)
  const x = rimX + speed * (Math.min(0, t) + 0.014 * (1 - drag))
  return { t, x, vx: speed * drag, ...arc(rimHeight, -4.41, t) }
}

export function kiteMotion(seconds: number) {
  const frequency = 0.5
  const speed = SCENES.kites.speed
  return {
    x: (speed / frequency) * Math.sin(seconds * frequency),
    vx: speed * Math.cos(seconds * frequency),
  }
}
