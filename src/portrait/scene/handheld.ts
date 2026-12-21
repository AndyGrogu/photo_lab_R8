import {
  Group,
  MeshStandardMaterial,
  PlaneGeometry,
  DoubleSide,
  SphereGeometry,
  RingGeometry,
} from 'three'
import { branch, mesh, paint, tau } from '../../world/sets/common'
import { column, finish, matte, oval, rod } from '../../world/sets/field'
import { box, mat, ring } from '../../world/stills/kit'
import type { LocationId } from '../types'
import { propNames } from '../session'

function racket(g: Group) {
  const graphite = mat(0x133c54, 0.3, 0.25)
  const wrap = matte(0xf6f2de)
  const stripe = matte(0xe27832)
  const strings = matte(0xe9ecdf)
  // 68.5 cm frame with an open throat, bevelled grip and actual woven strings.
  column(g, wrap, 0.0157, 0.0164, 0.188, [0, 0.013, 0], 8)
  column(g, graphite, 0.017, 0.018, 0.012, [0, -0.081, 0], 8)
  for (let i = 0; i < 12; i++)
    ring(g, wrap, [0, -0.068 + 0.014 * i, 0], 0.01575, 0.00065).rotation.z = 0.12
  column(g, stripe, 0.017, 0.017, 0.012, [0, 0.098, 0], 8)
  for (const s of [-1, 1]) {
    rod(g, graphite, [0, 0.105, 0], [0.086 * s, 0.29, 0], 0.011, 12)
    rod(g, stripe, [0.019 * s, 0.145, 0], [0.04 * s, 0.19, 0], 0.0114, 12)
  }
  const cy = 0.422,
    rx = 0.132,
    ry = 0.165
  const hoop = ring(g, graphite, [0, cy, 0], rx, 0.009, false)
  hoop.scale.set(1, ry / rx, 1.15)
  for (const s of [-1, 1]) ring(g, stripe, [0, cy, 0.009 * s], rx, 0.0015, false).scale.y = ry / rx
  for (let i = -7.5; i <= 7.5; i++) {
    const x = (rx * i) / 8.75,
      y = ry * Math.sqrt(1 - (x / rx) ** 2)
    rod(g, strings, [x, cy - y, 0], [x, cy + y, 0], 0.00078, 5)
  }
  for (let i = -9; i <= 9; i++) {
    const y = (ry * i) / 10.1,
      x = rx * Math.sqrt(1 - (y / ry) ** 2)
    rod(g, strings, [-x, cy + y, 0.001], [x, cy + y, 0.001], 0.00078, 5)
  }
  finish(g)
}
function blossom(
  g: Group,
  x: number,
  y: number,
  z: number,
  r: number,
  petal: MeshStandardMaterial,
  heart: MeshStandardMaterial,
  angle = 0,
) {
  for (let i = 0; i < 5; i++) {
    const t = (i * tau) / 5 + angle
    const p = oval(
      g,
      petal,
      [0.42 * r, 0.55 * r, 0.205 * r],
      [x + Math.sin(t) * r * 0.5, y + Math.cos(t) * r * 0.5, z + r * 0.08],
      10,
    )
    p.rotation.set(-0.22, 0.17, -t)
  }
  oval(g, heart, [r * 0.21, r * 0.21, r * 0.19], [x, y, z + r * 0.27], 10)
}
function sprig(g: Group, id: LocationId) {
  const gingko = id === 'ditan',
    winter = id === 'palace-snow'
  const bark = matte(gingko ? 0xb57925 : 0x66402b)
  const bud = matte(winter ? 0xb72441 : 0xe77898),
    petal = matte(winter ? 0xe6374a : 0xffceda),
    heart = matte(0xffc649)
  const leaf = matte(gingko ? 0xe7a817 : 0x829e4d)
  rod(g, bark, [0, -0.078, 0], [0, 0.084, 0], gingko ? 0.003 : 0.0043)
  for (const [i, s] of [-1, 0.36, 1].entries()) {
    const x = s * (gingko ? 0.052 : 0.062),
      y = 0.17 + (i === 1 ? 0.056 : 0),
      z = (i - 1) * 0.018
    const stem = branch(
      g,
      [
        [0, 0.03, 0],
        [x * 0.46, 0.11, z],
        [x, y, z],
      ],
      0.0026,
      bark,
    )
    if (gingko) {
      for (let j = -3; j <= 3; j++) {
        const a = s * 0.41 + j * 0.235
        const l = oval(
          g,
          j % 2 ? heart : leaf,
          [0.012, 0.027, 0.002],
          [x + 0.024 * Math.sin(a), y + 0.024 * Math.cos(a), z - 0.002 * Math.abs(j)],
          10,
        )
        l.rotation.z = -a
      }
      continue
    }
    for (let k = 0; k < 4; k++) {
      const p = stem.getPoint(0.52 + k * 0.15)
      p.x += 0.011 * (k % 2 ? -1 : 1)
      blossom(
        g,
        p.x,
        p.y,
        p.z,
        k === 0 ? 0.012 : 0.016,
        k === 1 ? bud : petal,
        heart,
        i * 0.6 + k * 0.1,
      )
    }
    if (!winter) oval(g, leaf, [0.008, 0.021, 0.003], [x * 0.56, 0.132, z - 0.012]).rotation.z = -s
    oval(g, bud, [0.006, 0.009, 0.006], [x, y, z])
  }
  finish(g)
}
function drink(g: Group, iced: boolean) {
  const lid = mat(iced ? 0xe4e7d6 : 0x453129, 0.38)
  const trim = matte(iced ? 0xffe4b0 : 0xfbf4dc)
  const cup = mat(iced ? 0xb5631f : 0xf8ecd8, iced ? 0.24 : 0.68)
  const label = matte(iced ? 0xc32331 : 0x216154)
  column(g, cup, 0.041, 0.031, 0.123, [0, 0, 0], 40)
  if (iced) {
    column(g, mat(0xea9432, 0.21), 0.04, 0.039, 0.013, [0, 0.052, 0], 40)
    rod(g, lid, [0, 0.059, 0], [0.027, 0.157, -0.012], 0.0033)
    blossom(g, 0, 0.007, 0.035, 0.016, label, trim)
  } else {
    column(g, label, 0.0396, 0.035, 0.05, [0, 0.002, 0], 40)
    oval(g, trim, [0.012, 0.017, 0.003], [0, 0.002, 0.0376])
    for (const x of [-0.003, 0.003])
      oval(g, label, [0.002, 0.009, 0.001], [x, 0.002, 0.0403]).rotation.z = -0.48
  }
  column(g, lid, 0.042, 0.043, 0.006, [0, 0.062, 0], 48)
  column(g, lid, 0.038, 0.039, iced ? 0.002 : 0.007, [0, 0.067, 0], 48)
  ring(g, trim, [0, -0.06, 0], 0.0305, 0.0016)
  finish(g)
}
function book(g: Group, art: boolean) {
  const w = art ? 0.123 : 0.144,
    h = art ? 0.17 : 0.194,
    d = art ? 0.006 : 0.017
  const x = w / 2 - 0.018,
    y = h / 2 - 0.045
  const cover = matte(art ? 0x263545 : 0x4f6857)
  box(g, matte(0xf4dec0), [x, y, 0], [w - 0.006, h - 0.006, d - 0.002], 0.001)
  for (const side of [-1, 1]) box(g, cover, [x, y, side * d * 0.5], [w, h, 0.0018], 0.0008)
  box(g, cover, [-0.017, y, 0], [0.005, h, d + 0.001], 0.002)
  const print = paint(384, 512, (c) => {
    c.fillStyle = art ? '#263545' : '#4f6857'
    c.fillRect(0, 0, 384, 512)
    c.fillStyle = art ? '#e95536' : '#e0b670'
    c.beginPath()
    c.arc(228, 267, 116, 0, tau)
    c.fill()
    c.fillStyle = art ? '#ece5d8' : '#efe6b8'
    c.beginPath()
    c.moveTo(0, 360)
    c.lineTo(138, 192)
    c.lineTo(384, 420)
    c.lineTo(0, 420)
    c.fill()
    c.fillStyle = art ? '#263545' : '#273b35'
    c.beginPath()
    c.moveTo(0, 393)
    c.lineTo(224, 283)
    c.lineTo(384, 414)
    c.lineTo(384, 432)
    c.lineTo(0, 432)
    c.fill()
    c.fillStyle = '#fff6db'
    c.font = 'bold 62px serif'
    c.fillText(art ? '798' : '山  色', 34, 91)
    c.font = '17px sans-serif'
    c.fillText(art ? 'ART  /  FORM + SPACE' : 'THE HILLS AT DUSK', 37, 126)
    c.fillText(art ? 'EXHIBITION     /     06' : '散  文  选       ·       卷一', 37, 473)
  })
  mesh(g, new PlaneGeometry(w - 0.004, h - 0.003), mat(0xffffff, 0.75, 0, { map: print }), [
    x,
    y,
    d * 0.5 + 0.00108,
  ])
}
function phone(g: Group) {
  const rim = mat(0xcdad91, 0.27, 0.55),
    onyx = mat(0x241f25, 0.15, 0.22)
  box(g, rim, [0.019, 0.03, 0], [0.074, 0.15, 0.009], 0.0044)
  box(g, mat(0x733c4c, 0.35), [0.019, 0.03, 0.004], [0.071, 0.147, 0.0022], 0.001)
  box(g, onyx, [0.019, 0.03, -0.0041], [0.07, 0.146, 0.002], 0.001)
  for (const y of [0.089, 0.071]) {
    column(g, onyx, 0.008, 0.008, 0.003, [-0.003, y, 0.006]).rotation.x = Math.PI / 2
    ring(g, rim, [-0.003, y, 0.0076], 0.007, 0.001, false)
  }
  blossom(g, 0.027, 0.01, 0.0055, 0.012, matte(0xf1c6bb), rim)
}
function apple(g: Group) {
  const fruit = new SphereGeometry(0.038, 36, 28)
  const points = fruit.attributes.position!
  for (let i = 0; i < points.count; i++) {
    const y = points.getY(i) / 0.038,
      r = 1 + y * 0.115
    points.setXYZ(i, points.getX(i) * r, 0.036 * (y - 0.2 * y ** 15), points.getZ(i) * r)
  }
  fruit.computeVertexNormals()
  mesh(g, fruit, mat(0x9bc634, 0.31), [0, 0, 0])
  rod(g, matte(0x60411b), [0, 0.026, 0], [0.007, 0.049, 0], 0.002)
  oval(g, matte(0x427327), [0.016, 0.005, 0.008], [0.016, 0.042, 0.002]).rotation.z = 0.29
}
function fan(g: Group) {
  const wood = matte(0x6f3824),
    brass = mat(0xd8b472, 0.32, 0.42)
  column(g, wood, 0.006, 0.0075, 0.204, [0, 0.013, 0])
  for (const y of [-0.084, 0.073]) column(g, brass, 0.008, 0.008, 0.012, [0, y, 0])
  ring(g, brass, [0, 0.207, 0], 0.108, 0.0032, false)
  mesh(
    g,
    new RingGeometry(0, 0.107, 64),
    mat(0xffe8ca, 0.82, 0, { side: DoubleSide }),
    [0, 0.207, 0],
  )
  const rose = matte(0xd68b8a),
    blue = matte(0x396254)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = i * 0.042 - 0.043,
        y = 0.186 + Math.sin(3 * i) * 0.045,
        z = 0.002 * side
      oval(g, blue, [0.013, 0.029, 0.001], [x, y, z]).rotation.z = 0.93
      blossom(g, x + 0.011, y + 0.023, z * 1.5, 0.018, rose, brass)
    }
  }
  finish(g)
}
function brush(g: Group) {
  column(g, matte(0x543525), 0.005, 0.002, 0.219, [0, 0.018, 0])
  column(g, mat(0xb5a07a, 0.32, 0.58), 0.006, 0.005, 0.032, [0, 0.138, 0])
  column(g, matte(0xe0af6d), 0.002, 0.006, 0.023, [0, 0.165, 0])
  column(g, matte(0x236158), 0.0003, 0.004, 0.013, [0, 0.173, 0])
  finish(g)
}
export function handheld(id: LocationId) {
  const g = new Group()
  g.name = propNames[id].en
  switch (id) {
    case 'yuyuantan':
    case 'ditan':
    case 'palace-snow':
      sprig(g, id)
      break
    case 'summer-palace':
      fan(g)
      break
    case 'beidaihe':
    case 'hutong-cafe':
      drink(g, id === 'beidaihe')
      break
    case 'gallery-798':
    case 'book-aisle':
      book(g, id === 'gallery-798')
      break
    case 'sanlitun':
      phone(g)
      break
    case 'orchard':
      apple(g)
      break
    case 'sunset-court':
      racket(g)
      break
    case 'atelier':
      brush(g)
  }
  return g
}
