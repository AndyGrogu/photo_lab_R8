import * as T from 'three'
import { instances, mesh, paint, randomSequence, tau } from '../common'
import { box, column, daylight, finish, grain, matte, oval, rod } from '../field'
import { skyLight } from '../atmosphere'
import { headlands } from './headlands'
import { courtyard } from './courtyard'
import { flyBy } from '../air'
import { traffic } from './bridge'
import { reflectingWater } from '../water'

function tileGlaze() {
  const map = paint(512, 512, (ctx) => {
    for (let x = 0; x < 512; x += 32) {
      const glaze = ctx.createLinearGradient(x, 0, x + 32, 0)
      glaze.addColorStop(0, '#03152b')
      glaze.addColorStop(0.18, '#3781b7')
      glaze.addColorStop(0.36, '#0a3e71')
      glaze.addColorStop(0.47, '#082047')
      glaze.addColorStop(1, '#174880')
      ctx.fillStyle = glaze
      ctx.fillRect(x, 0, 32, 512)
    }
    for (let y = 0; y < 512; y += 32) {
      ctx.fillStyle = '#a3ddfd44'
      ctx.fillRect(0, y, 512, 2)
      ctx.fillStyle = '#02081977'
      ctx.fillRect(0, y + 2, 512, 2)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(19, 2)
  map.anisotropy = 8
  return new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 0.38 })
}

export function tiantan() {
  const scene = new T.Scene()
  skyLight(scene, 0xc7def2, 0x296da8, [-0.81, 0.52, -1], 0xfff1cb, 0.85)
  daylight(scene, [0, 9, -47], 96, -0.86, 0.95, 0xfff5e5, 3.17, 1.59)
  const hall = new T.Group()
  hall.position.z = -81
  const stone = grain(0xf3ece0, 13, 1)
  const crimson = grain(0xbf2920, 3, 1)
  const dark = matte(0x621e14)
  const gilded = matte(0xe6ae47, 0.34)
  const jade = matte(0x127475)
  const lapis = matte(0x06315b)
  const tiles = tileGlaze()
  courtyard(scene, tiles)
  scene.fog = new T.FogExp2(0xb8d4de, 0.00128)
  for (let level = 0; level < 3; level++) {
    const r = 39 - 6 * level,
      y = level * 2
    column(hall, stone, r, r + 0.08, 2, [0, y + 1, 0], 128)
    column(hall, stone, r + 0.2, r + 0.16, 0.26, [0, y + 1.94, 0], 128)
    for (let i = 0; i < 10; i++) {
      box(hall, stone, [10, 0.208, 5 - i * 0.48], [0, y + 0.1 + i * 0.2, r + 2.4 - i * 0.24])
    }
    for (const side of [-1, 1]) {
      for (const dx of [1.55, 5]) {
        const x = side * dx
        rod(hall, stone, [x, y + 0.34, r + 5], [x, y + 2.35, r - 0.2], 0.32)
        rod(hall, stone, [x, y + 1.16, r + 5], [x, y + 3.17, r - 0.2], 0.11)
        for (let j = 0; j < 5; j++)
          column(hall, stone, 0.16, 0.18, 1.15, [x, y + 0.69 + j * 0.48, r + 4.91 - j * 1.24], 8)
      }
    }
    for (let i = -54; i <= 54; i++) {
      const a = (i * tau) / 110
      const x = Math.sin(a) * (r - 0.42),
        z = Math.cos(a) * (r - 0.42)
      if (z > 0 && Math.abs(x) < 5.1) continue
      box(hall, stone, [0.28, 1.38, 0.28], [x, y + 2.69, z]).rotation.y = a
      oval(hall, stone, [0.2, 0.27, 0.2], [x, y + 3.4, z], 8)
      for (const h of [2.32, 2.92])
        box(hall, stone, [(r * tau) / 110 + 0.03, 0.15, 0.17], [x, y + h, z]).rotation.y = a
    }
  }
  column(hall, dark, 13.37, 13.37, 9, [0, 10.5, 0], 56)
  for (let i = 0; i < 28; i++) {
    const a = ((i + 0.5) * tau) / 28
    const x = Math.sin(a),
      z = Math.cos(a)
    column(hall, crimson, 0.35, 0.39, 8.5, [x * 13.82, 10.25, z * 13.82])
    column(hall, gilded, 0.4, 0.4, 0.22, [x * 13.82, 13.22, z * 13.82])
    column(hall, stone, 0.57, 0.67, 0.5, [x * 13.82, 6.28, z * 13.82])
    for (let j = 0; j < 6; j++) {
      const b = a + (j * tau) / 168
      box(
        hall,
        crimson,
        [0.097, 5.93, 0.14],
        [13.39 * Math.sin(b), 10.21, 13.39 * Math.cos(b)],
      ).rotation.y = b
    }
    for (const h of [7.39, 9.03, 11.96, 12.99])
      box(hall, crimson, [3.04, 0.12, 0.22], [13.33 * x, h, 13.33 * z]).rotation.y = a
  }
  for (const [r, y, top, h] of [
    [16.8, 15, 11.3, 4],
    [13.65, 20.65, 8.7, 3.65],
    [11.36, 26, 0.38, 7.6],
  ] as const) {
    column(hall, jade, r - 2, r - 2, 2.14, [0, y - 0.83, 0], 96)
    for (const [dy, dr, tint] of [
      [-1.87, 1.82, gilded],
      [-1.66, 1.56, lapis],
      [-0.61, 0.92, jade],
      [-0.48, 0.52, gilded],
      [-0.25, 0.24, dark],
      [0, 0, lapis],
    ] as const) {
      column(hall, tint, r - dr, r - dr + 0.05, 0.24, [0, y + dy, 0], 128)
    }
    for (let i = 0; i < 112; i++) {
      const a = (i * tau) / 112
      const x = Math.sin(a),
        z = Math.cos(a)
      box(
        hall,
        i % 2 ? lapis : gilded,
        [0.12, 0.54, 1.83],
        [(r - 1.45) * x, y - 0.94, (r - 1.45) * z],
      ).rotation.y = a
      box(hall, jade, [0.24, 0.27, 1.71], [(r - 1.49) * x, y - 1.23, (r - 1.49) * z]).rotation.y = a
    }
    const profile = Array.from({ length: 22 }, (_, j) => {
      const v = j / 21
      return new T.Vector2(r - (r - top) * v, y + h * (0.27 * v + 0.73 * v ** 1.8))
    })
    mesh(hall, new T.LatheGeometry(profile, 144), tiles, [0, 0, 0])
    column(hall, gilded, top + 0.16, top + 0.24, 0.2, [0, y + h, 0], 80)
  }
  for (const [y, r, h] of [
    [33.72, 1.2, 0.31],
    [34.1, 0.83, 0.56],
    [34.67, 0.49, 0.22],
    [35.27, 0.82, 0.75],
    [35.93, 0.34, 0.43],
  ] as const)
    oval(hall, gilded, [r, h, r], [0, y, 0])
  const plaque = paint(640, 360, (ctx) => {
    ctx.fillStyle = '#102b57'
    ctx.fillRect(0, 0, 640, 360)
    ctx.lineWidth = 22
    ctx.strokeStyle = ctx.fillStyle = '#ffc45d'
    ctx.strokeRect(16, 16, 608, 328)
    ctx.lineWidth = 5
    ctx.strokeRect(40, 40, 560, 280)
    ctx.font = 'bold 157px KaiTi, serif'
    ctx.textAlign = 'center'
    ctx.fillText('殿年祈', 320, 229)
  })
  mesh(
    hall,
    new T.PlaneGeometry(4.08, 2.3),
    new T.MeshBasicMaterial({ map: plaque }),
    [0, 15.91, 16.95],
  )
  finish(hall)
  scene.add(hall)
  const swifts = flyBy(
    scene,
    'swift',
    [
      [-46, 14, -50],
      [-26, 7, -22],
      [-1, 5.9, -12],
      [22, 9, -26],
      [41, 22, -65],
      [23, 39, -95],
      [-26, 33, -92],
    ],
    12,
    4,
  )
  return { scene, subject: new T.Vector3(0, 15.91, -64.05), ...swifts }
}

export function goldenGate() {
  const scene = new T.Scene()
  skyLight(scene, 0xfe9166, 0x37366d, [0.219, 0.105, -1], 0xffb74e, 0.74)
  daylight(scene, [0, 52, -270], 144, 1.24, 0.31, 0xffba72, 2.85, 1.06)
  const gusts = headlands(scene)
  const gulls = flyBy(
    scene,
    'gull',
    [
      [-85, 21, -61],
      [-37, 13, -41],
      [-1, 24, -32],
      [42, 26, -57],
      [62, 18, -166],
      [-75, 24, -142],
    ],
    13.5,
    3,
  )
  const { clock, ...water } = reflectingWater(scene, 'river')
  const bridge = new T.Group()
  bridge.rotation.y = -1.166
  bridge.position.z = -271
  const vermilion = matte(0xc4391d)
  const red = matte(0x8d2319)
  const cable = matte(0x762315)
  const concrete = matte(0x837980)
  const light = new T.MeshBasicMaterial({ color: new T.Color(3, 1.41, 0.45) })
  const asphalt = matte(0x292638)
  box(bridge, asphalt, [1050, 1.34, 16], [-225, 33.33, 0])
  for (const z of [-8, 8]) {
    box(bridge, red, [1050, 0.48, 0.34], [-225, 34.05, z])
    box(bridge, red, [1050, 0.48, 0.34], [-225, 30.59, z])
    for (let x = -735; x < 293; x += 6) {
      rod(bridge, cable, [x, 30.55, z], [x + 3, 34, z], 0.17)
      rod(bridge, cable, [x + 3, 34, z], [x + 6, 30.55, z], 0.17)
      if ((x - 9) % 24 === 0) {
        rod(bridge, red, [x, 34, z], [x, 37.6, z], 0.088)
        oval(bridge, light, [0.28, 0.21, 0.28], [x, 37.65, z], 8)
      }
    }
    function sag(x: number) {
      const t = x > 0 ? 1 - x / 300 : x < -460 ? 1 + (x + 460) / 290 : 1 + x / 230
      return 38 + 68 * t * t
    }
    for (let x = -750; x < 300; x += 5) {
      const h = sag(x)
      rod(bridge, red, [x, h, z], [x + 5, sag(x + 5), z], 0.44)
      rod(bridge, cable, [x, h, z], [x, 34, z], 0.168)
    }
  }
  for (const x of [0, -460]) {
    box(bridge, concrete, [19, 6, 29], [x, 2, 0])
    for (const z of [-10, 10]) {
      for (let i = 0; i < 5; i++) {
        const y = 5 + i * 20.8
        const w = 6.8 - i * 0.59
        box(bridge, vermilion, [w, 20.84, w], [x, y + 10.4, z])
        for (const s of [-1, 1])
          box(bridge, red, [w + 0.18, 20.83, 0.39], [x, y + 10.4, z + s * w * 0.34])
      }
      oval(bridge, light, [0.55, 0.38, 0.55], [x, 109.31, z])
    }
    for (const y of [12, 29, 46, 64, 81, 96, 104]) {
      box(bridge, vermilion, [4.15, 3.2, 19], [x, y, 0])
      box(bridge, red, [4.46, 0.45, 19], [x, y - 1.39, 0])
    }
  }
  finish(bridge)
  const deck = new T.Group()
  deck.position.set(-63, 34, 0)
  bridge.add(deck)
  const cars = traffic(deck, clock)
  scene.add(bridge)
  const rng = randomSequence(491)
  const city = new T.Group()
  const hills = grain(0x45324e, 4, 2)
  for (let i = 0; i < 26; i++)
    oval(
      city,
      hills,
      [93 + rng() * 171, 26 + rng() * 72, 75],
      [-100 - rng() * 454, -18, -785 - rng() * 120],
    )
  box(city, hills, [1460, 9, 57], [0, 2, -622])
  finish(city)
  instances(city, new T.BoxGeometry(), matte(0xffffff), 320, (obj, color) => {
    const x = rng() * 844 - 422
    const h = 4 + rng() ** 3 * (10 + 51 * Math.exp(-(((x + 78) / 74) ** 2)))
    obj.position.set(x, h * 0.5, -635 - rng() * 88)
    obj.scale.set(5 + rng() * 11, h, 8 + rng() * 16)
    color.set(0x665172).multiplyScalar(0.41 + rng() * 0.77)
  })
  scene.add(city)
  scene.fog = new T.FogExp2(0xffab92, 0.00072)
  return {
    scene,
    subject: new T.Vector3(0, 64, -271),
    ...water,
    animals: gulls.animals,
    motionRate: gulls.motionRate,
    setTime(seconds: number) {
      water.setTime(seconds)
      cars(seconds)
      gusts(seconds)
      gulls.setTime(seconds)
    },
  }
}
