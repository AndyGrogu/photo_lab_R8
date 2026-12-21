import * as T from 'three'
import { branch, instances, mesh, paint, randomSequence, sun, surface } from '../common'
import { box, column, finish, glow, grain, matte, oval } from '../field'
import { contacts } from '../surfaces'
import { bookseller } from '../people'

function library(scene: T.Scene, wood: T.Material) {
  const random = randomSequence(2842)
  const frame = new T.Group()
  scene.add(frame)
  const dark = matte(0x35271d)
  const film = matte(0xddb56a, 0.41)
  const walls = matte(0x48615a)
  const palette = [
    0x73886e, 0xdac19d, 0x924532, 0x7f3120, 0x455a5b, 0xab8539, 0x48574e, 0x8f7c58, 0x24504d,
    0x5c3021,
  ]
  const books: { x: number; y: number; z: number; h: number; w: number; tint: number }[] = []
  box(frame, walls, [10, 5, 0.11], [0, 2.33, -5.84])
  box(frame, wood, [11, 0.08, 11], [0, -0.04, -2])
  box(frame, walls, [10, 0.14, 10], [0, 3.4, -2])
  for (const x of [-4, 4]) box(frame, walls, [0.23, 5, 10], [x, 2.11, -2])
  for (let k = -2; k <= 2; k++) {
    const x = k * 1.26
    box(frame, dark, [1.26, 2.83, 0.09], [x, 1.42, -5.756])
    box(frame, wood, [0.067, 2.81, 0.328], [x - 0.63, 1.395, -5.589])
    for (let j = 0; j < 7; j++) {
      const y = 0.114 + j * 0.391
      box(frame, wood, [1.26, 0.048, 0.355], [x, y, -5.59])
      box(frame, film, [1.24, 0.006, 0.014], [x, y + 0.012, -5.409])
      let left = x - 0.56
      while (left < x + 0.514) {
        const h = 0.205 + 0.134 * random(),
          w = 0.019 + 0.035 * random()
        const tint = palette[Math.floor(random() * palette.length)]!
        books.push({ x: left + w * 0.5, y: y + 0.025, z: -5.456 + random() * 0.034, h, w, tint })
        left += w + 0.002
      }
    }
  }
  finish(frame)
  const leather = paint(128, 512, (ctx) => {
    const glaze = ctx.createLinearGradient(0, 0, 128, 0)
    for (const [x, c] of [
      [0, '#58534e'],
      [0.13, '#dedad4'],
      [0.31, '#fffefd'],
      [0.82, '#beb9b2'],
      [1, '#635648'],
    ] as const)
      glaze.addColorStop(x, c)
    ctx.fillStyle = glaze
    ctx.fillRect(0, 0, 128, 512)
    const shadow = ctx.createLinearGradient(0, 0, 0, 512)
    shadow.addColorStop(0, '#36251394')
    shadow.addColorStop(0.35, '#36251300')
    shadow.addColorStop(0.88, '#36251313')
    shadow.addColorStop(1, '#140904c2')
    ctx.fillStyle = shadow
    ctx.fillRect(0, 0, 128, 512)
    for (const y of [21, 27, 86, 96, 452, 461, 499]) {
      ctx.fillStyle = '#33221996'
      ctx.fillRect(0, y, 128, 5)
      ctx.fillStyle = '#f6d498bf'
      ctx.fillRect(0, y + 3, 128, 2)
    }
    ctx.fillStyle = '#f6ebdbb8'
    ctx.fillRect(62, 176, 3, 153)
    for (const y of [157, 354]) {
      ctx.save()
      ctx.translate(64, y)
      ctx.rotate(Math.PI / 4)
      ctx.fillRect(-12, -12, 24, 24)
      ctx.restore()
    }
  })
  const spines = instances(
    scene,
    new T.BoxGeometry(1, 1, 0.207),
    new T.MeshStandardMaterial({
      map: leather,
      bumpMap: leather,
      bumpScale: 0.0007,
      roughness: 0.56,
    }),
    books.length,
    (o, c, i) => {
      const b = books[i]!
      o.position.set(b.x, b.y + b.h * 0.5, b.z - 0.104)
      o.scale.set(b.w, b.h, 1)
      c.setHex(b.tint).multiplyScalar(0.98 + 0.22 * Math.sin(i * 4.83))
    },
  )
  spines.receiveShadow = spines.castShadow = true
  instances(scene, new T.BoxGeometry(1, 1, 0.002), matte(0xf0c581), books.length * 4, (o, c, i) => {
    const b = books[Math.floor(i / 4)]!
    const offset = i % 4
    o.position.set(
      b.x,
      b.y + (offset < 2 ? b.h - 0.027 - offset * 0.022 : 0.026 + offset * 0.006),
      b.z + 0.0003,
    )
    o.scale.set(b.w * 0.81, offset === 1 ? 0.014 : 0.003, 1)
    c.setScalar(0.58 + 0.51 * random())
  })
}

function counter(scene: T.Scene, wood: T.Material) {
  const table = new T.Group()
  scene.add(table)
  box(table, wood, [4, 0.063, 0.68], [0, 0.904, -3.13])
  box(table, wood, [3.81, 0.907, 0.55], [0, 0.45, -3.13])
  const brass = matte(0xd5a75d, 0.34)
  const paper = matte(0xffeacf)
  const inks = [grain(0x2e524f, 0.86, 0.64), grain(0xb15434, 0.94, 0.47), grain(0x876134, 1, 0.51)]
  for (let i = 0; i < 4; i++) {
    const x = -0.37 + 0.019 * i,
      y = 0.974 + 0.069 * i
    const a = -0.12 + 0.091 * i
    box(table, paper, [0.301, 0.061, 0.244], [x, y, -3.144]).rotation.y = a
    for (const s of [-1, 1])
      box(table, inks[i % 3]!, [0.317, 0.006, 0.258], [x, y + s * 0.033, -3.144]).rotation.y = a
    const spine = box(
      table,
      inks[i % 3]!,
      [0.316, 0.071, 0.017],
      [x + Math.sin(a) * 0.123, y, -3.144 + Math.cos(a) * 0.123],
    )
    spine.rotation.y = a
    for (const side of [-1, 1]) {
      const offset = side * 0.111
      box(
        table,
        brass,
        [0.006, 0.063, 0.006],
        [
          x + Math.sin(a) * 0.133 + Math.cos(a) * offset,
          y,
          -3.144 + Math.cos(a) * 0.133 - Math.sin(a) * offset,
        ],
      ).rotation.y = a
    }
    box(
      table,
      brass,
      [0.13, 0.012, 0.012],
      [x + Math.sin(a) * 0.134, y, -3.144 + Math.cos(a) * 0.134],
    ).rotation.y = a
  }
  const lampX = -0.793
  column(table, brass, 0.124, 0.152, 0.038, [lampX, 0.957, -3.22], 32)
  column(table, brass, 0.014, 0.019, 0.501, [lampX, 1.212, -3.22])
  branch(
    table,
    [
      [lampX, 1.381, -3.22],
      [lampX + 0.037, 1.594, -3.22],
      [lampX + 0.266, 1.618, -3.22],
      [lampX + 0.339, 1.537, -3.22],
    ],
    0.012,
    brass,
    17,
  )
  const green = new T.MeshStandardMaterial({ color: 0x286050, emissive: 0x06251a, roughness: 0.38 })
  column(table, green, 0.038, 0.141, 0.148, [lampX + 0.345, 1.474, -3.22], 32)
  column(table, brass, 0.142, 0.142, 0.01, [lampX + 0.345, 1.398, -3.22], 32)
  oval(
    table,
    new T.MeshBasicMaterial({ color: new T.Color(1.5, 0.84, 0.39) }),
    [0.101, 0.039, 0.101],
    [lampX + 0.345, 1.388, -3.22],
  )
  glow(scene, [lampX + 0.345, 1.367, -3.199], 0.553, 0xffc16d)
  const light = new T.PointLight(0xffb55d, 0.39, 1.42)
  light.position.set(lampX + 0.345, 1.351, -3.22)
  scene.add(light)
  const paperCard = paint(512, 320, (ctx) => {
    ctx.fillStyle = '#dfcc9d'
    ctx.fillRect(0, 0, 512, 320)
    ctx.strokeStyle = ctx.fillStyle = '#413429'
    ctx.lineWidth = 5
    ctx.strokeRect(13, 13, 486, 294)
    ctx.textAlign = 'center'
    ctx.font = 'bold 88px Georgia'
    ctx.fillText('FOLIO', 256, 143)
    ctx.font = 'bold 51px Georgia'
    ctx.fillText('RARE BOOKS', 256, 234)
  })
  box(table, brass, [0.372, 0.231, 0.036], [0.531, 1.047, -3.064])
  mesh(
    table,
    new T.PlaneGeometry(0.354, 0.216),
    new T.MeshStandardMaterial({ map: paperCard }),
    [0.531, 1.047, -3.045],
  )
  finish(table)
  contacts(
    scene,
    [
      [lampX, 0.9364, -3.22],
      [-0.37, 0.9364, -3.144],
      [0.531, 0.9364, -3.064],
    ],
    0.685,
    0.465,
    0.78,
  )
}

export async function bookshop() {
  const scene = new T.Scene()
  const [person, map] = await Promise.all([bookseller(scene), surface('wood_table', 1, 0.61)])
  const wood = new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.0012,
    roughness: 0.51,
    color: 0xb2825c,
  })
  library(scene, wood)
  counter(scene, wood)
  scene.add(new T.HemisphereLight(0xffecdc, 0xc39972, 0.91))
  sun(scene, [0, 1.44, -3.5], [-1.8, 1.64, 2.7], 3.7, 0xfff5e4, 2.07)
  const back = new T.PointLight(0xffd989, 2.81, 3.86)
  back.position.set(1.25, 2.27, -4.469)
  scene.add(back)
  return { scene, ...person }
}
