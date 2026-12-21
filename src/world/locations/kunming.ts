import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { arch } from '../sets/urban/arcade'
import {
  branch,
  instances,
  leafShape,
  mesh,
  paint,
  randomSequence,
  shadowSpot,
  tau,
  type XYZ,
} from '../sets/common'
import { box, column, finish, matte, rod } from '../sets/field'
import { masonry } from '../sets/surfaces'
import { bark, bridgePosition, canopy, garden, hills, horizon, lake, limb } from './outdoors'
import { accent, light } from './stage'

export function bridgeDeck(x: number) {
  return bridgePosition.rise + 1.48 - 0.072 * (x / bridgePosition.spacing) ** 2
}

/** Each opening is cut all the way through the stonework. Warp the two upper
 * corners of a span independently to join its neighbours on the same curve. */
export function bridgeGeometry() {
  const { spacing, width, rise } = bridgePosition
  const base = arch(width / 2, (spacing - width) / 2, 7.8)
  const spans = Array.from({ length: 17 }, (_, i) => {
    const section = base.clone()
    const p = section.getAttribute('position')
    const x = (i - 8) * spacing
    for (let j = 0; j < p.count; j++) {
      const dx = x + p.getX(j),
        y = p.getY(j)
      p.setXY(
        j,
        dx,
        y > width / 2 + 0.001 ? bridgeDeck(dx) : (y * (rise - 0.072 * (i - 8) ** 2) * 2) / width,
      )
    }
    section.computeVertexNormals()
    return section
  })
  const structure = mergeGeometries(spans)
  base.dispose()
  spans.forEach((g) => g.dispose())
  return structure
}

function bridge(scene: T.Scene) {
  const deck = new T.Group()
  deck.position.set(bridgePosition.x, -0.31, bridgePosition.z)
  const { width, spacing, rise } = bridgePosition
  scene.add(deck)
  const wall = masonry(0xd0c4ad, 0.23, 0.18, 10)
  const pale = matte(0xeee4c5)
  const warm = matte(0xcebc97)
  const granite = matte(0x928471)
  mesh(deck, bridgeGeometry(), wall, [0, 0, 0])
  const trim = new T.Group()
  deck.add(trim)
  for (let i = -8; i <= 8; i++) {
    const points: XYZ[] = Array.from({ length: 21 }, (_, k) => {
      const a = (Math.PI * k) / 20
      return [
        i * spacing + (width / 2 + 0.13) * Math.cos(a),
        (0.13 + rise - 0.072 * i * i) * Math.sin(a),
        3.95,
      ]
    })
    branch(trim, points, 0.117, pale, 23)
  }
  const caps = 17 * 5 + 1
  for (let j = 0; j < caps; j++) {
    const x = spacing * (j * 0.2 - 8.5)
    const h = bridgeDeck(x)
    if (j % 5 === 0) {
      box(trim, granite, [1.6, 1.31, 8.53], [x, 0.42, 0])
      box(trim, pale, [1.58, 0.18, 8.49], [x, 1.16, 0])
    }
    column(trim, pale, 0.15, 0.15, 1.22, [x, h + 0.57, 3.85], 6)
    column(trim, warm, 0.2, 0.14, 0.24, [x, h + 1.25, 3.85], 6)
    if (!j) continue
    const start = x - 0.2 * spacing
    const prev = bridgeDeck(start)
    for (const [lift, mat] of [
      [0.92, pale],
      [0.16, warm],
      [0, pale],
      [-0.26, granite],
    ] as const)
      rod(trim, mat, [start, prev + lift, 3.87], [x, h + lift, 3.87], lift === 0 ? 0.132 : 0.09, 5)
  }
  const cherry = matte(0x8c3225)
  const tiles = matte(0x404d48)
  for (const side of [-1, 1]) {
    const x = side * 8.97 * spacing
    box(trim, warm, [10, 4, 12], [x, 2, 0])
    for (const off of [-2.5, 0, 2.5]) {
      column(trim, cherry, 0.19, 0.225, 4.83, [x + off, 6.42, 2.65], 8)
    }
    for (let j = 0; j < 2; j++) {
      const h = 8.74 + j * 2.1
      const radius = 5.15 - j * 1.48
      column(trim, tiles, radius * 0.29, radius, 1.81, [x, h + 0.91, 0], 8)
      column(trim, cherry, radius * 0.93, radius * 0.93, 0.36, [x, h - 0.06, 0], 8)
    }
    column(trim, warm, 0.05, 0.51, 1.34, [x, 13.11, 0])
  }
  finish(trim)
  const r = randomSequence(774)
  for (const side of [-1, 1]) {
    const headland = new T.Group()
    deck.add(headland)
    const trees = Array.from(
      { length: 18 },
      (_, j) => new T.Vector3(side * (82 + j * 3.1), 1.4 + r() * 4.77, 1.42 + r() * 2),
    )
    const face = masonry(0x948264, 19, 1)
    box(headland, face, [52, 2.8, 9], [side * 106, 1.2, 0])
    canopy(
      headland,
      trees,
      11,
      5.4,
      (c, r, y) => c.setHSL(0.21 + 0.09 * r(), 0.57, 0.064 + 0.16 * r() + 0.069 * y),
      101,
    )
  }
  deck.traverse((o) => {
    o.castShadow = false
  })
}

function willow(scene: T.Scene, wood: T.Material) {
  const r = randomSequence(770)
  const tree = new T.Group()
  scene.add(tree)
  const sprig = matte(0x819049)
  const shape = leafShape(1, 4)
  const leaves = new T.MeshStandardMaterial({
    side: T.DoubleSide,
    roughness: 0.85,
    emissive: 0x0d1202,
  })
  const anchors: T.Vector3[] = []
  const angles: number[] = []
  for (const side of [-1, 1]) {
    const x = side === 1 ? 2.34 : -4
    const z = -4.25
    limb(
      tree,
      wood,
      [
        [x, 0, z],
        [x - 0.17, 1.41, z + 0.075],
        [x + 0.09, 2.6, z],
        [x + 0.36, 4.15, z - 0.48],
      ],
      0.212,
      0.09,
      18,
      11,
    )
    shadowSpot(scene, [x, 0.003, z], 1.72, 1.28, 0.65)
    for (let j = 0; j < 5; j++) {
      const start: XYZ = [x, 2.12 + j * 0.29, z]
      const end: XYZ = [
        x + side * (j === 0 ? -1.63 : j % 2 ? 1.52 : -1.67),
        j === 0 ? 2.68 : 3.35 + r() * 0.87,
        z + r() * 2 - 1.17,
      ]
      const bough = limb(
        tree,
        wood,
        [start, [x - 0.28 * side, 2.65 + j * 0.22, z - 0.15], end],
        0.086,
        0.012,
      )
      for (let i = 0; i < 16; i++) {
        const top = bough.getPoint(0.2 + 0.79 * r())
        const length = 0.69 + 1.39 * r()
        const wind = r() * 0.18
        const low = Math.max(Math.abs(top.x) < 1.64 ? 2.11 : 0.67, top.y - length)
        const fork = limb(
          tree,
          sprig,
          [
            top.toArray(),
            [top.x + 0.11, (top.y + low) * 0.5, top.z - 0.04],
            [top.x - wind, low, top.z - 0.1 + r() * 0.17],
          ],
          0.006,
          0.0016,
          7,
          4,
        )
        const count = Math.round(24 * (top.y - low))
        for (let k = 0; k < count; k++) {
          anchors.push(fork.getPoint((k + r()) / count))
          angles.push(k % 2 ? -1 : 1)
        }
      }
    }
  }
  finish(tree)
  for (const piece of tree.children) piece.castShadow = false
  const fronds = instances(scene, shape, leaves, anchors.length, (o, c, i) => {
    const p = anchors[i]!
    o.position.copy(p)
    o.rotation.set((r() - 0.5) * 1.21, r() * tau, Math.PI + angles[i]! * (0.31 + 0.81 * r()))
    o.scale.set(0.012 + 0.014 * r(), 0.073 + 0.105 * r(), 0.052)
    c.setHSL(
      0.194 + 0.069 * r(),
      0.58 + 0.24 * r(),
      0.1 + 0.24 * r() + 0.086 * Math.max(0, 2.17 - p.y),
    )
  })
  fronds.receiveShadow = true
}

function lilyPads(scene: T.Scene, positions: XYZ[]) {
  const r = randomSequence(4389)
  const map = paint(512, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256)
    g.addColorStop(0, '#a9c25c')
    g.addColorStop(0.44, '#7aa54e')
    g.addColorStop(0.87, '#506e42')
    g.addColorStop(1, '#acc386')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 256)
    for (let j = 0; j < 27; j++) {
      const x = (512 * j) / 27
      c.fillStyle = '#b0db7477'
      c.fillRect(x, 0, 1.6, 256)
      c.strokeStyle = '#d8e28539'
      for (let i = 0; i < 15; i++) {
        const y = 9 + i * 16
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(x + 9, y - 9)
        c.lineTo(x + 18, y)
        c.stroke()
      }
    }
  })
  const leaf = new ParametricGeometry(
    (u, v, p) => {
      const a = u * tau
      const d = 0.006 + 0.994 * v
      const w = d * (1 + 0.052 * Math.sin(5 * a) + 0.018 * Math.cos(13 * a))
      p.set(
        w * Math.cos(a),
        0.184 * d + 0.114 * d ** 2 * Math.sin(4 * a) + 0.024 * d ** 4 * Math.sin(24 * a),
        w * Math.sin(a),
      )
    },
    39,
    4,
  )
  const pad = new T.MeshStandardMaterial({ map, roughness: 0.77, side: T.DoubleSide })
  const lilies = instances(scene, leaf, pad, positions.length, (o, c, i) => {
    o.position.set(...positions[i]!)
    o.rotation.set(r() * 1.21 - 0.59, r() * tau, r() * 1.18 - 0.59)
    o.scale.setScalar(0.168 + r() * 0.217)
    c.setScalar(0.52 + r() * 0.74)
  })
  lilies.receiveShadow = true
}

function lotus(scene: T.Scene) {
  const r = randomSequence(192)
  const plants = new T.Group()
  scene.add(plants)
  const reeds = matte(0x60844c)
  const lotus = paint(128, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256)
    g.addColorStop(0, '#e4346c')
    g.addColorStop(0.36, '#fc8eac')
    g.addColorStop(0.78, '#fff3e7')
    g.addColorStop(1, '#fbd580')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 256)
    for (let i = 0; i < 64; i++) {
      c.fillStyle = i % 3 ? '#c0426716' : '#fffdf414'
      c.fillRect(r() * 128, r() * 42, 0.82, r() * 223)
    }
  })
  const petal = new ParametricGeometry(
    (u, v, p) => {
      const x = u - 0.5
      const spread = 0.012 + 0.62 * Math.sin(v * Math.PI) ** 0.67
      p.set(x * spread, v, 0.149 * Math.sin(v * Math.PI) - 0.112 * x * x * 4 * spread)
    },
    4,
    8,
  )
  const blossom = new T.MeshStandardMaterial({
    map: lotus,
    side: T.DoubleSide,
    roughness: 0.87,
    emissive: 0x33131b,
  })
  const yellow = matte(0xeec440)
  const groups: XYZ[] = [
    [-0.84, 0.86, -5.47],
    [-1.35, 0.68, -5.81],
    [-1.89, 0.79, -6.28],
    [-1.38, 0.31, -6.69],
    [-2.87, 0.48, -6.09],
    [2.49, 0.43, -5.92],
    [3.42, 0.71, -6.23],
    [2.81, 0.36, -7.16],
    [4.23, 0.58, -6.77],
    [-4.12, 0.53, -5.54],
    [-5.37, 0.78, -5.68],
  ]
  const pads: XYZ[] = []
  for (const [x, y, z] of groups) {
    const origin: XYZ = [x, y, z]
    rod(plants, reeds, [x + 0.07, -0.32, z], origin, 0.007)
    column(plants, yellow, 0.021, 0.009, 0.044, [x, y + 0.019, z], 10)
    for (let i = 0; i < 9; i++) {
      const dx = x + (r() - 0.5) * 1.16,
        dz = z - r() * 1.05
      const h = y * r() * 0.78 - 0.169
      const tip: XYZ = [dx, h, dz]
      rod(plants, reeds, [dx + r() * 0.11, -0.35, dz], tip, 0.006, 5)
      pads.push(tip)
    }
  }
  finish(plants)
  lilyPads(scene, pads)
  const flower = instances(scene, petal, blossom, groups.length * 23, (o, c, i) => {
    const [x, y, z] = groups[Math.floor(i / 23)]!
    const k = i % 23
    const a = k * 2.4
    const size = 0.066 + 0.05 * (1 - k / 23) + 0.023 * r()
    const radius = 0.008 + 0.014 * (1 - k / 23)
    o.position.set(x + radius * Math.sin(a), y + 0.00065 * k, z + radius * Math.cos(a))
    o.rotation.set(1.37 - 0.053 * k + 0.17 * r(), a, r() * 0.085, 'YXZ')
    o.scale.setScalar(size)
    c.setScalar(0.78 + 0.32 * r())
  })
  flower.receiveShadow = true
}

function longGallery(scene: T.Scene) {
  const walk = new T.Group()
  walk.position.set(0.67, 0, 6.86)
  const stone = matte(0xbab7a4),
    beam = matte(0x186149),
    vermilion = matte(0x903229)
  const tile = matte(0x3a4949),
    edge = matte(0xcda260),
    brackets = matte(0x286d80)
  box(walk, stone, [31, 0.25, 3.16], [0, 0.113, 0])
  box(walk, vermilion, [31, 0.14, 3], [0, 3.34, 0])
  box(walk, tile, [31, 0.18, 0.23], [0, 4.23, 0])
  for (const s of [-1, 1]) {
    const z = s * 1.26
    box(walk, tile, [31, 0.17, 2.12], [0, 3.86, s * 0.968]).rotation.x = s * 0.382
    box(walk, edge, [31, 0.061, 0.065], [0, 3.415, s * 1.91])
    box(walk, beam, [31, 0.34, 0.22], [0, 3.13, z])
    for (const y of [2.95, 3.27]) box(walk, edge, [31, 0.048, 0.25], [0, y, z])
    for (let i = -5; i <= 5; i++) {
      const x = i * 3
      column(walk, stone, 0.15, 0.18, 0.192, [x, 0.33, z], 10)
      column(walk, vermilion, 0.103, 0.127, 2.64, [x, 1.694, z], 10)
      for (let j = 0; j < 3; j++) {
        box(
          walk,
          j === 1 ? beam : brackets,
          [0.43 + 0.21 * j, 0.109, 0.36 + 0.2 * j],
          [x, 2.73 + 0.11 * j, z],
        )
      }
      if (i === 5) continue
      for (let j = 0; j < 5; j++) {
        box(walk, brackets, [0.124, 0.124, 0.23], [x + 0.35 + 0.565 * j, 3.12, z]).rotation.z =
          Math.PI * 0.25
      }
      if (i === -2 || i === 1) continue
      for (const y of [0.52, 0.92]) box(walk, vermilion, [3, 0.081, 0.11], [x + 1.5, y, z])
      for (let j = 1; j < 10; j++) box(walk, beam, [0.063, 0.36, 0.063], [x + 0.3 * j, 0.72, z])
    }
  }
  finish(walk)
  scene.add(walk)
}

export async function kunming(scene: T.Scene) {
  const wood = await bark(0x7a6d5f)
  scene.fog = new T.FogExp2(0xc5e0df, 0.00214)
  light(scene, [3, 3, 3.67], 0xfff4dc, 2.43, 0xd8f1ff, 0xe1ead5, 1.63)
  accent(scene, [-3, 2, -2.7], 0xffe3b2, 1.49)
  accent(scene, [-2, 1, 4], 0xfff9ea, 0.66)
  horizon(scene, 0x558ddb, 0xfff5e3, 0.67)
  lake(scene, false)
  hills(scene, false)
  bridge(scene)
  willow(scene, wood)
  lotus(scene)
  longGallery(scene)
  garden(scene, wood, false)
}
