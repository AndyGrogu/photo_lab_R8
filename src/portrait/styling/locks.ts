import * as T from 'three'
import { paint, randomSequence, tau, type XYZ } from '../../world/sets/common'

// Millimetre coordinates in the sitter's bind pose. Long locks are skinned
// toward the chest as they pass over a shoulder. A turned head can move the
// roots without swinging the entire length of the hair through the collar.
const smooth = T.MathUtils.smoothstep

function fibres() {
  const random = randomSequence(907)
  const texture = paint(128, 256, (c) => {
    c.fillStyle = '#dedede'
    c.fillRect(0, 0, 128, 256)
    for (let i = 0; i < 185; i++) {
      const x = random() * 128
      const drift = 6 * (random() - 0.5)
      c.lineWidth = random() * 1.25 + 0.55
      c.strokeStyle = random() < 0.6 ? '#23181249' : '#fff8ed8b'
      c.beginPath()
      c.moveTo(x, 0)
      c.bezierCurveTo(x + drift, 84, x - drift, 172, x, 256)
      c.stroke()
    }
  })
  texture.wrapS = T.RepeatWrapping
  texture.anisotropy = 4
  return texture
}

export class Locks {
  private positions: number[] = []
  private indices: number[] = []
  private swing: number[] = []
  private lift: number[] = []
  private uv: number[] = []
  private colors: number[] = []
  private joints: number[] = []
  private weights: number[] = []
  private head: number
  private chest: number
  private random = randomSequence(9107)

  constructor(
    private skin: T.SkinnedMesh,
    private tint: T.Color,
  ) {
    this.head = skin.skeleton.bones.findIndex((bone) => bone.name === 'head')
    this.chest = skin.skeleton.bones.findIndex((bone) => bone.name === 'chest')
  }

  // A tapered, flattened tuft with a continuous strand texture around it.
  // Use a transported frame so curls do not flip when they reverse direction.
  lock(
    points: XYZ[],
    width: number,
    thickness = 0.48,
    shade = 1,
    drape: 'head' | 'shoulder' | 'pony' = 'head',
  ) {
    const path = new T.CatmullRomCurve3(points.map((pt) => new T.Vector3(...pt)))
    const steps = points.length * (width > 2 ? 4 : 2)
    const sides = width > 2 ? 9 : 5
    const frame = path.computeFrenetFrames(steps, false)
    const root = frame.tangents[0]!
    const axis = new T.Vector3(0, 0, 1).cross(root)
    const roll = Math.atan2(axis.dot(frame.binormals[0]!), axis.dot(frame.normals[0]!))
    const shift = this.random()
    const tone = (1.38 + 0.45 * this.random()) * shade
    const p = new T.Vector3()
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const center = path.getPointAt(t)
      const normal = frame.normals[i]!
      const up = frame.binormals[i]!
      const taper = 0.55 + 0.14 * shift
      const spread =
        (0.47 + 0.53 * smooth(t, 0, 0.18)) * (0.011 + 0.989 * (1 - smooth(t, taper, 1)) ** 0.72)
      const radius = width * spread
      const weight =
        drape === 'shoulder'
          ? smooth(center.y, 1388, 1539)
          : drape === 'pony'
            ? 1 - 0.65 * smooth(t, 0.21, 1)
            : 1
      const toneAt = tone * (0.67 + 0.33 * smooth(t, 0, 0.2)) * (1 - 0.17 * smooth(t, 0.83, 1))
      // The root and any ribbon or elastic are fixed. The lighter tips
      // trail a turn before coming back down. Keep the part of each lock
      // resting on the shoulder against the same patch of cloth.
      const pony = drape === 'pony'
      const mobility = pony
        ? smooth(t, 0.25, 1) ** 1.55
        : drape === 'shoulder'
          ? smooth(1489 - center.y, 0, 240) ** 1.4
          : 0
      const side = center.z < 0 ? -1 : 1
      const arc = mobility * (pony ? 61 : 16)
      const base = this.positions.length / 3
      for (let j = 0; j <= sides; j++) {
        const phi = (j / sides) * tau
        const angle = roll + 0.23 * Math.sin(3.4 * t + shift * 4)
        const a = Math.cos(phi) * radius
        const b = Math.sin(phi) * radius * thickness
        p.copy(center)
          .addScaledVector(normal, a * Math.cos(angle) - b * Math.sin(angle))
          .addScaledVector(up, a * Math.sin(angle) + b * Math.cos(angle))
        this.positions.push(p.x / 1680, p.y / 1680, p.z / 1680)
        this.swing.push((-side * arc) / 1680, 0, 0)
        this.lift.push(0, (arc * 0.25) / 1680, (side * arc * 0.17) / 1680)
        this.joints.push(this.head, this.chest, 0, 0)
        this.weights.push(weight, 1 - weight, 0, 0)
        this.uv.push(shift + (j / sides) * Math.max(1, Math.round(width / 5)), t)
        const value = toneAt * (0.76 + 0.24 * Math.abs(Math.sin(phi)))
        this.colors.push(value, value, value)
        if (i && j) {
          const here = base + j,
            prev = here - sides - 1
          this.indices.push(prev - 1, prev, here, prev - 1, here, here - 1)
        }
      }
    }
  }

  add() {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    geometry.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.joints, 4))
    geometry.setAttribute('skinWeight', new T.Float32BufferAttribute(this.weights, 4))
    geometry.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    geometry.setIndex(this.indices)
    geometry.computeVertexNormals()
    if (this.swing.some(Boolean)) {
      geometry.morphTargetsRelative = true
      geometry.morphAttributes.position = [this.swing, this.lift].map(
        (values) => new T.Float32BufferAttribute(values, 3),
      )
      // Update strand highlights along the arc as well as the silhouette.
      const normals = geometry.getAttribute('normal')
      geometry.morphAttributes.normal = geometry.morphAttributes.position.map((delta) => {
        const p = geometry.getAttribute('position').clone()
        const scratch = new T.BufferGeometry()
        for (let i = 0; i < p.count; i++)
          p.setXYZ(
            i,
            p.getX(i) + delta.getX(i),
            p.getY(i) + delta.getY(i),
            p.getZ(i) + delta.getZ(i),
          )
        scratch.setAttribute('position', p)
        scratch.setIndex(geometry.getIndex())
        scratch.computeVertexNormals()
        const n = scratch.getAttribute('normal')
        for (let i = 0; i < n.count; i++)
          n.setXYZ(
            i,
            n.getX(i) - normals.getX(i),
            n.getY(i) - normals.getY(i),
            n.getZ(i) - normals.getZ(i),
          )
        return n
      })
    }
    const map = fibres()
    const material = new T.MeshStandardMaterial({
      map,
      color: this.tint,
      roughness: 0.68,
      vertexColors: true,
      bumpMap: map,
      bumpScale: 0.00013,
    })
    const hair = new T.SkinnedMesh(geometry, material)
    hair.name = 'Hair'
    hair.castShadow = hair.receiveShadow = true
    hair.bind(this.skin.skeleton, this.skin.bindMatrix)
    hair.boundingSphere = new T.Sphere(new T.Vector3(0, 0.86, 0), 0.36)
    this.skin.parent!.add(hair)
  }
}
