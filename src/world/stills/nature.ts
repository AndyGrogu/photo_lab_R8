import * as T from 'three'
import {
  box,
  branch,
  cloth,
  disc,
  globe,
  glow,
  group,
  lights,
  mat,
  mesh,
  pi,
  paint,
  randomSequence,
  repeat,
  ring,
  tau,
  turn,
  type XYZ,
} from './kit'
import { leafShape } from '../sets/common'

const desaturated = [0x7f9453, 0xb4bd6d, 0x598054, 0x587f43, 0x87945e]

function fern(g: T.Group, base: XYZ, size: number, yaw: number, green: T.Material) {
  const leaves = group(g, ...base)
  leaves.rotation.y = yaw
  leaves.scale.setScalar(size)
  const arc = new T.CatmullRomCurve3([
    new T.Vector3(0, 0, 0),
    new T.Vector3(0.34, 2, 0.6),
    new T.Vector3(0, 3.5, 4),
  ])
  mesh(leaves, new T.TubeGeometry(arc, 16, 0.037, 6, false), mat(0x4d6336, 0.88), [0, 0, 0])
  repeat(leaves, leafShape(), green, 22, (o, i) => {
    const a = i % 2 ? 1 : -1,
      k = Math.floor(i / 2) / 12 + 0.08
    const len = 0.35 + Math.sin(pi * k) * 0.82
    o.position.copy(arc.getPoint(k))
    o.scale.set(0.45 * len, len, 0.23 * len)
    o.rotation.set(0.55, -a * 0.43, a * 1.24)
    return desaturated[i % 5]!
  })
}
export function terrarium(g: T.Group) {
  const metal = mat(0x91612a, 0.32, 0.84)
  const glass = mat(0x9bddd2, 0.07, 0.52, {
    transparent: true,
    opacity: 0.113,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const pot = group(g, 0, 0, -2.45)
  pot.rotation.y = pi / 8
  disc(pot, metal, [0, 1.1, 0], 10.42, 2.2, 8)
  disc(pot, mat(0x372518), [0, 2.73, 0], 10.17, 1.18, 8)
  for (const [y, h, r, b] of [
    [9.16, 14, 10.26, 10.26],
    [19.16, 6, 4.25, 10.26],
  ] as const) {
    mesh(pot, new T.CylinderGeometry(r, b, h, 8, 1, true), glass, [0, y, 0]).castShadow = false
    for (let i = 0; i < 8; i++) {
      const a = (tau / 8) * i,
        s = Math.sin(a),
        c = Math.cos(a),
        x2 = Math.sin(a + tau / 8) * r,
        z2 = Math.cos(a + tau / 8) * r
      branch(
        pot,
        [
          [s * b, y - h / 2, c * b],
          [s * r, y + h / 2, c * r],
        ],
        0.094,
        metal,
        2,
      )
      branch(
        pot,
        [
          [s * r, y + h / 2, c * r],
          [x2, y + h / 2, z2],
        ],
        0.101,
        metal,
        2,
      )
    }
  }
  const r = randomSequence(8165)
  const moss = mat(0xf9ffe4, 0.83)
  repeat(pot, new T.IcosahedronGeometry(1, 1), moss, 380, (d, i) => {
    const a = r() * tau,
      radius = Math.sqrt(r()) * 8.72
    d.position.set(Math.sin(a) * radius, 3.12 + r() * 0.39 + radius * 0.043, Math.cos(a) * radius)
    d.scale.setScalar(0.26 + r() ** 2 * 0.87)
    d.rotation.set(r() * pi, r() * pi, r())
    return desaturated[i % 5]!
  })
  const green = mat(0xf2ffeb, 0.58, 0, { side: T.DoubleSide })
  for (const [x, z, h, d] of [
    [-5, -3, 2.41, 0],
    [5, -4, 2.4, 0],
    [3, -7, 2, 0],
    [-4, 2, 1.1, 0.5],
    [5.65, 1, 1.4, 0],
    [-0.5, -4, 1.5, 0],
  ] as const)
    fern(pot, [x, 3.6, z], h, x < 0 ? -0.8 + d : 1.1 + d, green)
  const red = mat(0xb63819, 0.39),
    stem = mat(0xe4d6bc, 0.7),
    spot = mat(0xf4e5c1, 0.67)
  const fungus = (x: number, z: number, scale: number, tilt: number) => {
    const m = group(g, x, 3.7, z)
    m.rotation.z = tilt
    m.scale.setScalar(scale)
    branch(
      m,
      [
        [0, 0, 0],
        [0.28, 2.32, 0.06],
        [-0.08, 5.2, 0],
      ],
      0.55,
      stem,
      23,
    )
    globe(m, stem, [0, 4.43, 0], [1.19, 0.34, 1.2])
    globe(m, stem, [0, 5.09, 0], [2.56, 0.34, 2.62])
    turn(
      m,
      red,
      [0, 0, 0],
      [
        [0, 5],
        [2.83, 5.01],
        [2.95, 5.21],
        [2.79, 5.55],
        [2.41, 6.1],
        [1.72, 6.65],
        [0.95, 7.06],
        [0, 7.22],
      ],
    )
    repeat(m, new T.SphereGeometry(1, 12, 7), spot, 33, (d, i) => {
      const a = i * 2.3999,
        radius = Math.sqrt((i + 0.6) / 34) * 2.8
      d.position.set(
        Math.sin(a) * radius,
        7.225 - 0.184 * radius * radius - 0.086 * radius,
        Math.cos(a) * radius,
      )
      d.scale.setScalar(0.081 + r() * 0.078)
    })
  }
  fungus(0, -1.48, 1, 0)
  fungus(-3.77, 0.42, 0.64, 0.21)
  fungus(3.62, 1.92, 0.54, -0.27)
  lights(g, 4, 921, [0xd0eaa7, 0x9be7be, 0xf5deac])
  for (let i = 0; i < 6; i++) fern(g, [-28 + i * 11, 0, -31], 7, i % 2 ? 0.54 : -0.64, green)
}

function flowerPetals() {
  const blade = leafShape(7, 12)
  const pos = blade.attributes.position!,
    uv = blade.attributes.uv!
  const color = []
  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i) - 0.5,
      v = uv.getY(i)
    const width =
      Math.pow(Math.max(0, Math.sin(v * 2.72)), 0.7) * Math.min(1, (1.001 - v) ** 0.51 * 3)
    const curve =
      0.17 * Math.sin(v * pi) - 0.12 * v * v + (0.58 * u * u - 0.041 * Math.cos(18 * u)) * width
    pos.setXYZ(i, u * (width + 0.015), v, curve)
    const tone = 0.48 + 0.52 * v + 0.06 * Math.cos(25 * u)
    color.push(0.68 + 0.32 * v, tone, tone * 0.93)
  }
  blade.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  blade.computeVertexNormals()
  const map = paint(128, 256, (c) => {
    c.fillStyle = '#fff7f9'
    c.fillRect(0, 0, 128, 256)
    const r = randomSequence(94)
    for (let i = 0; i < 42; i++) {
      const x = r() * 128
      c.strokeStyle = 'rgba(122,35,26,' + (0.035 + r() * 0.14) + ')'
      c.beginPath()
      c.moveTo(64 + (x - 64) * 1.2, 260)
      c.quadraticCurveTo(x - 4, 158, x + 4, r() * 56)
      c.stroke()
    }
  })
  return {
    blade,
    petals: mat(0xffffff, 0.64, 0, {
      side: T.DoubleSide,
      vertexColors: true,
      map,
      bumpMap: map,
      bumpScale: 0.00008,
    }),
  }
}

function gerbera(
  parts: ReturnType<typeof flowerPetals>,
  g: T.Group,
  origin: XYZ,
  shade: number,
  angle: number,
  scale: number,
  seed: number,
) {
  const flower = group(g, ...origin)
  flower.rotation.set(-0.21 + 0.16 * Math.sin(seed), angle, angle)
  flower.scale.setScalar(scale)
  const rng = randomSequence(seed)
  const { blade, petals } = parts
  repeat(flower, blade, petals, 68, (o, i) => {
    const a = (tau * i) / 34 + (i >= 34 ? pi / 34 : 0) + rng() * 0.038,
      near = i >= 34
    o.position.set(-Math.sin(a) * 0.65, Math.cos(a) * 0.65, -1.24)
    o.rotation.set((near ? 0.31 : 0.045) + rng() * 0.21 - 0.105, rng() * 0.34 - 0.17, a, 'ZXY')
    o.scale.set(0.68 + rng() * 0.45, (near ? 3.47 : 4.28) + rng() * 0.76, near ? 1.39 : 1.64)
    return new T.Color(shade).multiplyScalar(0.77 + rng() * 0.38)
  })
  const centre = mat(0x623c14, 0.74)
  globe(flower, centre, [0, 0, -0.64], [1.38, 1.38, 0.62])
  repeat(flower, new T.SphereGeometry(1, 7, 4), mat(0xffffff, 0.85), 400, (o, i) => {
    const a = i * 2.4,
      r = 1.39 * Math.sqrt(i / 400)
    o.position.set(r * Math.sin(a), r * Math.cos(a), -0.06 - 0.315 * r * r)
    o.scale.set(0.083, 0.083, 0.166)
    o.rotation.set(-r * Math.cos(a) * 0.33, r * Math.sin(a) * 0.33, a)
    return i > 192 ? new T.Color(0xf7bb3e).multiplyScalar(0.62 + rng() * 0.64) : 0x703614
  })
}
export function bouquet(g: T.Group) {
  const glass = mat(0xc4e5dd, 0.13, 0.4, { transparent: true, opacity: 0.28, depthWrite: false })
  const vase = group(g, 0, 0, -8)
  turn(
    vase,
    glass,
    [0, 0, 0],
    [
      [0, 0],
      [6.32, 0],
      [7.8, 0.64],
      [8.5, 4],
      [7.5, 14],
      [4.6, 17],
      [4.34, 21],
      [4.64, 21.5],
      [4.16, 21.5],
      [3.8, 17],
      [6.9, 14],
      [7.85, 4],
      [7.34, 1.4],
      [0, 1.42],
    ],
  ).castShadow = false
  disc(vase, glass, [0, 5.2, 0], 7.33, 7.62)
  ring(vase, glass, [0, 21.42, 0], 4.5, 0.31)
  const stalk = mat(0x49703a, 0.65)
  const green = mat(0xf3fbea, 0.65, 0, { side: T.DoubleSide })
  const heads: [XYZ, number, number, number][] = [
    [[0, 36, 0], 0xf17d41, 0, 1.14],
    [[-9, 30, -5], 0xfad3c5, -0.44, 0.91],
    [[8.65, 30, -3], 0xe54939, 0.52, 1],
    [[-10, 42, -11], 0xf4b844, -0.19, 0.88],
    [[7.2, 44, -9], 0xffefa9, 0.28, 0.96],
    [[-2, 47, -15], 0xe3767f, -0.1, 0.71],
    [[14, 38, -8.7], 0xfda777, 0.67, 0.84],
    [[-16, 36, -10], 0xd04a4d, -0.67, 0.84],
  ]
  const parts = flowerPetals()
  for (const [[x, y, z], color, angle, scale] of heads) {
    branch(
      g,
      [
        [-x * 0.2, 2, -9],
        [x * 0.13, 20, -8],
        [x * 0.64, 25 + (y - 30) * 0.4, z * 0.7 - 4],
        [x, y, z - 1.44],
      ],
      0.19,
      stalk,
    )
    gerbera(parts, g, [x, y, z], color, angle, scale, 217 + Math.round(y * 13))
  }
  for (let i = 0; i < 8; i++) fern(g, [(i - 3) * 0.8, 17, -9], i % 2 ? 3 : 4.2, i * 0.93, green)
  const frame = mat(0xe5dfcc)
  const pane = glow(0xdbeafd, 1.18)
  for (let x = -78; x < 110; x += 23) {
    box(g, frame, [x, 40, -97], [2.65, 112, 2.7])
    if (x < 0) box(g, pane, [x + 11.5, 40, -100], [21.3, 112, 0.16])
  }
  box(g, frame, [0, 46, -97.4], [220, 3, 2.8])
  lights(g, 6, 626, [0xf3dc8e, 0xc6eeac, 0xffad6b])
}

export function chess(g: T.Group) {
  const board = group(g, 0, 0, 0)
  board.rotation.y = -0.38
  box(board, mat(0x472517, 0.51), [-2.55, 0.52, -2.55], [44, 1.05, 44], 0.44)
  const tile = new T.BoxGeometry(5.07, 0.165, 5.07)
  repeat(board, tile, mat(0xffffff, 0.33), 64, (o, i) => {
    const col = i % 8,
      row = Math.floor(i / 8)
    o.position.set((col - 4) * 5.08, 1.07, (row - 4) * 5.08)
    return (col + row) % 2 === 0 ? 0xd2b589 : 0x4d2a1b
  })
  const light = mat(0xf3e6c9, 0.31, 0.065),
    dark = mat(0x251e21, 0.29, 0.16),
    trim = mat(0xc09451, 0.25, 0.78)
  const piece = (
    x: number,
    z: number,
    darkSide: boolean,
    kind: 'queen' | 'king' | 'pawn' | 'rook' | 'bishop',
  ) => {
    const m = darkSide ? dark : light
    const base = group(board, x * 5.08, 1.17, z * 5.08)
    if (kind === 'pawn') base.scale.set(0.8, 0.62, 0.8)
    if (kind === 'rook') base.scale.set(0.97, 0.74, 0.97)
    turn(
      base,
      m,
      [0, 0, 0],
      [
        [0, 0],
        [1.83, 0],
        [1.98, 0.12],
        [1.98, 0.39],
        [1.82, 0.51],
        [1.54, 0.58],
        [1.61, 0.7],
        [1.56, 0.93],
        [1.25, 1.13],
        [1.08, 1.32],
        [0.86, 1.98],
        [0.69, 3],
        [0.68, 4.23],
        [0.86, 4.48],
        [1.2, 4.59],
        [1.23, 4.8],
        [0.91, 4.95],
        [0.86, 5.16],
        [1.1, 5.32],
        [0, 5.35],
      ],
      44,
    )
    ring(base, trim, [0, 0.49, 0], 1.84, 0.046)
    if (kind === 'pawn') {
      globe(base, m, [0, 6.36, 0], [1.32, 1.32, 1.32])
      return
    }
    if (kind === 'bishop') {
      globe(base, m, [0, 6.41, 0], [1.04, 1.55, 1.04])
      globe(base, trim, [0, 8, 0], [0.31, 0.37, 0.31])
      return
    }
    if (kind === 'rook') {
      disc(base, m, [0, 5.65, 0], 1.37, 0.91)
      repeat(base, new T.BoxGeometry(0.6, 0.8, 0.66), m, 6, (o, i) => {
        const a = (i * tau) / 6
        o.position.set(Math.sin(a), 6.35, Math.cos(a))
        o.rotation.y = a
      })
      return
    }
    turn(
      base,
      m,
      [0, 0, 0],
      [
        [0, 5.35],
        [0.78, 5.35],
        [0.88, 5.75],
        [1.31, 6.48],
        [1.44, 6.56],
        [1.41, 6.72],
        [1.31, 6.73],
        [0, 6.85],
      ],
      48,
    )
    if (kind === 'queen') {
      for (let i = 0; i < 9; i++) {
        const a = (tau * i) / 9
        globe(base, trim, [1.36 * Math.sin(a), 6.91, 1.36 * Math.cos(a)], [0.244, 0.39, 0.244])
      }
      globe(base, m, [0, 7, 0], [0.44, 0.45, 0.44])
    } else {
      box(base, m, [0, 7.43, 0], [0.48, 2.08, 0.46], 0.08)
      box(base, m, [0, 7.79, 0], [1.57, 0.47, 0.48], 0.07)
    }
  }
  piece(0, 0, false, 'queen')
  piece(-2, 2, false, 'king')
  piece(2, 1, false, 'pawn')
  piece(-3, 0, false, 'bishop')
  piece(1, -3, true, 'king')
  piece(2, -1, true, 'rook')
  piece(-2, -2, true, 'pawn')
  piece(-1, -4, true, 'bishop')
  piece(3, 3, false, 'pawn')
  piece(-1, 3, false, 'pawn')
  lights(g, 1, 781, [0xf8b66a, 0xee8439, 0x6cd2e9])
}

function crane(g: T.Group, color: number, size: number, yaw: number, position: XYZ) {
  const body = group(g, ...position)
  body.scale.setScalar(size)
  body.rotation.y = yaw
  const top: XYZ = [0, 2.5, 0],
    base: XYZ = [0, -1.7, 0],
    tail: XYZ = [7.2, 5, 0],
    tip: XYZ = [-6.9, 4.82, 0]
  const neck: XYZ = [-5.08, 6.3, 0],
    joint: XYZ = [-3.1, 2.55, 0]
  const fs: XYZ[] = []
  for (const s of [-1, 1]) {
    const a: XYZ = [-2.75, 0, s * 0.27],
      b: XYZ = [2.65, 0, s * 0.22],
      c: XYZ = [0, -1.4, s * 2.25]
    const wing: XYZ = [0.8, 4.35, s * 8.7],
      fold: XYZ = [0.1, 1.27, s * 4.53]
    fs.push(
      top,
      a,
      c,
      top,
      c,
      b,
      a,
      base,
      c,
      c,
      base,
      b,
      a,
      fold,
      c,
      fold,
      b,
      c,
      a,
      wing,
      fold,
      fold,
      wing,
      b,
      b,
      tail,
      base,
      b,
      top,
      tail,
      a,
      joint,
      base,
      a,
      top,
      joint,
      joint,
      neck,
      [-4.65, 4.94, s * 0.31],
      neck,
      tip,
      [-4.65, 4.94, s * 0.31],
      joint,
      top,
      neck,
    )
  }
  const geom = new T.BufferGeometry()
  geom.setAttribute('position', new T.Float32BufferAttribute(fs.flat(), 3))
  geom.computeVertexNormals()
  mesh(body, geom, mat(color, 0.84, 0, { side: T.DoubleSide, flatShading: true }), [0, 0, 0])
}
export function cranes(g: T.Group) {
  const string = mat(0xd9bc83)
  const mobile = group(g)
  mobile.rotation.y = -0.16
  const suspended: [XYZ, number, number, number][] = [
    [[0, 8.9, 0], 0xde3f27, 1, 0.41],
    [[-16, 14, -12], 0x0f9d9e, 0.89, -0.49],
    [[15, 4, -18], 0xf2ba4d, 0.8, 2.75],
    [[21, 21, -42], 0xf199a7, 0.62, 0.25],
    [[-33, 5, -35], 0x28559b, 0.64, 3.28],
  ]
  for (const [p, color, size, angle] of suspended) {
    crane(mobile, color, size, angle, p)
    const [x, y, z] = p
    disc(mobile, string, [x, (y + 53) / 2, z], 0.032, 53 - y, 8)
    globe(mobile, string, [x, y + size * 3.7, z], [0.4, 0.43, 0.4])
  }
  const paper = cloth('#f6eedd', 2)
  const bamboo = mat(0x9c7043, 0.58)
  const gold = mat(0xd7aa5d, 0.47, 0.65)
  box(g, bamboo, [-25, 1, -75], [15, 2.1, 6.7], 0.65)
  globe(g, gold, [-25, 1.47, -72], [1.58, 1.58, 0.65])
  const grain = cloth('#d4b996', 16)
  box(g, grain, [0, -0.04, 0], [165, 0.11, 123])
  for (const x of [-27, -24.4, 25, 26.3, 28]) box(g, gold, [x, 0.022, 0], [0.11, 0.017, 121])
  const edge = mat(0xb68954, 0.5, 0.55)
  ring(g, edge, [-25, 1.02, -72.35], 42.8, 0.19, false)
  for (let i = 0; i < 25; i++) {
    const a = (i * pi) / 24
    const strip = box(
      g,
      paper,
      [-25 + 28 * Math.cos(a), 1 + 28 * Math.sin(a), -74 + (i % 2)],
      [3.7, 33, 0.28],
    )
    strip.rotation.z = a - pi / 2
    const spine = disc(
      g,
      bamboo,
      [-25 + 13 * Math.cos(a), 1 + 13 * Math.sin(a), -73 + (i % 2)],
      0.11,
      25,
      8,
    )
    spine.rotation.z = a - pi / 2
  }
  lights(g, -1, 44, [0xfdeeaf, 0xc0dbde])
}
