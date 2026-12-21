import {
  Bone,
  BufferGeometry,
  CatmullRomCurve3,
  Group,
  MathUtils,
  SkinnedMesh,
  Vector3,
} from 'three'
import type { LocationId } from '../types'

// Profiles every 80 mm along the cloth. X is the half width of the panel.
// Y/Z trace the lap and the underside, down to the shin. The tucked section
// runs just above the 440 mm seat and does not drop until it clears the edge.
const profile = (knots: number[][]) =>
  new CatmullRomCurve3(
    knots.map((k) => new Vector3().fromArray(k)),
    false,
    'catmullrom',
  )
const front = profile([
  [151, 646, 85],
  [173, 613, 123],
  [190, 600, 176],
  [193, 587, 221],
  [194, 572, 286],
  [195, 548, 348],
  [196, 505, 400],
  [197, 437, 429],
  [205, 357, 449],
  [210, 274, 465],
  [216, 193, 480],
  [225, 112, 498],
])
const back = profile([
  [151, 646, -155],
  [173, 559, -174],
  [190, 467, -150],
  [193, 442, -69],
  [194, 441, 20],
  [195, 441, 111],
  [196, 434, 194],
  [197, 379, 222],
  [205, 306, 214],
  [210, 233, 199],
  [216, 157, 173],
  [225, 81, 142],
])
const attrs = ['position', 'normal', 'skinIndex', 'skinWeight'] as const

function drape(base: BufferGeometry, hips: Bone, site: LocationId, trim: boolean) {
  const cloth = base.clone()
  const p = cloth.getAttribute('position'),
    uv = cloth.getAttribute('uv')
  const index = cloth.getAttribute('skinIndex'),
    weights = cloth.getAttribute('skinWeight')
  const inverse = hips.quaternion.clone().invert()
  const point = new Vector3(),
    top = new Vector3(),
    bottom = new Vector3()
  const desired = new Vector3()
  for (let i = 0; i < p.count; i++) {
    point.fromBufferAttribute(p, i)
    const d = 970 - point.y * 1680
    if (d <= 0) continue
    const angle = 2 * Math.PI * (uv.getX(i) - 0.5)
    const side = Math.sin(angle),
      face = Math.cos(angle)
    const t = d / 880
    front.getPoint(t, top)
    back.getPoint(t, bottom)
    const span = MathUtils.smoothstep(d, 0, 420)
    const swing = MathUtils.smoothstep(d, 260, 720)
    const pleat =
      site === 'book-aisle'
        ? Math.sin(22 * angle + 0.4 * span) + 0.45 * Math.sin(44 * angle)
        : Math.sin(14 * angle + span) + 0.32 * Math.sin(29 * angle)
    const fold = (trim ? 1.8 : 0) + (2 + 8 * span) * pleat
    const drop = 1 - MathUtils.smoothstep(d, 420, 605)
    const bias = face * 0.5 + 0.5
    desired.lerpVectors(bottom, top, bias)
    desired.x = (desired.x + fold) * side + 37 * span + 14 * swing
    desired.y += face * fold * drop - Math.max(0, face) * span * drop * 6 * Math.cos(6 * angle)
    // The short pleats open just above the stocking when the swivel
    // chair turns and one knee rises a few millimetres.
    if (site === 'book-aisle' && face > 0) desired.y += 4 * face * MathUtils.smoothstep(d, 150, 220)
    desired.z += face * fold * (1 - drop) + side * swing * 46
    if (desired.z < 180) desired.y = Math.max(440, desired.y)
    if (d > 275 && face < 0)
      desired.y = Math.max(440 - 530 * MathUtils.smoothstep(desired.z, 170, 210), desired.y)
    desired
      .multiplyScalar(1 / 1680)
      .sub(hips.position)
      .applyQuaternion(inverse)
    desired.y += 862 / 1680
    desired.z -= 21 / 1680
    point.lerp(desired, MathUtils.smoothstep(d, 0, 60))
    p.setXYZ(i, point.x, point.y, point.z)
    index.setXYZW(i, 0, 0, 0, 0)
    weights.setXYZW(i, 1, 0, 0, 0)
  }
  cloth.computeVertexNormals()
  return cloth
}

// Retain the original buffers and materials, including their fabric UVs. A
// camera cut changes the seated drape, never a frame of an expression take.
export class SeatDrape {
  private panels: { geometry: BufferGeometry; upright: BufferGeometry; seated: BufferGeometry }[] =
    []
  private active = false
  constructor(
    private model: Group,
    private site: LocationId,
  ) {}
  apply(sitting: boolean, hips: Bone) {
    if (sitting === this.active) return
    if (!this.panels.length) {
      this.model.traverse((node) => {
        if (!(node instanceof SkinnedMesh) || !(node.name === 'skirt' || node.name === 'hemTape'))
          return
        const geometry = node.geometry
        this.panels.push({
          geometry,
          upright: geometry.clone(),
          seated: drape(geometry, hips, this.site, node.name === 'hemTape'),
        })
      })
    }
    for (const { geometry, upright, seated } of this.panels) {
      const source = sitting ? seated : upright
      for (const key of attrs) {
        const target = geometry.getAttribute(key)
        target.array.set(source.getAttribute(key).array)
        target.needsUpdate = true
      }
    }
    this.active = sitting
  }
}
