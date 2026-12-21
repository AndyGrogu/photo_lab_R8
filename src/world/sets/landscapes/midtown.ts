import * as T from 'three'
import { instances, randomSequence, tau } from '../common'
import { box, column, finish, glow, matte, oval, rod } from '../field'
import { paving, rail } from '../terrain'
import { glass } from '../urban/skyline'
import { centralPark } from './centralPark'

const light = (color: number) => new T.MeshBasicMaterial({ color })

function observationDeck(scene: T.Scene) {
  const deck = new T.Group()
  const stone = matte(0xc1b4a3)
  const metal = matte(0x89929f, 0.35)
  const shadow = matte(0x1a1e27)
  const glass = light(0x3d7592)
  const level = 213.36
  deck.position.y = level
  box(deck, paving(0xa3a9b8, 8, 3), [21, 0.64, 8.97], [0, -0.32, 2.96])
  box(deck, stone, [24, 14, 10.38], [0, -7.38, 2.96])
  box(deck, light(0x242334), [42, 200, 59], [0, -112, 2.96])
  // The lower setback is visible when the lens is tipped steeply down.
  box(deck, paving(0x666674, 12, 17), [42, 0.33, 59], [0, -11.98, 2.96])
  const edge = light(0xce9e62)
  for (const side of [-1, 1]) {
    box(deck, stone, [42, 0.95, 0.53], [0, -11.49, 2.96 + side * 29.23])
    box(deck, edge, [41.88, 0.074, 0.17], [0, -11.14, 2.96 + side * 28.92])
    box(deck, stone, [0.54, 0.95, 59], [side * 20.66, -11.49, 2.96])
    for (let j = -4; j <= 4; j++) {
      box(deck, metal, [2.37, 1.54, 2.9], [j * 3.89, -11.23, 2.96 + side * 15])
      column(deck, shadow, 0.88, 0.88, 0.07, [j * 3.89, -10.42, 2.96 + side * 15], 16)
    }
  }
  for (const [w, d, x, z] of [
    [21, 0.35, 0, -1.26],
    [21, 0.35, 0, 7.19],
    [0.35, 8.65, -10.28, 2.96],
    [0.35, 8.65, 10.28, 2.96],
  ] as const) {
    box(deck, stone, [w, 0.88, d], [x, 0.44, z])
    box(deck, metal, [w + 0.1, 0.067, d + 0.11], [x, 0.91, z])
    box(deck, light(0xffc979), [w + 0.05, 0.045, d + 0.05], [x, 0.74, z])
  }
  rail(
    deck,
    [
      [-10.28, 0.87, -1.26],
      [10.28, 0.87, -1.26],
      [10.28, 0.87, 7.19],
      [-10.28, 0.87, 7.19],
      [-10.28, 0.87, -1.26],
    ],
    metal,
    0.18,
    2,
    0.025,
  )
  for (const [x, z, yaw] of [
    [-4.23, -0.54, Math.PI - 0.6],
    [4.11, -0.54, Math.PI + 0.38],
    [-4.2, 6.28, -0.3],
    [4.08, 6.28, 0.49],
  ] as const) {
    const scope = new T.Group()
    scope.position.set(x, 0, z)
    scope.rotation.y = yaw
    column(scope, shadow, 0.28, 0.34, 0.088, [0, 0.045, 0])
    column(scope, metal, 0.082, 0.113, 1.26, [0, 0.63, 0])
    oval(scope, metal, [0.25, 0.28, 0.19], [0, 1.46, 0])
    box(scope, shadow, [0.15, 0.18, 0.05], [0, 1.37, -0.16])
    for (const side of [-1, 1]) {
      const eyeX = side * 0.087
      rod(scope, metal, [eyeX, 1.54, -0.18], [eyeX, 1.54, 0.29], 0.076, 16)
      rod(scope, glass, [eyeX, 1.54, 0.282], [eyeX, 1.54, 0.298], 0.066, 16)
      rod(scope, shadow, [eyeX, 1.54, -0.22], [eyeX, 1.54, -0.157], 0.05, 16)
      rod(scope, shadow, [side * 0.25, 1.53, 0], [side * 0.31, 1.31, 0], 0.025)
    }
    finish(scope)
    deck.add(scope)
  }
  finish(deck)
  scene.add(deck)
  const key = new T.DirectionalLight(0xffbf86, 1.67)
  key.position.set(5, 4, -6)
  scene.add(key, new T.HemisphereLight(0xb5d1fe, 0x384061, 1.27))
}

/** South is the lesson composition. From the open terrace the street
 * grid continues on both sides towards a darker park in the north. */
export function midtown(scene: T.Scene) {
  observationDeck(scene)
  const rng = randomSequence(83053)
  const layout = new T.Group()
  const streets = light(0x151729)
  const curb = light(0xd28147)
  box(layout, streets, [3210, 1, 3210], [0, -0.5, 0])
  box(layout, light(0x34415a), [2300, 0.12, 344], [0, 0.08, 1365])
  for (let i = -10; i <= 10; i++) {
    const x = i * 104 + 52
    const end = Math.abs(x) < 222 ? 454 : 1040
    for (const side of [-1, 1])
      box(layout, curb, [1.1, 0.05, 1040 + end], [x + side * 6, 0.04, (end - 1040) / 2])
    const z = i * 104 + 52
    for (const side of [-1, 1]) {
      const start = z > 449 ? 227 : 0
      box(layout, curb, [1070 - start, 0.05, 1.02], [(side * (1070 + start)) / 2, 0.06, z + 4.5])
    }
  }
  const offices: number[][] = []
  for (let i = -10; i <= 10; i++) {
    for (let j = -10; j <= 10; j++) {
      const x = i * 104,
        z = j * 104
      if (
        (Math.abs(x) < 230 && z > 422) ||
        (Math.abs(x) < 92 && (Math.abs(z + 863) < 78 || j === 0))
      )
        continue
      const tall = Math.abs(x) > 82 || z > 108
      // Leave a sight line from the terrace over the low mid-block roofs to the park.
      const nearPark = z > 0 && Math.abs(x) < 224
      const h = nearPark ? 27 + rng() * 54 : 48 + rng() ** 1.6 * (tall ? 149 : 104)
      for (const dx of [-23, 23]) {
        for (const dz of [-21, 21]) {
          const lift = h * (0.63 + 0.44 * rng())
          offices.push([x + dx, z + dz, 28 + 12 * rng(), 25 + 10 * rng(), lift, 0])
          if (rng() < 0.66) offices.push([x + dx, z + dz, 19, 15, 5 + rng() * 12, lift])
        }
      }
    }
  }
  // Fill both edges all the way out to the north blocks.
  for (const side of [-1, 1])
    for (let j = 0; j < 20; j++) {
      const z = 491 + j * 36
      offices.push([side * 272, z, 19, 28, 28 + rng() * 41, 0])
      offices.push([side * 373, z, 25, 26, 48 + rng() * 70, 0])
    }
  for (let i = -14; i <= 14; i++) {
    for (let j = 0; j < 3; j++) {
      const x = i * 48 + rng() * 16,
        z = 1220 + 54 * j + rng() * 21
      offices.push([x, z, 29 + rng() * 13, 36, 46 + rng() * 126, 0])
    }
  }
  for (const [x, z, h, w] of [
    [-224, 391, 393, 29],
    [245, 450, 412, 34],
    [307, 479, 352, 42],
    [-323, -445, 256, 51],
    [422, 26, 332, 64],
    [-420, 51, 271, 58],
    [105, 98, 218, 34],
    [-188, -367, 298, 49],
    [221, -366, 267, 44],
  ] as const) {
    offices.push([x, z, w, w * 0.89, h, 0])
    box(layout, light(0xbfcfeb), [w + 0.1, 2, w * 0.9], [x, h, z])
  }
  instances(scene, new T.BoxGeometry(), glass(false), offices.length, (obj, c, i) => {
    const [x, z, w, d, h, base] = offices[i]!
    obj.position.set(x!, base! + h! * 0.5, z!)
    obj.scale.set(w!, h!, d!)
    c.setRGB(rng(), rng(), rng() * 0.78 + 0.19)
  })
  const glowBand = light(0xffda8f)
  // A stepped, illuminated steel crown over the eastern blocks.
  const spire = new T.Group()
  spire.position.set(-323, 256, -445)
  const alloy = light(0x667ca0)
  for (let i = 0; i < 6; i++) {
    const r = 28 - i * 3.84
    column(spire, alloy, r * 0.72, r, 8.2, [0, 4 + i * 8, 0], 8)
    column(spire, glowBand, r, r, 0.78, [0, 0.72 + i * 8, 0], 8)
    for (let j = 0; j < 8; j++) {
      const a = (j * tau) / 8
      rod(
        spire,
        glowBand,
        [r * Math.cos(a), i * 8, Math.sin(a) * r],
        [0.67 * r * Math.cos(a), i * 8 + 8, 0.67 * r * Math.sin(a)],
        0.42,
        5,
      )
    }
  }
  column(spire, glowBand, 0.138, 1.85, 36, [0, 62, 0], 12)
  glow(spire, [0, 69, 0], 42, 0xffc785)
  finish(spire)
  scene.add(spire)
  instances(scene, new T.BoxGeometry(), light(0xffffff), 1532, (obj, c, i) => {
    const x = 104 * (Math.floor(rng() * 8) - 4) + 52 + (i % 2 ? 3 : -3)
    const z = rng() * 846 - 421
    obj.position.set(x, 0.36, z)
    obj.scale.set(0.91, 0.9, 3.58)
    c.set(i % 2 ? 0xffffb3 : 0xfb5245)
  })
  finish(layout)
  scene.add(layout)
  return centralPark(scene)
}
