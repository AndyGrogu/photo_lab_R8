import * as T from 'three'
import {
  instances,
  leafMaterial,
  leafShape,
  paint,
  randomSequence,
  surface,
  tau,
  type XYZ,
} from '../sets/common'
import { box, finish, matte, rod } from '../sets/field'
import { contacts, shade } from '../sets/surfaces'
import { bark, canopy, horizon, limb } from './outdoors'
import { accent, cutaway, light, plane } from './stage'

// The face, fruit, second row of branches and distant trees occupy four
// different optical planes. None of the highlights are painted on the sky.
const nearApple: XYZ = [0.395, 1.496, -3.67]

function appleShape(segments: number) {
  const shape = new T.SphereGeometry(1, segments, Math.round(segments * 0.65))
  const p = shape.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const z = p.getZ(i)
    const lobe = Math.cos(5 * Math.atan2(z, x) + y * 0.17)
    const w = 1 + 0.13 * y + 0.021 * lobe * y ** 2
    const dimple = Math.sign(y) * (y > 0 ? 0.285 : 0.17) * y ** 20
    p.setXYZ(i, x * w, y * 0.96 - dimple + 0.026 * y ** 3 * lobe * (1 - y ** 18), z * w)
  }
  shape.computeVertexNormals()
  return shape
}

function skin() {
  const map = paint(512, 256, (c) => {
    const r = randomSequence(584)
    const colour = c.createLinearGradient(0, 0, 0, 256)
    for (const [stop, value] of [
      [0, '#72561b'],
      [0.12, '#c0d246'],
      [0.27, '#bfe746'],
      [0.62, '#77ac29'],
      [0.9, '#b4cc59'],
      [1, '#786326'],
    ] as const)
      colour.addColorStop(stop, value)
    c.fillStyle = colour
    c.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 4200; i++) {
      c.fillStyle = i % 5 ? '#fff6ba68' : '#803c3442'
      c.beginPath()
      c.ellipse(r() * 512, r() * 256, r() * 1.22 + 0.26, 0.19 + r() * 0.52, 0, 0, tau)
      c.fill()
    }
  })
  return new T.MeshStandardMaterial({ map, roughness: 0.34, bumpMap: map, bumpScale: 0.00025 })
}

function harvest(scene: T.Scene, material: T.Material) {
  const basket = new T.Group()
  scene.add(basket)
  basket.position.set(-0.83, 0, -4.26)
  basket.rotation.y = 0.27
  const cedar = matte(0xb68550)
  const bronze = matte(0x523326)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1])
      box(basket, cedar, [0.024, 0.287, 0.028], [s * 0.268, 0.143, t * 0.171])
    for (let i = 0; i < 4; i++) {
      const y = 0.032 + i * 0.071
      box(basket, cedar, [0.592, 0.061, 0.014], [0, y, s * 0.195])
      box(basket, cedar, [0.014, 0.061, 0.374], [0.287 * s, y, 0])
      for (const t of [-1, 1]) box(basket, bronze, [0.006, 0.006, 0.003], [0.268 * t, y, s * 0.202])
    }
  }
  box(basket, bronze, [0.53, 0.2, 0.356], [0, 0.118, 0])
  finish(basket)
  const r = randomSequence(3268)
  const pile = instances(basket, appleShape(13), material, 24, (o, c, i) => {
    const top = i >= 15
    const row = top ? i - 15 : i
    o.position.set(
      ((row % 5) - 2) * 0.099 + (top ? 0.021 : 0),
      (top ? 0.314 : 0.244) + r() * 0.014,
      (Math.floor(row / 5) - (top ? 0.5 : 1)) * 0.103,
    )
    o.scale.setScalar(0.043 + r() * 0.006)
    o.rotation.set(r() * 1.95, r() * tau, r() * 1.46)
    c.setRGB(0.6 + 0.5 * r(), 0.62 + 0.33 * r(), 0.78)
  })
  pile.castShadow = pile.receiveShadow = true
  contacts(scene, [[-0.83, 0.002, -4.26]], 1.28, 0.94, 0.61)
}

/** A live, curved twig supports the nearest fruit. The branch tips and
 * individual leaves remain readable when focusing past the sitter. */
function bough(scene: T.Scene, wood: T.Material, fruit: T.Material) {
  const r = randomSequence(462)
  const tree = new T.Group()
  scene.add(tree)
  const twig = matte(0x604328)
  const shoots: T.Vector3[] = []
  const fruiting: XYZ[] = [nearApple]
  limb(
    tree,
    wood,
    [
      [1.83, -0.05, -3.79],
      [1.67, 0.86, -3.7],
      [1.72, 1.59, -3.68],
      [1.93, 2.42, -3.78],
      [1.52, 3.39, -4.02],
    ],
    0.184,
    0.059,
    20,
    11,
  )
  limb(
    tree,
    wood,
    [
      [-1.78, -0.05, -5.73],
      [-1.96, 0.94, -5.84],
      [-2.04, 1.4, -5.86],
      [-2.18, 2.49, -5.76],
      [-2.12, 3.58, -5.44],
    ],
    0.157,
    0.051,
    18,
    10,
  )
  const [x, y, z] = nearApple
  const tips: XYZ[][] = [
    [
      [1.68, 1.28, -3.71],
      [1.12, 1.77, -3.8],
      [0.69, 1.72, -3.77],
      [0.51, 1.62, -3.74],
      [x + 0.014, y + 0.061, z - 0.006],
    ],
    [
      [1.87, 2.35, -3.78],
      [1.23, 2.21, -3.98],
      [0.81, 2.15, -4.08],
      [0.36, 2.03, -4.25],
    ],
    [
      [1.85, 2.11, -3.77],
      [1.21, 2.49, -3.26],
      [0.79, 2.33, -2.88],
      [0.55, 2.22, -2.69],
    ],
    [
      [1.73, 1.69, -3.7],
      [1.5, 1.82, -3.24],
      [1.23, 1.63, -2.76],
      [1.14, 1.39, -2.51],
    ],
    [
      [1.68, 1.16, -3.72],
      [1.57, 1.51, -4.57],
      [1.36, 1.47, -5.06],
      [1.23, 1.31, -5.3],
    ],
    [
      [-2.04, 1.4, -5.86],
      [-1.51, 1.99, -5.47],
      [-1.12, 2.05, -5.16],
      [-0.69, 2.12, -4.98],
    ],
    [
      [-2.04, 1.4, -5.86],
      [-1.57, 2.26, -5.73],
      [-1.01, 2.14, -5.67],
      [-0.61, 1.98, -5.57],
    ],
  ]
  for (const points of tips) {
    const stem = limb(tree, wood, points, 0.045, 0.0034, 14)
    for (let j = 0; j < 15; j++) {
      const base = stem.getPointAt(0.27 + 0.046 * j)
      const to = base
        .clone()
        .add(new T.Vector3(r() - 0.4, r() - 0.39, r() - 0.5).multiplyScalar(0.31))
      const end = limb(
        tree,
        twig,
        [
          base.toArray(),
          base
            .clone()
            .lerp(to, 0.63)
            .add(new T.Vector3(0, 0.033, 0))
            .toArray(),
          to.toArray(),
        ],
        0.0036,
        0.001,
        4,
        5,
      )
      for (let k = 0; k < 3; k++) shoots.push(end.getPoint(0.3 + k * 0.34))
      if (Math.abs(to.x) > 0.67 && r() < 0.142)
        fruiting.push([to.x - 0.014, to.y - 0.061, to.z + 0.006])
    }
  }
  for (const [ax, ay, az] of fruiting) {
    rod(tree, twig, [ax, ay + 0.026, az], [ax + 0.014, ay + 0.061, az - 0.006], 0.0019)
    shoots.push(new T.Vector3(ax + 0.008, ay + 0.051, az - 0.004))
  }
  finish(tree)
  const apples = instances(tree, appleShape(32), fruit, fruiting.length, (o, c, i) => {
    o.position.set(...fruiting[i]!)
    o.scale.setScalar(i === 0 ? 0.046 : 0.042 + r() * 0.006)
    o.rotation.y = r() * tau
    c.setScalar(i === 0 ? 1.02 : 0.57 + r() * 0.32)
  })
  apples.castShadow = apples.receiveShadow = true
  const leaf = leafMaterial()
  leaf.emissive.set(0x0f1a09)
  const foliage = instances(tree, leafShape(3, 7), leaf, shoots.length * 2, (o, c, i) => {
    o.position.copy(shoots[Math.floor(i / 2)]!)
    o.rotation.set((r() - 0.48) * 1.72, (r() - 0.51) * 2.53, (i % 2 ? 1 : -1) * (0.66 + r() * 1.68))
    o.scale.set(0.036 + r() * 0.037, 0.071 + r() * 0.079, 0.077 + r() * 0.052)
    c.setHSL(0.221 + r() * 0.085, 0.55 + r() * 0.22, 0.039 + r() * 0.153)
  })
  foliage.castShadow = foliage.receiveShadow = true
  cutaway(scene, tree, 46, 146)
}

/** Stagger the rows so a high viewpoint reveals a winding path, while a
 * lower lens sees lit gaps through several layers of the same trees. */
function rows(scene: T.Scene, wood: T.Material) {
  const r = randomSequence(5831)
  const forest = new T.Group()
  scene.add(forest)
  const crowns: T.Vector3[] = []
  const bases: XYZ[] = []
  const ends: T.Vector3[] = []
  for (let row = 0; row < 5; row++) {
    for (let i = -4; i <= 4; i++) {
      const z = -7.57 - row * 3.4 + r() * 1.13
      const x = i * 3.3 + (row === 0 && i === 0 ? 1.78 : 0.86) + r()
      const lean = r() * 0.73 - 0.41
      const height = 2.47 + r() * 1.69
      const start: XYZ = [x + lean, 1.27 + 0.34 * Math.sin(i + row * 2.1), z + 0.07]
      bases.push([x, 0.002, z])
      limb(
        forest,
        wood,
        [[x, 0, z], start, [x, 2.24, z - 0.13], [x + lean, height, z - 0.38]],
        0.088 + r() * 0.103,
        0.039,
        8,
        6,
      )
      for (let j = 0; j < 7; j++) {
        const angle = (j * tau) / 7 + r() * 0.57
        const tip: XYZ = [x + 1.61 * Math.cos(angle), 1.38 + r() * 2.51, z + 1.41 * Math.sin(angle)]
        limb(
          forest,
          wood,
          [
            start,
            [x + 0.76 * Math.cos(angle), tip[1] * 0.66 + 0.87, z + 0.67 * Math.sin(angle)],
            tip,
          ],
          0.046,
          0.006,
          5,
          5,
        )
        crowns.push(new T.Vector3(...tip))
        if (row < 2) ends.push(new T.Vector3(...tip))
      }
      crowns.push(new T.Vector3(x + lean, height, z - 0.38))
    }
  }
  finish(forest)
  contacts(scene, bases, 2.4, 2.7, 0.56)
  canopy(
    scene,
    crowns,
    5,
    1.59,
    (c, r, y) => {
      c.setHSL(0.233 + 0.136 * r(), 0.44 + r() * 0.28, 0.014 + 0.061 * r() + 0.022 * y)
    },
    755,
  )
  const leaves = instances(
    scene,
    leafShape(2, 5),
    new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.35 }),
    ends.length * 28,
    (o, c, i) => {
      o.position.copy(ends[i % ends.length]!)
      o.position.x += (r() - 0.5) * 1.59
      o.position.y += (r() - 0.5) * 1.12
      o.position.z += r() * 1.43
      o.rotation.set(r() * tau, r() * tau, r() * tau)
      o.scale.set(0.025 + r() * 0.045, 0.055 + r() * 0.084, 0.11)
      c.setHSL(0.204 + 0.115 * r(), 0.49 + r() * 0.28, 0.049 + r() * 0.131)
      if (r() > 0.87) c.setRGB(0.72, 0.93, 0.45).multiplyScalar(0.84 + 3.4 * r())
    },
  )
  leaves.castShadow = leaves.receiveShadow = true
  leaves.raycast = () => {}
  // Leaves at the sunlit edges of the nearest canopy sit well forward of
  // the darker crowns. Their small specular spots open up as the lens opens.
  const lightTips = [
    [-1.63, 1.8, -6.62],
    [-0.63, 1.51, -7.45],
    [0.21, 1.86, -6.94],
    [0.76, 1.52, -6.31],
    [1.42, 1.06, -7.17],
  ] as const
  const patches = instances(
    scene,
    leafShape(2, 5),
    leafMaterial(),
    lightTips.length * 94,
    (o, c, i) => {
      const tip = lightTips[i % lightTips.length]!
      o.position.set(
        tip[0] + (r() - 0.5) * 0.92,
        tip[1] + (r() - 0.5) * 0.72,
        tip[2] + (r() - 0.5) * 0.79,
      )
      o.scale.set(0.026 + r() * 0.049, 0.054 + r() * 0.069, 0.075)
      o.rotation.set(r() * tau, r() * tau, r() * tau)
      c.setHSL(0.194 + 0.072 * r(), 0.51 + r() * 0.28, 0.045 + r() * 0.201)
      if (r() > 0.79) c.setRGB(0.87, 1, 0.52).multiplyScalar(0.61 + r() * 2.83)
    },
  )
  patches.raycast = () => {}
}

function undergrowth(scene: T.Scene) {
  const r = randomSequence(168)
  const bushes = Array.from(
    { length: 88 },
    (_, i) =>
      new T.Vector3((r() - 0.5) * 17, 0.26 + r() * 0.26, -6.7 - (i % 5) * 1.42 - r() * 1.53),
  )
  canopy(
    scene,
    bushes,
    4,
    0.92,
    (c, r, y) => {
      c.setHSL(0.218 + 0.16 * r(), 0.44 + 0.41 * r(), 0.022 + r() * 0.064 + y * 0.04)
    },
    478,
  )
  const blade = leafShape(1, 3)
  shade(blade, (_, y) => 0.13 + y * 0.84)
  const clumps = Array.from({ length: 2660 }, (_, i) => {
    if (i >= 1900) {
      const d = -1.73 - r() * 7.64
      const x = (i % 2 ? 1 : -1) * (1.33 + r() * 5.04) + Math.sin(d * 0.72)
      return { x, d }
    }
    const d = r() * 8.4 - 2.18
    const x = (i % 2 ? 1 : -1) * (0.45 + r() ** 1.36 * 3.82) + Math.sin(d * 0.9) * 0.16
    return { x, d }
  })
  const grass = instances(
    scene,
    blade,
    new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true, roughness: 0.8 }),
    clumps.length * 5,
    (o, c, i) => {
      const { x, d } = clumps[i % clumps.length]!
      o.position.set(x + 0.05 * r(), -0.003, -3.64 - d + 0.06 * r())
      o.rotation.set(r() * 1.25 - 0.42, r() * tau, r() * 1.6 - 0.8)
      const h = (0.041 + 0.17 * r()) * Math.min(1, Math.abs(x) * 1.46)
      o.scale.set(0.004 + r() * 0.017, h, h * 1.33)
      c.setHSL(0.185 + 0.143 * r(), 0.48 + r() * 0.37, 0.022 + r() * 0.136)
    },
  )
  grass.receiveShadow = true
  grass.raycast = () => {}
}

/** The far end of the picking lane is a separate planting, with low fruit,
 * trestle ladder and slatted field boxes on the edge of the path. */
function pickingLane(scene: T.Scene, wood: T.Material, apple: T.Material) {
  const r = randomSequence(155)
  const trees = new T.Group()
  const leaves: T.Vector3[] = [],
    fruit: XYZ[] = [],
    feet: XYZ[] = []
  const cedar = matte(0xba8953),
    heartwood = matte(0x805737)
  for (let i = 0; i < 28; i++) {
    const x = i < 18 ? ((i % 9) - 4) * 3.42 + r() - 0.51 : (i % 2 ? 1 : -1) * (7.64 + 2.23 * r())
    const z = i < 18 ? 5.24 + 4.69 * Math.floor(i / 9) + 1.76 * r() : -4.39 + (i - 18) * 1.03
    const offset = 0.47 * (r() - 0.5)
    const base: XYZ = [x + offset, 1.31, z + 0.079]
    limb(
      trees,
      wood,
      [[x, 0, z], base, [x, 2.58, z], [x + 0.47, 3.71, z - 0.36]],
      0.139,
      0.027,
      9,
      7,
    )
    feet.push([x, 0.003, z])
    for (let j = 0; j < 8; j++) {
      const a = j * 2.4 + 0.36 * r()
      const tip: XYZ = [x + 1.37 * Math.cos(a), 1.57 + 1.77 * r(), z + 1.4 * Math.sin(a)]
      limb(
        trees,
        wood,
        [base, [x + 0.71 * Math.cos(a), 1.79, z + 0.66 * Math.sin(a)], tip],
        0.045,
        0.007,
        6,
        5,
      )
      leaves.push(new T.Vector3(...tip))
      if (i >= 9 && i < 18) continue
      const [ax, ay, az] = tip
      rod(trees, heartwood, tip, [ax, ay - 0.187, az], 0.005, 4)
      fruit.push([ax, ay - 0.217, az])
    }
    leaves.push(new T.Vector3(x, 3.75, z), new T.Vector3(x, 0.49, z))
    for (let j = 0; j < 4; j++) {
      const dx = i < 18 ? x : x + Math.sign(x) * 4
      const dz = i < 18 ? z + 5 : z
      leaves.push(new T.Vector3(dx + 2 * r() - 1, j * 1.16 + 0.41, dz + 2 * r() - 1))
    }
  }
  const top: XYZ = [2.21, 2.11, 4.29]
  for (const s of [-1, 1]) {
    const x = top[0] + 0.307 * s
    const rail = [x, top[1], top[2]] as XYZ
    for (const side of [-1, 1]) rod(trees, cedar, [x, 0, top[2] + 0.61 * side], rail, 0.043, 6)
    feet.push([x, 0.003, top[2] - 0.61], [x, 0.003, top[2] + 0.61])
  }
  for (let j = 1; j <= 7; j++)
    box(trees, cedar, [0.667, 0.042, 0.109], [top[0], 0.299 * j, top[2] - 0.61 + j * 0.087])
  for (const [x, y, z] of [
    [-0.94, 0, 4.4],
    [-1.84, 0, 4.36],
    [-1.84, 0.39, 4.36],
  ] as const) {
    for (const s of [-1, 1]) {
      for (const t of [-1, 1])
        box(trees, heartwood, [0.049, 0.39, 0.049], [x + s * 0.351, y + 0.198, z + t * 0.214])
      for (let j = 0; j < 4; j++) {
        box(trees, cedar, [0.76, 0.077, 0.025], [x, y + 0.053 + j * 0.096, z + s * 0.245])
        box(trees, cedar, [0.024, 0.077, 0.49], [x + s * 0.38, y + 0.053 + j * 0.096, z])
      }
    }
    if (x < -1.5 && y === 0) continue
    for (let n = 0; n < 32; n++)
      fruit.push([
        x - 0.302 + (n % 7) * 0.099,
        y + 0.364 + 0.06 * r(),
        z - 0.182 + Math.floor(n / 7) * 0.087,
      ])
  }
  finish(trees)
  scene.add(trees)
  contacts(scene, feet, 1.96, 1.85, 0.56)
  contacts(scene, [[-1.39, 0.003, 4.38]], 2.41, 1.25, 0.74)
  for (let i = 0; i < 69; i++) {
    const side = i % 2 ? 1 : -1
    leaves.push(new T.Vector3(side * (10.9 + r() * 4.8), r() * 1.74, -7.92 + r() * 13.4))
  }
  canopy(
    scene,
    leaves,
    8,
    1.47,
    (c, r, h) => c.setHSL(0.196 + r() * 0.117, 0.5 + 0.3 * r(), 0.04 + r() * 0.128 + h * 0.061),
    7772,
  )
  const crop = instances(scene, appleShape(12), apple, fruit.length, (o, c, i) => {
    o.position.set(...fruit[i]!)
    o.scale.setScalar(0.039 + 0.011 * r())
    c.setScalar(0.58 + 0.49 * r())
  })
  crop.receiveShadow = true
}

export async function orchard(scene: T.Scene) {
  const [wood, ground] = await Promise.all([bark(0x846044), surface('forest_floor', 18, 19)])
  const fruit = skin()
  scene.fog = new T.FogExp2(0x7fa384, 0.013)
  horizon(scene, 0x91c7e3, 0xf1ffcd, 0.16)
  light(scene, [2.61, 4.86, -5.52], 0xfff8d4, 4.6, 0xd5ebff, 0xf2ddce, 1.19)
  accent(scene, [-2, 2.55, 4.83], 0xfff8f1, 2.37)
  accent(scene, [1.5, 0.24, 3.47], 0xe6faff, 0.47)
  const earth = new T.MeshStandardMaterial({
    map: ground,
    color: 0x284b26,
    bumpMap: ground,
    bumpScale: 0.012,
  })
  plane(scene, earth, 40, 44, [0, 0, -10])
  rows(scene, wood)
  undergrowth(scene)
  bough(scene, wood, fruit)
  harvest(scene, fruit)
  pickingLane(scene, wood, fruit)
}
