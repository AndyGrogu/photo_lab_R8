import * as T from 'three'
import { branch, instances, randomSequence, tau, type XYZ } from '../common'
import { box, finish, grain, matte, oval, rod } from '../field'
import { evergreens, paving, rail, terrain, type Tree } from '../terrain'
import { gust } from '../air'

/** Gnarled ledge pines. Tufts are grouped by branch so their tips move
 * about the branch root while the trunk stays planted. */
function ledgePine(seed: number, winter: boolean) {
  const rng = randomSequence(seed)
  const pine = new T.Group()
  const bark = grain(0x594033, 2, 6, seed)
  const offset = rng() - 0.5
  const trunk: XYZ[] = [
    [0, -0.45, 0],
    [0.11, 0.42, 0],
    [-0.29, 1.28, 0.14],
    [offset, 2.5, -0.22],
    [offset - 0.26, 2.97, 0.23],
    [offset + 0.31, 3.9, 0.4],
  ]
  for (let i = 1; i < trunk.length; i++) {
    branch(pine, [trunk[i - 1]!, trunk[i]!], 0.204 - 0.026 * i, bark, 4)
    oval(pine, bark, [0.214 - 0.026 * i, 0.221 - 0.026 * i, 0.208 - 0.026 * i], trunk[i]!, 8)
  }
  const tufts: XYZ[] = []
  for (let j = 0; j < 14; j++) {
    const a = j * 2.39
    const i = 2 + Math.floor(j / 4)
    const start = trunk[i]!
    const reach = 1.92 - j * 0.107
    const end: XYZ = [
      start[0] + Math.cos(a) * reach,
      start[1] + 0.29 + rng() * 0.45,
      start[2] + Math.sin(a) * reach,
    ]
    const elbow: XYZ = [
      start[0] + Math.cos(a) * reach * 0.63,
      start[1] + 0.08,
      start[2] + Math.sin(a) * reach * 0.63,
    ]
    branch(pine, [start, elbow, end], 0.022 + reach * 0.023, bark, 7)
    for (let n = 0; n < 5; n++) {
      const tip: XYZ = [
        end[0] + (rng() - 0.5) * 0.87,
        end[1] + rng() * 0.23,
        end[2] + (rng() - 0.5) * 0.8,
      ]
      rod(pine, bark, elbow, tip, 0.013)
      tufts.push(tip)
    }
  }
  finish(pine)
  const crown = new T.Group()
  crown.position.y = 2.5
  pine.add(crown)
  const tuft = new T.DodecahedronGeometry(1, 0)
  const tips = tuft.getAttribute('position')
  for (let i = 0; i < tips.count; i++) {
    const x = tips.getX(i),
      z = tips.getZ(i)
    tips.setY(i, tips.getY(i) + 0.26 * Math.sin(16 * x + 3 * z))
  }
  tuft.computeVertexNormals()
  instances(crown, tuft, matte(0xffffff), tufts.length * (winter ? 20 : 14), (obj, col, i) => {
    const p = tufts[i % tufts.length]!
    const snow = winter && i >= tufts.length * 10
    obj.position.set(
      p[0] + (rng() - 0.5) * 0.57,
      p[1] - 2.5 + rng() * 0.18 + (snow ? 0.127 : 0),
      p[2] + (rng() - 0.5) * 0.58,
    )
    obj.scale.set(0.107 + rng() * 0.21, 0.065 + rng() * 0.081, 0.13 + rng() * 0.1)
    obj.rotation.set(rng() * 0.42 - 0.21, rng() * tau, rng() * 0.38 - 0.19)
    col.set(snow ? 0xe2f5ff : winter ? 0x1a4143 : 0x33592b).multiplyScalar(0.6 + rng() * 0.84)
  })
  return { pine, crown }
}

/** The summit ledge meets a rising path behind the viewpoint. Looking
 * down reveals the outcrop, then scree and trees on the valley floor. */
export function ridge(scene: T.Scene, snow: boolean) {
  const rng = randomSequence(snow ? 30091 : 21574)
  const y = snow ? -0.1 : 84.36
  const bend = (z: number) => (snow ? 0.16 * (z - 4) : 2.9 * (1 - Math.cos((z - 5) * 0.257)))
  const climb = (z: number) => Math.max(0, z - 5) * (snow ? 0.304 : 0.105)
  const edge = (x: number, z: number) =>
    z + 3.1 + Math.sin(x * 0.31) * 0.73 + Math.max(0, 5 - Math.abs(x) * 0.48) - x * x * 0.0022
  const h = (x: number, z: number) => {
    const ledge = T.MathUtils.smoothstep(edge(x, z), -13, 1)
    const hill = climb(z)
    const erosion =
      1.6 * Math.sin(x * 0.25 + z * 0.15) * Math.cos(z * 0.23) + 1.55 * Math.sin(x * 0.43)
    const road = T.MathUtils.smoothstep(Math.abs(x - bend(z)), 2.15, 8)
    const backdrop = hill + road * (erosion + 1.3) * T.MathUtils.smoothstep(z, 4.9, 11)
    return (
      y +
      T.MathUtils.lerp(-134 + 18 * Math.cos(x * 0.026) * Math.cos(z * 0.021), backdrop, ledge) -
      0.12
    )
  }
  terrain(scene, 900, grain(0xffffff, 1, 1), h, (c, x, a, z) => {
    c.set(
      a < y - 70
        ? snow
          ? 0x6e8793
          : 0x34523b
        : edge(x, z) < 0.86
          ? 0x5b5c56
          : snow
            ? 0xd7ecf8
            : 0x68753c,
    )
    c.multiplyScalar(0.7 + rng() * 0.48)
  })
  const path = new T.Group()
  const granite = grain(snow ? 0x9aacb8 : 0x9a907d, 2, 1)
  const cap = matte(0xebf6ff)
  const log = grain(snow ? 0x695345 : 0x664836, 0.51, 0.82)
  const landing = paving(snow ? 0xd8e4eb : 0x9c927e, 6, 3)
  box(path, landing, [12, 0.46, 6.3], [0, y - 0.23, 1.95])
  if (snow) {
    // Broad granite stair treads retain snow along the edges.
    for (let j = 0; j < 61; j++) {
      const z = 5.18 + 0.42 * j,
        x = bend(z)
      box(path, granite, [2.74, 0.51, 0.46], [x, y - 0.07 + 0.131 * j, z])
      box(
        path,
        cap,
        [0.3 + rng() * 0.53, 0.052, 0.45],
        [x + (j % 2 ? 1 : -1) * 1.03, y + 0.194 + 0.131 * j, z],
      )
    }
    for (const side of [-1, 1]) {
      const line: XYZ[] = []
      for (let j = 0; j <= 12; j++) {
        const z = 5 + 2.1 * j,
          x = bend(z) + side * 1.38,
          top = y + climb(z) + 1
        box(path, granite, [0.21, 1.44, 0.23], [x, top - 0.69, z])
        box(path, cap, [0.24, 0.08, 0.26], [x, top + 0.04, z])
        line.push([x, top - 0.94, z])
      }
      rail(path, line, log, 0.85, 2.45, 0.038)
    }
  } else {
    // A narrow timber walkway curves back into the subtropical forest.
    const plank = grain(0x946344, 2, 0.34)
    const line: XYZ[] = []
    for (let j = 0; j <= 157; j++) {
      const z = 5 + j * 0.21,
        x = bend(z),
        top = y + climb(z)
      const yaw = Math.atan((bend(z + 0.1) - bend(z - 0.1)) * 5)
      box(path, plank, [2.75, 0.16, 0.267], [x, top - 0.069, z]).rotation.y = yaw
      if (j % 6 === 0) line.push([x, top, z])
    }
    for (const side of [-1, 1]) {
      const edge: XYZ[] = line.map(([x, top, z]) => {
        const yaw = Math.atan((bend(z + 0.1) - bend(z - 0.1)) * 5)
        return [x + side * 1.31 * Math.cos(yaw), top, z - side * 1.31 * Math.sin(yaw)]
      })
      rail(path, edge, log, 0.97, 1.98)
      for (let j = 1; j < edge.length; j++) {
        const a = edge[j - 1]!,
          b = edge[j]!
        rod(path, log, [a[0], a[1] - 0.118, a[2]], [b[0], b[1] - 0.118, b[2]], 0.119)
      }
    }
  }
  for (const side of [-1, 1]) {
    rail(
      path,
      [
        [1.39 * side, y, 5],
        [5.73 * side, y, 5],
        [5.73 * side, y, -1.11],
        [0.04 * side, y, -1.11],
      ],
      log,
      0.87,
    )
  }
  for (let i = 0; i < 141; i++) {
    const x = (rng() - 0.5) * 66,
      z = 4 + rng() * 46
    const r = 0.41 + rng() * 2.97
    if (Math.abs(x - bend(z)) < 1.95 + r * 1.65 || Math.hypot(x, z) < 7 + r) continue
    const a = h(x, z)
    const scale: XYZ = [r * (0.68 + rng() * 0.56), r * (0.53 + rng()), r]
    const rock = oval(path, granite, scale, [x, a - 0.2, z], 11)
    const p = rock.geometry.getAttribute('position')
    for (let j = 0; j < p.count; j++) {
      const px = p.getX(j),
        py = p.getY(j),
        pz = p.getZ(j)
      const rough = 1 + 0.11 * Math.cos(px * 7 + pz * 4) + 0.085 * Math.sin(py * 7 + px * 4)
      p.setXYZ(j, px * rough, py * rough, pz * rough)
    }
    rock.geometry.computeVertexNormals()
    rock.rotation.y = rng() * tau
    if (snow)
      oval(
        path,
        cap,
        [scale[0] * 0.94, scale[1] * 0.55, r * 0.93],
        [x, a + scale[1] * 0.53 - 0.2, z],
        9,
      ).rotation.y = rock.rotation.y
  }
  finish(path)
  scene.add(path)
  const trees: Tree[] = []
  for (let i = 0; i < 880; i++) {
    const x = (rng() - 0.5) * 200,
      z = rng() * 130 - 11
    if (Math.hypot(x, z) < 18 || (Math.abs(x - bend(z)) < 3.5 && z < 38) || edge(x, z) < 0.3)
      continue
    trees.push({ x, y: h(x, z) - 0.48, z, h: 3 + rng() * 9 })
  }
  evergreens(scene, trees, 46898, snow ? 0x9cbcc7 : 0x29492c, 0.23)
  if (!snow) {
    const bushes: XYZ[] = []
    for (let i = 0; i < 308; i++) {
      const z = 5 + rng() * 27,
        x = bend(z) + (i % 2 ? 1 : -1) * (2.48 + rng() * 15)
      bushes.push([x, h(x, z), z])
    }
    instances(
      scene,
      new T.IcosahedronGeometry(1, 0),
      matte(0xffffff),
      bushes.length * 23,
      (o, c, i) => {
        const [x, a, z] = bushes[Math.floor(i / 23)]!
        const r = 0.103 + rng() * 0.357
        o.position.set(x + (rng() - 0.5) * 0.98, a + rng() * 0.5, z + (rng() - 0.5) * 0.98)
        o.scale.set(r, r * 0.64, r * 0.86)
        o.rotation.y = tau * rng()
        c.set(i % 3 ? 0x466c28 : 0x7a9138).multiplyScalar(0.49 + 0.97 * rng())
      },
    )
  }
  const pines: T.Object3D[] = []
  for (const [x, z, size] of [
    [-5.6, 6, 1.32],
    [4.05, 7.4, 1.44],
    [8.85, 1, 1.92],
    [-9, 0.3, 1.55],
    [-2.9, 9, 0.97],
  ] as const) {
    const { pine, crown } = ledgePine(4376 + pines.length, snow)
    pine.position.set(x, h(x, z), z)
    pine.scale.setScalar(size)
    scene.add(pine)
    pines.push(crown)
  }
  if (snow) {
    const trunk = new T.Group()
    // The macro twig starts on this leaning tree.
    branch(
      trunk,
      [
        [-1.61, y - 0.6, -1.47],
        [-1.47, 0.43, -1.53],
        [-1.62, 0.93, -1.55],
        [-1.26, 1.37, -1.49],
        [-1.38, 2.6, -1.61],
      ],
      0.14,
      log,
    )
    branch(
      trunk,
      [
        [-1.53, 0.87, -1.51],
        [-1.26, 0.99, -1.51],
        [-0.895, 1.17, -1.38],
      ],
      0.072,
      log,
    )
    branch(
      trunk,
      [
        [-1.53, 0.93, -1.51],
        [-1.26, 1.04, -1.51],
        [-0.94, 1.2, -1.41],
      ],
      0.049,
      cap,
    )
    finish(trunk)
    const { pine: top } = ledgePine(78971, true)
    top.position.set(-1.36, 2.1, -1.59)
    top.scale.setScalar(0.74)
    scene.add(top, trunk)
  }
  return (t: number) => {
    pines.forEach((c, i) => {
      const time = t - i * 0.15
      c.rotation.z = gust(time) * 0.036 * Math.sin(time * 3.8)
    })
  }
}
