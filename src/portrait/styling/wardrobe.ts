import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { mesh, tau } from '../../world/sets/common'
import { dressFabrics, fabric } from './textiles'
import { animateFace } from '../rig/expression'
import { styleHair } from './hair'
import { plumeria } from '../beach/flower'
import { fitNape } from '../rig/neck'
import type { LocationId } from '../types'

function winter(head: T.Bone, chest: T.Bone) {
  const cream = new T.MeshStandardMaterial({
    map: fabric('#f2ddc0', 'rib', 3.25, 1.05),
    side: T.DoubleSide,
  })
  const geometry = new ParametricGeometry(
    (u, v, p) => {
      const angle = tau * u
      const k = 0.017 + v * Math.PI * 0.505
      const r = (0.0624 + 0.004 * Math.sin(Math.PI * v)) * Math.sin(k)
      p.set(
        r * Math.sin(angle),
        0.038 + 0.065 * Math.cos(k) + 0.012 * v * Math.cos(angle),
        r * Math.cos(angle) + 0.001,
      )
    },
    76,
    24,
  )
  mesh(head, geometry, cream, [0, 0, 0])
  const band = new T.MeshStandardMaterial({
    map: fabric('#f5e5ca', 'rib', 3, 0.35),
    side: T.DoubleSide,
  })
  const cuff = new ParametricGeometry(
    (u, v, p) => {
      const a = tau * u
      const r = 0.0607 + 0.0035 * Math.sin(Math.PI * v) + 0.00042 * Math.cos(124 * a)
      p.set(
        r * Math.sin(a),
        0.048 - 0.024 * v + 0.015 * Math.cos(a),
        (r + 0.003) * Math.cos(a) + 0.002,
      )
    },
    140,
    12,
  )
  mesh(head, cuff, band, [0, 0, 0])
  mesh(head, new T.SphereGeometry(0.015, 24, 12), band, [-0.01, 0.109, -0.017])
  // A continuous folded cowl. Its lower lip returns into the coat to
  // avoid showing a thin cut edge when the camera looks up from below.
  const wrap = new ParametricGeometry(
    (u, v, p) => {
      const a = -tau * u
      const front = Math.max(0, Math.cos(a)),
        back = Math.max(0, -Math.cos(a))
      const k = 0.5 - 0.5 * Math.cos(Math.PI * v)
      const fold = Math.sin(14 * k + 1.2 * Math.sin(3 * a + 0.45)) + 0.4 * Math.sin(24 * k - 3 * a)
      const turn = T.MathUtils.smoothstep(v, 0.78, 1)
      const r = 0.044 + 0.055 * k + 0.004 * Math.sin(Math.PI * k) + 0.0027 * fold - 0.012 * turn
      const drop = 0.02 * k + 0.01 * k * k + 0.04 * k * front ** 1.6 + 0.019 * k * back ** 3
      p.set(
        r * Math.sin(a),
        0.115 -
          drop +
          0.004 * Math.sin(2 * a + 0.3 * k) +
          0.0025 * Math.cos(3 * a - 4 * k) -
          0.008 * turn,
        r * Math.cos(a) + 0.002,
      )
    },
    96,
    54,
  )
  mesh(chest, wrap, cream, [0, 0, 0])
}

function beret(head: T.Bone) {
  const wool = new T.MeshStandardMaterial({
    map: fabric('#882538', 'wool', 3, 0.7),
    side: T.DoubleSide,
  })
  // The folded rim tucks back into the scanned bob. The crown is fuller on
  // her right and clears the forehead even when she tips her chin down.
  const cap = new ParametricGeometry(
    (u, v, p) => {
      const a = tau * u
      const t = v * Math.PI * 0.733
      const fullness = Math.sin(t)
      const r = 0.00035 + 0.073 * fullness
      const roll = Math.max(0, (v - 0.74) / 0.26)
      p.set(
        r * Math.sin(a) - 0.013 * (1 - roll),
        0.074 +
          0.034 * Math.cos(t) +
          0.008 * fullness * Math.cos(a) -
          0.011 * fullness * Math.sin(a) +
          0.003 * Math.sin(3 * a) * fullness,
        (r + 0.003 * fullness) * Math.cos(a) + 0.002,
      )
    },
    88,
    30,
  )
  mesh(head, cap, wool, [0, 0, 0])
  const band = new ParametricGeometry(
    (u, v, p) => {
      const a = tau * u
      const r = 0.0588 + 0.003 * Math.sin(Math.PI * v) + 0.0015 * v
      p.set(
        r * Math.sin(a),
        0.041 + v * 0.015 + 0.009 * Math.cos(a) - 0.009 * Math.sin(a),
        (r + 0.004) * Math.cos(a) + 0.002,
      )
    },
    84,
    10,
  )
  mesh(head, band, wool, [0, 0, 0])
  mesh(
    head,
    new T.CylinderGeometry(0.002, 0.0031, 0.009, 14),
    wool,
    [-0.013, 0.111, 0.002],
  ).rotation.z = -0.2
}

const metal = (color: number) =>
  new T.MeshStandardMaterial({ color, metalness: 0.36, roughness: 0.33 })

// The portrait assets share a measured 1,680 mm bind pose. Keep jewellery
// in those coordinates so it stays registered to the hair and the ear lobes.
function ornaments(head: T.Bone) {
  const group = new T.Group()
  group.scale.setScalar(1 / 1680)
  group.position.set(0, -1524 / 1680, -22 / 1680)
  head.add(group)
  return group
}

function headband(group: T.Group) {
  const jersey = new T.MeshStandardMaterial({
    map: fabric('#fff9ef', 'rib', 5, 0.24),
    side: T.DoubleSide,
  })
  const stripe = new T.MeshStandardMaterial({
    color: 0x173357,
    roughness: 0.87,
    side: T.DoubleSide,
  })
  // Outer contour of the sitter's hair at ten-degree intervals along
  // this tilted band. A small allowance keeps the jersey above the hair.
  const contour = [
    100.6, 101.9, 105.8, 107.4, 105.9, 101.7, 99.4, 97.6, 97.4, 96.9, 97.4, 98.7, 99.7, 101.2,
    102.1, 102.5, 103.5, 104.4, 104.5,
  ]
  const strip = (width: number, offset: number, thickness: number, material: T.Material) => {
    const band = new ParametricGeometry(
      (u, v, p) => {
        const a = tau * u
        const front = Math.cos(a)
        const edge = (v - 0.5) * width + offset
        const rise = 1581 + 29 * front + edge
        const t = Math.min(u, 1 - u) * 36
        const i = Math.min(Math.floor(t), contour.length - 2)
        const r = T.MathUtils.lerp(contour[i]!, contour[i + 1]!, t - i)
        const radius = r - (0.13 + 0.07 * Math.max(front, 0)) * edge + thickness
        p.set(radius * Math.sin(a), rise, 21 + front * radius)
      },
      112,
      6,
    )
    mesh(group, band, material, [0, 0, 0])
  }
  strip(18, 0, 0, jersey)
  strip(2.7, 3.5, 0.54, stripe)
  mesh(group, new T.TorusGeometry(19, 4.4, 10, 32), stripe, [-8, 1638, -79]).rotation.x = 0.53
}

function ribbon(group: T.Group) {
  const silk = new T.MeshStandardMaterial({ color: 0x302436, roughness: 0.55, side: T.DoubleSide })
  const tie = new T.Group()
  tie.position.set(89, 1489, 51)
  tie.rotation.set(-0.15, 0.41, -0.21)
  group.add(tie)
  const band = new T.TorusGeometry(18, 3.4, 9, 30)
  const knot = mesh(tie, band, silk, [0, 0, 0])
  knot.scale.x = 1.14
  knot.rotation.x = Math.PI * 0.5
  for (const s of [-1, 1]) {
    const loop = new ParametricGeometry(
      (u, v, p) => {
        const t = u * Math.PI
        const x = s * 21 * Math.sin(t)
        const dx = s * 21 * Math.cos(t),
          dy = 12 * Math.cos(2 * t) + dx * 0.37
        const width = ((v - 0.5) * 4.9) / Math.hypot(dx, dy)
        p.set(
          x - dy * width,
          Math.sin(2 * t) * 6 + x * 0.37 + dx * width,
          20 + 6 * Math.sin(t) + 2 * (v - 0.5),
        )
      },
      24,
      4,
    )
    mesh(tie, loop, silk, [0, 0, 0])
    const tail = new ParametricGeometry(
      (u, v, p) => {
        const x = s * (10 * u + 8 * Math.sin(u * 3.9) + 3)
        p.set(
          x + (v - 0.5) * 7,
          -u * (36 + s * 6) - 3 * (v - 0.5),
          22 + 5 * Math.sin(3.8 * u) + 1.6 * Math.sin(Math.PI * v),
        )
      },
      15,
      5,
    )
    mesh(tie, tail, silk, [0, 0, 0])
  }
  mesh(tie, new T.SphereGeometry(4.7, 12, 9), silk, [0, 0, 22])
}

function accessories(id: LocationId, head: T.Bone, chest: T.Bone) {
  if (id === 'palace-snow') return winter(head, chest)
  const group = ornaments(head)
  if (id === 'sunset-court') return headband(group)
  if (id === 'beidaihe') plumeria(group)
  if (id === 'ditan') beret(head)
  if (id === 'book-aisle') ribbon(group)
  const silver = id === 'sanlitun' || id === 'gallery-798'
  const metalwork = metal(silver ? 0xebe8f2 : 0xe9bd76)
  const bead = metal(id === 'summer-palace' ? 0x77caba : 0xfff4e3)
  for (const s of [-1, 1]) {
    if (id === 'book-aisle') break
    const hoop = silver || id === 'ditan'
    const long = id === 'summer-palace' || id === 'hutong-cafe' || id === 'atelier'
    const x = s * (id === 'gallery-798' ? 69 : 63)
    const y = 1509
    const z = id === 'gallery-798' || id === 'ditan' ? 76 : id === 'hutong-cafe' ? 67 : 60
    mesh(group, new T.SphereGeometry(hoop ? 2.3 : 3.6, 14, 9), hoop ? metalwork : bead, [x, y, z])
    if (hoop) {
      const ring = mesh(group, new T.TorusGeometry(10.8, 1.05, 10, 36), metalwork, [
        x + s * 3,
        y - 10,
        z + 1,
      ])
      ring.rotation.y = s * 0.42
      if (id === 'gallery-798') ring.scale.y = 1.34
    } else if (long) {
      const length = id === 'hutong-cafe' ? 34 : id === 'atelier' ? 28 : 24
      mesh(group, new T.CylinderGeometry(0.67, 0.67, length, 9), metalwork, [x, y - length / 2, z])
      const drop = mesh(
        group,
        new T.SphereGeometry(4.4, 16, 10),
        id === 'atelier' ? metalwork : bead,
        [x, y - length, z],
      )
      drop.scale.y = id === 'atelier' ? 2.3 : 1.46
    }
  }
  if (id === 'orchard') {
    const jade = metal(0xace2be)
    const pin = new T.Group()
    pin.position.set(78, 1583, 92)
    pin.rotation.set(-0.06, 1.02, -0.38)
    group.add(pin)
    const bar = mesh(pin, new T.CapsuleGeometry(2.6, 24, 6, 10), metalwork, [0, 0, 0])
    bar.rotation.z = Math.PI * 0.5
    mesh(pin, new T.SphereGeometry(2.25, 18, 9), jade, [0, 0, 1.9]).scale.x = 6.1
  }
  if (id === 'yuyuantan') {
    const pink = metal(0xffcab7)
    const flower = new T.Group()
    flower.position.set(-78, 1585, 100)
    flower.rotation.y = -0.85
    group.add(flower)
    for (let i = 0; i < 5; i++) {
      const a = (tau * i) / 5
      const petal = mesh(flower, new T.SphereGeometry(5, 12, 7), pink, [
        6.7 * Math.sin(a),
        6.7 * Math.cos(a),
        0,
      ])
      petal.scale.set(0.77, 1.43, 0.49)
      petal.rotation.z = -a
    }
    mesh(flower, new T.SphereGeometry(2.6, 10, 6), metalwork, [0, 0, 2.7])
  }
}

export function styleActor(model: T.Group, id: LocationId, bones: Record<string, T.Bone>) {
  const skin = model.getObjectByName('skin') as T.SkinnedMesh<
    T.BufferGeometry,
    T.MeshStandardMaterial
  >
  fitNape(skin, id === 'gallery-798')
  const tint = styleHair(skin, id)
  skin.material.shadowSide = T.DoubleSide
  animateFace(skin, skin.material, bones, id, tint)
  dressFabrics(model, id)
  accessories(id, bones.head!, bones.chest!)
}
