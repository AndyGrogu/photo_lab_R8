import { MathUtils, type Bone, type Quaternion, type Vector3 } from 'three'
import type { HandSide as Side, LocationId, Pose, Stance } from '../types'
import { restOnKnee, supportOnSand } from '../beach/pose'
import { faceSign } from './signs'
import { holding } from './grasp'
import { bindHeight, jointPosition, jointRotation, mm, reach, sign, v, type Reach } from './space'

// Clearance at knuckle height, in addition to the straight skirt. A wide
// hem needs more space than the fitted dress. Let the fingertips follow the
// side seam, keeping the upper arm relaxed beside the chest.
export const fullness: Partial<Record<LocationId, number>> = {
  yuyuantan: 32,
  orchard: 27,
  'sunset-court': 31,
  'book-aisle': 10,
  ditan: 7,
  sanlitun: 8,
  'hutong-cafe': 6,
  atelier: 5,
}

// A raised knee opens the pleats on that side. At the right hip the flare
// sits further back, where the hand passes when it trails the shoulder.
// Keep the clearance in millimetres, at the wrist, without raising the elbow.
function pleatRoom(site: LocationId, stance: Stance, side: Side, drift: number) {
  if (drift > 50) return 0
  if (side === 'L' && stance === 'stepL') {
    if (site === 'hutong-cafe') return 6
    if (site === 'book-aisle') return 5
    if (site === 'orchard') return 4
  }
  if (side === 'R') {
    if (site === 'yuyuantan' && stance !== 'easy') return 4
    if (site === 'hutong-cafe' && stance === 'weightR') return 3
  }
  return 0
}

// Both contacts use torso space. Measure from the chest to the raised
// right wrist, then from its clothed elbow to the supporting left wrist.
const elbowDepth: Partial<Record<LocationId, { raised: number; support: number }>> = {
  yuyuantan: { raised: 162, support: 58 },
  ditan: { raised: 174, support: 67 },
  'palace-snow': { raised: 202, support: 83 },
  beidaihe: { raised: 181, support: 42 },
  'gallery-798': { raised: 174, support: 39 },
  sanlitun: { raised: 172, support: 55 },
  'book-aisle': { raised: 168, support: 58 },
  atelier: { raised: 188, support: 44 },
}

function swing(site: LocationId, stance: Stance, shoulder: Vector3, s: number, front: boolean) {
  if (site === 'beidaihe') {
    // A short return swing keeps the rear wrist off the wrap. Turn the
    // palm inwards and let the fingers trail the arc of the shoulder.
    return reach(
      shoulder.add(front ? mm(46 * s, -449, 184) : mm(76 * s, -458, -158)),
      v(0.18 * s, 0, -1),
      front ? v(-0.13 * s, -1, 0.46) : v(0.02 * s, -1, -0.13),
      v(-s, 0, front ? -0.31 : 0.43),
      front ? 0.33 : 0.46,
    )
  }
  if (site === 'ditan') {
    // Turning back shortens the trailing swing. The forward arm follows
    // the step, with the wrist bent less than the thick cuff.
    const returning = stance === 'stepR'
    const offset = front
      ? returning
        ? mm(28 * s, -355, 267)
        : mm(15 * s, -387, 248)
      : returning
        ? mm(41 * s, -473, -121)
        : mm(64 * s, -464, -138)
    return reach(
      shoulder.add(offset),
      v(0.19 * s, 0, -1),
      front ? v(-0.28 * s, -1, returning ? 1.14 : 0.83) : v(-0.09 * s, -1, 0.12),
      v(-s, 0.12, front ? -0.41 : -0.22),
      front ? 0.62 : 0.42,
    )
  }

  const court = site === 'sunset-court'
  const driving = court && stance === 'stepR'
  const offset = front
    ? driving
      ? mm(60 * s, -245, 309)
      : mm(60 * s, court ? -343 : -414, court ? 290 : 230)
    : driving
      ? mm(95 * s, -358, -319)
      : mm(77 * s, -441, court ? -209 : -173)
  return reach(
    shoulder.add(offset),
    v(0.1 * s, 0, -1),
    v(-0.13 * s, front && driving ? 0.08 : -1, front ? (court ? 0.88 : 0.54) : -0.22),
    v(-s, 0.04, -0.26),
    driving ? 0.84 : court ? 0.79 : 0.57,
  )
}

export function shoulderPosition(
  site: LocationId,
  hands: Pose['hands'],
  side: Side,
  raised: boolean,
) {
  if (raised) {
    if (hands === 'ears') return { lift: 28, forward: 8 }
    if (hands === 'nest') return { lift: 6, forward: side === 'L' ? 32 : 19 }
    if (hands === 'flower') return { lift: 6, forward: 26 }
    if (faceSign(hands, side) && hands !== 'doubleV') return { lift: 8, forward: 22 }
    if (site === 'beidaihe') return { lift: 9, forward: 10 }
    return { lift: hands === 'shade' ? 16 : 10, forward: 4 }
  }
  let forward = 0
  if (hands === 'elbow') forward = side === 'L' ? 22 : 11
  if (hands === 'fold') forward = 11
  if (hands === 'back') forward = -7
  if (hands === 'collar' + side) forward = 9
  return { lift: hands === 'hip' + side ? 2 : 0, forward }
}

export function gesture(
  site: LocationId,
  bones: Record<string, Bone>,
  side: Side,
  { hands, stance, body, face: yaw, tilt, chin }: Pose,
  face: Quaternion,
): Reach {
  const s = sign(side)
  const coat = site === 'palace-snow'
  const swim = site === 'beidaihe'
  const sport = site === 'sunset-court'
  const step = stance === 'stepL' || stance === 'stepR'
  const shoulder = jointPosition(bones['upper' + side]!)
  const hip = jointPosition(bones['hips']!)
  const chest = jointPosition(bones['chest']!)
  const torso = jointRotation(bones.chest!)
  const relative = (x: number, y: number, z: number) =>
    chest.clone().add(mm(x, y, z).applyQuaternion(torso))
  const temple = (x: number, y: number, z: number) =>
    jointPosition(bones['head']!).add(mm(x, y, z).applyQuaternion(face))

  // Locate the wrist from the skull. The elbow pole stays in torso space
  // so tilting the head slides the hand without rolling the whole shoulder.
  const shape = faceSign(hands, side)
  if (shape) {
    const mirror = ([x, y, z]: readonly [number, number, number]) => v(s * x, y, z)
    const [x, y, z] = shape.wrist
    // Give the thumbs room under the jaw and let the two palms meet
    // along their edges when the cheek rests against them.
    const spread = swim ? (hands === 'flower' ? 11 : hands === 'nest' ? 7 : 0) : 0
    const space =
      stance === 'recline' && hands === 'chinL' ? 10 : swim && hands === 'flower' ? 8 : 0
    return reach(
      temple(s * (x + spread), y + (hands === 'doubleV' ? 4 * s : 0), z + space),
      mirror(shape.elbow),
      mirror(shape.axis).applyQuaternion(face),
      mirror(shape.palm).applyQuaternion(face),
      0,
    )
  }
  if (hands === 'hold' && side === 'R') return holding(site, stance, chest)
  if (swim && (hands === 'hold' || hands === 'hair' + side)) {
    // Let the fingertips graze the loose strand beside the ear.
    return reach(
      temple(144 * s, -134, 105),
      v(0.69 * s, -1, 0.48),
      v(-0.28 * s, 1, -0.22).applyQuaternion(face),
      v(-0.8 * s, -0.13, -0.7).applyQuaternion(face),
      0.28,
    )
  }
  if (stance === 'sand' || stance === 'recline') {
    if (side === 'R') return supportOnSand(stance)
    if (hands === 'rest') return restOnKnee(stance, jointPosition(bones['shinL']!))
  }
  if (stance === 'chair') {
    const pleat = site === 'book-aisle' ? 4 : 0
    if (hands === 'fold') {
      const top = side === 'L'
      return reach(
        top ? mm(91, 692 + pleat, 233) : mm(-76, 654 + pleat, 172),
        v(0.45 * s, -0.23, -1),
        top ? v(-0.93, -0.21, 0.41) : v(0.78, -0.24, 0.7),
        v(0, -1, -0.1),
        top ? 0.3 : 0.18,
      )
    }
    if (!hands.endsWith(side))
      return reach(
        side === 'L'
          ? mm(134, 630.8 + pleat, 202)
          : mm(-103, site === 'book-aisle' ? 646 : 635, 175),
        v(0.4 * s, -0.1, -1),
        v(side === 'L' ? -0.32 : 0.42, -0.26, 1),
        v(s * -0.19, -1, -0.12),
        0.22,
      )
  }
  if (hands === 'fold') {
    const top = side === 'L'
    const raised = site === 'book-aisle' ? 76 : site === 'hutong-cafe' ? 41 : swim ? 21 : 0
    const depth = coat ? 20 : swim ? 24 : raised ? 8 : 15
    return reach(
      hip.add(
        mm(top ? 53 : -63, (top ? 123 : 93) + raised, (top ? (coat ? 214 : 204) : 158) + depth),
      ),
      v(s * 0.42, -0.97, 0.24),
      v(-s * 0.86, top ? -0.4 : -0.55, top ? -0.03 : 0.14),
      v(-s * 0.13, top ? -0.14 : 0.33, -1),
      top ? 0.36 : 0.43,
    )
  }
  if (hands === 'elbow') {
    // The right arm settles first. The supporting hand follows its actual
    // elbow rather than an offset from the belt.
    const jacket = site === 'gallery-798'
    const { raised, support } = elbowDepth[site] ?? { raised: 162, support: 30 }
    if (side === 'L') {
      // Leaning over the wide waistband brings the supporting wrist forward.
      const belt =
        (site === 'hutong-cafe' && stance === 'weightR') ||
        (site === 'sunset-court' && stance === 'stepR')
      return reach(
        jointPosition(bones['forearmR']!).add(
          mm(89, -48, support + (belt ? 4 : 0)).applyQuaternion(torso),
        ),
        v(0.74, -0.95, swim ? 1.32 : 0.83).applyQuaternion(torso),
        v(-1, 0.11, 0.06).applyQuaternion(torso),
        v(0.03, 1, -0.5).applyQuaternion(torso),
        support > 40 ? 0.6 : 0.76,
      )
    }
    const studio = site === 'atelier'
    return reach(
      relative(studio ? -4 : -62, studio ? -10 : 15, raised),
      v(studio ? -0.12 : 0.14, -0.9, jacket ? 0.74 : swim ? 0.69 : 0.62).applyQuaternion(torso),
      v(studio ? 0.84 : 0.56, studio ? 0.48 : 0.77, -0.48).applyQuaternion(torso),
      v(0.22, -0.21, -1).applyQuaternion(torso),
      0.34,
    )
  }
  if (hands === 'back') {
    const upper = side === 'R'
    return reach(
      hip.add(mm(76 * s, upper ? 101 : 36, (upper ? -189 : -235) - (swim ? 7 : 0))),
      v(0.57 * s, 0.1, -1),
      v(-s * (upper ? 0.83 : 0.66), upper ? -0.63 : -0.78, 0.03),
      v(-s * 0.44, -0.1, 1),
      upper ? 0.53 : 0.4,
    )
  }
  if (hands === 'hair' + side) {
    const orchard = site === 'orchard'
    const hat = coat || site === 'ditan'
    const open = MathUtils.smoothstep((yaw - body) * s, 10, 40)
    // Allow space for the crown as the head tips under a raised wrist.
    const crown = site === 'atelier' ? 22.5 : 29
    const span = 143 + (crown - 1.4 * tilt * s + 0.38 * Math.max(0, chin)) * open
    return reach(
      orchard
        ? temple(167 * s, -43, 89)
        : temple((hat ? 147 : span) * s, hat ? -13 : -61, hat ? 65 : 47),
      orchard ? v(0.85 * s, -1.58, -0.3) : v(s * (0.56 + open * 0.48), -1.18, 0.44 - open * 0.87),
      v(-s * 0.14, 1, -0.19).applyQuaternion(face),
      v(-s, -0.05, -0.24).applyQuaternion(face),
      0.31,
    )
  }
  if (hands === 'collar' + side)
    return reach(
      relative((coat ? 119 : 102) * s, coat ? -21 : -40, coat ? 224 : site === 'ditan' ? 196 : 172),
      v(s * 0.13, -1, 0.49),
      v(-s * 0.44, 0.81, -0.52).applyQuaternion(torso),
      v(-s * 0.17, -0.25, -0.95).applyQuaternion(torso),
      0.14,
    )
  if (hands === 'palm' + side) {
    const high = site === 'orchard'
    return reach(
      high
        ? relative(270 * s, 48, 237)
        : shoulder.add(mm((site === 'ditan' ? 136 : 104) * s, coat ? -111 : -60, 306)),
      v(s * 0.13, -1, -0.24),
      v(0.56 * s, high ? 0.48 : 0.19, 0.78),
      v(-0.4 * s, 1, -0.02),
      0.34,
    )
  }
  if (hands === 'hip' + side) {
    const slim = swim || site === 'atelier'
    const width = swim ? (side === 'L' ? 190 : 174) : coat ? 213 : site === 'atelier' ? 174 : 179
    return reach(
      hip.add(mm(width * s, swim ? 203 : 178, swim ? 65 : site === 'atelier' ? 74 : 93)),
      v(s * 0.69, 0.03, -0.67),
      slim ? v(-0.17 * s, -0.91, 0.47) : v(-0.32 * s, -0.91, 0.34),
      v(-s * 0.92, 0.1, -0.53),
      0.22,
    )
  }
  if (hands === 'shade' && side === 'R') {
    const willow = site === 'summer-palace'
    return reach(
      willow ? temple(-166, 132, 172) : temple(-131, sport ? 95 : 116, sport ? 191 : 167),
      v(-0.94, sport ? -0.51 : willow ? -0.32 : -0.06, 0.58),
      v(0.99, willow ? 0.32 : 0.2, 0.17).applyQuaternion(face),
      v(0.08, -0.91, -0.44).applyQuaternion(face),
      willow ? 0.24 : 0.31,
    )
  }
  if (hands === 'swingL' || hands === 'swingR') {
    const front = hands === 'swing' + side
    return swing(site, stance, shoulder, s, front)
  }
  // A relaxed arm hangs close to the skirt, with a small gap on the
  // weighted side. The unloaded side trails a little further forward.
  const loaded = hip.x * s > 0
  const forward = step && hands === 'loose' ? (stance === 'step' + side ? -1 : 1) : 0
  const gather =
    (hands === 'palmL' && (site === 'ditan' || site === 'orchard')) || (hands === 'shade' && swim)
  const allowance = fullness[site] ?? 0
  const drift =
    (loaded ? 48 : 126) +
    (hands === 'loose' ? 0 : -19) +
    88 * forward +
    (gather ? 46 : 0) +
    allowance * 0.55
  const ease = pleatRoom(site, stance, side, drift)
  // The lace flares below the hips. Leave space on both sides as
  // the wrist trails the shoulder, especially on the unloaded side.
  const width = swim ? (hands === 'loose' ? 229 : 239) : coat ? 260 : 236 + allowance + ease
  const wrist = hip.add(mm(width * s, 0, drift))
  wrist.x = MathUtils.lerp(wrist.x, shoulder.x + (s * (width - 163)) / bindHeight, 0.25)
  wrist.y = shoulder.y - 485 / bindHeight
  const direction = wrist.clone().sub(shoulder)
  const naturalReach = ((loaded ? 490 : 482) - (gather ? 32 : 0)) / bindHeight
  wrist.copy(shoulder).addScaledVector(direction.normalize(), naturalReach)
  return reach(
    wrist,
    v(s * (loaded ? 0.16 : 0.28), 0, -1),
    v(
      ((loaded ? 0.055 : -0.09) + allowance * 0.004) * s,
      -1,
      (loaded ? 0.19 : 0.36) + 0.19 * forward + (gather ? 0.21 : 0),
    ),
    v(-s, 0, loaded ? -0.21 : -0.49),
    loaded ? 0.54 : 0.44,
  )
}
