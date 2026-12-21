import * as T from 'three'
import { instances, leafShape, mesh, paint, randomSequence, tau, type XYZ } from '../sets/common'
import { box, column, finish, grain, matte, oval, rod } from '../sets/field'
import { contacts } from '../sets/surfaces'
import { boards, framed, oak } from './interior'
import { accent, cutaway, light, panel } from './stage'

/** The key passes through real mullions. Leave an uninterrupted clear pane
 * along the line from the lamp to the model's near eye and both cheeks. */
function windows(scene: T.Scene) {
  const trim = matte(0xc4bbab)
  const wood = oak(0x9b704f)
  const chalk = grain(0xdbd0b8, 8, 2)
  const architecture = new T.Group()
  scene.add(architecture)
  box(architecture, chalk, [11.1, 5.6, 0.12], [0.076, 2.8, -6.41])
  box(architecture, chalk, [11.1, 5.6, 0.16], [0.076, 2.8, 4.91])
  box(architecture, trim, [11, 0.17, 0.101], [0.076, 0.082, 4.81])
  for (const x of [-5.22, 5.34]) box(architecture, trim, [0.095, 0.17, 11.2], [x, 0.082, -0.76])
  box(architecture, chalk, [0.19, 5.6, 11.87], [-5.37, 2.8, -0.47])
  box(architecture, trim, [11.1, 0.167, 0.086], [0.076, 0.078, -6.319])
  box(architecture, trim, [11.1, 0.114, 0.139], [0.076, 5.39, -6.28])
  box(architecture, trim, [11.1, 0.127, 12], [0.076, 5.56, -0.43])
  for (let i = 0; i < 9; i++)
    box(architecture, wood, [0.091, 0.115, 12], [5.26 - 1.24 * i, 5.44, -0.43])
  finish(architecture)
  for (const part of architecture.children) part.castShadow = false
  const frame = new T.Group()
  scene.add(frame)
  // The rear positions on a 7 m camera arc can be nearly 5 m off axis.
  const x = 5.52
  const steel = matte(0x635b4f)
  box(frame, chalk, [0.24, 1.88, 12], [x, 0.94, -0.43])
  box(frame, chalk, [0.24, 0.803, 12], [x, 5.25, -0.43])
  box(frame, trim, [0.42, 0.072, 12], [x - 0.047, 1.91, -0.43])
  for (const z of [
    -6.24, -5.31, -4.55, -3.62, -2.83, -2.06, -1.14, 0.45, 1.41, 2.38, 3.34, 4.47, 5.57,
  ])
    box(frame, steel, [0.133, 3.1, 0.089], [x, 3.38, z])
  for (const y of [1.96, 2.84, 3.595, 4.795]) box(frame, steel, [0.132, 0.102, 12], [x, y, -0.43])
  finish(frame)
  panel(
    scene,
    new T.MeshBasicMaterial({ color: new T.Color(1.09, 0.979, 0.89) }),
    12,
    3.5,
    [x + 0.11, 3.33, -0.43],
    -Math.PI / 2,
  )
}

function painting() {
  const map = paint(512, 640, (c) => {
    const r = randomSequence(813)
    c.fillStyle = '#e7d5b9'
    c.fillRect(0, 0, 512, 640)
    c.fillStyle = '#ccb493'
    c.fillRect(37, 37, 438, 552)
    c.fillStyle = '#8d9c8d'
    c.fillRect(36, 392, 441, 198)
    c.fillStyle = '#e07b45'
    c.beginPath()
    c.arc(329, 168, 85, 0, tau)
    c.fill()
    function shape(color: string, points: [number, number][]) {
      c.fillStyle = color
      c.beginPath()
      for (const [x, y] of points) c.lineTo(x, y)
      c.closePath()
      c.fill()
    }
    shape('#ab5644', [
      [37, 298],
      [168, 207],
      [302, 306],
      [481, 226],
      [475, 415],
      [37, 421],
    ])
    shape('#314b58', [
      [39, 345],
      [152, 290],
      [327, 328],
      [475, 303],
      [475, 424],
      [38, 418],
    ])
    shape('#e8d8b7', [
      [252, 255],
      [249, 455],
      [175, 456],
    ])
    shape('#fff4d4', [
      [266, 342],
      [281, 451],
      [339, 451],
    ])
    shape('#473b37', [
      [153, 462],
      [357, 462],
      [318, 492],
      [186, 492],
    ])
    for (let i = 0; i < 260; i++) {
      c.fillStyle = i % 3 ? '#ede0b93a' : '#34506737'
      c.fillRect(54 + r() * 357, 422 + r() * 139, r() * 69, 1 + r() * 6)
    }
    c.fillStyle = '#e2d5be18'
    for (let i = 0; i < 640; i += 3) c.fillRect(0, i, 512, 1)
    for (let i = 0; i < 512; i += 3) c.fillRect(i, 0, 1, 640)
    c.fillStyle = '#49271436'
    for (let i = 0; i < 5600; i++) c.fillRect(r() * 512, r() * 640, r() * 3, 0.85)
  })
  map.anisotropy = 4
  return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.00028, roughness: 0.86 })
}

function easel(scene: T.Scene) {
  const group = new T.Group()
  scene.add(group)
  group.position.set(-1.083, 0, -4.77)
  group.rotation.y = 0.461
  const pine = oak(0xb17c50)
  const metal = matte(0x664532, 0.28)
  const linen = matte(0xdacaac)
  for (const side of [-1, 1]) {
    const leg = box(group, pine, [0.061, 1.958, 0.061], [0.238 * side, 0.969, -0.005])
    leg.rotation.set(-0.082, 0, 0.097 * side)
    box(group, metal, [0.039, 0.05, 0.058], [0.208 * side, 1.259, -0.056])
  }
  const strut = box(group, pine, [0.068, 1.734, 0.054], [0, 0.823, -0.369])
  strut.rotation.x = 0.346
  box(group, pine, [0.639, 0.079, 0.058], [0, 0.526, 0.057])
  box(group, pine, [0.044, 1.518, 0.073], [0, 1.374, -0.057]).rotation.x = -0.082
  for (const y of [0.841, 1.771]) {
    box(group, pine, [y > 1 ? 0.201 : 0.876, 0.049, 0.138], [0, y, y > 1 ? 0.002 : 0.079])
    column(group, metal, 0.016, 0.016, 0.033, [0, y, y > 1 ? 0.087 : 0.157]).rotation.x =
      Math.PI / 2
  }
  box(group, linen, [0.705, 0.879, 0.048], [0, 1.307, 0.047]).rotation.x = -0.082
  panel(group, painting(), 0.703, 0.879, [0, 1.309, 0.072], 0).rotation.x = -0.082
  const colours = [0xa24b29, 0xb7462c, 0xe3a946, 0x242d57, 0x656f51]
  for (let i = 0; i < 5; i++)
    rod(
      group,
      matte(colours[i]!),
      [-0.385 + i * 0.032, 0.869, 0.12],
      [-0.23 + i * 0.032, 0.869, 0.12 + i * 0.004],
      0.0041,
    )
  finish(group)
  contacts(group, [[0, 0.002, 0]], 1.21, 0.89, 0.46)
  cutaway(scene, group, -163, -112)
}

/** A continuous, asymmetric plaster loop. The inner opening and the relief
 * of the two lobes cast distinct shadows as the camera moves across them. */
function plaster(scene: T.Scene) {
  const group = new T.Group()
  scene.add(group)
  group.position.set(0.952, 0, -5.385)
  group.rotation.y = -0.31
  const stone = grain(0xeae5d6, 1, 1)
  const plinth = grain(0xbab5a3, 1, 3)
  box(group, plinth, [0.452, 0.891, 0.452], [0, 0.446, 0])
  box(group, stone, [0.476, 0.042, 0.476], [0, 0.911, 0])
  box(group, stone, [0.321, 0.047, 0.254], [0, 0.953, 0])
  const shape = new T.TorusGeometry(1, 0.27, 24, 92)
  const p = shape.getAttribute('position')
  const uv = shape.getAttribute('uv')
  for (let i = 0; i < p.count; i++) {
    const a = uv.getX(i) * tau
    const b = uv.getY(i) * tau
    const w = 0.073 + 0.036 * Math.cos(a * 2 + 0.8) + 0.018 * Math.sin(a * 3)
    const x = 0.141 * Math.cos(a) + w * Math.cos(a) * Math.cos(b)
    const y = 0.245 * Math.sin(a) + w * Math.sin(a) * Math.cos(b)
    const z = 0.077 * Math.sin(a * 2) + w * Math.sin(b)
    p.setXYZ(i, x + 0.18 * y, y, z)
  }
  shape.computeVertexNormals()
  mesh(group, shape, stone, [0, 1.252, 0])
  finish(group)
  contacts(group, [[0, 0.003, 0]], 1.25, 1.03, 0.55)
  cutaway(scene, group, 138, 166)
}

function workbench(scene: T.Scene) {
  const table = new T.Group()
  scene.add(table)
  table.position.set(-2.194, 0, -5.82)
  const timber = oak(0x986642)
  const china = matte(0xf9e8ce, 0.26)
  const ceramic = matte(0x315558, 0.31)
  const brush = matte(0x372e27)
  const r = randomSequence(810)
  box(table, timber, [2.36, 0.066, 0.739], [0, 0.762, 0])
  for (const side of [-1, 1])
    for (const end of [-1, 1])
      box(table, timber, [0.071, 0.736, 0.071], [0.984 * side, 0.368, 0.284 * end])
  for (let i = 0; i < 4; i++) {
    const x = -0.82 + i * 0.39
    const h = 0.136 + r() * 0.081
    column(table, i % 2 ? china : ceramic, 0.073, 0.063, h, [x, 0.794 + h / 2, 0.184], 20)
    for (let j = 0; j < 11; j++) {
      const tip: XYZ = [x + (r() - 0.5) * 0.25, 0.986 + r() * 0.197, 0.184 + (r() - 0.5) * 0.25]
      rod(table, timber, [x, 0.871, 0.184], tip, 0.0048, 5)
      oval(table, brush, [0.007, 0.018, 0.007], tip, 7)
    }
  }
  for (let i = 0; i < 5; i++) {
    box(table, china, [0.347, 0.042, 0.269], [0.856, 0.819 + i * 0.043, 0.021]).rotation.y =
      0.12 * r()
  }
  finish(table)
  const leaves = new T.Group()
  scene.add(leaves)
  leaves.position.set(1.981, 0, -5.968)
  column(leaves, ceramic, 0.245, 0.173, 0.514, [0, 0.257, 0], 28)
  const ends: T.Vector3[] = []
  for (let i = 0; i < 17; i++) {
    const a = i * 2.41
    const radius = r() * 0.469
    const end: XYZ = [radius * Math.cos(a), 0.832 + r() * 0.97, radius * Math.sin(a)]
    rod(leaves, brush, [0, 0.45, 0], end, 0.005, 6)
    ends.push(new T.Vector3(...end))
  }
  finish(leaves)
  const foliage = instances(
    leaves,
    leafShape(3, 7),
    new T.MeshStandardMaterial({ side: T.DoubleSide }),
    ends.length * 5,
    (o, c, i) => {
      o.position.copy(ends[i % ends.length]!)
      o.rotation.set(r() * 2.4 - 1.1, r() * tau, r() * 3.6 - 1.8)
      o.scale.set(0.065 + 0.08 * r(), 0.164 + 0.126 * r(), 0.121)
      c.setHSL(0.191 + 0.162 * r(), 0.52, 0.037 + r() * 0.117)
    },
  )
  foliage.castShadow = foliage.receiveShadow = true
}

/** Gouache studies on paper, made in the room's own palette. */
function studies(scene: T.Scene) {
  const r = randomSequence(696)
  const art = Array.from({ length: 5 }, (_, k) =>
    paint(384, 512, (c) => {
      c.fillStyle = ['#e0d2ba', '#eabcd8', '#a6b2a2', '#ead6ac', '#c0a086'][k]!
      c.fillRect(0, 0, 384, 512)
      const palette = ['#992d29', '#3c5f66', '#c97647', '#efe6cf', '#3c4145']
      for (let n = 0; n < 6; n++) {
        c.fillStyle = palette[(k + n) % 5]!
        c.save()
        c.translate(89 + r() * 209, 108 + r() * 290)
        c.rotate((r() - 0.5) * 2)
        c.beginPath()
        if (n % 2 === 0) c.ellipse(0, 0, 47 + r() * 53, 74 + r() * 92, 0.3, 0, tau)
        else c.rect(-61, -72, 100 + 49 * r(), 141 + 57 * r())
        c.fill()
        c.restore()
      }
      c.strokeStyle = '#fff4dc'
      c.lineWidth = 6
      c.beginPath()
      c.moveTo(56, 376)
      c.bezierCurveTo(344, 292, 32, 42, 298, 126)
      c.bezierCurveTo(352, 158, 368, 332, 238, 453)
      c.stroke()
      for (let i = 0; i < 4500; i++) {
        c.fillStyle = i % 3 ? '#32271912' : '#f9ebdb2b'
        c.fillRect(384 * r(), 512 * r(), 2 + 10 * r(), 0.5 + 2 * r())
      }
    }),
  )
  for (let i = 0; i < 3; i++)
    framed(scene, art[i]!, 1.22, 1.62, [-5.2, 1.67, -4.55 + 2.02 * i], Math.PI / 2)
  framed(scene, art[3]!, 1.86, 2.36, [1.65, 1.96, 4.75], Math.PI)
  framed(scene, art[4]!, 1.17, 1.54, [-1.98, 0.827, 4.45], Math.PI, -0.257)
  const storage = new T.Group()
  scene.add(storage)
  const timber = oak(0x8f5f43)
  const pine = matte(0xb68e66)
  const cloth = matte(0xeadebf)
  const paintTins = [0x405859, 0xede2c9, 0xb75e43, 0x756455].map((tint) => matte(tint))
  // Drawers and tall rolls along the back wall.
  for (const x of [-4.63, -3.85, -3.07]) {
    box(storage, timber, [0.758, 1.87, 0.53], [x, 0.935, 4.43])
    for (let i = 0; i < 9; i++) {
      box(storage, pine, [0.709, 0.176, 0.071], [x, 0.16 + i * 0.204, 4.14])
      box(storage, timber, [0.21, 0.041, 0.11], [x, 0.18 + i * 0.204, 4.073])
    }
  }
  for (let i = 0; i < 13; i++) {
    const h = 0.38 + r() * 1.51
    const x = -1.26 + r() * 0.72
    column(storage, cloth, 0.059, 0.059, h, [x, h * 0.5, 4.23 + r() * 0.32], 12).rotation.z =
      r() * 0.23 - 0.09
  }
  // Paint-splashed supply shelf below the high east windows.
  for (let i = 0; i < 4; i++) {
    const z = -4.71 + 1.97 * i
    for (const y of [0.13, 0.55, 0.99]) box(storage, pine, [0.34, 0.048, 1.96], [5.202, y, z])
    for (const dz of [-0.942, 0.942])
      box(storage, timber, [0.34, 1.04, 0.055], [5.202, 0.52, z + dz])
    for (let j = 0; j < 12; j++) {
      const h = 0.13 + r() * 0.136
      const top = 0.159 + 0.425 * (j % 3)
      const p = z - 0.71 + 0.45 * Math.floor(j / 3) + r() * 0.066
      const size = 0.096 + r() * 0.05
      column(storage, paintTins[(i + j) % 4]!, size, size, h, [5.202, top + h * 0.5, p], 12)
      column(storage, cloth, size + 0.008, size + 0.008, 0.024, [5.202, top + h, p], 12)
    }
  }
  finish(storage)
}

export function atelier(scene: T.Scene) {
  boards(scene, 0xab805f)
  windows(scene)
  easel(scene)
  plaster(scene)
  workbench(scene)
  studies(scene)
  light(scene, [4.6, 2.21, 2.9], 0xffe1ba, 3.91, 0xdce7ff, 0xffd3bd, 1.19)
  accent(scene, [-3, 2.62, 4.58], 0xe6f2ff, 1.03)
  accent(scene, [-1.3, 1.62, -2.86], 0xffeed3, 0.63)
}
