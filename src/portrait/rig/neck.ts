import * as T from 'three'

// Local offsets in the same 1680 mm bind frame as sitter.py. Let the skull
// rotate about the atlanto-occipital joint below and behind the head anchor.
// Adjust translation after the local rotation, including in-between frames.
const pivot = new T.Vector3(0, -29, -19).divideScalar(1680)
const joint = new T.Vector3(0, 98, 21).divideScalar(1680)
export function positionHead(head: T.Bone) {
  head.position.copy(pivot).applyQuaternion(head.quaternion).negate().add(joint)
}

// The original mesh contains both the face and a blunt bob with its
// display base. Match that base to the shoulder loops in forms.reference,
// also in shadow passes. Retain the tips for the gallery cut and draw them
// back towards the nape for gathered styles.
export function fitNape(skin: T.SkinnedMesh, bob: boolean) {
  const p = skin.geometry.getAttribute('position')
  const normals = skin.geometry.getAttribute('normal')
  const radial = new T.Vector3()
  const normal = new T.Vector3()
  const smooth = T.MathUtils.smoothstep
  const lerp = T.MathUtils.lerp
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) * 1680
    const z = p.getZ(i) * 1680
    // All six expression channels occupy the untouched area at z >= 85.
    if (y > 1598 || z >= 85) continue
    const x = p.getX(i) * 1680
    const ax = Math.abs(x)
    // Separate the two lower tips from the neck by their distance from
    // the skull axis. Blend over the roots so adjacent triangles stay joined.
    let tail = 0
    if (bob) {
      const r = Math.hypot(x / 55, (z + 8) / 49)
      tail =
        smooth(r, 1.14, 1.31) *
        Math.max(smooth(y, 1402, 1410) * smooth(z, 11, 32), smooth(y, 1413, 1423))
    }
    const outside = smooth(ax, 58, 87) * (1 - smooth(z, 68, 83))
    const back = 1 - smooth(z, -82, -38)
    const gather = bob ? 0 : smooth(1598 - y, 0, 158) * Math.max(outside, back)
    const tip =
      tail *
      (1 - smooth(y, 1411, 1480)) *
      smooth(z, 8, 44) *
      smooth(ax, 21, 36) *
      (1 - smooth(z, 68, 83))
    const sx = x * (1 - 0.27 * gather) + (Math.sign(x) * 85 - x) * 0.34 * tip
    const sz = z - 0.59 * gather * Math.max(z + 45, 0) - (z - 28) * 0.22 * tip
    const jaw =
      smooth(y, 1436, 1455) *
      Math.max(smooth(z, 65, 83), smooth(z, 40, 70) * (1 - smooth(ax, 39, 60)))
    // Keep the folded-under ends of the original cut behind the jaw.
    // A slow release at the sides avoids a second contour under the ear.
    const cheek = smooth(ax, 38, 65) * (1 - smooth(z, 54, 80))
    const nape =
      (bob ? (1 - tail) * (1 - smooth(y, 1418, 1442)) : 1 - smooth(y, 1454 + 13 * cheek, 1525)) *
      (1 - jaw)
    const d = T.MathUtils.clamp(y - 1433, -64, 35)
    const center = -10 + 0.31 * d
    // The same horizontal sections and tangents as forms.reference.
    const flare = Math.max(-d, 0)
    const rise = Math.max(d, 0)
    let rx = 45.5 + 0.004 * flare ** 2 + 0.00018 * flare ** 3 + 0.0012 * rise ** 2
    let rz = 51.5 + 0.003 * d ** 2
    const a = Math.atan2(x / rx, (z - center) / rz)
    const side = Math.sin(a)
    const front = Math.cos(a)
    const offset = Math.abs(a) - (0.25 + 0.008 * (y - 1333))
    const sternum = 1.85 * Math.exp(-((offset / 0.23) ** 2))
    rx += sternum
    rz += sternum
    const tuck = smooth(y, 1377, 1405)
    p.setXYZ(
      i,
      lerp(sx, side * rx * tuck, nape) / 1680,
      (y + 10 * tip) / 1680,
      lerp(sz, center + front * rz * tuck, nape) / 1680,
    )
    const da = (-2 * Math.sign(a) * offset * sternum) / 0.23 ** 2
    const dy = -0.008 * Math.sign(a) * da
    const nx = rz * side - da * front
    const nz = rx * front + da * side
    const dx = 0.0024 * rise - 0.008 * flare - 0.00054 * flare ** 2
    radial.set(nx, -nx * side * (dx + dy) - nz * (0.31 + front * (0.006 * d + dy)), nz).normalize()
    normal.fromBufferAttribute(normals, i).lerp(radial, nape).normalize()
    normals.setXYZ(i, normal.x, normal.y, normal.z)
  }
}
