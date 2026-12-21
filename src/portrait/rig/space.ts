import { Bone, Euler, MathUtils, Matrix4, Quaternion, Vector3 } from 'three'
import type { HandSide as Side } from '../types'

export const sides = ['L', 'R'] as const
export const v = (x = 0, y = 0, z = 0) => new Vector3(x, y, z)
export const sign = (side: Side) => (side === 'L' ? 1 : -1)
export const degrees = MathUtils.degToRad
export function angles(x = 0, y = 0, z = 0) {
  return new Quaternion().setFromEuler(new Euler(degrees(x), degrees(y), degrees(z), 'YXZ'))
}
export function basis(axis: Vector3, normal: Vector3) {
  const x = axis.clone().normalize()
  const y = normal.clone().cross(x).normalize()
  const z = x.clone().cross(y)
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z))
}

export function alignment(oldAxis: Vector3, oldNormal: Vector3, axis: Vector3, normal: Vector3) {
  return basis(axis, normal).multiply(basis(oldAxis, oldNormal).invert())
}

// The bind coordinates are a 1680 mm sitter normalised to one unit. Keep the
// offsets in the same millimetres as sitter.py and the clothes patterns.
export const bindHeight = 1680
export const mm = (x: number, y: number, z: number) => v(x, y, z).divideScalar(bindHeight)

// Local bone transforms exclude the model's scale and bearing.
export function jointPosition(b: Bone) {
  const p = v()
  while (b instanceof Bone) {
    p.applyQuaternion(b.quaternion).add(b.position)
    b = b.parent as Bone
  }
  return p
}

export function jointRotation(b: Bone) {
  const result = new Quaternion()
  while (b instanceof Bone) {
    result.premultiply(b.quaternion)
    b = b.parent as Bone
  }
  return result
}

export interface Reach {
  wrist: Vector3
  elbow: Vector3
  fingers: Vector3
  palm: Vector3
  curl: number
}

export function reach(
  wrist: Vector3,
  elbow: Vector3,
  fingers: Vector3,
  palm: Vector3,
  curl: number,
): Reach {
  return { wrist, elbow, fingers, palm, curl }
}
