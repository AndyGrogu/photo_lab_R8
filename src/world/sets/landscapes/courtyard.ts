import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { instances, mesh, paint, randomSequence, tau } from '../common'
import { box, column, finish, grain, matte, oval, rod } from '../field'
import { paving } from '../terrain'

function doorLattice() {
  const map = paint(256, 512, (c) => {
    c.fillStyle = '#812218'
    c.fillRect(0, 0, 256, 512)
    c.fillStyle = '#30161a'
    c.fillRect(9, 17, 238, 322)
    c.strokeStyle = '#a14426'
    c.lineWidth = 6
    c.beginPath()
    for (let x = 17; x < 250; x += 28) {
      c.moveTo(x, 17)
      c.lineTo(x, 339)
    }
    for (let y = 29; y < 340; y += 32) {
      c.moveTo(9, y)
      c.lineTo(247, y)
    }
    c.stroke()
    c.strokeStyle = '#d6a556'
    c.lineWidth = 3
    c.strokeRect(17, 364, 222, 123)
    c.strokeRect(32, 377, 192, 96)
  })
  return new T.MeshStandardMaterial({ map, color: 0xffe0ba })
}

/** The camera faces north. Side halls face each other and the three
 * central bays of the south gate open towards the raised processional walk. */
export function courtyard(scene: T.Scene, tiles: T.MeshStandardMaterial) {
  const ground = new T.Group()
  const brick = grain(0xb84229, 18, 1)
  const stone = grain(0xe2d7c1, 5, 1)
  const lacquer = matte(0x9e281d)
  const indigo = matte(0x074782)
  const malachite = matte(0x147269)
  const bronze = matte(0xdb9a38, 0.48)
  const gold = matte(0xffcc59)
  const lattice = doorLattice()
  const dark = matte(0x46222a)
  const blue = matte(0x0b3659)
  const pavingStone = paving(0x9a9a91, 58, 92)
  box(ground, pavingStone, [162, 0.2, 218], [0, -0.1, -69])
  box(ground, paving(0xd7d3c7, 2.8, 47), [7, 0.094, 90], [0, 0.022, -6])
  box(ground, paving(0xadad9b, 10, 117), [28, 2.7, 359], [0, -1.38, 218])
  box(ground, stone, [2.2, 0.086, 359], [0, 0.012, 218])
  box(ground, grain(0x566037, 49, 49), [800, 0.1, 940], [0, -2.46, 80])
  for (const side of [-1, 1]) {
    for (const [w, d, y, m] of [
      [0.87, 216, 2.33, brick],
      [1.26, 216, 0.47, stone],
      [1.46, 216, 4.75, blue],
      [1.19, 216, 5, indigo],
    ] as const) {
      box(ground, m, [w, y === 2.33 ? 4.67 : y === 0.47 ? 0.94 : 0.32, d], [side * 79, y, -69])
    }
    for (const [w, x, z] of [
      [57, 51.1, 37],
      [159, 0, -175],
    ] as const) {
      if (x === 0 && side === 1) continue
      box(ground, brick, [w, 4.65, 0.91], [x * side, 2.3, z])
      box(ground, stone, [w, 0.91, 1.19], [x * side, 0.455, z])
      box(ground, blue, [w, 0.44, 1.42], [x * side, 4.78, z])
      box(ground, indigo, [w, 0.23, 1.12], [x * side, 5.1, z])
    }
  }
  finish(ground)
  scene.add(ground)

  function hall(bays: number, gate: boolean) {
    const house = new T.Group()
    const span = gate ? 6.15 : 5.8
    const width = span * bays
    const rise = gate ? 10.6 : 8.25
    const outer = width * 0.5 + 2.76
    const depth = gate ? 10 : 8.63
    for (let j = 0; j < 5; j++) {
      box(
        house,
        stone,
        [width + 5 - j * 0.23, 0.21, depth * 2 + 1.41 - 0.49 * j],
        [0, 0.1 + j * 0.202, 0],
      )
    }
    for (let i = 0; i <= bays; i++) {
      const x = (i - bays * 0.5) * span
      for (const sign of [-1, 1]) {
        const z = (depth - 2.46) * sign
        column(house, lacquer, 0.38, 0.46, rise - 1, [x, (rise + 1) * 0.5, z], 14)
        column(house, stone, 0.65, 0.74, 0.53, [x, 1.29, z], 14)
        column(house, bronze, 0.427, 0.44, 0.14, [x, rise - 1.93, z], 14)
        if (i === bays) continue
        box(house, malachite, [span, 1.02, 0.68], [x + span * 0.5, rise - 1.23, z])
        box(house, indigo, [span, 0.37, 0.84], [x + span * 0.5, rise - 0.75, z])
        for (let j = 0; j < 9; j++) {
          const edge = x + (span * (j + 0.5)) / 9
          box(
            house,
            j % 2 ? malachite : indigo,
            [0.375, 0.55, 2.11],
            [edge, rise - 0.36, z + sign * 0.81],
          )
          box(house, bronze, [0.146, 0.22, 1.79], [edge, rise - 0.84, z + sign * 0.52])
          oval(house, gold, [0.083, 0.083, 0.079], [edge, rise - 1.4, z + sign * 0.39], 6)
        }
      }
      const open = gate && Math.abs(x + span / 2) < span * 1.3
      if (i === bays || open) continue
      box(
        house,
        gate ? brick : dark,
        [span, rise - 1, depth * 1.28],
        [x + span / 2, (rise + 1) * 0.5, 0],
      )
      if (!gate)
        for (let j = 0; j < 4; j++) {
          box(
            house,
            lattice,
            [span / 4 - 0.089, rise - 3.4, 0.26],
            [x + ((j + 0.5) * span) / 4, (rise - 1.02) * 0.5, depth * 0.646],
          )
        }
    }
    for (const sign of [-1, 1]) {
      box(house, brick, [0.58, rise - 1, depth * 1.48], [sign * width * 0.5, (rise + 1) * 0.5, 0])
      // A concave tiled roof with upturned hips and a capped ridge.
      const point = (u: number, v: number, p: T.Vector3) => {
        const side = 2 * u - 1
        p.set(
          side * (outer - 5 * (1 - v)),
          rise + 5.15 * (1 - v) ** 1.63 + 1.02 * v * v * Math.abs(side) ** 8,
          v * depth * sign,
        )
      }
      mesh(house, new ParametricGeometry(point, 55, 18), tiles, [0, 0, 0])
      for (let j = 0; j < 28; j++) {
        const a = new T.Vector3(),
          b = new T.Vector3()
        point(j / 28, 1, a)
        point((j + 1) / 28, 1, b)
        rod(house, blue, a.toArray(), b.toArray(), 0.183)
      }
      for (const u of [0, 1]) {
        for (let j = 0; j < 16; j++) {
          const a = new T.Vector3(),
            b = new T.Vector3()
          point(u, j / 16, a)
          point(u, (j + 1) / 16, b)
          rod(house, indigo, a.toArray(), b.toArray(), 0.188)
          if (j > 11) oval(house, bronze, [0.118, 0.3, 0.139], [b.x, b.y + 0.21, b.z], 7)
        }
      }
      oval(house, indigo, [0.45, 1.05, 0.44], [sign * (outer - 5.2), rise + 5.34, 0])
      // Hip ends close the gable all the way down to the wall.
      const end = new ParametricGeometry(
        (u, v, p) => {
          point(sign === 1 ? 1 : 0, v, p)
          p.z = depth * (2 * u - 1) * v
          p.y -= 0.98 * v * v * (1 - Math.abs(2 * u - 1) ** 6)
        },
        24,
        18,
      )
      mesh(house, end, tiles, [0, 0, 0])
    }
    box(house, blue, [width + 3.5, 0.41, depth * 2 - 1.54], [0, rise - 0.2, 0])
    box(house, indigo, [2 * outer - 9.1, 0.55, 0.43], [0, rise + 5.27, 0])
    if (gate) {
      for (let j = -1; j <= 1; j++) {
        for (const side of [-1, 1]) {
          const x = j * span + side * 2.46
          box(house, lacquer, [0.29, rise - 2.98, 3.11], [x, (rise - 0.99) / 2, 0])
          for (let u = 0; u < 6; u++)
            for (let v = 0; v < 5; v++)
              oval(
                house,
                gold,
                [0.052, 0.063, 0.063],
                [x - 0.16 * side, 1.62 + u * 1.19, v * 0.59 - 1.2],
                6,
              )
        }
      }
      const label = paint(480, 214, (c) => {
        c.fillStyle = '#0b2d54'
        c.fillRect(0, 0, 480, 214)
        c.lineWidth = 13
        c.strokeStyle = c.fillStyle = '#fac659'
        c.strokeRect(10, 10, 460, 194)
        c.font = 'bold 114px KaiTi, serif'
        c.textAlign = 'center'
        c.fillText('門年祈', 240, 149)
      })
      const mat = new T.MeshBasicMaterial({ map: label })
      for (const side of [-1, 1])
        mesh(house, new T.PlaneGeometry(4.65, 2.07), mat, [
          0,
          rise - 0.95,
          side * (depth - 0.27),
        ]).rotation.y = side < 0 ? Math.PI : 0
    }
    finish(house)
    scene.add(house)
    return house
  }
  const gate = hall(5, true)
  gate.position.z = 37
  // The gate adjoins a vermilion wall on both sides.
  for (const side of [-1, 1]) {
    const annex = hall(9, false)
    annex.position.set(side * 65.4, 0, -51)
    annex.rotation.y = (-side * Math.PI) / 2
    box(scene, brick, [9, 4.64, 0.92], [side * 19, 2.33, 37])
  }
  const emperor = hall(5, false)
  emperor.position.z = -155
  const rng = randomSequence(223)
  const trees = Array.from({ length: 455 }, (_, i) => {
    const s = i % 2 ? -1 : 1
    return i < 260
      ? [s * (84 + rng() * 55), -201 + rng() * 249, 9 + rng() * 16]
      : [s * (18 + rng() * 71), 56 + rng() * 192, 11 + rng() * 12]
  })
  const head = new T.DodecahedronGeometry(1, 0)
  instances(
    scene,
    new T.CylinderGeometry(0.35, 0.61, 1, 7),
    matte(0x4b3829),
    trees.length,
    (obj, _, i) => {
      const [x, z, h] = trees[i]!
      obj.position.set(x!, h! * 0.22 - 2.5, z!)
      obj.scale.y = h! * 0.48
    },
  )
  instances(scene, head, matte(0xffffff), trees.length * 9, (obj, c, i) => {
    const [x, z, h] = trees[Math.floor(i / 9)]!
    obj.position.set(
      x! + (rng() - 0.5) * 5,
      h! * (0.38 + rng() * 0.45) - 2.4,
      z! + (rng() - 0.5) * 5,
    )
    obj.scale.set(1.9 + rng() * 1.9, 2.2 + rng() * 3.1, 2.31)
    obj.rotation.y = rng() * tau
    c.set(0x354d30).multiplyScalar(0.44 + rng() * 0.91)
  })
}
