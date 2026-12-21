import {
  CatmullRomCurve3,
  MathUtils,
  SkinnedMesh,
  Vector3,
  type Bone,
  type BufferGeometry,
  type Group,
} from 'three'
import type { Stance } from '../types'

// The seated wrap slopes from the waist over the extended thigh.
// These curves are in the local shooting plane in millimetres. The long
// corners pool on the sand and the slit clears the raised knee.
const curve = (points: number[][]) =>
  new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z)))
const seam = curve([
  [152, 205, -25],
  [125, 189, -88],
  [77, 181, -125],
  [3, 179, -146],
  [-79, 177, -137],
  [-133, 178, -98],
  [-153, 187, -52],
  [-156, 208, 4],
  [-134, 236, 37],
  [-105, 248, 46],
  [-78, 257, 55],
  [-46, 262, 65],
  [-16, 256, 75],
  [8, 240, 97],
])
const hem = curve([
  [299, 6, 91],
  [263, 6, -105],
  [168, 5, -245],
  [0, 7, -288],
  [-136, 5, -262],
  [-235, 6, -153],
  [-352, 8, -6],
  [-403, 6, 174],
  [-337, 10, 291],
  [-229, 96, 339],
  [-183, 244, 338],
  [-111, 284, 314],
  [-56, 258, 259],
  [-16, 189, 224],
])
const attributes = ['position', 'normal', 'skinIndex', 'skinWeight'] as const
type Cut = 'sand' | 'recline' | 'standing'
type Part = {
  mesh: SkinnedMesh
  base: BufferGeometry
  seated: Partial<Record<Cut, BufferGeometry>>
}

function lap(hips: Bone, low: boolean) {
  const a = new Vector3(),
    b = new Vector3(),
    p = new Vector3()
  const inverse = hips.quaternion.clone().invert()
  const angle = low ? MathUtils.degToRad(23) : 0
  const up = new Vector3(0, 1, 0)
  return {
    at(u: number, t: number) {
      seam.getPoint(u, a)
      hem.getPoint(u, b)
      p.lerpVectors(a, b, t)
      const fold =
        Math.sin(u * 85 + t * 2.63 + Math.cos(16 * u)) + 0.46 * Math.cos(169 * u - 1.4 * t)
      // Let slack settle onto the sand, then turn up over the thigh.
      p.y +=
        (2 + 6 * t) * fold - Math.sin(t * Math.PI) * (1 - MathUtils.smoothstep(b.y, 16, 150)) * 42
      p.x += (1 + 10 * t) * fold
      p.z += (1 + 8 * t) * Math.cos(65 * u + 2 * t)
      if (low) {
        const side = MathUtils.smoothstep(u, 0.32, 0.67)
        p.x -= 13 * side
        p.z -= 21 * side * (1 - t) ** 2
        p.y -= 21 * (1 - side) * (1 - t) + 10 * t * side
      }
      // Preserve a rounded profile on top of the leg even when the back
      // corner changes direction as it reaches the sand.
      if (u > 0.53 && p.z > 0) {
        const x = low ? -115 : -102,
          y = 109 + (low ? 0.239 : 0.267) * p.z
        const dx = p.x - x,
          dy = p.y - y
        const d = Math.hypot(dx, dy)
        const reach =
          104 +
          fold * 2.4 -
          12 * MathUtils.smoothstep(p.z, 155, 300) +
          16 * Math.exp(-(((p.z - 163) / 54) ** 2))
        if (d < reach) {
          p.x = x + (dx * reach) / d
          p.y = y + (dy * reach) / d
        }
      }
      p.y = Math.max(5, p.y)
      return p
    },
    bind(q: Vector3) {
      q.applyAxisAngle(up, angle).divideScalar(1680).sub(hips.position).applyQuaternion(inverse)
      q.y += 862 / 1680
      q.z -= 21 / 1680
    },
  }
}

function cut(parts: Part[], hips: Bone, pose: 'sand' | 'recline') {
  const wrap = lap(hips, pose === 'recline')
  const border = new Map<string, { from: Vector3; to: Vector3 }>()
  const point = new Vector3()
  const tie = new Vector3()
  for (const { mesh, base, seated } of parts) {
    const geometry = base.clone()
    const v = geometry.getAttribute('position'),
      uv = geometry.getAttribute('uv')
    const joint = geometry.getAttribute('skinIndex'),
      w = geometry.getAttribute('skinWeight')
    for (let i = 0; i < v.count; i++) {
      const u = uv.getX(i),
        t = 1 - uv.getY(i)
      point.fromBufferAttribute(v, i).multiplyScalar(1680)
      if (mesh.name === 'beachLace') {
        const q = wrap.at(u, t)
        if (u === 0 && t === 0) tie.copy(point)
        if (u === 0 || t === 0 || u === 1 || t === 1)
          border.set(`${u},${t}`, { from: point.clone(), to: q.clone() })
        point.copy(q)
      } else if (mesh.name === 'beachFringe') {
        // Read the actual stitch UV. The far corners can coincide in a
        // standing wrap and end up on opposite sides of a seated one.
        const anchor = border.get(`${u},${t}`)!
        point.sub(anchor.from)
        point.add(anchor.to)
        point.y = Math.max(3, point.y)
      } else {
        point.sub(tie)
        const drop = Math.max(0, -point.y)
        point.x = -0.68 * point.x - point.z - 16
        point.y *= 0.77
        point.z += 26 + drop * 0.32
        point.add(wrap.at(7 / 13, 0))
      }
      wrap.bind(point)
      v.setXYZ(i, point.x, point.y, point.z)
      joint.setXYZW(i, 0, 0, 0, 0)
      w.setXYZW(i, 1, 0, 0, 0)
    }
    geometry.computeVertexNormals()
    seated[pose] = geometry
  }
}

/** Keep a single set of uploaded buffers. Only a change of seat cuts the fabric. */
export class BeachDrape {
  private pieces: Part[] = []
  private active: Cut = 'standing'
  constructor(private model: Group) {}

  apply(stance: Stance) {
    const pose = stance === 'sand' || stance === 'recline' ? stance : 'standing'
    if (this.active === pose) return
    if (!this.pieces.length) {
      for (const name of ['beachLace', 'beachFringe', 'beachKnot']) {
        const mesh = this.model.getObjectByName(name)
        if (mesh instanceof SkinnedMesh)
          this.pieces.push({ mesh, base: mesh.geometry.clone(), seated: {} })
      }
    }
    if (!this.pieces.length) return
    if (pose !== 'standing' && !this.pieces[0]!.seated[pose])
      cut(this.pieces, this.model.getObjectByName('hips') as Bone, pose)
    for (const { mesh, base, seated } of this.pieces) {
      const source = pose === 'standing' ? base : seated[pose]!
      for (const key of attributes) {
        const target = mesh.geometry.getAttribute(key)
        target.array.set(source.getAttribute(key).array)
        target.needsUpdate = true
      }
    }
    this.active = pose
  }
}
