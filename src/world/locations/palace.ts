import * as T from 'three'
import { flake as flakeMark } from '../../portrait/scene/alignment'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import {
  branch,
  instances,
  mesh,
  paint,
  randomSequence,
  shadowSpot,
  tau,
  type XYZ,
} from '../sets/common'
import { box, column, finish, grain, matte, oval, rod } from '../sets/field'
import { masonry } from '../sets/surfaces'
import { bark, horizon, limb } from './outdoors'
import { accent, cutaway, light, plane } from './stage'

function vermilion() {
  const r = randomSequence(5688)
  const map = paint(1024, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512)
    g.addColorStop(0, '#581f23')
    g.addColorStop(0.11, '#a1201b')
    g.addColorStop(0.73, '#ab2619')
    g.addColorStop(1, '#782923')
    c.fillStyle = g
    c.fillRect(0, 0, 1024, 512)
    for (let i = 0; i < 1360; i++) {
      c.fillStyle = i % 3 ? '#3f1e1b09' : '#ffce9110'
      c.fillRect(r() * 1024, r() * 512, 0.8 + 4 * r(), 2 + r() * 53)
    }
    for (let i = 0; i < 43000; i++) {
      c.fillStyle = i % 2 ? '#71281627' : '#fff7dd16'
      c.fillRect(1024 * r(), 512 * r(), 1 + r(), 1 + r())
    }
  })
  map.wrapS = T.RepeatWrapping
  map.repeat.x = 4
  map.anisotropy = 8
  return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.004, roughness: 0.97 })
}

function lintel() {
  const map = paint(768, 128, (c) => {
    c.fillStyle = '#184e58'
    c.fillRect(0, 0, 768, 128)
    for (const x of [0, 192, 384, 576, 768]) {
      c.beginPath()
      c.ellipse(x, 64, 96, 47, 0, 0, tau)
      c.fillStyle = '#35605a'
      c.fill()
      c.strokeStyle = '#e7b762'
      c.lineWidth = 4
      c.stroke()
      for (let i = 0; i < 16; i++) {
        const a = (i * tau) / 16
        c.beginPath()
        c.ellipse(x + 48 * Math.cos(a), 64 + 16 * Math.sin(a), 19, 8, 0.59 * Math.sin(a), 0, tau)
        c.strokeStyle = i % 2 ? '#f1d9a2' : '#ee954e'
        c.stroke()
      }
      c.beginPath()
      c.ellipse(x, 64, 24, 15, 0, 0, tau)
      c.fillStyle = '#bc5534'
      c.fill()
    }
    for (const y of [1, 119]) {
      c.fillStyle = '#edd17f'
      c.fillRect(0, y, 768, 7)
    }
  })
  return new T.MeshStandardMaterial({ map, roughness: 0.69 })
}

function gate(wall: T.Group, position: XYZ, snow: T.Material) {
  const porch = new T.Group()
  wall.add(porch)
  porch.position.set(...position)
  const dark = matte(0x4f1820)
  const lacquer = matte(0xa51e13, 0.56)
  const garnet = matte(0x841512, 0.5)
  const stone = masonry(0x948b82, 1.6, 0.45, 6)
  const gold = matte(0xffc265, 0.23)
  gold.metalness = 0.16
  const jade = matte(0x1c5651)
  const tile = matte(0xdf8f29, 0.34)
  const pillar = matte(0xb62713, 0.57)
  const ochre = matte(0xb26325)
  box(porch, dark, [2.54, 2.56, 0.234], [0, 1.39, 0])
  const collars: XYZ[] = []
  for (let j = 0; j < 3; j++) {
    box(
      porch,
      stone,
      [3.57 - 0.37 * j, 0.144, 1.52 - 0.36 * j],
      [0, 0.051 + 0.133 * j, 0.37 - 0.12 * j],
    )
    box(
      porch,
      snow,
      [3.58 - 0.37 * j, 0.021, 1.54 - 0.36 * j],
      [0, 0.13 + 0.133 * j, 0.37 - 0.12 * j],
    )
  }
  for (const side of [-1, 1]) {
    box(porch, lacquer, [1.113, 2.28, 0.096], [side * 0.565, 1.54, 0.166])
    for (let i = 0; i < 8; i++)
      box(porch, garnet, [0.012, 2.26, 0.011], [(0.136 * i + 0.05) * side, 1.542, 0.214])
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 9; j++) {
        if (i < 3 && j >= 3 && j <= 5) continue
        collars.push([side * (0.095 + i * 0.113), 0.57 + j * 0.235, 0.227])
      }
    const x = side * 0.19
    column(porch, gold, 0.104, 0.119, 0.041, [x, 1.486, 0.238], 12).rotation.x = Math.PI / 2
    oval(porch, ochre, [0.072, 0.068, 0.057], [x, 1.49, 0.27])
    mesh(porch, new T.TorusGeometry(0.077, 0.011, 7, 24), gold, [x, 1.42, 0.331])
    const postX = 1.251 * side
    column(porch, pillar, 0.102, 0.128, 2.48, [postX, 1.58, 0.428])
    column(porch, stone, 0.157, 0.199, 0.213, [postX, 0.443, 0.428], 12)
    column(porch, gold, 0.165, 0.151, 0.068, [postX, 2.49, 0.428])
    for (let i = 0; i < 3; i++) {
      box(
        porch,
        i === 1 ? jade : garnet,
        [0.318 + 0.202 * i, 0.112, 0.385 + i * 0.19],
        [postX, 2.61 + 0.109 * i, 0.425],
      )
      box(
        porch,
        gold,
        [0.317 + i * 0.203, 0.022, 0.41 + i * 0.19],
        [postX, 2.655 + 0.109 * i, 0.425],
      )
    }
  }
  instances(porch, new T.SphereGeometry(1, 9, 6), gold, collars.length, (o, c, i) => {
    o.position.set(...collars[i]!)
    o.scale.set(0.028, 0.028, 0.021)
    c.setScalar(0.81 + (0.18 * (i % 7)) / 7)
  })
  box(porch, jade, [3.32, 0.368, 0.69], [0, 2.837, 0.358])
  box(porch, lintel(), [3.2, 0.268, 0.106], [0, 2.834, 0.691])
  for (const y of [2.664, 3.004]) box(porch, gold, [3.39, 0.033, 0.76], [0, y, 0.377])
  box(porch, dark, [3.97, 0.1, 1.637], [0, 3.064, 0.425])
  const roof = (u: number, v: number, p: T.Vector3) => {
    const k = 2 * u - 1
    p.set(
      k * (2.08 - v * 0.87),
      3.174 + 0.87 * v ** 1.53 + 0.164 * k ** 6 * (1 - v),
      1.326 - 1.13 * v,
    )
  }
  const curved = new ParametricGeometry(roof, 48, 22)
  tile.side = T.DoubleSide
  snow.side = T.DoubleSide
  mesh(porch, curved, tile, [0, 0, 0])
  mesh(porch, curved.clone(), snow, [0, 0.051, -0.053])
  for (const side of [-1, 1]) {
    const gable = new ParametricGeometry(
      (u, v, p) => {
        const k = 0.001 + u * 0.999
        const x = side * (2.08 - k * 0.87)
        p.set(x, 3.174 + 0.87 * (k * v) ** 1.53 + 0.164 * (1 - k), 1.326 - 1.13 * k)
      },
      8,
      8,
    )
    const edge = matte(0x8e5322)
    edge.side = T.DoubleSide
    mesh(porch, gable, edge, [0, 0, 0])
  }
  for (const t of [-0.086, -0.032]) {
    const points = Array.from({ length: 25 }, (_, i): XYZ => {
      const p = new T.Vector3()
      roof(i / 24, 0, p)
      return [p.x, p.y + t, p.z]
    })
    branch(porch, points, 0.047, t < -0.05 ? dark : tile, 24)
  }
  for (let i = 0; i <= 31; i++) {
    const dots = Array.from({ length: 6 }, (_, k): XYZ => {
      const p = new T.Vector3()
      roof(i / 31, k / 5, p)
      return p.toArray()
    })
    branch(porch, dots, 0.061, ochre, 6)
    const first = dots[0]!
    column(porch, tile, 0.071, 0.071, 0.091, [first[0], first[1], first[2]], 9).rotation.x =
      Math.PI / 2
    column(porch, gold, 0.032, 0.028, 0.04, [first[0], first[1], first[2] + 0.038], 9).rotation.x =
      Math.PI / 2
    const top = dots.map(([x, y, z]): XYZ => [x, y + 0.057, z - 0.029])
    branch(porch, top, 0.041, snow, 6)
  }
  box(porch, tile, [2.65, 0.175, 0.19], [0, 4.047, 0.185])
  box(porch, snow, [2.65, 0.057, 0.23], [0, 4.147, 0.185])
  for (const side of [-1, 1]) {
    const x = 1.38 * side
    oval(porch, tile, [0.133, 0.211, 0.131], [x, 4.106, 0.185], 11)
    oval(porch, snow, [0.094, 0.053, 0.096], [x, 4.293, 0.185], 9)
  }
  finish(porch)
}

function courtyard(scene: T.Scene, snow: T.Material) {
  const wall = new T.Group()
  const apron = matte(0xc1bdab)
  const brick = masonry(0x756761, 16, 0.33, 7)
  const red = vermilion()
  const tile = matte(0xcd8428, 0.46)
  const dark = matte(0x47382a)
  scene.add(wall)
  wall.position.set(0, 0, -9.79)
  wall.rotation.y = 0.631
  box(wall, red, [28, 2.88, 0.35], [5, 1.471, -0.18])
  box(wall, brick, [28, 0.35, 0.48], [5, 0.191, -0.181])
  box(wall, apron, [28, 0.076, 0.52], [5, 0.382, -0.184])
  box(wall, snow, [28, 0.028, 0.54], [5, 0.431, -0.18])
  box(wall, dark, [28, 0.084, 0.643], [5, 2.861, -0.182])
  box(wall, tile, [28, 0.122, 0.82], [5, 2.955, -0.182])
  box(wall, snow, [28, 0.061, 0.826], [5, 3.03, -0.182])
  const ridge = instances(
    wall,
    new T.CylinderGeometry(0.071, 0.069, 0.52, 12),
    tile,
    196,
    (o, c, i) => {
      o.position.set(-8.89 + i * 0.1426, 3.057, 0.02)
      o.rotation.x = -1.43
      c.setScalar(0.81 + (0.18 * (i % 9)) / 9)
    },
  )
  instances(wall, ridge.geometry, snow, 196, (o, _, i) => {
    o.position.set(-8.89 + i * 0.1426, 3.105, -0.017)
    o.rotation.x = -1.43
  })
  box(wall, tile, [28, 0.15, 0.198], [5, 3.152, -0.162])
  box(wall, snow, [28, 0.061, 0.224], [5, 3.255, -0.162])
  gate(wall, [4.83, 0, 0.161], snow)
  const wing = new T.Group()
  scene.add(wing)
  wing.position.set(-6.48, 0, -5.72)
  wing.rotation.y = 1.74
  box(wing, red, [29, 3.2, 0.34], [0, 1.6, -0.18])
  box(wing, tile, [29, 0.21, 0.55], [0, 3.29, -0.18])
  box(wing, snow, [29, 0.11, 0.58], [0, 3.39, -0.18])
  box(wing, brick, [29, 0.474, 0.48], [0, 0.221, -0.181])
  box(wing, snow, [29, 0.046, 0.511], [0, 0.472, -0.18])
  finish(wall)
  gate(wing, [-3.47, 0, 0.118], snow)
  finish(wing)
  const drift = instances(wall, new T.SphereGeometry(1, 13, 7), snow, 72, (o, _, i) => {
    const x = -7 + i * 0.36
    o.position.set(x, -0.072, 0.028)
    o.scale.set(0.58, 0.186 + 0.044 * Math.cos(i * 24.58), 0.43 + 0.11 * Math.sin(i * 9.14))
  })
  drift.receiveShadow = true
  const hall = new T.Group()
  scene.add(hall)
  hall.position.set(-4.3, -2.42, -25.2)
  hall.rotation.y = 0.23
  hall.scale.setScalar(2.34)
  gate(hall, [0, 0, 0], snow)
  const screen = new T.Group()
  screen.position.set(7.66, 0, -11)
  screen.rotation.y = -1.46
  scene.add(screen)
  box(screen, red, [33, 3.86, 0.46], [4, 1.91, -0.25])
  box(screen, brick, [33, 0.34, 0.53], [4, 0.173, -0.25])
  box(screen, tile, [33, 0.129, 0.64], [4, 3.905, -0.25])
  box(screen, snow, [33, 0.081, 0.67], [4, 3.99, -0.25])
  gate(screen, [1.86, 0, 0.173], snow)
  finish(screen)
  // The return wing is a covered walk with recessed lattice doors. The
  // snow caps, thresholds and wooden screens are separate at grazing angles.
  const walk = new T.Group()
  walk.position.set(2.46, 0, 7.71)
  const beam = lintel(),
    oxblood = matte(0x7e241f),
    gold = matte(0xd4943a)
  box(walk, red, [16.32, 3.68, 0.34], [0, 1.83, 0])
  box(walk, brick, [16.32, 0.54, 2.42], [0, 0.251, -1.07])
  for (let i = 0; i < 3; i++) {
    box(walk, apron, [16.36, 0.151, 0.34], [0, 0.089 + i * 0.15, -2.92 + i * 0.26])
    box(walk, snow, [16.38, 0.042, 0.34], [0, 0.184 + i * 0.15, -2.92 + i * 0.26])
  }
  box(walk, oxblood, [16.51, 0.27, 2.56], [0, 3.56, -1.11])
  box(walk, tile, [16.6, 0.18, 3.11], [0, 4.17, -1.18]).rotation.x = -0.321
  box(walk, snow, [16.6, 0.089, 3.13], [0, 4.303, -1.22]).rotation.x = -0.321
  for (let j = 0; j <= 6; j++) {
    const x = -7.92 + 2.64 * j
    column(walk, apron, 0.198, 0.248, 0.193, [x, 0.616, -1.738], 12)
    column(walk, red, 0.148, 0.159, 2.59, [x, 1.986, -1.738], 16)
    column(walk, gold, 0.178, 0.176, 0.072, [x, 3.011, -1.738], 12)
    if (j === 6) continue
    box(walk, beam, [2.655, 0.376, 0.38], [x + 1.32, 3.272, -1.738])
    for (let k = 0; k < 3; k++) {
      const dx = x + 0.44 + 0.88 * k
      box(walk, oxblood, [0.84, 2.29, 0.124], [dx, 1.69, -0.228])
      box(walk, dark, [0.714, 1.37, 0.064], [dx, 1.989, -0.314])
      for (let l = -2; l <= 2; l++)
        box(walk, red, [0.041, 1.381, 0.057], [dx + 0.124 * l, 1.989, -0.372])
      for (let l = -4; l <= 4; l++)
        box(walk, red, [0.717, 0.039, 0.051], [dx, 1.989 + l * 0.146, -0.379])
      for (const y of [1.301, 2.68]) box(walk, gold, [0.721, 0.021, 0.065], [dx, y, -0.36])
    }
  }
  finish(walk)
  scene.add(walk)
}

function winterTree(scene: T.Scene, wood: T.Material, snow: T.Material) {
  const r = randomSequence(179)
  const limbs = new T.Group()
  const tips: XYZ[] = []
  scene.add(limbs)
  const twigs = matte(0x4d3126)
  const x = 2.23
  limb(
    limbs,
    wood,
    [
      [x, 0, -4.83],
      [2.14, 0.83, -4.74],
      [2.38, 1.54, -4.83],
      [2.22, 2.71, -5.06],
      [2.44, 4.62, -4.66],
    ],
    0.158,
    0.063,
    18,
    11,
  )
  const branches: XYZ[][] = [
    [
      [2.18, 0.79, -4.79],
      [1.67, 0.953, -4.75],
      [1.21, 0.859, -4.92],
      [0.875, 0.974, -4.82],
    ],
    [
      [2.35, 1.51, -4.81],
      [2.03, 1.79, -4.36],
      [1.78, 2.02, -4.31],
      [1.14, 2.09, -4.29],
    ],
    [
      [2.14, 0.91, -4.79],
      [1.92, 1.03, -5.196],
      [1.36, 1.22, -5.36],
      [0.93, 1.21, -5.59],
    ],
    [
      [2.11, 1.01, -4.73],
      [1.91, 1.14, -4.17],
      [1.68, 1.36, -4.09],
      [1.49, 1.43, -3.96],
    ],
    [
      [2.32, 1.62, -4.86],
      [2.7, 1.89, -4.91],
      [3.19, 1.78, -5.02],
      [3.93, 2.11, -5.14],
    ],
    [
      [2.21, 2.74, -5.01],
      [1.67, 2.84, -5.61],
      [1.33, 2.54, -6.08],
      [0.89, 2.45, -6.62],
    ],
  ]
  for (const pts of branches) {
    const path = limb(limbs, wood, pts, 0.047, 0.009)
    const cover = pts.map(([x, y, z], i): XYZ => [x, y + 0.045 - 0.008 * i, z])
    limb(limbs, snow, cover, 0.041, 0.012)
    for (let j = 0; j < 13; j++) {
      const base = path.getPoint(0.285 + j * 0.058)
      const tip = base
        .clone()
        .add(new T.Vector3(-0.17 * r(), 0.26 * r() + 0.076, 0.45 * r() - 0.19))
      const mid = base.clone().lerp(tip, 0.54)
      mid.y -= 0.071
      const fork = limb(
        limbs,
        twigs,
        [base.toArray(), mid.toArray(), tip.toArray()],
        0.009,
        0.0024,
        6,
        5,
      )
      if (j % 2 === 0)
        limb(
          limbs,
          snow,
          [
            [base.x, base.y + 0.009, base.z],
            [mid.x, mid.y + 0.012, mid.z],
            [tip.x, tip.y + 0.006, tip.z],
          ],
          0.012,
          0.003,
          6,
          5,
        )
      for (let k = 0; k < 4; k++) {
        const start = fork.getPoint(0.36 + r() * 0.63)
        const point = start
          .clone()
          .add(new T.Vector3(r() * 0.083 - 0.042, 0.077 * r(), 0.091 * r() - 0.038))
        rod(limbs, twigs, start.toArray(), point.toArray(), 0.002, 4)
        tips.push(point.toArray())
      }
    }
  }
  // A lower fork appears below the open palm when photographing from
  // the right. Its entire sweep stays behind the standing and stepping area.
  const low: XYZ[] = [
    [2.16, 0.807, -4.76],
    [1.46, 0.616, -4.8],
    [0.756, 0.55, -4.695],
    [0.294, 0.536, -4.68],
  ]
  const lowStem = limb(limbs, wood, low, 0.029, 0.004)
  limb(
    limbs,
    snow,
    low.map(([x, y, z], i): XYZ => [x, y + 0.027 - 0.0056 * i, z]),
    0.024,
    0.004,
  )
  for (let j = 0; j < 10; j++) {
    const base = lowStem.getPoint(0.412 + 0.057 * j)
    const tip = base
      .clone()
      .add(new T.Vector3(-0.051 - r() * 0.05, 0.081 + r() * 0.087, r() * 0.102 - 0.06))
    rod(limbs, twigs, base.toArray(), tip.toArray(), 0.003, 5)
    for (let k = 0; k < 5; k++) {
      const start = base.clone().lerp(tip, 0.55 + 0.421 * r())
      const bead = start
        .clone()
        .add(new T.Vector3(r() * 0.051 - 0.028, 0.032 * r(), 0.091 * r() - 0.053))
      rod(limbs, twigs, start.toArray(), bead.toArray(), 0.0016, 4)
      tips.push(bead.toArray())
    }
  }
  finish(limbs)
  shadowSpot(limbs, [x, 0.004, -4.81], 1.36, 0.79, 0.46)
  for (const piece of limbs.children) piece.castShadow = false
  const berries = matte(0xc9180b, 0.32)
  instances(limbs, new T.SphereGeometry(1, 8, 6), berries, tips.length, (o, c, i) => {
    o.position.set(...tips[i]!)
    o.scale.setScalar(0.008 + 0.009 * r())
    c.setScalar(0.63 + 0.49 * r())
  })
  const drifts = instances(limbs, new T.SphereGeometry(1, 22, 12), snow, 41, (o, _, i) => {
    o.position.set(x + r() - 0.3, -0.068, -5.7 + i * 0.056)
    o.scale.set(0.47 + r() * 0.61, 0.16 + r() * 0.2, 0.46 + r() * 0.31)
  })
  drifts.receiveShadow = true
  cutaway(scene, limbs, 92, 162)
}

function flakes(scene: T.Scene) {
  const r = randomSequence(978)
  const white = new T.MeshBasicMaterial({ color: new T.Color(1.6, 1.65, 1.66) })
  const drift: XYZ[] = [flakeMark, [0.093, 1.237, -4.67], [0.167, 1.272, -5.17]]
  const snow = instances(
    scene,
    new T.SphereGeometry(1, 6, 4),
    white,
    883 + drift.length,
    (o, c, i) => {
      if (i < drift.length) {
        o.position.set(...drift[i]!)
        o.scale.setScalar(0.0064 - 0.0011 * i)
        c.setScalar(0.83 - 0.09 * i)
        return
      }
      const z = -10 + r() * 8.62
      let x = r() * 9.77 - 4.34
      if (z > -4.5 && Math.abs(x) < 0.91) x += Math.sign(x) * 0.91
      o.position.set(x, r() * 4.24, z)
      o.scale.setScalar(0.002 + 0.005 * r())
      c.setScalar(0.65 + 0.35 * r())
    },
  )
  snow.raycast = () => {}
}

export async function palace(scene: T.Scene) {
  const wood = await bark(0x5b4239)
  scene.fog = new T.FogExp2(0xd8e2ed, 0.014)
  light(scene, [4.18, 4.7, 5.6], 0xfff6ef, 1.81, 0xcce5ff, 0xe3ecff, 2.06)
  accent(scene, [-2.7, 2.12, -3.45], 0xadd5fb, 1.31)
  accent(scene, [-1.92, 1.17, 4], 0xffddd0, 0.63)
  horizon(scene, 0x8fb1d8, 0xe4effb, 0.71)
  const snow = matte(0xe3edfa, 0.91)
  const ground = grain(0xe1ebf7, 9, 9)
  ground.bumpMap = ground.map
  ground.bumpScale = 0.004
  plane(scene, ground, 44, 44, [0, 0, -5])
  courtyard(scene, snow)
  winterTree(scene, wood, snow)
  flakes(scene)
}
