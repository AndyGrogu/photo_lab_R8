import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { instances, mesh, paint, randomSequence, surface, tau, type XYZ } from '../common'
import {
  box,
  column,
  crossing,
  daylight,
  finish,
  glow,
  grain,
  matte,
  oval,
  rod,
  sky,
} from '../field'
import { reflectingWater } from '../water'
import { gable, masonry, pane, shade } from '../surfaces'

function rocks(
  scene: T.Scene,
  material: T.MeshStandardMaterial,
  origin: XYZ,
  count: number,
  spread: number,
) {
  const random = randomSequence(533)
  const ledge = new T.IcosahedronGeometry(1, 2)
  const p = ledge.getAttribute('position')
  const cliff = (v: number) => Math.sign(v) * Math.abs(v) ** 0.71
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const cut = 1 + 0.095 * Math.sin(7 * x + 3 * y - 5 * z) + 0.083 * Math.sin(6 * y + 10 * z)
    p.setXYZ(i, cliff(x) * cut, cliff(y) * 0.91 + 0.12 * Math.sin(x * 4 + z * 6), cliff(z) * cut)
  }
  ledge.computeVertexNormals()
  shade(ledge, (_, y) => 0.28 + 0.72 * T.MathUtils.smoothstep(y, -0.5, 0.88))
  const strata = instances(scene, ledge, material, count, (o, c, i) => {
    const a = random() * tau,
      r = random()
    const [x, y, z] = origin
    const size = spread * (0.096 + 0.157 * random())
    o.position.set(
      x + Math.sin(a) * r * spread,
      y * (1 - r) * 0.93 - size * 0.27,
      z + Math.cos(a) * r * spread * 0.66,
    )
    o.rotation.set(0.07 + random() * 0.33, a, random() * 0.38)
    o.scale.set(size * 1.37, size * (0.37 + random() * 0.38), size)
    c.setScalar(0.57 + random() * 0.69)
    if (i < 5) o.position.set(x + i * 2, y - 2.52, z)
  })
  strata.castShadow = strata.receiveShadow = true
}

async function headland() {
  const [map, normalMap] = await Promise.all([
    surface('mossy_rock', 2.1, 1.78),
    surface('mossy_rock_nor_gl', 2.1, 1.78),
  ])
  normalMap.colorSpace = T.NoColorSpace
  return new T.MeshStandardMaterial({
    map,
    normalMap,
    normalScale: new T.Vector2(0.85, 0.85),
    color: 0xc7c5ca,
    vertexColors: true,
    roughness: 0.72,
  })
}

function keeper(beacon: T.Group, wall: T.Material, dark: T.Material) {
  const house = new T.Group()
  house.position.set(7.52, 0, -0.81)
  house.rotation.y = -0.44
  beacon.add(house)
  const shingles = masonry(0xad4737, 4.2, 1.3, 8)
  const stone = masonry(0x7c7163, 2.7, 0.45)
  const paneLight = pane()
  const oak = grain(0x714427, 1.5, 1.1)
  box(house, wall, [8.84, 4.42, 5], [0, 5.43, 0])
  box(house, stone, [9.32, 2.1, 5.42], [0, 2.68, 0])
  gable(house, wall, [8.84, 1.37, 5], [0, 8.31, 0])
  for (const s of [-1, 1]) {
    box(house, shingles, [9.56, 0.26, 3.46], [0, 8.346, s * 1.385]).rotation.x = s * 0.511
    box(house, dark, [9.44, 0.128, 0.083], [0, 7.461, s * 2.919])
    for (const j of [-1, 1]) {
      const x = j * 2.61
      box(house, dark, [1.261, 1.746, 0.204], [x, 5.79, 2.522 * s])
      box(house, paneLight, [1.057, 1.553, 0.084], [x, 5.79, 2.593 * s])
      box(house, wall, [1.409, 0.184, 0.281], [x, 4.885, 2.62 * s])
      box(house, wall, [0.081, 1.583, 0.115], [x, 5.79, 2.638 * s])
      box(house, wall, [1.07, 0.09, 0.115], [x, 6.01, 2.638 * s])
      box(house, dark, [0.092, 3.94, 0.13], [j * 4.239, 5.61, s * 2.557])
      box(house, oak, [0.176, 0.196, 3.447], [4.53 * j, 8.247, 1.417 * s]).rotation.x = 0.511 * s
    }
    box(house, oak, [1.334, 2.414, 0.151], [0.074, 4.847, 2.552 * s])
    for (let j = 0; j < 6; j++)
      box(house, dark, [0.023, 2.266, 0.034], [j * 0.207 - 0.426, 4.849, 2.63 * s])
    box(house, dark, [0.182, 1.65, 1.25], [4.423 * s, 5.84, 0])
    box(house, wall, [0.151, 0.092, 1.25], [4.52 * s, 5.84, 0])
    box(house, wall, [0.131, 1.66, 0.079], [4.54 * s, 5.84, 0])
    column(house, dark, 0.423, 0.423, 0.25, [s * 4.42, 7.868, 0], 20).rotation.z = Math.PI / 2
  }
  box(house, dark, [9.582, 0.107, 0.176], [0, 9.229, 0])
  box(house, stone, [0.731, 2.01, 0.84], [2.715, 9.028, -0.76])
  box(house, oak, [0.975, 0.221, 1.041], [2.715, 10.091, -0.76])
  box(house, dark, [0.683, 0.387, 0.692], [2.715, 10.35, -0.76])
  for (let j = 0; j < 6; j++)
    box(house, stone, [1.85, 0.21, 0.37], [0.074, 3.61 - 0.192 * j, 2.823 + 0.35 * j])
  finish(house)
}

export async function lighthouse() {
  const scene = new T.Scene()
  const [stone, dome] = await Promise.all([headland(), sky(scene, 'evening', 1.45, 0.088, 0.86)])
  dome.color.multiply(new T.Color(1.24, 0.89, 0.76))
  const water = reflectingWater(scene, 'coast')
  const red = grain(0xb3392d, 4, 1)
  const lime = grain(0xf1e7ca, 3, 1.7)
  const dark = matte(0x24333b, 0.44)
  const lensMap = paint(64, 256, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 256)
    for (const [p, c] of [
      [0, '#b96421'],
      [0.22, '#ffd577'],
      [0.51, '#fffad2'],
      [0.82, '#ffc575'],
      [1, '#a44d18'],
    ] as const)
      g.addColorStop(p, c)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 64, 256)
    ctx.fillStyle = '#87382280'
    for (let i = 0; i < 16; i++) ctx.fillRect(0, i * 16, 64, 2)
  })
  const lens = new T.MeshBasicMaterial({ map: lensMap, color: new T.Color(2.93, 1.83, 1.03) })
  const frame = grain(0x6e6555, 1, 1)
  const beacon = new T.Group()
  const x = -5.5,
    z = -139.647
  scene.add(beacon)
  beacon.position.set(x, 0, z)
  column(beacon, masonry(0x9d9583, 6, 1), 3.043, 3.41, 3.25, [0, 4.065, 0], 48)
  for (let i = 0; i < 5; i++) {
    column(
      beacon,
      i % 2 ? red : lime,
      2.912 - i * 0.139,
      3.051 - i * 0.139,
      3.12,
      [0, 7.235 + i * 3.12, 0],
      48,
    )
  }
  for (let i = 0; i < 5; i++) {
    const depth = 3.031 - i * 0.139
    const level = 7.261 + i * 3.12
    for (let j = 0; j < 3; j++) {
      const a = (j * tau) / 3
      const at = (z: number, y: number): XYZ => [z * Math.sin(a), y, z * Math.cos(a)]
      box(beacon, frame, [0.818, 1.289, 0.152], at(depth - 0.024, level)).rotation.y = a
      box(beacon, dark, [0.619, 1.019, 0.103], at(depth + 0.082, level)).rotation.y = a
      box(beacon, lime, [0.891, 0.144, 0.382], at(depth, level - 0.619)).rotation.y = a
      box(beacon, frame, [0.073, 1.056, 0.116], at(depth + 0.154, level)).rotation.y = a
      box(beacon, frame, [0.663, 0.074, 0.116], at(depth + 0.154, level + 0.082)).rotation.y = a
    }
  }
  column(beacon, dark, 3.28, 2.318, 0.568, [0, 21.549, 0], 48)
  column(beacon, dark, 3.32, 3.32, 0.173, [0, 21.9, 0], 48)
  column(beacon, red, 1.86, 2.084, 0.744, [0, 22.371, 0], 24)
  column(beacon, lens, 1.651, 1.651, 1.931, [0, 23.663, 0], 32)
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16
    column(beacon, dark, 0.075, 0.075, 2.22, [1.71 * Math.sin(a), 23.714, 1.71 * Math.cos(a)], 8)
    column(beacon, dark, 0.037, 0.037, 1.044, [3.107 * Math.sin(a), 22.492, 3.107 * Math.cos(a)], 6)
    rod(
      beacon,
      dark,
      [2.36 * Math.sin(a), 20.71, 2.36 * Math.cos(a)],
      [3.239 * Math.sin(a), 21.849, 3.239 * Math.cos(a)],
      0.063,
      6,
    )
  }
  for (const y of [22.485, 23.004])
    mesh(beacon, new T.TorusGeometry(3.107, 0.043, 8, 48), dark, [0, y, 0]).rotation.x = Math.PI / 2
  column(beacon, red, 0.17, 2.46, 1.488, [0, 25.419, 0], 36)
  column(beacon, dark, 2.476, 2.476, 0.132, [0, 24.681, 0], 48)
  column(beacon, dark, 0.039, 0.079, 1.96, [0, 26.667, 0])
  oval(beacon, dark, [0.334, 0.334, 0.334], [0, 26.15, 0])
  keeper(beacon, lime, dark)
  finish(beacon)
  glow(scene, [x, 23.666, z + 2.29], 16, 0xffb756)
  rocks(scene, stone, [x, 4.47, z], 121, 18.6)
  rocks(scene, stone, [13, 0.79, -111], 42, 6.71)
  rocks(scene, stone, [129, 6.8, -424], 46, 93)
  rocks(scene, stone, [-155, 3.7, -535], 47, 103)
  daylight(scene, [0, 13, z], 25, 1.08, 0.33, 0xffbf86, 3.77, 0.82)
  scene.fog = new T.FogExp2(0xc3b0ae, 0.00204)
  return {
    scene,
    subject: new T.Vector3(x, 23.663, z + 1.785),
    setTime: water.setTime,
    setExposure: water.setExposure,
    dispose: water.dispose,
  }
}

function rig(color: string, num: string) {
  const boat = new T.Group()
  const hull = grain(0xf9f8e8, 2, 1)
  const stripe = matte(0x153e55)
  const spar = matte(0x435c63)
  const graphic = paint(512, 1024, (ctx) => {
    ctx.fillStyle = '#fff9e3'
    ctx.fillRect(0, 0, 512, 1024)
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 512, 221)
    ctx.fillRect(0, 905, 512, 63)
    ctx.beginPath()
    ctx.moveTo(0, 264)
    ctx.lineTo(490, 709)
    ctx.lineTo(490, 820)
    ctx.lineTo(0, 434)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = '#4c556470'
    ctx.lineWidth = 1.6
    for (let j = 1; j < 15; j++) {
      ctx.beginPath()
      ctx.moveTo(0, j * 76)
      ctx.lineTo(512, j * 76 - 19)
      ctx.stroke()
      ctx.fillStyle = '#57473429'
      ctx.fillRect(422, j * 76 - 16, 90, 5)
    }
    ctx.fillStyle = '#183751'
    ctx.font = 'bold 104px Arial'
    ctx.fillText(num, 265, 438)
    const seam = ctx.createLinearGradient(0, 0, 512, 0)
    seam.addColorStop(0, '#331b1d47')
    seam.addColorStop(0.13, '#382a1b00')
    seam.addColorStop(0.5, '#fffbea11')
    seam.addColorStop(0.96, '#7548352a')
    seam.addColorStop(1, '#28170f66')
    ctx.fillStyle = seam
    ctx.fillRect(0, 0, 512, 1024)
    for (const x of [8, 15, 482, 497]) ctx.fillRect(x, 0, 3, 1024)
  })
  graphic.anisotropy = 8
  const cloth = new T.MeshStandardMaterial({
    map: graphic,
    roughness: 0.88,
    side: T.DoubleSide,
    emissive: 0x191616,
  })
  const mainsail = new ParametricGeometry(
    (u, v, p) => {
      const w = 4.79 * (1 - 0.96 * v)
      p.set(
        0.846 - w * (1 - u),
        1.61 + 9.26 * v,
        0.135 + 0.61 * Math.sin(u * Math.PI) * (1 - 0.88 * v),
      )
    },
    34,
    29,
  )
  mesh(boat, mainsail, cloth, [0, 0, 0])
  const canvas = paint(384, 768, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 384, 0)
    g.addColorStop(0, '#e7d3ae')
    g.addColorStop(0.18, '#fff9e1')
    g.addColorStop(0.8, '#fff1cd')
    g.addColorStop(1, '#cfb58c')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 384, 768)
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = '#674e3033'
      ctx.fillRect(0, i * 64, 384, 2)
      ctx.fillStyle = '#ffffefcf'
      ctx.fillRect(0, i * 64 + 2, 384, 2)
    }
  })
  const jib = new T.MeshStandardMaterial({ map: canvas, roughness: 0.81 })
  jib.side = T.DoubleSide
  const sail = new ParametricGeometry(
    (u, v, p) => {
      const w = 3.19 * (1 - 0.984 * v)
      p.set(
        1.097 + w * u,
        1.31 + 7.81 * v - 0.27 * u,
        0.02 + (0.83 * Math.sin(u * Math.PI) + 0.021 * Math.sin(48 * v + u * 6)) * (1 - v),
      )
    },
    24,
    21,
  )
  mesh(boat, sail, jib, [0, 0, 0])
  hull.side = stripe.side = T.DoubleSide
  const beam = (u: number) => 1.21 * Math.max(0.001, 1 - ((u - 0.446) / 0.559) ** 2) ** 0.72
  const deck = (u: number) => 0.716 + 0.24 * u ** 4 + 0.11 * (1 - u) ** 5
  mesh(
    boat,
    new ParametricGeometry(
      (u, v, p) => {
        p.set(u * 9.83 - 4.85, deck(u), beam(u) * (1 - 2 * v))
      },
      48,
      2,
    ),
    hull,
    [0, 0, 0],
  )
  for (const s of [-1, 1]) {
    for (const [low, high, finish] of [
      [0, 0.55, stripe],
      [0.55, 0.91, hull],
      [0.91, 0.96, stripe],
      [0.96, 1, hull],
    ] as const) {
      mesh(
        boat,
        new ParametricGeometry(
          (u, v, p) => {
            const a = low + (high - low) * v
            p.set(
              (u * 9.83 - 4.85) * (0.946 + 0.054 * a),
              deck(u) * a - 0.65 * (1 - a),
              s * beam(u) * (0.675 + 0.325 * a),
            )
          },
          42,
          2,
        ),
        finish,
        [0, 0, 0],
      )
    }
    for (let k = 0; k < 8; k++) {
      const u = 0.051 + 0.122 * k
      const x = u * 9.83 - 4.85
      column(boat, spar, 0.012, 0.017, 0.325, [x, deck(u) + 0.149, s * beam(u)], 6)
      if (k > 0) {
        const prev = u - 0.122
        rod(
          boat,
          spar,
          [x - 1.199, deck(prev) + 0.292, s * beam(prev)],
          [x, deck(u) + 0.292, s * beam(u)],
          0.009,
          5,
        )
      }
    }
    rod(boat, spar, [0.73, 0.85, s * 1.13], [0.97, 7.62, 0], 0.012)
  }
  box(boat, hull, [3.06, 0.413, 1.39], [-0.309, 0.91, 0])
  for (let j = -1; j <= 1; j++)
    box(boat, stripe, [0.791, 0.178, 1.413], [-0.324 + j * 0.881, 0.949, 0])
  box(boat, spar, [3.18, 0.051, 1.458], [-0.309, 1.122, 0])
  column(boat, spar, 0.049, 0.076, 10.316, [0.977, 5.87, 0])
  rod(boat, spar, [-4, 1.524, 0], [1.039, 1.524, 0], 0.063)
  rod(boat, spar, [-4.38, 0.89, 0], [0.97, 10.93, 0], 0.017)
  rod(boat, spar, [4.615, 0.894, 0], [0.97, 9.349, 0], 0.017)
  box(boat, hull, [0.062, 1.29, 1.301], [-4.826, 0.174, 0])
  finish(boat)
  return boat
}

export async function regatta() {
  const scene = new T.Scene()
  const [stone] = await Promise.all([headland(), sky(scene, 'alps', 2.461, 0.298, 1.17)])
  scene.fog = new T.FogExp2(0xc2d9e4, 0.00282)
  rocks(scene, stone, [-54, 7, -301], 120, 48)
  rocks(scene, stone, [74, 5, -344], 118, 77)
  const water = reflectingWater(scene, 'sea')
  const boat = rig('#dd4932', '24')
  boat.position.set(-1.36, 0, -66.262)
  scene.add(boat)
  const white = new T.MeshBasicMaterial({ color: 0xe4f4ea })
  const random = randomSequence(828)
  instances(boat, new T.SphereGeometry(1, 6, 4), white, 410, (o, c) => {
    const x = random() * 13 - 8.43
    const z = Math.min(1, Math.max(0, 3.7 - x) * 0.3) + 0.35 + random() * 0.45
    o.position.set(x, random() ** 4 * 0.268 + 0.016, z)
    o.scale.set(0.083 + random() * 0.199, 0.024 + random() * 0.029, 0.062)
    c.setScalar(0.48 + 0.78 * random())
  })
  const other = rig('#0e6293', '09')
  other.position.set(12.9, 0, -103)
  scene.add(other)
  const marker = matte(0xf3a425)
  column(scene, marker, 0.221, 0.673, 1.55, [-7.39, 0.558, -55])
  column(scene, matte(0xece1c9), 0.35, 0.414, 0.215, [-7.39, 0.998, -55])
  mesh(scene, new T.TorusGeometry(0.127, 0.024, 6, 16), marker, [-7.39, 1.37, -55])
  column(scene, matte(0x2a3d45), 0.627, 0.665, 0.132, [-7.39, 0.106, -55])
  daylight(scene, [0, 4, -65], 42, -1.08, 1.25, 0xfff6e2, 2.87, 1.13)
  const motion = crossing('regatta', boat, [-1.376, 7.236, -65.851], 42, 18)
  return {
    scene,
    subject: motion.subject,
    setExposure: water.setExposure,
    dispose: water.dispose,
    setTime(seconds: number) {
      motion.setTime(seconds)
      water.setTime(seconds)
      other.position.x = 12.9 + 8 * Math.sin(0.32 * seconds)
    },
  }
}
