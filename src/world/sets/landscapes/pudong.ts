import * as T from 'three'
import { box, column, finish, glow, matte, oval, rod } from '../field'
import { instances, mesh, randomSequence, tau, type XYZ } from '../common'
import { paving, rail } from '../terrain'
import { glass } from '../urban/skyline'

const glowMat = (color: number, gain = 1) =>
  new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(gain) })

function pearl() {
  const tower = new T.Group()
  const steel = matte(0xc0bed0)
  const glass = matte(0x3f1655)
  const pink = glowMat(0xed4f97, 1.46)
  const purple = glowMat(0x925bef)
  const white = glowMat(0xf2e2fa)
  for (let i = 0; i < 3; i++) {
    const a = (i * tau) / 3
    const x = Math.cos(a),
      z = Math.sin(a)
    column(tower, steel, 3.9, 4.4, 275, [11 * x, 137.5, 11 * z])
    rod(tower, purple, [14 * x, 8, 14 * z], [14 * x, 262, 14 * z], 1.1)
    rod(tower, steel, [69 * x, 0, 69 * z], [13 * x, 88, 13 * z], 5, 12)
    rod(tower, pink, [69 * x, 0, 69 * z + 5], [13 * x, 88, 13 * z + 5], 0.82, 8)
  }
  for (const [y, r] of [
    [91, 29],
    [260, 23],
    [338, 9],
  ] as const) {
    oval(tower, glass, [r, r, r], [0, y, 0], 44)
    for (let j = -5; j <= 5; j++) {
      const a = j * 0.217
      column(
        tower,
        j === 0 ? white : pink,
        Math.cos(a) * r + 0.54,
        Math.cos(a) * r + 0.54,
        r * 0.053,
        [0, y + r * Math.sin(a), 0],
        54,
      )
    }
    const leds = instances(tower, new T.SphereGeometry(0.55, 4, 4), pink, 820, (o, _, i) => {
      const a = i * 2.39996,
        u = (i / 820 - 0.5) * Math.PI * 0.91
      o.position.set(
        Math.cos(a) * Math.cos(u) * r,
        y + r * Math.sin(u),
        Math.sin(a) * Math.cos(u) * r,
      )
    })
    leds.castShadow = false
  }
  column(tower, steel, 3.2, 5, 68, [0, 305, 0])
  column(tower, purple, 1.3, 3.1, 71, [0, 376, 0])
  for (let y = 352; y < 412; y += 9) column(tower, white, 2.7, 2.7, 2.55, [0, y, 0])
  oval(tower, pink, [1.7, 2.2, 1.7], [0, 412, 0])
  finish(tower)
  return tower
}

function towers(scene: T.Scene) {
  const tv = pearl()
  tv.position.set(132, 0, 398)
  scene.add(tv)
  const white = glowMat(0xcaf6ff)
  const rooms = randomSequence(78223)
  const blue = glowMat(0x40aefa, 1.53)
  const gold = glowMat(0xffbf51)
  const navy = glowMat(0x123870)
  const group = new T.Group()
  // The taper and rotation are continuous, with floor bands cut at each level.
  const twisting = new T.CylinderGeometry(1, 1, 1, 39, 120, true)
  const p = twisting.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const v = p.getY(i) + 0.5
    const a = Math.atan2(p.getZ(i), p.getX(i))
    const r = (1 + 0.105 * Math.cos(a * 3)) * (55 - 24 * v)
    p.setXYZ(
      i,
      Math.cos(a + 2.07 * v) * r,
      514 * v + 10 * v ** 18 * Math.cos(a),
      Math.sin(a + 2.07 * v) * r,
    )
  }
  twisting.computeVertexNormals()
  const skin = new T.MeshStandardMaterial({
    color: 0x32799f,
    emissive: 0x0a2354,
    side: T.DoubleSide,
    roughness: 0.4,
  })
  mesh(group, twisting, skin, [-207, 0, 654])
  for (let i = 0; i < 120; i++) {
    const v = i / 120
    const r = 55 - 24 * v
    const led = column(
      group,
      i > 113 ? white : i % 5 ? navy : blue,
      r,
      r,
      i % 5 ? 0.64 : 1.33,
      [-207, 514 * v, 654],
      18,
    )
    const points = led.geometry.getAttribute('position')
    for (let j = 0; j < points.count; j++) {
      const a = Math.atan2(points.getZ(j), points.getX(j))
      const w = r * (1 + 0.105 * Math.cos(a * 3)) + 0.47
      points.setXYZ(
        j,
        Math.cos(a + 2.07 * v) * w,
        points.getY(j) + 10 * v ** 18 * Math.cos(a),
        Math.sin(a + 2.07 * v) * w,
      )
    }
  }
  // Sloping shoulders leave the trapezoidal sky aperture open.
  const wfc = new T.Group()
  wfc.position.set(-317, 0, 714)
  wfc.rotation.y = 0.23
  box(wfc, navy, [64, 359, 66], [0, 179.5, 0])
  for (let i = -1; i <= 1; i += 2) {
    for (let j = -1; j <= 1; j += 2) {
      rod(wfc, blue, [32 * i, 0, 33 * j], [32 * i, 359, 33 * j], 1.41)
      rod(wfc, white, [32 * i, 359, 33 * j], [21 * i, 407, 18 * j], 1.41)
    }
    const pier = box(wfc, navy, [12, 53, 43], [26 * i, 382, 0])
    pier.rotation.z = 0.22 * i
  }
  for (let y = 7; y < 359; y += 9) box(wfc, blue, [64.67, 0.54, 66.56], [0, y, 0])
  box(wfc, white, [53, 6, 40], [0, 408, 0])
  finish(wfc)
  scene.add(wfc)
  const stepped = new T.Group()
  stepped.position.set(-109, 0, 564)
  column(stepped, navy, 25, 31, 213, [0, 106, 0], 8)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    rod(
      stepped,
      gold,
      [31 * Math.sin(a), 0, 31 * Math.cos(a)],
      [25 * Math.sin(a), 213, 25 * Math.cos(a)],
      0.62,
    )
  }
  for (let y = 10; y < 214; y += 8) {
    const r = 31 - (6 * y) / 213
    column(stepped, blue, r + 0.29, r + 0.29, 0.57, [0, y, 0], 8)
  }
  // Discrete lit offices follow the octagonal lower floors.
  instances(stepped, new T.BoxGeometry(), glowMat(0xffffff), 8 * 11 * 46, (o, c, i) => {
    const y = 5 + Math.floor(i / 88) * 4.5
    const a = ((0.5 + (Math.floor(i / 11) % 8)) * tau) / 8
    const radius = 31 - (y * 6) / 213
    const x = ((i % 11) - 5) * radius * 0.063
    const d = radius * Math.cos(Math.PI / 8) + 0.28
    o.position.set(d * Math.sin(a) + x * Math.cos(a), y, d * Math.cos(a) - x * Math.sin(a))
    o.rotation.y = a
    o.scale.set(1.15, 1.74, 0.156)
    c.set(rooms() > 0.32 ? 0x699bc4 : 0xffcc89).multiplyScalar(rooms() ** 3)
  })
  for (let i = 0; i < 22; i++) {
    const r = 28.8 - i * 0.93
    column(stepped, navy, r - 0.4, r, 5.71, [0, 215 + 5.67 * i, 0], 8)
    column(stepped, gold, r + 0.29, r + 0.29, 1.28, [0, 217 + 5.67 * i, 0], 8)
  }
  column(stepped, white, 0.34, 2.61, 41, [0, 347, 0])
  finish(stepped)
  finish(group)
  scene.add(stepped, group)
}

function ferry() {
  const boat = new T.Group()
  const cabin = glowMat(0x95756c)
  const hull = glowMat(0x132648)
  const windows = glowMat(0xffb649, 2)
  const trim = glowMat(0xffea96, 2.63)
  oval(boat, hull, [19, 2.55, 4.83], [0, 0.62, 0], 22)
  for (let j = 0; j < 2; j++) {
    const w = 31 - j * 6
    box(boat, cabin, [w, 2.63, 7.72], [0, 3.64 + j * 2.54, 0])
    box(boat, trim, [w + 1, 0.15, 8.33], [0, 4.83 + j * 2.54, 0])
    for (let i = 0; i < 12 - j * 2; i++)
      for (const side of [-1, 1])
        box(
          boat,
          windows,
          [1.78, 1.29, 0.13],
          [-w / 2 + 1.77 + i * 2.46, 3.62 + j * 2.54, 3.88 * side],
        )
  }
  rod(boat, trim, [4, 7, 0], [4, 12, 0], 0.112)
  finish(boat)
  return boat
}

export function pudong(scene: T.Scene) {
  const rng = randomSequence(392)
  const walk = new T.Group()
  const pavement = paving(0x989eaf, 68, 5)
  const wall = matte(0x504849)
  const wood = matte(0x713b29)
  const steel = matte(0xa2a5ac, 0.49)
  const led = glowMat(0xffdb95, 2.5)
  const deck = 7.36
  const sky = new T.DirectionalLight(0xffdca2, 1.6)
  sky.position.set(2, 2, 4)
  scene.add(sky)
  box(walk, pavement, [185, 0.48, 17], [0, deck - 0.24, 6.4])
  box(walk, wall, [186, 7.6, 17.62], [0, deck - 4.05, 6.61])
  box(walk, wall, [1910, 7.1, 779], [0, 3.3, 663])
  box(walk, wall, [186, 7.1, 273], [0, 3.3, 150])
  for (const side of [-1, 1])
    for (let i = 0; i < 16; i++) {
      const x = 117 + 57 * i,
        z = (x - 94) ** 2 * 0.00052 - 2
      box(walk, wall, [60, 8, 427], [side * x, 3.16, z + 213])
      box(walk, wall, [64, 7.3, 377], [side * x, 2.58, -512 + z * 0.75])
      for (let k = 0; k < 6; k++) {
        const lampX = side * (x - 24.5 + k * 9.65)
        column(walk, steel, 0.11, 0.19, 5.1, [lampX, 9.7, z + 7])
        oval(walk, led, [0.35, 0.46, 0.35], [lampX, 12.23, z + 7], 7)
        oval(walk, led, [0.44, 0.51, 0.44], [lampX, 8.1, -329 + z * 0.75], 7)
      }
    }
  rail(
    walk,
    [
      [-92, deck, -1.77],
      [92, deck, -1.77],
    ],
    steel,
    1.01,
    1.58,
    0.032,
  )
  for (let i = -10; i <= 10; i++) {
    const x = 8.5 * i + 4.25
    column(walk, wall, 0.059, 0.148, 5.16, [x, deck + 2.54, 5.41])
    oval(walk, led, [0.27, 0.42, 0.27], [x, deck + 5.14, 5.41])
    glow(walk, [x, deck + 5.12, 5.08], 3.9, 0xffae5e)
    for (let k = 0; k < 6; k++)
      box(walk, wood, [2.62, 0.086, 0.094], [x + 1.8, deck + 0.45, 5.4 + k * 0.111])
    for (const j of [1, 2.53]) box(walk, wall, [0.13, 0.44, 0.57], [x + j, deck + 0.217, 5.71])
    box(walk, wall, [6, 0.55, 2.82], [x + 3.61, deck + 0.18, 8.94])
    box(walk, led, [5.8, 0.047, 0.074], [x + 3.61, deck + 0.31, 7.526])
  }
  // Several shallow treads open onto a planted square facing the towers.
  for (let j = 0; j < 4; j++) {
    box(walk, pavement, [182, 0.16, 0.46], [0, deck - 0.08 - j * 0.13, 14.96 + j * 0.445])
  }
  const garden = matte(0x213e31)
  const tile = paving(0x847f7b, 41, 26)
  box(walk, tile, [184, 0.18, 54], [0, 6.78, 43.12])
  for (const side of [-1, 1])
    for (let row = 0; row < 6; row++) {
      const z = 21 + row * 9
      for (let i = 0; i < 4; i++) {
        const x = side * (20 + i * 19)
        box(walk, wall, [14, 0.98, 5.2], [x, 7.23, z])
        box(walk, garden, [13.67, 0.51, 4.87], [x, 7.92, z])
        for (let k = 0; k < 6; k++)
          oval(walk, garden, [1.37, 1.28, 1.56], [x + k * 2.14 - 5.27, 8.31, z], 7)
      }
      column(walk, steel, 0.075, 0.163, 5.32, [side * 10.2, 9.5, z])
      rod(walk, steel, [side * 10.2, 12.08, z], [side * 9.1, 12.36, z], 0.061)
      oval(walk, led, [0.32, 0.15, 0.22], [side * 9.1, 12.24, z], 9)
    }
  finish(walk)
  scene.add(walk)
  const trees = Array.from({ length: 29 }, (_, i) => [(i - 14) * 6, 12.32 + rng() * 8]).filter(
    ([x]) => Math.abs(x!) > 10,
  )
  instances(scene, new T.CylinderGeometry(0.115, 0.19, 4.72, 8), wood, trees.length, (o, _, i) => {
    const [x, z] = trees[i]!
    o.position.set(x!, deck + 1.78, z!)
  })
  instances(
    scene,
    new T.IcosahedronGeometry(1, 0),
    matte(0xffffff),
    trees.length * 106,
    (o, c, i) => {
      const [x, z] = trees[Math.floor(i / 106)]!
      o.position.set(
        x! + (rng() - 0.5) * 3.5,
        deck + 4.8 + (rng() - 0.5) * 2.42,
        z! + (rng() - 0.5) * 2.59,
      )
      o.scale.set(0.81, 0.78, 0.64)
      o.rotation.y = rng() * tau
      c.set(0x264a3d).multiplyScalar(0.47 + rng() * 0.8)
    },
  )
  // The lawns at the foot of the towers open a view inland. Keep the
  // first rows of the waterfront lower than the commercial district.
  const offices: XYZ[] = []
  for (let i = -14; i <= 14; i++) {
    const x = 60 * i
    const bend = Math.max(0, Math.abs(x) - 94) ** 2 * 0.00052
    for (let j = -4; j < 14; j++) {
      const ox = x + 12 * rng() - 6
      const z = j < 0 ? -354 + 65 * j + bend * 0.74 : 66 + 61 * j + bend
      if ((j < 0 && Math.abs(x) < 350) || z > 948) continue
      if (
        Math.hypot(ox - 132, z - 398) < 104 ||
        Math.hypot(ox + 207, z - 654) < 103 ||
        Math.hypot(ox + 109, z - 564) < 72 ||
        Math.hypot(ox + 317, z - 714) < 90
      )
        continue
      if (j >= 0 && z < 298 && Math.abs(ox) < 142) continue
      const near = j >= 0 && z < 625
      const max = near
        ? Math.min(0.23 * z, 173) * Math.min(1, 0.37 + Math.abs(ox) / 523)
        : j >= 0
          ? 203
          : 123
      offices.push([ox, 13 + rng() ** 1.35 * max, z])
    }
  }
  instances(scene, new T.BoxGeometry(), glass(false), offices.length, (o, c, i) => {
    const [x, h, z] = offices[i]!
    o.position.set(x, h / 2, z)
    o.scale.set(28 + rng() * 16, h, 28 + rng() * 18)
    o.rotation.y = (rng() - 0.5) * 0.39
    c.setRGB(rng(), rng(), rng())
  })
  towers(scene)
  const boat = ferry()
  scene.add(boat)
  return (seconds: number) => {
    const x = T.MathUtils.euclideanModulo(seconds * 6.7 + 592, 1390) - 695
    boat.position.set(x, 0.135 * Math.sin(seconds * 0.73), -163 + 0.00032 * x * x)
    boat.rotation.set(Math.sin(seconds * 0.93) * 0.016, -Math.atan(0.00064 * x), 0)
  }
}
