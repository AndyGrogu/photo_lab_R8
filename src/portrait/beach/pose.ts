import type { Quaternion, Vector3 } from 'three'
import { angles, mm, reach, v } from '../rig/space'

type Seat = 'sand' | 'recline'

// Contact points were picked on the fitted bare sole, relative to the
// ankle joint in bind millimetres. Use the same point for posing and framing.
function plantedFoot(x: number, z: number, knee: Vector3, rotation: Quaternion, heel: Vector3) {
  const ankle = mm(x, 0, z)
  ankle.y = -heel.clone().applyQuaternion(rotation).y
  return { ankle, knee, rotation, heel }
}

// The short leg takes weight on the sole in the upright pose. In the
// recline both knees turn to the side and the long leg rolls out at the hip.
const outerHeel = mm(-20.4, -69.6, -39.3)
export const sandFeet = {
  sand: {
    L: plantedFoot(157, 292, v(0.11, 1, 0.18), angles(0, 12, -3), mm(6.9, -78, -15.1)),
    R: plantedFoot(-54, 718, v(-0.48, 1, 0), angles(-39, -24, 35), outerHeel),
  },
  recline: {
    L: plantedFoot(386, 249, v(0.24, 1, 0.24), angles(-10, 46, -4), mm(9.7, -77.1, -26.8)),
    R: plantedFoot(247, 685, v(-0.72, 1, 0), angles(-37, -7, 47), outerHeel),
  },
}

export function supportOnSand(stance: Seat) {
  const low = stance === 'recline'
  return reach(
    low ? mm(-358, 25, -426) : mm(-307, 25, -316),
    v(0.65, 0, -0.85),
    low ? v(-0.78, -0.029, -0.63) : v(-0.86, -0.029, -0.51),
    v(0, -1, 0),
    0,
  )
}

// Carry the wrist a little past the crown of the knee. Aim the elbow
// along the same line so the fingers can fall over the shin without
// bending the wrist sideways when the shoulders turn.
export function restOnKnee(stance: Seat, knee: Vector3) {
  const low = stance === 'recline'
  return reach(
    knee.add(low ? mm(10, 60, -4) : mm(40, 46, -10)),
    low ? v(1, -0.21, -0.44) : v(1, -0.62, -0.43),
    low ? v(-0.21, -0.39, 1) : v(-0.7, -0.19, 1),
    low ? v(-0.17, -1, -0.31) : v(-0.24, -1, -0.16),
    low ? 0.7 : 0.63,
  )
}
