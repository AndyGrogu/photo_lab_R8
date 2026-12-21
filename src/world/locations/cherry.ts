import * as T from 'three'
import { petal as petalMark } from '../../portrait/scene/alignment'
import { instances, leafShape, paint, randomSequence, tau, type XYZ } from '../sets/common'
import { column, finish, matte, rod } from '../sets/field'
import { contacts } from '../sets/surfaces'
import { bark, canopy, garden, hills, horizon, lake, limb } from './outdoors'
import { accent, cutaway, light } from './stage'

/** Each five-petalled blossom has its own relief, veins and centre. The notch
 * in each petal is part of the outline and survives a sideways view. */
function flower() {
  const shape = new T.CircleGeometry(1, 40)
  const p = shape.getAttribute('position')
  for (let i = 1; i < p.count; i++) {
    const a = (tau * (i - 1)) / 40
    const fold = 1 - Math.abs(Math.sin(a * 2.5))
    const notch = 1 - Math.abs(Math.cos(a * 2.5))
    const radius = 1 - 0.56 * fold ** 4 - 0.104 * notch ** 7
    p.setXYZ(
      i,
      Math.cos(a) * radius,
      Math.sin(a) * radius,
      0.249 + 0.171 * fold + 0.077 * Math.sin(3 * a),
    )
  }
  shape.computeVertexNormals()
  const texture = paint(192, 192, (c) => {
    const r = randomSequence(84)
    const g = c.createRadialGradient(96, 96, 0, 96, 96, 97)
    g.addColorStop(0, '#dc6982')
    g.addColorStop(0.12, '#db5669')
    g.addColorStop(0.34, '#eca3b1')
    g.addColorStop(0.78, '#ffebe8')
    g.addColorStop(1, '#fff1f6')
    c.fillStyle = g
    c.fillRect(0, 0, 192, 192)
    for (let i = 0; i < 149; i++) {
      const a = r() * tau
      c.strokeStyle = i % 3 ? '#ffe8f319' : '#a5385224'
      c.lineWidth = 0.34 + r() * 1.23
      c.beginPath()
      c.moveTo(96 + 15 * Math.cos(a), 96 + 15 * Math.sin(a))
      c.lineTo(96 + 105 * Math.cos(a), 96 + 105 * Math.sin(a))
      c.stroke()
    }
    for (let i = 0; i < 23; i++) {
      const a = (tau * i) / 23
      const w = 13 + r() * 17
      const x = 96 + w * Math.cos(a),
        y = 96 + w * Math.sin(a)
      c.beginPath()
      c.moveTo(96, 96)
      c.quadraticCurveTo(96 + 9 * Math.cos(a + 0.21), 96 + 9 * Math.sin(a + 0.21), x, y)
      c.strokeStyle = '#f6cdac'
      c.lineWidth = 1.8
      c.stroke()
      c.fillStyle = i % 3 ? '#ffeab0' : '#ffb72b'
      c.beginPath()
      c.ellipse(x, y, 3.3, 2.1, a, 0, tau)
      c.fill()
    }
  })
  const material = new T.MeshStandardMaterial({
    map: texture,
    side: T.DoubleSide,
    roughness: 0.78,
    emissive: 0x4f3032,
  })
  return { shape, material }
}

function loosePetal() {
  const shape = new T.CircleGeometry(1, 16)
  const p = shape.getAttribute('position')
  for (let i = 1; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i)
    p.setXYZ(
      i,
      x * (0.91 + 0.37 * y),
      y - 0.267 * Math.max(0, y) ** 18,
      0.381 * x * x - 0.119 * y * y,
    )
  }
  shape.computeVertexNormals()
  return shape
}

function crown(scene: T.Scene, wood: T.Material) {
  const r = randomSequence(581)
  const tree = new T.Group()
  scene.add(tree)
  const rear: T.Vector3[] = []
  const flowers: T.Vector3[] = []
  const bark = matte(0x684335)
  const shoots = matte(0x925735)
  const bases: XYZ[] = []
  const trees = [
    [-1.86, -4.19],
    [-3.96, -4.38],
    [3.86, -4.48],
    [7.48, -4.32],
    [-8, -4.15],
  ] as const
  for (const [x, z] of trees) {
    const side = Math.sign(x)
    bases.push([x, 0.004, z])
    const tilt = 0.39 * side
    limb(
      tree,
      wood,
      [
        [x, 0, z],
        [x + 0.11, 1.02, z + 0.11],
        [x + tilt, 2, z],
        [x, 2.91, z - 0.43],
        [x + tilt, 4.44, z],
      ],
      0.247,
      0.068,
      22,
      12,
    )
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * tau
      limb(
        tree,
        wood,
        [
          [x, 0.44, z],
          [x + 0.183 * Math.sin(a), 0.089, z + 0.172 * Math.cos(a)],
          [x + 0.39 * Math.sin(a), -0.04, z + 0.34 * Math.cos(a)],
        ],
        0.132,
        0.024,
        5,
      )
      const x1 = x + 2.25 * Math.cos(a)
      const z1 = z - 0.46 + 1.49 * Math.sin(a)
      const y = 2.94 + r() * 1.16
      const stem = limb(
        tree,
        wood,
        [
          [x + tilt, 1.96, z],
          [x + (x1 - x) * 0.57, y - 0.41, z1 + 0.29],
          [x1, y, z1],
        ],
        0.084,
        0.019,
      )
      for (let k = 0; k < 8; k++) {
        const from = stem.getPoint(0.63 + r() * 0.37)
        const end = from.clone().add(new T.Vector3(r() - 0.5, r() * 0.92 - 0.18, r() - 0.5))
        rod(tree, bark, from.toArray(), end.toArray(), 0.012, 5)
        rear.push(end)
      }
    }
  }
  contacts(scene, bases, 1.61, 1.4, 0.56)
  const boughs: [XYZ[], number][] = [
    [
      [
        [-2.06, 1.85, -4.16],
        [-1.37, 2.13, -4.58],
        [-0.866, 1.957, -4.87],
        [-0.637, 1.92, -4.96],
      ],
      0.068,
    ],
    [
      [
        [-1.84, 1.61, -4.04],
        [-1.46, 1.82, -4.15],
        [-1.37, 1.78, -4.07],
        [-1.14, 1.86, -4.26],
      ],
      0.042,
    ],
    [
      [
        [-2.08, 2.04, -4.11],
        [-1.63, 2.46, -3.17],
        [-1.23, 2.58, -2.82],
        [-0.61, 2.58, -2.73],
      ],
      0.035,
    ],
    [
      [
        [-1.77, 1.51, -4.13],
        [-1.97, 2.11, -5.23],
        [-1.18, 1.64, -5.68],
        [-0.77, 1.81, -6.05],
      ],
      0.036,
    ],
    [
      [
        [-1.58, 1.95, -4.09],
        [-1.35, 1.84, -4.74],
        [-0.91, 1.81, -4.98],
        [-0.781, 1.63, -4.88],
      ],
      0.025,
    ],
    [
      [
        [3.86, 1.92, -4.4],
        [2.96, 2.63, -4.49],
        [1.99, 2.13, -5.07],
        [1.09, 2.19, -5.53],
      ],
      0.061,
    ],
    [
      [
        [3.86, 1.84, -4.39],
        [2.79, 1.69, -4.74],
        [2.47, 1.9, -5.34],
        [1.77, 1.66, -5.83],
      ],
      0.039,
    ],
  ]
  const lowBranches = new T.Group()
  scene.add(lowBranches)
  for (const [pts, thickness] of boughs) {
    const path = limb(lowBranches, wood, pts, thickness, 0.009, 17)
    for (let i = 0; i < 18; i++) {
      const start = path.getPoint(0.17 + i * 0.046)
      const end = start
        .clone()
        .add(new T.Vector3(r() * 0.43 - 0.21, r() * 0.48 - 0.22, 0.67 * (r() - 0.5)))
      const middle = start.clone().lerp(end, 0.5)
      middle.y += r() * 0.12
      const fork = limb(
        lowBranches,
        bark,
        [start.toArray(), middle.toArray(), end.toArray()],
        0.009,
        0.002,
        5,
        5,
      )
      for (let j = 0; j < 4; j++) {
        const foot = fork.getPoint(0.21 + 0.79 * r())
        const top = foot
          .clone()
          .add(new T.Vector3(0.16 * r() - 0.08, 0.14 * r() - 0.06, 0.12 * r() - 0.06))
        rod(lowBranches, shoots, foot.toArray(), top.toArray(), 0.0018, 4)
        flowers.push(top)
      }
    }
  }
  finish(tree)
  finish(lowBranches)
  for (const part of lowBranches.children) part.castShadow = false
  for (const node of tree.children) node.castShadow = false
  const cluster = (c: T.Color, r: () => number, y: number) => {
    c.setHSL(0.954 + 0.045 * r(), 0.49 + r() * 0.28, 0.62 + 0.27 * r() + 0.16 * y)
  }
  canopy(scene, rear, 6, 0.69, cluster, 908)
  const cherry = flower()
  const petals = instances(
    lowBranches,
    cherry.shape,
    cherry.material,
    flowers.length * 5,
    (o, c, i) => {
      const base = flowers[i % flowers.length]!
      o.position
        .copy(base)
        .add(new T.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.054))
      o.scale.setScalar(0.018 + r() * 0.013)
      o.rotation.set(r() * 2.38 - 1.04, r() * 1.73 - 0.92, r() * tau)
      c.setRGB(0.82 + 0.32 * r(), 0.71 + 0.34 * r(), 0.79 + 0.31 * r())
    },
  )
  petals.receiveShadow = true
  const leaf = new T.MeshStandardMaterial({ color: 0xcad586, side: T.DoubleSide })
  instances(lowBranches, leafShape(2, 3), leaf, flowers.length, (o, c, i) => {
    o.position.copy(flowers[i]!)
    o.rotation.set(r() * tau, r() * tau, r() * tau)
    o.scale.set(0.016 + r() * 0.022, 0.037 + r() * 0.039, 0.031)
    c.setRGB(0.56 + 0.34 * r(), 0.58 + 0.31 * r(), 0.42 + 0.32 * r())
  })
  const petal = new T.MeshStandardMaterial({ color: 0xffc5d4, side: T.DoubleSide })
  cutaway(scene, lowBranches, -169, -98, [105, 152])
  // This loose arc reads as petals drifting towards an open right palm from
  // the left-hand camera position. They remain well behind the performer's mark.
  const drift: XYZ[] = [
    petalMark,
    [-0.248, 1.407, -4.72],
    [-0.424, 1.369, -4.82],
    [-0.694, 1.329, -4.57],
    [-0.955, 1.033, -4.81],
    [-0.657, 1.162, -4.84],
    [-0.437, 0.825, -4.75],
  ]
  const dust = instances(scene, loosePetal(), petal, 914 + drift.length, (o, c, i) => {
    if (i < drift.length) {
      o.position.set(...drift[i]!)
      o.scale.set(0.008, 0.0138, 0.008).multiplyScalar(0.86 + 0.16 * (i % 3))
      o.rotation.set(0.33 + 0.31 * Math.sin(i), -0.46 + 0.128 * i, -0.81 + 2.19 * i)
      c.setRGB(1.32, 0.89 + 0.064 * (i % 3), 0.988)
      return
    }
    if (i < 43 + drift.length) {
      const x = (r() * 0.93 + 0.46) * (i % 2 ? 1 : -1)
      o.position.set(x, r() * 2.2, -5.43 + r() * 0.95)
      o.rotation.set(r() * tau, r() * tau, r() * tau)
    } else {
      o.position.set(r() * 9 - 4.5, 0.003 + r() * 0.001, -4.7 + r() * 3.34)
      o.rotation.set(-Math.PI / 2 + r() * 0.079, 0, r() * tau)
    }
    o.scale.set(0.0052, 0.011, 0.006).multiplyScalar(0.59 + r())
    c.setRGB(1, 0.75 + 0.35 * r(), 0.91 + 0.19 * r())
  })
  dust.receiveShadow = true
  dust.raycast = () => {}
}

function tower(scene: T.Scene) {
  const group = new T.Group()
  group.position.set(101, 0, -573)
  group.scale.setScalar(0.64)
  scene.add(group)
  const steel = matte(0x969694)
  const deck = matte(0x61696d)
  const stripe = matte(0xb24e3d)
  column(group, steel, 2.7, 6.2, 137, [0, 68, 0])
  column(group, deck, 10.8, 4.7, 7.1, [0, 139.3, 0])
  column(group, deck, 10.8, 10.8, 5.1, [0, 145.3, 0])
  for (const y of [142.9, 145, 148.3]) column(group, steel, 11.6, 11.6, 0.57, [0, y, 0])
  column(group, steel, 6.8, 10.8, 4.39, [0, 150.7, 0])
  for (let i = 0; i < 8; i++)
    column(group, i % 2 ? stripe : steel, 2.1 - 0.24 * i, 2.45 - i * 0.24, 6.85, [
      0,
      155.9 + 6.84 * i,
      0,
    ])
  finish(group)
}

export async function cherry(scene: T.Scene) {
  const wood = await bark(0x926454)
  scene.fog = new T.FogExp2(0xcde2e6, 0.00204)
  light(scene, [-4, 4.1, 4.4], 0xfff3de, 2.05, 0xe1ecff, 0xffcdb8, 1.75)
  accent(scene, [3, 2, -2.3], 0xffdaac, 1.72)
  accent(scene, [1.8, 1, 5], 0xfff7ef, 0.79)
  horizon(scene, 0x79b5df, 0xf4ede7, 0.56)
  hills(scene, true)
  lake(scene, true)
  crown(scene, wood)
  garden(scene, wood, true)
  tower(scene)
}
