import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { mesh, paint, randomSequence, tau, type XYZ } from '../sets/common'
import { box, column, finish, grain, matte, rod } from '../sets/field'
import { canopy } from './outdoors'

const sites: XYZ[] = [
  [8.16, -2.31, 1.07],
  [11.82, 0.5, 0.96],
  [-8.67, -5.71, 1.03],
  [-13.75, -6.39, 0.93],
  [3.82, 4.52, 1.03],
  [-4.27, 4.26, 0.94],
  [8.97, 8.23, 1.04],
  [-17.5, -0.73, 1.05],
]
const decks = [
  [-9.28, 3.4],
  [-14.27, 3.81],
  [0.73, 9.67],
  [5.18, 10.41],
  [14.14, 6.5],
] as const

/** Remote shelters fall outside the high-resolution portrait shadow map.
 * Project the roof footprints onto the sand on the same two sun bearings. */
export function shadeSand(ground: T.PlaneGeometry, sun: XYZ) {
  const p = ground.getAttribute('position')
  const colour = ground.getAttribute('color').clone()
  const dx = sun[0] / sun[1],
    dz = sun[2] / sun[1]
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i)
    if (z < -8 || z > 17 || Math.abs(x) > 22) continue
    let shade = 0
    for (const [sx, sz, size] of sites) {
      const a = (x - sx) / size,
        b = (z - sz) / size
      const d = (a + 1.89 * dx) ** 2 + (b + 1.89 * dz) ** 2
      const foot = a * a + b * b
      shade = Math.max(
        shade,
        0.5 * (1 - T.MathUtils.smoothstep(d, 1.18, 2.64)),
        0.26 * (1 - T.MathUtils.smoothstep(foot, 0, 1.39)),
      )
    }
    for (const [sx, sz] of decks) {
      const distance = Math.max(
        Math.abs(x - sx + dx * 2.38) - 2,
        Math.abs(z - sz + dz * 2.38) - 1.65,
      )
      const edge = Math.max(Math.abs(x - sx) - 1.89, Math.abs(z - sz) - 1.49)
      shade = Math.max(
        shade,
        0.54 * (1 - T.MathUtils.smoothstep(distance, -0.23, 0.34)),
        0.41 * (1 - T.MathUtils.smoothstep(edge, -0.5, 0.47)),
      )
    }
    colour.setXYZ(
      i,
      colour.getX(i) * (1 - shade),
      colour.getY(i) * (1 - shade * 0.93),
      colour.getZ(i) * (1 - shade * 0.72),
    )
  }
  return colour
}

/** The headlands wrap behind the beach. Keep a low notch in front of the
 * westward sun and a clear channel behind the two sailing boats. */
function headlands(scene: T.Scene) {
  const r = randomSequence(218)
  for (const [depth, phase, tint] of [
    [312, 0, 0x62869d],
    [228, 0.8, 0x487b92],
    [123, 1.3, 0x416969],
  ] as const) {
    const land = new T.PlaneGeometry(1, 1, 672, 3)
    const pos = land.getAttribute('position')
    const tone = new T.BufferAttribute(new Float32Array(pos.count * 3), 3)
    const color = new T.Color(tint)
    for (let i = 0; i < pos.count; i++) {
      const a = (pos.getX(i) + 0.5) * tau
      const band = pos.getY(i) + 0.5
      const shelter =
        1 -
        T.MathUtils.smoothstep(Math.cos(a + 0.13 * phase), 0.71 - 0.29 * phase, 0.98 - 0.14 * phase)
      const skyline =
        0.11 +
        0.049 * Math.cos(a * 5 + phase) +
        0.022 * Math.sin(a * 15 + phase * 4) +
        0.011 * Math.cos(37 * a + phase) +
        0.014 * r()
      const d = depth * (1 - (1 - band) * 0.18)
      const h = shelter * skyline * (1.01 - 0.38 * phase) * band * depth
      pos.setXYZ(i, d * Math.sin(a), h - 0.64, -d * Math.cos(a))
      const v = 0.81 + 0.16 * band + 0.045 * Math.sin(a * 83 + band * 15) + r() * 0.044
      tone.setXYZ(i, v * color.r, v * color.g, v * color.b)
    }
    land.setAttribute('color', tone)
    mesh(
      scene,
      land,
      new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
      [0, 0, 0],
    )
  }
}

/** Layers of radial straw overlap. Both the sloping roof and its hanging
 * fringe have physical depth, so we can photograph the rafters from below. */
function parasols(scene: T.Scene) {
  const r = randomSequence(132)
  const thatch = paint(512, 256, (c) => {
    c.fillStyle = '#c59153'
    c.fillRect(0, 0, 512, 201)
    for (let i = 0; i < 2100; i++) {
      const x = r() * 532 - 10
      const len = 186 + r() * 70
      c.strokeStyle = ['#654324', '#fcdd8a', '#e2b572', '#a76c39', '#897038'][i % 5]!
      c.lineWidth = 0.8 + r() * 2.9
      c.beginPath()
      c.moveTo(x, 0)
      c.quadraticCurveTo(x - 3 + r() * 6, 115, x - 8 + r() * 16, len)
      c.stroke()
    }
    for (const y of [9, 17, 26]) {
      c.fillStyle = '#49321a9d'
      c.fillRect(0, y, 512, 3)
    }
  })
  thatch.wrapS = T.RepeatWrapping
  thatch.repeat.x = 6
  thatch.anisotropy = 4
  const straw = new T.MeshStandardMaterial({
    map: thatch,
    bumpMap: thatch,
    bumpScale: 0.001,
    roughness: 0.98,
    side: T.DoubleSide,
    alphaTest: 0.5,
  })
  const trunk = grain(0x866042, 1, 4)
  const shade = matte(0x604124)
  const group = new T.Group()
  for (const [x, z, size] of sites) {
    const y = 2.61 * size
    column(group, trunk, 0.058, 0.071, y, [x, y / 2, z], 10)
    column(group, shade, 0.088, 0.112, 0.12, [x, y - 0.44, z], 12)
    column(group, trunk, 0.019, 0.089, 0.25, [x, y + 0.09, z], 8)
    for (let j = 0; j < 10; j++) {
      const angle = (tau * j) / 10
      rod(
        group,
        shade,
        [x, y - 0.102, z],
        [x + Math.cos(angle) * 1.29 * size, y - size * 0.71, z + Math.sin(angle) * 1.29 * size],
        0.019,
        5,
      )
    }
    for (let k = 0; k < 4; k++) {
      const roof = new ParametricGeometry(
        (u, v, p) => {
          const a = u * tau
          const d = 0.015 + 0.323 * k + 0.43 * v
          const radius = (d - 0.055 * v ** 4) * size
          const fold = 0.026 * Math.sin(a * 10) * d + 0.013 * Math.cos(39 * a)
          const descent = 0.33 * d + 0.168 * d ** 2 + 0.089 * v ** 3 + fold
          p.set(Math.sin(a) * radius, y - size * descent, Math.cos(a) * radius)
        },
        72,
        6,
      )
      // Parametric +V points down the slope. The source image has straw
      // ends at its bottom edge.
      const uv = roof.getAttribute('uv')
      for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i))
      mesh(group, roof, straw, [x, 0, z])
    }
  }
  finish(group)
  scene.add(group)
}

function cabanas(scene: T.Scene) {
  const group = new T.Group()
  const wood = grain(0x835332, 2, 1)
  const white = matte(0xf5ebd2)
  const teal = matte(0x397a88)
  const red = matte(0xb35137)
  const canvas = matte(0xffedca)
  canvas.side = T.DoubleSide
  for (const [x, z] of decks) {
    for (const side of [-1, 1]) {
      box(group, wood, [0.124, 0.185, 3.23], [x + side * 1.8, 2.337, z])
      box(group, wood, [3.87, 0.195, 0.137], [x, 2.327, z + side * 1.29])
      for (const end of [-1, 1]) {
        const px = x + 1.8 * side,
          pz = z + 1.29 * end
        box(group, wood, [0.123, 2.48, 0.123], [px, 1.24, pz])
        rod(group, wood, [px, 1.764, pz], [px - side * 0.55, 2.34, pz], 0.052, 5)
        const voile = new ParametricGeometry(
          (u, v, p) => {
            const width = 0.08 + 0.49 * (v - 0.48) ** 2 * 4
            const wave = 0.069 * Math.cos(24 * u + v * 3) + 0.17 * Math.sin(v * 5)
            p.set(-side * (u * width + 0.06), 0.112 + v * 2.19, end * wave)
          },
          12,
          9,
        )
        mesh(group, voile, canvas, [px, 0, pz])
        box(group, teal, [0.21, 0.091, 0.157], [px - side * 0.1, 1.13, pz + end * 0.092])
      }
    }
    const top = new ParametricGeometry(
      (u, v, p) => {
        const drop = 0.067 * Math.cos(u * 32) + 0.11 * Math.abs(v - 0.5)
        p.set((u - 0.5) * 3.95, 2.74 - 0.4 * Math.abs(v * 2 - 1) - drop, (v - 0.5) * 3.44)
      },
      30,
      8,
    )
    mesh(group, top, canvas, [x, 0, z])
    for (let k = 0; k < 18; k++)
      box(
        group,
        k % 2 ? white : x < 0 ? teal : red,
        [0.222, 0.184, 0.043],
        [x + (k - 8.5) * 0.22, 2.24, z - 1.691],
      )
    for (let k = 0; k < 18; k++)
      box(group, wood, [0.21, 0.117, 3.12], [x + (k - 8.5) * 0.216, 0.08, z])
  }
  // Boardwalk and a rope handrail parallel to the dunes.
  for (let i = -90; i < 90; i++) box(group, wood, [0.275, 0.15, 2.45], [i * 0.281, 0.056, 13.2])
  for (let i = -12; i <= 12; i++) {
    const x = 2.1 * i
    column(group, wood, 0.069, 0.075, 1.03, [x, 0.536, 12.03], 9)
    if (i === 12) continue
    for (let j = 0; j < 6; j++) {
      const at = (k: number): XYZ => [
        x + k * 0.35,
        0.91 - 0.26 * Math.sin((k * Math.PI) / 6),
        12.03,
      ]
      rod(group, white, at(j), at(j + 1), 0.019, 5)
    }
  }
  finish(group)
  scene.add(group)
}

function treeLine(scene: T.Scene) {
  const r = randomSequence(768)
  const pine = new T.Group()
  const wood = matte(0x594438)
  const crowns: T.Vector3[] = []
  for (let i = 0; i < 70; i++) {
    const x = (i - 35) * 1.44
    const z = 18 + 4 * r() + 0.19 * x
    const h = 3.14 + r() * 3.84
    column(pine, wood, 0.089, 0.197, h, [x, h / 2, z], 6)
    for (let j = 0; j < 3; j++) {
      const tip = new T.Vector3(x + 2.53 * (r() - 0.5), h * (0.55 + 0.49 * r()), z + 2 * r() - 1)
      rod(pine, wood, [x, h * 0.47, z], tip.toArray(), 0.069, 5)
      crowns.push(tip)
    }
  }
  finish(pine)
  scene.add(pine)
  canopy(
    scene,
    crowns,
    7,
    3.62,
    (c, r, y) => c.setHSL(0.19 + 0.09 * r(), 0.32, 0.041 + 0.096 * r() + 0.062 * y),
    7515,
  )
}

export function seafront(scene: T.Scene) {
  headlands(scene)
  treeLine(scene)
  parasols(scene)
  cabanas(scene)
}
