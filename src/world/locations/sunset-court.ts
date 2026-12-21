import * as T from 'three'
import { branch, instances, mesh, paint, randomSequence, tau, type XYZ } from '../sets/common'
import { ball } from '../sets/motion/court'
import { box, column, finish, grain, matte, rod } from '../sets/field'
import { contacts } from '../sets/surfaces'
import { canopy, horizon } from './outdoors'
import { accent, light, panel } from './stage'

const width = 10.97
const baseline = 11.885
const serviceLine = 6.4
const post = width / 2 + 0.914

/** Model the curved white tape separately from the cords, so it survives a
 * wide aperture. The sling in the middle of the net pulls it down to 914 mm. */
function net(court: T.Group) {
  const group = new T.Group()
  court.add(group)
  const cord = matte(0x193536)
  const tape = matte(0xfff9e5)
  const green = matte(0x123c32)
  const cap = matte(0xb18852, 0.27)
  const top = (x: number) => 0.914 + 0.156 * (x / post) ** 2
  const sections = 226
  for (let j = 0; j <= sections; j++) {
    const x = ((j / sections) * 2 - 1) * post
    const h = top(x) - 0.049
    column(group, cord, 0.00175, 0.00175, h, [x, h / 2, 0], 4)
  }
  for (let j = 1; j <= 15; j++) {
    const line: XYZ[] = Array.from({ length: 13 }, (_, i) => {
      const x = (i / 6 - 1) * post
      return [x, ((top(x) - 0.06) * j) / 15, 0]
    })
    branch(group, line, 0.00155, cord, 16)
  }
  const bias = new T.BoxGeometry(2 * post, 0.054, 0.014, 50)
  const p = bias.getAttribute('position')
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + top(p.getX(i)) - 0.027)
  bias.computeVertexNormals()
  mesh(group, bias, tape, [0, 0, 0])
  box(group, tape, [0.049, 0.915, 0.026], [0, 0.457, 0])
  for (const side of [-1, 1]) {
    const x = post * side
    column(group, green, 0.043, 0.051, 1.099, [x, 0.5495, 0])
    column(group, cap, 0.051, 0.051, 0.026, [x, 1.1, 0])
    column(group, cap, 0.022, 0.029, 0.097, [x, 0.87, 0.059], 10)
  }
  finish(group)
}

function surface(court: T.Group) {
  const track = new T.Group()
  court.add(track)
  const white = matte(0xfaf3dc)
  const grass = grain(0x347365, 18, 33)
  const outer = grain(0x9b5341, 32, 32)
  grass.bumpMap = grass.map
  grass.bumpScale = 0.0013
  box(track, outer, [24, 0.051, 39], [0, -0.028, 0])
  box(track, grass, [width, 0.027, 2 * baseline], [0, -0.0135, 0])
  for (const side of [-1, 1]) {
    for (const x of [width / 2, 4.115])
      box(track, white, [0.05, 0.002, baseline * 2], [x * side, 0.001, 0])
    box(track, white, [width, 0.002, 0.084], [0, 0.001, baseline * side])
    box(track, white, [8.23, 0.002, 0.048], [0, 0.001, serviceLine * side])
    box(track, white, [0.05, 0.002, 0.14], [0, 0.001, (baseline - 0.096) * side])
  }
  box(track, white, [0.05, 0.002, serviceLine * 2], [0, 0.001, 0])
  finish(track)
}

function racket(court: T.Group) {
  const frame = new T.Group()
  court.add(frame)
  const vermilion = matte(0xdf4f27, 0.32)
  const graphite = matte(0x183746, 0.31)
  const white = matte(0xf3eddf)
  const length = 0.183
  const w = 0.132
  const shape: XYZ[] = Array.from({ length: 49 }, (_, i) => {
    const a = (tau * i) / 48
    return [Math.sin(a) * w, Math.cos(a) * length, 0]
  })
  branch(frame, shape, 0.0092, vermilion, 48)
  for (const side of [-1, 1]) {
    branch(
      frame,
      [
        [side * w * 0.81, -0.106, 0],
        [side * 0.058, -0.173, 0],
        [side * 0.018, -0.269, 0],
        [0, -0.35, 0],
      ],
      0.0091,
      graphite,
      12,
    )
  }
  for (const [x, y, n] of [
    [w, length, 8],
    [length, w, 10],
  ] as const) {
    for (let i = 0; i < 2 * n; i++) {
      const s = (i + 0.5) / n - 1
      const h = y * Math.sqrt(1 - s * s)
      if (x === w) rod(frame, white, [s * x, -h, 0], [s * x, h, 0], 0.00085, 4)
      else rod(frame, white, [-h, s * x, 0], [h, s * x, 0], 0.00085, 4)
    }
  }
  column(frame, white, 0.017, 0.018, 0.186, [0, -0.413, 0])
  for (let i = 0; i < 12; i++)
    column(frame, graphite, 0.0182, 0.0182, 0.001, [0, -0.334 - i * 0.014, 0]).rotation.z = -0.21
  column(frame, vermilion, 0.022, 0.022, 0.012, [0, -0.506, 0])
  finish(frame)
  frame.position.set(2.67, 0.468, 0.077)
  frame.rotation.set(-0.38, 0, 0.21)
  const sphere = ball(0.0335, true)
  const balls: XYZ[] = [
    [2.25, 0.034, 0.486],
    [2.36, 0.034, 0.55],
    [-0.42, 0.034, 1.55],
    [2.71, 0.034, 2.94],
  ]
  balls.forEach((position, index) => {
    const item = index ? sphere.clone() : sphere
    item.position.set(...position)
    item.rotation.set(0.34 * index, 1.43 + 2.7 * index, index * 1.34 - 0.15)
    item.traverse((piece) => (piece.castShadow = true))
    court.add(item)
  })
  contacts(
    court,
    balls.map(([x, , z]) => [x, 0.004, z]),
    0.144,
    0.106,
    0.52,
  )
}

function surrounds(court: T.Group) {
  const structure = new T.Group()
  court.add(structure)
  const steel = matte(0x21433a)
  const concrete = grain(0xe0caa8, 16, 1)
  const green = grain(0x16534e, 14, 1)
  const cream = matte(0xe5e3cc)
  const sunlit = new T.MeshBasicMaterial({ color: 0xffdaa8 })
  const map = paint(128, 128, (c) => {
    c.strokeStyle = '#5d736d'
    c.lineWidth = 2.5
    c.beginPath()
    for (let i = -2; i < 4; i++) {
      c.moveTo(i * 64, 0)
      c.lineTo(i * 64 + 128, 128)
      c.moveTo(i * 64, 0)
      c.lineTo(i * 64 - 128, 128)
    }
    c.stroke()
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(108, 12)
  const fence = new T.MeshStandardMaterial({ map, alphaTest: 0.31, side: T.DoubleSide })
  for (const x of [-10.04, 10.04]) {
    box(structure, green, [0.061, 1.56, 38], [x, 0.78, 0])
    panel(structure, fence, 38, 2.39, [x, 2.305, 0], (-Math.sign(x) * Math.PI) / 2)
    for (const z of [-18, -15.3, -12.42, -5.46, -3, 0, 3, 6, 9, 12, 15, 18])
      column(structure, steel, 0.033, 0.039, 3.5, [x, 1.75, z])
    rod(structure, steel, [x, 3.5, -18], [x, 3.5, 18], 0.011)
    for (const z of [-3.9, 4.2, 13.69]) {
      column(structure, steel, 0.064, 0.12, 8.37, [x, 4.16, z])
      box(structure, steel, [2.48, 0.81, 0.29], [x, 8.25, z])
      for (let j = -3; j <= 3; j++)
        for (const y of [8.08, 8.42])
          column(structure, sunlit, 0.132, 0.14, 0.08, [x + j * 0.34, y, z + 0.14], 10).rotation.x =
            Math.PI / 2
    }
  }
  box(structure, green, [20.17, 1.78, 0.098], [0, 0.89, -17.4])
  box(structure, cream, [20.17, 0.064, 0.127], [0, 1.768, -17.4])
  for (let j = -5; j <= 5; j++) column(structure, steel, 0.032, 0.054, 3.35, [j * 2, 1.68, -17.49])
  rod(structure, steel, [-10, 3.35, -17.49], [10, 3.35, -17.49], 0.043)
  panel(structure, fence, 20.1, 1.74, [0, 2.499, -17.51])
  // The opposite baseline opens onto a clubhouse and score court. A low
  // gate forms a break in the green windscreen at the side of the entrance.
  box(structure, green, [20.17, 1.36, 0.084], [0, 0.68, 17.39])
  panel(structure, fence, 20.1, 2.07, [0, 2.37, 17.4], Math.PI)
  for (const x of [-10, -7.2, -4.6, -1.8, 1.1, 3.91, 6.83, 8.46, 10])
    column(structure, steel, 0.043, 0.053, 3.5, [x, 1.75, 17.36], 9)
  rod(structure, steel, [-10, 3.46, 17.36], [10, 3.46, 17.36], 0.029, 6)
  const windows = matte(0x597b82, 0.24)
  box(structure, concrete, [17.3, 4.13, 3.87], [-2.1, 2.06, 21.46])
  box(structure, steel, [18, 0.24, 5.36], [-2.1, 4.13, 21.13])
  box(structure, cream, [17.9, 0.11, 5.3], [-2.1, 3.98, 21.13])
  for (let i = 0; i < 17; i++) {
    const x = -10.12 + i
    box(structure, windows, [0.924, 2.11, 0.07], [x, 2.06, 19.48])
    box(structure, cream, [0.92, 0.054, 0.07], [x, 1.72, 19.43])
    if (i % 3 === 0) column(structure, cream, 0.089, 0.14, 4.02, [x, 2.01, 18.81], 9)
  }
  const scoreboard = paint(640, 384, (c) => {
    c.fillStyle = '#20443d'
    c.fillRect(0, 0, 640, 384)
    c.strokeStyle = '#f6e4c9'
    c.lineWidth = 6
    c.strokeRect(12, 12, 616, 360)
    c.fillStyle = '#f6e4c9'
    c.font = 'bold 52px Georgia'
    c.fillText('COURT    02', 132, 88)
    c.fillRect(57, 118, 528, 4)
    c.font = 'bold 56px Consolas'
    c.fillText('A     6   2   15', 53, 207)
    c.fillText('B     4   3   30', 53, 305)
  })
  panel(
    structure,
    new T.MeshStandardMaterial({ map: scoreboard }),
    3.13,
    1.876,
    [4.73, 2.44, 17.253],
    Math.PI,
  )
  for (let i = 0; i < 5; i++)
    box(structure, concrete, [11, 0.36, 0.78], [5, 0.19 + i * 0.36, -18.41 - 0.78 * i])
  finish(structure)
  const seats = instances(court, new T.BoxGeometry(0.433, 0.413, 0.134), cream, 100, (o, c, i) => {
    const j = i % 20
    const row = Math.floor(i / 20)
    o.position.set(j * 0.53 - 0.16, 0.591 + row * 0.36, -18.65 - 0.78 * row)
    o.rotation.x = -0.093
    c.setHex(row % 2 === 1 ? 0xd69268 : 0xe6e3cd)
  })
  seats.receiveShadow = true
  const r = randomSequence(44)
  const trees = Array.from(
    { length: 95 },
    (_, i) => new T.Vector3(i * 0.96 - 45, 3.34 + r() * 2.3, -24.2 - r() * 8.41),
  )
  for (let i = 0; i < 79; i++) {
    const side = i % 2 === 0 ? 1 : -1
    const z = -14 + i * 0.544
    // Preserve a gap for the setting sun over the west fence.
    const height = side < 0 && z < -0.85 ? 0.49 + r() * 0.6 : 1.12 + r() * 1.68
    trees.push(new T.Vector3(side * (14 + r() * 6.2), height, z + r() * 1.38))
  }
  for (let i = 0; i < 26; i++)
    trees.push(new T.Vector3(i * 1.26 - 14, 5.21 + r() * 2.4, 25 + r() * 5))
  const hedge = trees.map((p) => new T.Vector3(p.x, 0.75 + r(), p.z - 1.74))
  instances(
    court,
    new T.CylinderGeometry(0.087, 0.21, 1, 6),
    matte(0x47382e),
    trees.length,
    (o, _, i) => {
      const t = trees[i]!
      o.position.set(t.x, t.y * 0.5, t.z)
      o.scale.set(1, t.y + 0.41, 1)
      o.rotation.z = 0.16 * r() - 0.08
    },
  )
  canopy(
    court,
    hedge,
    4,
    2.84,
    (c, r, y) => c.setHSL(0.192 + r() * 0.127, 0.46, 0.039 + r() * 0.05 + y * 0.04),
    641,
  )
  canopy(
    court,
    trees,
    6,
    3.22,
    (c, r, y) => c.setHSL(0.171 + r() * 0.115, 0.5, 0.048 + r() * 0.07 + y * 0.06),
    111,
  )
}

export function sunsetCourt(scene: T.Scene) {
  const direction: XYZ = [-2.52, 1.31, -6.34]
  scene.fog = new T.FogExp2(0xf7bf90, 0.0145)
  horizon(scene, 0x6e98b9, 0xffc697, 0.47, { direction, tint: 0xffc479, radius: 0.014 })
  light(scene, direction, 0xffb069, 4.51, 0xdcecff, 0xffdfcf, 1.39)
  accent(scene, [3.45, 2.6, 4.12], 0xffeadd, 1.91)
  accent(scene, [-2.92, 1.71, 3.44], 0xfff5ed, 0.63)
  const court = new T.Group()
  scene.add(court)
  // A diagonal approach keeps the service line clear of the moving feet.
  court.rotation.y = -0.46
  court.position.set(0.345, 0, -6.932)
  surface(court)
  net(court)
  racket(court)
  surrounds(court)
}
