import { Bone, Euler, Group, MathUtils, Matrix4, Quaternion, Vector3 } from 'three'
import type { LocationId, Stance } from '../types'
import type { FaceSign } from './signs'
import { CAST } from '../catalog'

const v = (x: number, y: number, z: number) => new Vector3(x, y, z)
const degrees = MathUtils.degToRad
const handBasis = (bones: Record<string, Bone>, side: 'L' | 'R') => {
  const z = bones['digit31' + side]!.position.clone().normalize()
  const y = bones['digit21' + side]!.position.clone().sub(bones['digit51' + side]!.position)
  const x = y.clone().cross(z).normalize()
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, z.clone().cross(x), z))
}

function object(site: LocationId) {
  if (site === 'hutong-cafe' || site === 'beidaihe') return 'cup'
  if (site === 'orchard') return 'fruit'
  if (site === 'book-aisle') return 'book'
  if (site === 'sanlitun' || site === 'gallery-798') return 'page'
  if (site === 'summer-palace') return 'fan'
  if (site === 'sunset-court') return 'racket'
  return 'stem'
}

// Offset in the hand's anatomical frame, in millimetres. X points into the
// palm, Y towards the index finger, Z from the wrist to the middle knuckle.
// Angles are relative to the relaxed bind hand. Each digit has three
// flexion angles and a spread at its base, the thumb adds opposition.
const grips = {
  cup: {
    at: v(58, 0, 72),
    tilt: 13,
    thumb: [40, 15.5, -6, 12, 17],
    fingers: [
      [5, 22, 18, 3],
      [15.5, 32, 18, -3],
      [16, 35, 19, -9],
      [9, 33, 18, -15],
    ],
  },
  fruit: {
    at: v(57, -2, 86),
    tilt: 10,
    thumb: [20.5, 8, -6, 21, 11],
    fingers: [
      [11, 23, 17, 3],
      [10, 19, 15, -3],
      [10, 25.5, 17, -9],
      [11, 21, 12, -17],
    ],
  },
  page: {
    at: v(42, 0, 65.5),
    tilt: 7,
    thumb: [15, 22, 3, 17, 7],
    fingers: [
      [63.5, 12, 7, 3],
      [65, 15, 9, -3],
      [65.5, 16.5, 10, -7],
      [64, 17, 10, -14],
    ],
  },
  book: {
    at: v(44, 0, 63),
    tilt: 7,
    thumb: [15, 24, 7, 11.5, 0],
    fingers: [
      [59, 15, 8, 3],
      [60.5, 18.5, 10.5, -3],
      [61, 20.5, 11.5, -8],
      [57, 19, 11, -13.5],
    ],
  },
  stem: {
    at: v(30, 0, 71),
    tilt: 10,
    thumb: [-1.5, 9, -5.5, 17.5, 5.5],
    fingers: [
      [48, 48, 33, 3],
      [57, 55.5, 34.5, -4],
      [51, 53, 33, -9],
      [39.5, 49, 32, -17],
    ],
  },
  fan: {
    at: v(30, 0, 71),
    tilt: 10,
    thumb: [1, 10, -3, 17, 5],
    fingers: [
      [45, 46, 32, 3],
      [54, 53, 33, -3],
      [48, 51, 33.5, -9],
      [36.5, 46, 30, -16],
    ],
  },
  racket: {
    at: v(36, 0, 70),
    tilt: 10,
    thumb: [10, 23, -6, 16.5, 7.5],
    fingers: [
      [29, 36.5, 27.5, 3],
      [39, 44, 32, -3],
      [35.5, 43.5, 29, -9],
      [23.5, 38.5, 26.5, -15.5],
    ],
  },
} as const

/** The prop is authored in metres about its grip. +Y runs along the handle. */
export function attachGrip(group: Group, bones: Record<string, Bone>, site: LocationId) {
  const basis = handBasis(bones, 'R')
  const grip = grips[object(site)]
  const height = CAST[site].height
  group.position
    .copy(grip.at)
    .multiplyScalar(0.001 / height)
    .applyQuaternion(basis)
  group.quaternion
    .copy(basis)
    .multiply(new Quaternion().setFromAxisAngle(v(1, 0, 0), degrees(grip.tilt)))
  if (site === 'orchard') group.rotateZ(-degrees(69))
  group.scale.multiplyScalar(1 / height)
  bones.handR!.add(group)
}

export function holding(site: LocationId, stance: Stance, chest: Vector3) {
  const grip = grips[object(site)]
  function pose(x: number, y: number, z: number, yaw: number, roll: number, pitch: number = 0) {
    const axes = new Quaternion().setFromEuler(
      new Euler(degrees(pitch), degrees(yaw), degrees(roll), 'YXZ'),
    )
    axes.multiply(new Quaternion().setFromAxisAngle(v(1, 0, 0), -degrees(grip.tilt)))
    const delta = v(x, y, z).sub(grip.at.clone().applyQuaternion(axes))
    return {
      wrist: chest.clone().addScaledVector(delta, 1 / 1680),
      fingers: v(0, 0, 1).applyQuaternion(axes),
      palm: v(1, 0, 0).applyQuaternion(axes),
      elbow: v(-0.55, -0.95, -0.2),
      curl: 0,
    }
  }
  switch (site) {
    case 'sunset-court':
      return stance === 'stepR'
        ? pose(-362, -105, 197, -4, 49, -9)
        : pose(-341, -219, 182, -12, 122, 8)
    case 'beidaihe':
      return pose(-76, 16, 234, 26, -4, -3)
    case 'hutong-cafe':
      return pose(-78, 29, 257, 19, 1, -4)
    case 'book-aisle':
      return stance === 'chair' ? pose(-143, -39, 256, 15, 6, 19) : pose(-225, -8, 259, 12, 7, 15)
    case 'gallery-798':
      return pose(-190, -232, 179, 13, 14, 10)
    case 'sanlitun':
      return pose(-86, 61, 292, 19, 5, 7)
    case 'orchard':
      return pose(-205, 51, 264, 17, 69, 0)
    case 'summer-palace':
      return pose(-285, -141, 260, 9, 15)
    case 'atelier':
      return pose(-174, 27, 233, 16, -13)
    default:
      return pose(-200, 2, 224, 12, 18)
  }
}

export function shapeFingers(
  site: LocationId,
  bones: Record<string, Bone>,
  side: 'L' | 'R',
  hands: 'hold' | FaceSign,
) {
  const palm = handBasis(bones, side)
  const along = v(0, side === 'R' ? 1 : -1, 0).applyQuaternion(palm)
  const normal = v(1, 0, 0).applyQuaternion(palm)
  const arc = (name: string, bend: number, splay = 0) => {
    const joint = bones[name + side]!.quaternion.setFromAxisAngle(along, degrees(bend))
    const spread = new Quaternion().setFromAxisAngle(normal, degrees(splay))
    // A grip follows the prop surface. Free fingers fold around the palm
    // after spreading, so the curled fingertips land inside its outline.
    if (hands === 'hold') joint.premultiply(spread)
    else joint.multiply(spread)
  }
  const { thumb, fingers } = hands === 'hold' ? grips[object(site)] : hands
  for (const [i, [base, middle, tip, spread, roll]] of fingers.entries()) {
    const name = 'digit' + (i + 2)
    arc(name + 1, base, spread)
    arc(name + 2, middle, roll)
    arc(name + 3, tip)
  }
  arc('digit11', thumb[0], thumb[3])
  arc('digit12', thumb[1], thumb[4])
  arc('digit13', thumb[2])
}
