import * as T from 'three'
import { instances, mesh, randomSequence, tau } from '../common'
import { box, finish, grain, matte, rod } from '../field'
import { elkClearing, meadowElk } from '../wildlife/elk'
import { evergreens, rail, terrain, type Tree } from '../terrain'

/** The Grand Prismatic overlook stands above the basin. The uphill
 * footpath winds away between the pines on the other side of the ridge. */
export function overlook(scene: T.Scene) {
  const rng = randomSequence(9501)
  const ground = 80.37
  const slope = (x: number, z: number) => {
    const radius = Math.hypot(x - 8, z + 157)
    const rim = T.MathUtils.smoothstep(radius, 93, 172)
    const edge = T.MathUtils.smoothstep(Math.abs(x), 6, 89)
    const shoulder = Math.max(0, ground - 1.98 * Math.max(0, -z - 0.22) - 0.57 * Math.abs(x) * edge)
    const hills = T.MathUtils.smoothstep(z, 6, 81) + 0.81 * edge
    const distant = T.MathUtils.smoothstep(radius, 302, 803)
    const clearing = 1 - T.MathUtils.smoothstep(Math.hypot((x - 8.5) * 1.05, z - 35), 3, 9)
    return (
      clearing * 0.38 -
      0.43 +
      shoulder +
      hills *
        rim *
        (11 + 7 * Math.sin(z * 0.09 + x * 0.051) + 2 * Math.cos(x * 0.26) * Math.sin(z * 0.27)) +
      distant *
        (121 + 41 * Math.cos(x * 0.016) + 36 * Math.sin(z * 0.023) + 7 * Math.sin((z - x) * 0.15))
    )
  }
  const trail = (z: number) => 5.45 * Math.sin((z - 4) * 0.086)
  terrain(scene, 957, grain(0xffffff, 1, 1), slope, (c, x, a, z) => {
    const meadow = Math.cos(x * 1.39 + z * 0.75) + Math.sin(z * 1.5 - x * 0.39)
    c.set(
      z > 0 && Math.abs(x - trail(z)) < 1.52
        ? 0xbe9d79
        : z > 26 && meadow < 1.21
          ? 0x717541
          : z > -41
            ? 0x84744c
            : a > 68
              ? 0x445443
              : 0x6b7641,
    )
    c.multiplyScalar(0.69 + 0.47 * rng())
  })
  const trees: Tree[] = []
  for (let i = 0; i < 790; i++) {
    const x = (rng() - 0.5) * 198,
      z = rng() * 141 - 6
    if ((Math.abs(x) < 8 && z < 8) || Math.abs(x - trail(z)) < 2.48 || Math.hypot(x, z) < 12)
      continue
    if (elkClearing(x, z) || (z < 46 && x > 0 && Math.abs(x - 0.238 * z) < 2.55 + 0.105 * z))
      continue
    trees.push({ x, y: slope(x, z) - 0.45, z, h: 6.3 + rng() * 10.1 })
  }
  for (let i = 0; i < 61; i++) {
    const cx = (rng() - 0.5) * 852,
      cz = rng() * 496 - 489
    for (let j = 0; j < 32; j++) {
      const angle = rng() * tau,
        radius = rng() ** 0.73 * 66
      const x = cx + Math.cos(angle) * radius,
        z = cz + Math.sin(angle) * radius
      if (Math.hypot(x, z + 157) < 126 || z > 6 || (Math.abs(x) < 93 && z > -290)) continue
      trees.push({ x, y: slope(x, z) - 0.57, z, h: 6 + rng() * 13 })
    }
  }
  evergreens(scene, trees, 939, 0x27442c)
  // Timber overlook, ramp and bench at the top of the approach.
  const deck = new T.Group()
  const wood = grain(0x9a7046, 3, 0.78),
    dark = matte(0x503926)
  for (let i = 0; i < 35; i++) {
    box(deck, wood, [12, 0.15, 0.167], [0, ground - 0.075, i * 0.173 - 0.52])
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++)
      box(deck, dark, [0.18, 0.68, 5.9], [side * (0.67 + i * 1.64), ground - 0.44, 2.42])
    rail(
      deck,
      [
        [side * 1.5, ground, 5.38],
        [side * 5.91, ground, 5.38],
        [side * 5.91, ground, -0.38],
      ],
      wood,
      0.95,
    )
  }
  rail(
    deck,
    [
      [-5.91, ground, -0.38],
      [5.91, ground, -0.38],
    ],
    wood,
    0.95,
    1.72,
  )
  for (let i = 0; i < 3; i++)
    box(deck, wood, [3, 0.21, 0.37], [0, ground - 0.24 - i * 0.129, 5.55 + i * 0.37])
  for (let i = 0; i < 3; i++) {
    box(deck, wood, [2.41, 0.091, 0.167], [-4.04, ground + 0.43, 4.31 + 0.172 * i])
    box(deck, wood, [2.41, 0.144, 0.061], [-4.04, ground + 0.64 + i * 0.15, 4.79])
  }
  for (const x of [-4.95, -3.14]) {
    box(deck, dark, [0.16, 0.46, 0.44], [x, ground + 0.22, 4.49])
    box(deck, dark, [0.12, 0.86, 0.079], [x, ground + 0.5, 4.86])
  }
  for (let i = 0; i < 94; i++) {
    const x = (rng() - 0.5) * 83,
      z = 7 + rng() * 44
    if (Math.abs(x - trail(z)) < 2.8) continue
    const y = slope(x, z)
    rod(deck, wood, [x, y, z], [x + rng() * 2.4 - 1.2, y + 0.08, z + 0.93], 0.045 + rng() * 0.11)
  }
  finish(deck)
  scene.add(deck)
  // Low clumps reach into the opening beside the trail.
  const blades = new T.ConeGeometry(0.022, 1, 4)
  blades.translate(0, 0.48, 0)
  const tufts: [number, number, number][] = []
  for (let i = 0; i < 1250; i++) {
    const z = 29 + rng() * 17,
      x = 2 + rng() * 13
    if (Math.abs(x - trail(z)) < 1.73) continue
    tufts.push([x, slope(x, z), z])
  }
  instances(scene, blades, matte(0xffffff), tufts.length * 9, (obj, c, i) => {
    const p = tufts[Math.floor(i / 9)]!
    obj.position.set(p[0] + rng() * 0.17, p[1] - 0.053, p[2] + rng() * 0.17)
    obj.rotation.set(rng() * 0.98 - 0.49, tau * rng(), rng() * 1.43 - 0.715)
    obj.scale.y = 0.11 + 0.19 * rng()
    c.set(i % 5 ? 0x839343 : 0xc9bd67).multiplyScalar(0.52 + rng() * 0.74)
  })
  const grass = matte(0xc0a466)
  const clump = new T.ConeGeometry(0.67, 1, 6)
  instances(scene, clump, grass, 2104, (obj, c, i) => {
    let z = 6.7 + rng() * 20
    let x = trail(z) + (i % 2 ? 1 : -1) * (1.67 + rng() ** 1.7 * 23)
    const h = 0.067 + rng() * 0.28
    obj.position.set(x, slope(x, z) + h * 0.24, z)
    obj.rotation.set((rng() - 0.5) * 1.34, tau * rng(), (rng() - 0.5) * 1.26)
    obj.scale.set(0.012 + rng() * 0.06, h, 0.027)
    c.set(i % 4 === 0 ? 0x6d803e : 0xece6a8).multiplyScalar(0.38 + rng() * 0.85)
  })
  // The river meanders below the overlook, around the lower geothermal flats.
  const path = new T.CatmullRomCurve3(
    [
      [-304, -243],
      [-159, -292],
      [-79, -281],
      [48, -267],
      [120, -290],
      [223, -318],
      [311, -424],
    ].map(([x, z]) => new T.Vector3(x, 0, z)),
  )
  const surface = new T.PlaneGeometry(1, 1, 90, 1).rotateX(-Math.PI / 2)
  const p = surface.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const t = p.getX(i) + 0.5
    const v = path.getPointAt(t)
    const d = path.getTangentAt(t)
    const w = p.getZ(i) * (18 + 9 * Math.sin(t * 44))
    p.setXYZ(i, v.x - d.z * w, 0.086, v.z + d.x * w)
  }
  surface.computeVertexNormals()
  mesh(scene, surface, matte(0x338997, 0.34), [0, 0, 0])
  return meadowElk(scene, slope)
}
