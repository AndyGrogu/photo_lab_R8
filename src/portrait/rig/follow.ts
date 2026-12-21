import { MathUtils } from 'three'
import { breathAt, duration } from './reaction'

type Deflection = { swing: number; lift: number }

// Follow the same clock as the shutter. Sampling a saved expression at the
// same instant reproduces the movement at the ends of the hair.
export function restingHair(moment?: number): Deflection {
  if (moment === undefined || moment <= 0) return { swing: 0, lift: 0 }
  const motion = breathAt(moment)
  const prior = breathAt(Math.max(0, moment - 0.14))
  const settle = 1 - MathUtils.smoothstep(moment, duration - 0.23, duration)
  return {
    swing: (prior.tilt - motion.tilt) * 0.24 * settle,
    lift: Math.abs(motion.chin - prior.chin) * 0.21 * settle,
  }
}

// A damped response to a finite turn. It trails the head on the first
// half of the movement, overshoots once, then eases back to the key pose.
export function trailingHair(
  from: Deflection,
  to: Deflection,
  head: number,
  body: number,
  time: number,
): Deflection {
  if (time <= 0) return from
  if (time >= 1) return to
  const blend = MathUtils.smootherstep(time, 0, 1)
  const yaw = Math.atan2(Math.sin(head), Math.cos(head))
  const turn = Math.atan2(Math.sin(body), Math.cos(body))
  const impulse = MathUtils.clamp((yaw + 0.38 * turn) / 1.1, -1, 1)
  const angle = 2 * Math.PI * time
  const follow = impulse * Math.sin(angle) * Math.sin(angle / 2) ** 2 * (2.04 - 1.46 * time)
  return {
    swing: MathUtils.clamp(MathUtils.lerp(from.swing, to.swing, blend) + follow, -1, 1),
    lift: Math.min(1, MathUtils.lerp(from.lift, to.lift, blend) + follow ** 2),
  }
}
