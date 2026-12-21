import { Group, DoubleSide, Raycaster, Vector3, MeshStandardMaterial } from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { branch, mesh, paint, randomSequence, tau, type XYZ } from '../../world/sets/common'
import { column, finish, grain, matte, rod } from '../../world/sets/field'
import { box, ring } from '../../world/stills/kit'
import type { Actor } from '../actor'
import { supportsStance } from '../session'

// Seat top at 44 cm. Local forward is the direction of the knees.
function chair(base: Group, actor: Actor) {
  const studio = actor.id === 'atelier',
    cafe = actor.id === 'hutong-cafe'
  const oak = grain(cafe ? 0x7c4929 : 0xb5804e, 1, 2)
  const dark = matte(studio ? 0x49342c : cafe ? 0x45362c : 0x534437)
  const brass = new MeshStandardMaterial({ color: 0xb79858, metalness: 0.64, roughness: 0.33 })
  // The pedestal stays on the floor. Only the seat and its back swivel.
  const g = new Group()
  if (studio) {
    ring(base, dark, [0, 0.16, 0], 0.156, 0.009)
    for (let i = 0; i < 4; i++) {
      const a = (i * tau) / 4 + 0.62
      rod(
        base,
        dark,
        [0.182 * Math.cos(a), 0.006, 0.182 * Math.sin(a)],
        [0.113 * Math.cos(a), 0.376, 0.113 * Math.sin(a)],
        0.017,
        16,
      )
    }
    column(base, oak, 0.137, 0.138, 0.025, [0, 0.376, 0], 40)
    column(base, brass, 0.056, 0.056, 0.021, [0, 0.388, 0], 32)
    column(g, oak, 0.206, 0.198, 0.046, [0, 0.417, -0.04], 48)
  } else {
    column(base, dark, 0.154, 0.18, 0.019, [0, 0.0095, 0], 56)
    column(base, dark, 0.043, 0.16, 0.037, [0, 0.031, 0], 56)
    column(base, dark, 0.028, 0.038, 0.304, [0, 0.187, 0], 32)
    for (const y of [0.058, 0.31, 0.342]) column(base, brass, 0.039, 0.039, 0.008, [0, y, 0], 32)
    column(base, dark, 0.113, 0.035, 0.047, [0, 0.36, 0], 32)
    for (const s of [-1, 1]) {
      rod(g, oak, [s * 0.202, 0.383, -0.224], [s * 0.213, 0.852, -0.298], 0.017)
    }
    const rail = (y: number) =>
      branch(
        g,
        [
          [-0.217, y, -0.282],
          [0, y, -0.314],
          [0.217, y, -0.282],
        ],
        0.018,
        oak,
      )
    rail(0.824)
    rail(0.665)
    for (let i = -2; i <= 2; i++)
      rod(g, oak, [i * 0.064, 0.402, -0.249], [i * 0.069, 0.817, -0.311 + 0.005 * i * i], 0.011)
    finish(g)
    box(g, oak, [0, 0.395, -0.04], [0.464, 0.038, 0.426], 0.014)
    box(g, matte(cafe ? 0x36544e : 0x94563e), [0, 0.425, -0.04], [0.458, 0.03, 0.42], 0.015)
  }
  finish(base)
  base.add(g)
  return g
}

function parasol(g: Group) {
  const wood = grain(0xab7845, 1.3, 5),
    cotton = matte(0xf7e5b9)
  const bamboo = new MeshStandardMaterial({
    side: DoubleSide,
    map: paint(512, 256, (c) => {
      const rand = randomSequence(440)
      c.fillStyle = '#e6cc91'
      c.fillRect(0, 0, 512, 256)
      for (let x = 0; x < 512; x += 2) {
        c.fillStyle = rand() > 0.56 ? '#fff6dca0' : '#9b653332'
        c.fillRect(x, 0, 2, 256)
      }
      for (let y = 22; y < 256; y += 23) {
        c.fillStyle = '#d1ae6b66'
        c.fillRect(0, y, 512, 2)
      }
    }),
  })
  const x = -0.56,
    z = -0.69
  for (let k = 0; k < 9; k++) ring(g, cotton, [x, 1.01 + k * 0.005, z], 0.026, 0.0026)
  const rim = (a: number, v: number, p: Vector3) => {
    const r = 0.019 + v * 1.12
    return p.set(
      x + r * Math.cos(a),
      2.31 - 0.426 * v - 0.056 * v * v - 0.028 * v ** 4 * Math.sin(a * 6) ** 2,
      z + r * Math.sin(a),
    )
  }
  mesh(g, new ParametricGeometry((u, v, p) => rim(u * tau, v, p), 120, 12), bamboo, [0, 0, 0])
  for (let i = 0; i < 12; i++) {
    const edge = rim((i * tau) / 12, 1, new Vector3())
    rod(g, wood, [x, 2.24, z], edge.toArray(), 0.009)
    rod(g, wood, [x, 1.74, z], rim((i * tau) / 12, 0.57, new Vector3()).toArray(), 0.008)
  }
  const rand = randomSequence(403)
  for (let i = 0; i < 300; i++) {
    const a = (i * tau) / 300
    const tip = rim(a, 1, new Vector3())
    const end: XYZ = [
      tip.x + 0.016 * Math.cos(a),
      tip.y - 0.043 - 0.058 * rand(),
      tip.z + 0.016 * Math.sin(a),
    ]
    rod(g, i % 4 ? cotton : wood, tip.toArray(), end, 0.006, 4)
  }
  finish(g)
  // Keep this narrow foreground object separate from the batched canopy.
  const post = column(g, wood, 0.023, 0.026, 2.29, [x, 1.145, z])
  const ray = new Raycaster()
  return (camera: Vector3, point: Vector3) => {
    post.updateWorldMatrix(true, false)
    ray.ray.origin.copy(camera)
    ray.ray.direction.subVectors(point, camera)
    ray.far = ray.ray.direction.length()
    ray.ray.direction.normalize()
    return ray.intersectObject(post, false)[0]?.point
  }
}

export function supportFor(actor: Actor) {
  const beach = actor.id === 'beidaihe'
  if (!beach && !supportsStance(actor.id, 'chair')) return
  const support = new Group()
  support.name = beach ? 'Beach umbrella' : 'Seat'
  const seat = beach ? undefined : chair(support, actor)
  const pole = beach ? parasol(support) : undefined
  actor.root.add(support)
  support.traverse((part) => (part.visible = false))
  return (look: number, camera: Vector3) => {
    const { stance, hands } = actor.pose
    // The umbrella is on the set before she accepts the drink and stays
    // when she puts it down for the variation.
    const show = beach ? look === 2 || hands === 'hold' : stance === 'chair'
    if (show !== support.visible) support.traverse((part) => (part.visible = show))
    if (seat) seat.rotation.y = actor.bearing
    return show ? pole?.(camera, actor.subject) : undefined
  }
}
