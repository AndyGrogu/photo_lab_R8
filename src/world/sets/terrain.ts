import * as T from 'three'
import { instances, mesh, paint, randomSequence, tau, type XYZ } from './common'
import { finish, matte, rod } from './field'

/** Dense in walking distance, coarser out near the horizon. Every patch
 * shares vertices, including the ground directly below the photographer. */
export function terrain(
  parent: T.Object3D,
  radius: number,
  material: T.MeshStandardMaterial,
  height: (x: number, z: number) => number,
  colour: (c: T.Color, x: number, y: number, z: number) => void,
) {
  const grid = new T.PlaneGeometry(2, 2, 224, 224).rotateX(-Math.PI / 2)
  const points = grid.getAttribute('position')
  const uv = grid.getAttribute('uv')
  const expand = (v: number) => v * (0.056 + 0.944 * v * v) * radius
  const tint = new T.Color()
  const colors = new T.BufferAttribute(new Float32Array(points.count * 3), 3)
  for (let i = 0; i < points.count; i++) {
    const x = expand(points.getX(i)),
      z = expand(points.getZ(i)),
      y = height(x, z)
    points.setXYZ(i, x, y, z)
    uv.setXY(i, x * 0.09 + y * 0.029, z * 0.09 + y * 0.071)
    colour(tint, x, y, z)
    colors.setXYZ(i, tint.r, tint.g, tint.b)
  }
  grid.setAttribute('color', colors)
  grid.computeVertexNormals()
  material.vertexColors = true
  const land = mesh(parent, grid, material, [0, 0, 0])
  land.castShadow = false
  return land
}

export function paving(color: number, repeatsX: number, repeatsZ: number) {
  const rng = randomSequence(43)
  const map = paint(512, 512, (c) => {
    c.fillStyle = '#878885'
    c.fillRect(0, 0, 512, 512)
    for (let j = 0; j < 6; j++) {
      for (let i = -1; i < 3; i++) {
        const x = ((i + 0.5 * (j % 2)) * 512) / 3
        const y = (j * 512) / 6
        const v = 190 + rng() * 46
        c.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'
        c.fillRect(x + 1, y + 1, 512 / 3 - 2, 512 / 6 - 2)
        c.fillStyle = '#ffffff77'
        c.fillRect(x + 1, y + 1, 512 / 3 - 2, 1.35)
      }
    }
    for (let i = 0; i < 20000; i++) {
      c.fillStyle = i % 2 ? '#12131216' : '#ffffff53'
      c.fillRect(rng() * 512, rng() * 512, 2.2, 0.83)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(repeatsX, repeatsZ)
  map.anisotropy = 8
  return new T.MeshStandardMaterial({ map, color, roughness: 0.81 })
}

/** A continuous railing with upright supports, including on stair runs. */
export function rail(
  parent: T.Object3D,
  points: XYZ[],
  material: T.Material,
  height = 1,
  spacing = 1.65,
  radius = 0.052,
) {
  const group = new T.Group()
  const up = (v: T.Vector3, dy: number): XYZ => [v.x, v.y + dy, v.z]
  let a = new T.Vector3(...points[0]!)
  for (const point of points.slice(1)) {
    const b = new T.Vector3(...point)
    const count = Math.ceil(a.distanceTo(b) / spacing)
    for (let j = 0; j < count; j++) {
      const foot = a.clone().lerp(b, j / count)
      rod(group, material, up(foot, -0.17), up(foot, height + 0.045), radius * 1.3)
    }
    for (const h of [height * 0.45, height])
      rod(group, material, up(a, h), up(b, h), h === height ? radius : radius * 0.64)
    a = b
  }
  rod(group, material, up(a, -0.17), up(a, height + 0.045), radius * 1.3)
  finish(group)
  parent.add(group)
}

export interface Tree {
  x: number
  y: number
  z: number
  h: number
}

// One low-poly spray per bough. Alternate long and short outer shoots
// so even the near treeline breaks into needles rather than circular cones.
function conifer(rng: () => number, near: boolean) {
  const positions: number[] = [],
    colors: number[] = [],
    index: number[] = []
  for (let i = 0; i < 86; i++) {
    const t = i / 86,
      h = 0.15 + t * 0.84
    const a = tau * i * 0.38196
    const reach = (1 - t) ** 0.68 * (0.74 + 0.5 * rng())
    const length = 0.06 + 0.08 * rng()
    const brightness = 0.65 + t * 0.46 + rng() * 0.35
    const start = positions.length / 3
    for (const [u, v, w] of [
      [-0.03, 0, 0],
      [0.54, -0.26, -0.17],
      [1, -0.18, 0.04],
      [0.54, 0.26, -0.17],
      [0.39, 0, 0.56],
    ] as const) {
      positions.push(
        (Math.cos(a) * u - Math.sin(a) * v) * reach,
        h + length * w,
        (Math.sin(a) * u + Math.cos(a) * v) * reach,
      )
      const shade = brightness * (0.78 + 0.32 * u)
      colors.push(shade * 0.91, shade, shade * 0.91)
    }
    for (let j = 0; j < 4; j++) index.push(start + j, start + 4, start + ((j + 1) % 4))
    if (near) {
      // On a nearby tree, split the branch into staggered ragged sprays.
      for (let j = 0; j < 11; j++) {
        const side = j % 2 ? -1 : 1
        const u = 0.14 + 0.072 * j
        const edge = side * (0.37 - 0.27 * u) * (0.64 + 0.7 * rng())
        const dy = 0.023 * rng() - 0.026
        const base = positions.length / 3
        for (const [d, v, w] of [
          [u - 0.14, 0.035 * side, 0],
          [u + 0.12, edge, dy],
          [u + 0.25, edge * 0.75, dy + 0.006],
          [u + 0.09, 0, 0.014],
          [u + 0.17, edge * 0.43, 0.024 * rng()],
        ] as const) {
          positions.push(
            (Math.cos(a) * d - Math.sin(a) * v) * reach,
            h + w,
            (Math.sin(a) * d + Math.cos(a) * v) * reach,
          )
          const shade = brightness * (0.6 + 0.52 * d + 0.29 * rng())
          colors.push(shade, shade, shade * 0.72)
        }
        for (let k = 0; k < 4; k++) index.push(base + k, base + 4, base + ((k + 1) % 4))
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

export function evergreens(
  parent: T.Object3D,
  trees: Tree[],
  seed: number,
  tint: number,
  slim = 0.19,
) {
  const rng = randomSequence(seed)
  const mat = matte(0xffffff)
  mat.vertexColors = true
  mat.side = T.DoubleSide
  instances(
    parent,
    new T.CylinderGeometry(0.002, 0.016, 1.05, 6),
    matte(0x533728),
    trees.length,
    (tree, _, i) => {
      const { x, y, z, h } = trees[i]!
      tree.position.set(x, y + h * 0.452, z)
      tree.scale.setScalar(h)
    },
  )
  for (const near of [true, false]) {
    const row = trees.filter(({ x, z }) => Math.hypot(x, z) < 44 === near)
    const stand = instances(parent, conifer(rng, near), mat, row.length, (tree, c, i) => {
      const { x, y, z, h } = row[i]!
      tree.position.set(x, y, z)
      tree.scale.set(h * slim, h, h * slim)
      tree.rotation.y = tau * rng()
      c.set(tint).multiplyScalar(0.53 + rng() * 0.98)
    })
    stand.receiveShadow = near
    stand.castShadow = near
  }
}
