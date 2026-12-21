import * as T from 'three'
import { instances, paint, randomSequence, tau, type XYZ } from '../sets/common'
import { box, column, finish, glow, matte, oval } from '../sets/field'
import { contacts } from '../sets/surfaces'
import { boards, framed, oak } from './interior'
import { accent, cutaway, light, panel, wallLight } from './stage'

const titles = [
  '纸上的远方',
  '光的方向',
  '风之三部曲',
  '花事小记',
  '手作陶器',
  '河岸',
  '慢慢走',
  '手绘植物志',
  '有风的窗',
  '寻常街道',
  '南方小镇',
  '美术史笔记',
  '星的图鉴',
  '旅行札记',
  '热带花园',
  '时间之书',
]
const inks = [
  0x2f4c43, 0xe6e0cc, 0xb54e3b, 0xfbe5b6, 0x65948e, 0xf5eddf, 0xd6a259, 0x506776, 0x8c3439,
  0x99af86, 0xcdc3ae, 0xf1ede6, 0x464357, 0xc49466, 0xfff1cb, 0x8a9989,
]

/** One small atlas for the book spines and paper edges. The actual boxes
 * remain individually pickable with spot AF from either end of the aisle. */
function spines() {
  const map = paint(16 * 96, 640, (c) => {
    titles.forEach((title, i) => {
      const x = i * 96
      c.save()
      c.translate(x, 0)
      const highlight = c.createLinearGradient(0, 0, 96, 0)
      for (const [p, a] of [
        [0, 0.46],
        [0.063, 0.1],
        [0.15, 0.02],
        [0.63, 0.08],
        [0.84, 0.16],
        [1, 0.49],
      ] as const)
        highlight.addColorStop(p, 'rgba(0,0,0,' + a + ')')
      c.fillStyle = '#' + inks[i]!.toString(16).padStart(6, '0')
      c.fillRect(0, 0, 96, 512)
      c.fillStyle = highlight
      c.fillRect(0, 0, 96, 512)
      const color = new T.Color(inks[i]!)
      c.fillStyle = color.g > 0.28 ? '#3f332c' : '#ffeab2'
      c.textAlign = 'center'
      c.font = (i % 3 ? '35px ' : 'bold 35px ') + 'SimSun, serif'
      for (const [n, glyph] of [...title].entries()) c.fillText(glyph, 48, 80 + 42 * n)
      c.font = '17px Georgia, serif'
      c.fillText(String(17 + i).padStart(2, '0'), 48, 408)
      if (i % 4 !== 1) {
        for (const y of [24, 31, 439, 446]) c.fillRect(12, y, 72, 2)
      }
      if (i % 3 !== 2) {
        c.fillStyle = '#efebda'
        c.fillRect(7, 454, 82, 43)
        c.fillStyle = '#39383b'
        c.font = '20px Consolas'
        c.fillText('A' + (85 + i), 48, 484)
      }
      c.fillStyle = '#e3dbca'
      c.fillRect(0, 512, 96, 128)
      c.fillStyle = '#66573f40'
      for (let n = 3; n < 94; n += 3) c.fillRect(n, 512, 1, 128)
      c.restore()
    })
  })
  map.anisotropy = 4
  return new T.MeshStandardMaterial({ map, roughness: 0.61 })
}

function jacket(style: number) {
  const shape = new T.BoxGeometry(1, 1, 1)
  const uv = shape.getAttribute('uv')
  const norm = shape.getAttribute('normal')
  for (let i = 0; i < uv.count; i++) {
    const face = norm.getZ(i) > 0
    const paper = Math.abs(norm.getY(i)) === 1
    const x = face || paper ? uv.getX(i) : 0.05
    const y = paper ? 0.01 + uv.getY(i) * 0.18 : 0.204 + (face ? uv.getY(i) : 0.77) * 0.79
    uv.setXY(i, (style + 0.01 + 0.98 * x) / 16, y)
  }
  return shape
}

function shelves(scene: T.Scene) {
  const r = randomSequence(5169)
  const cedar = oak(0xd9ab78)
  const dark = matte(0x79512e)
  const brass = matte(0xb48a48, 0.34)
  const lime = matte(0xf9f3df)
  const books = titles.map(() => [] as { p: T.Vector3; size: XYZ; angle: number; tilt: number }[])
  const up = new T.Vector3(0, 1, 0)
  const feet: XYZ[] = []
  // Each origin is the near, right-hand end of an upright, facing +Z.
  const near = new T.Group()
  scene.add(near)
  function run(x: number, z: number, angle: number, count: number, width: number, white = false) {
    const frame = new T.Group()
    const parent = white ? near : scene
    parent.add(frame)
    frame.position.set(x, 0, z)
    frame.rotation.y = angle
    const wood = white ? lime : cedar
    const position = (a: number, b: number, d: number) =>
      new T.Vector3(a, b, d).applyAxisAngle(up, angle).add(frame.position)
    const height = 2.481
    box(frame, dark, [width * count, height, 0.044], [(-width * count) / 2, height / 2, -0.332])
    box(frame, wood, [width * count + 0.042, 0.13, 0.33], [(-width * count) / 2, 0.065, -0.16])
    for (let k = 0; k <= count; k++) {
      const dx = -k * width
      box(frame, wood, [0.043, height + 0.047, 0.363], [dx, height / 2 + 0.019, -0.161])
      box(frame, brass, [0.004, height - 0.026, 0.006], [dx + 0.013, height / 2, 0.021])
      feet.push(position(dx, 0.002, -0.161).toArray())
      if (k === count) continue
      for (let row = 0; row <= 7; row++) {
        const y = 0.144 + row * 0.334
        box(frame, wood, [width - 0.043, 0.033, 0.34], [dx - width / 2, y, -0.157])
        if (row === 7) continue
        let left = dx - width + 0.025
        const end = dx - 0.023
        const series = Math.floor(r() * 16)
        const leaning = r() < 0.48
        while (left < end - 0.044) {
          const w = 0.019 + 0.03 * r()
          const h = 0.188 + r() * 0.104
          const d = 0.142 + r() * 0.084
          const tilt = leaning && left > end - 0.18 ? -0.11 - r() * 0.13 : 0
          if (left + w - h * Math.sin(tilt) > end) break
          const p = position(
            left + w / 2 - (Math.sin(tilt) * h) / 2,
            y + 0.0165 + h / 2,
            -d / 2 - r() * 0.042 - 0.017,
          )
          const id = r() < 0.16 ? series : Math.floor(r() * 16)
          books[id]!.push({ p, size: [w, h, d], angle, tilt })
          left += w + 0.0016 + (tilt ? 0.011 : 0)
        }
      }
    }
    finish(frame)
  }
  const binding = spines()
  function stock(parent: T.Object3D) {
    books.forEach((set, i) => {
      const items = instances(parent, jacket(i), binding, set.length, (o, c, j) => {
        const { p, size, angle, tilt } = set[j]!
        o.position.copy(p)
        o.scale.set(...size)
        o.rotation.set(0, angle, tilt, 'YXZ')
        c.setScalar(0.67 + r() * 0.33)
      })
      items.castShadow = items.receiveShadow = true
      set.length = 0
    })
    contacts(parent, feet, 1.16, 1.04, 0.35)
    feet.length = 0
  }
  run(-0.508, -3.206, -0.12, 3, 1.04, true)
  stock(near)
  // The back of the endcap is a display for the shop's three new releases.
  for (let i = 0; i < 3; i++) {
    const poster = paint(384, 512, (c) => {
      c.fillStyle = ['#415e65', '#ba5536', '#e6d9ae'][i]!
      c.fillRect(0, 0, 384, 512)
      c.fillStyle = ['#ffc993', '#f6d9b1', '#38595c'][i]!
      c.beginPath()
      c.arc(131 + i * 62, 197, 96, 0, tau)
      c.fill()
      c.fillStyle = i === 2 ? '#aa5036' : '#f7efdc'
      c.font = '21px Georgia'
      c.fillText('AUTUMN    /    BOOKS', 28, 46)
      c.fillRect(29, 60, 322, 2)
      c.font = 'bold 48px "Microsoft YaHei"'
      c.fillText(titles[i]!, 29, 393)
      c.fillRect(29, 416, 322, 1)
      c.font = '21px Georgia'
      c.fillText('NEW RELEASE     0' + (i + 1), 29, 458)
    })
    framed(near.children[0]!, poster, 0.62, 0.83, [-0.52 - i * 1.04, 1.49, -0.362], Math.PI)
  }
  cutaway(scene, near, -107, -34)
  run(-1.16, -9.336, Math.PI / 2, 4, 1.04)
  run(1.31, -5.176, -Math.PI / 2, 4, 1.04)
  run(5.59, -5.55, -0.07, 4, 0.997)
  run(4.75, -9.741, 0, 4, 1.04)
  run(-1.36, -9.741, 0, 4, 1.04)
  run(-5.76, -4.52, Math.PI / 2, 5, 1.04)
  run(5.74, 0.21, -Math.PI / 2, 4, 1.04)
  run(-5.32, 4.39, Math.PI, 4, 1.04)
  run(2.02, 4.39, Math.PI, 3, 1.04)
  stock(scene)
}

function hall(scene: T.Scene) {
  const architecture = new T.Group()
  scene.add(architecture)
  const wall = wallLight(0xf4ebe1, 0xb1a284, 0xe5d2ab)
  const wood = oak(0xaa7b4f)
  const cream = matte(0xfff4db)
  const brass = matte(0xad7841, 0.38)
  const shade = matte(0x2a3431)
  const glowglass = new T.MeshBasicMaterial({ color: new T.Color(3.8, 2.91, 1.74) })
  box(architecture, wall, [13, 3.88, 0.19], [0, 1.94, -10.16])
  box(architecture, wall, [13, 3.67, 0.19], [0, 1.83, 4.85])
  box(architecture, cream, [13, 0.13, 15], [0, 3.57, -2.66])
  for (let i = -6; i < 7; i++)
    box(architecture, wood, [13, 0.115, 0.127], [0, 3.45, -2.7 - i * 1.09])
  for (const side of [-1, 1]) {
    box(architecture, wall, [0.18, 3.6, 15], [side * 6.3, 1.8, -2.66])
    for (let i = -6; i < 7; i++) {
      const z = -2.7 - i * 1.09
      column(architecture, shade, 0.111, 0.111, 0.135, [0.89 * side, 3.339, z], 14)
      column(architecture, glowglass, 0.094, 0.094, 0.012, [0.89 * side, 3.267, z], 18)
    }
  }
  const daylight = paint(512, 512, (c) => {
    const r = randomSequence(818)
    const grad = c.createLinearGradient(0, 0, 0, 512)
    grad.addColorStop(0, '#ebebe7')
    grad.addColorStop(0.42, '#c0d1ce')
    grad.addColorStop(1, '#8da68b')
    c.fillStyle = grad
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 650; i++) {
      c.fillStyle = i % 4 ? '#3659342a' : '#fffad255'
      c.beginPath()
      c.arc(r() * 512, r() * 397 + 133, r() * 23, 0, tau)
      c.fill()
    }
  })
  const sky = new T.MeshBasicMaterial({ map: daylight, color: new T.Color(1.04, 1.18, 1.26) })
  panel(architecture, sky, 2.084, 3.33, [-0.314, 1.703, -10.04])
  // A tall divided-light entrance and return desk face the reading area.
  panel(architecture, sky, 3.19, 3.05, [0.37, 1.56, 4.73], Math.PI)
  for (const x of [-1.21, -0.51, 0.37, 1.25, 1.95])
    box(architecture, wood, [0.073, 3.16, 0.124], [x, 1.56, 4.6])
  for (const y of [0.35, 2.41, 3.114]) box(architecture, wood, [3.25, 0.085, 0.13], [0.37, y, 4.6])
  for (const x of [0.279, 0.461]) box(architecture, brass, [0.025, 0.32, 0.056], [x, 1.08, 4.513])
  for (let i = 0; i < 21; i++)
    box(architecture, wood, [0.139, 1.02, 0.68], [-4.72 + i * 0.146, 0.516, 3.726])
  box(architecture, cream, [3.2, 0.067, 0.779], [-3.265, 1.042, 3.726])
  for (const x of [-2.43, -3.14, -3.85]) {
    column(architecture, brass, 0.008, 0.008, 1.05, [x, 2.94, 3.71], 7)
    column(architecture, shade, 0.071, 0.293, 0.237, [x, 2.42, 3.71], 18)
    column(architecture, glowglass, 0.276, 0.276, 0.031, [x, 2.3, 3.71], 18)
  }
  for (const x of [-1.356, -1.014, 0.145, 0.725])
    box(architecture, cream, [0.058, 3.32, 0.13], [x, 1.72, -9.941])
  for (const y of [0.65, 2.81, 3.32])
    box(architecture, cream, [2.18, 0.067, 0.125], [-0.315, y, -9.943])
  box(architecture, wood, [2.24, 0.094, 0.541], [-0.315, 0.641, -9.88])
  for (const z of [-5.15, -7.81, -9.43]) {
    column(architecture, brass, 0.007, 0.007, 0.96, [0.461, 2.99, z], 8)
    column(architecture, brass, 0.049, 0.065, 0.097, [0.461, 2.55, z], 15)
    oval(architecture, glowglass, [0.124, 0.133, 0.124], [0.461, 2.449, z], 20)
    glow(scene, [0.461, 2.443, z + 0.131], 1.31, 0xffdaa3).material.opacity = 0.23
    const lamp = new T.PointLight(0xffce8a, 1.71, 3.48)
    lamp.position.set(0.461, 2.42, z)
    scene.add(lamp)
  }
  finish(architecture)
  for (const p of architecture.children) p.castShadow = false
}

function readingTable(scene: T.Scene) {
  const group = new T.Group()
  scene.add(group)
  group.position.set(0.52, 0, -7.84)
  group.rotation.y = -0.12
  const wood = oak(0xa86d40)
  const metal = matte(0x735239, 0.31)
  const linen = matte(0xfde6bb)
  const covers = [matte(0xc46042), matte(0x264753), matte(0x819770)]
  box(group, wood, [1.31, 0.054, 0.83], [0, 0.765, 0])
  for (const side of [-1, 1])
    for (const end of [-1, 1]) {
      const leg = column(group, wood, 0.046, 0.027, 0.765, [0.54 * side, 0.382, 0.328 * end])
      leg.rotation.set(-0.064 * end, 0, 0.072 * side)
    }
  for (let i = 0; i < 3; i++) {
    const y = 0.82 + i * 0.055
    const x = -0.27 - 0.031 * i
    const yaw = 0.09 - 0.157 * i
    box(group, linen, [0.348, 0.046, 0.227], [x, y, 0.095]).rotation.y = yaw
    for (const s of [-1, 1])
      box(group, covers[i]!, [0.364, 0.005, 0.247], [x, y + s * 0.025, 0.095]).rotation.y = yaw
  }
  column(group, metal, 0.125, 0.134, 0.031, [0.449, 0.808, 0.012])
  column(group, metal, 0.016, 0.016, 0.479, [0.449, 1.063, 0.012])
  const shade = new T.MeshStandardMaterial({
    color: 0xffefbe,
    emissive: 0xfab85e,
    emissiveIntensity: 0.42,
  })
  column(group, shade, 0.141, 0.214, 0.196, [0.449, 1.218, 0.012], 36)
  column(group, metal, 0.216, 0.216, 0.007, [0.449, 1.12, 0.012], 36)
  const lamp = new T.PointLight(0xffbd79, 0.74, 1.46)
  lamp.position.set(0.449, 1.083, 0.012)
  group.add(lamp)
  finish(group)
  contacts(scene, [[0.52, 0.003, -7.84]], 2.09, 1.83, 0.48)
}

export function bookAisle(scene: T.Scene) {
  boards(scene, 0xd5aa7c)
  hall(scene)
  shelves(scene)
  readingTable(scene)
  light(scene, [-2.46, 3.35, 5.99], 0xfff8ef, 1.64, 0xe5eeff, 0xffdcb3, 1.18)
  accent(scene, [-2.9, 1.26, 4.2], 0xf3faff, 0.92)
  accent(scene, [2.1, 1, -3.2], 0xffdbab, 1.48)
  accent(scene, [4.6, 2.2, 3.2], 0xffecda, 0.69)
}
