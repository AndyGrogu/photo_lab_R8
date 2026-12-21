import * as T from 'three'
import {
  mat,
  cloth,
  wood,
  tabletop,
  disc,
  box,
  ring,
  mesh,
  group,
  pi,
  lights,
  repeat,
  tau,
  globe,
  branch,
  randomSequence,
  paint,
} from './kit'
import { STILLS } from './catalog'
import type { StillId, World } from '../types'
import { keyboard, watch, workbench } from './mechanical'
import { ceramics, tea, fruits, perfume } from './objects'
import { terrarium, bouquet, chess, cranes } from './nature'

function guitar(g: T.Group) {
  const instrument = group(g)
  instrument.rotation.y = -0.61
  const upper = wood('#874528', 36),
    sides = mat(0x602816, 0.46),
    maple = mat(0xe7cca3)
  const walnut = mat(0x391f14, 0.5)
  const fingerboard = wood('#753309', 158)
  fingerboard.color.set(0x3c251e)
  const fret = mat(0xf3e4c2, 0.24, 0.86)
  const pearl = mat(0xd8e4d7, 0.29, 0.3)
  const body = new T.Shape()
  body.moveTo(1, 0)
  body.bezierCurveTo(1, 14, 11, 16, 18, 13)
  body.bezierCurveTo(27, 8, 27, 19, 37, 19)
  body.bezierCurveTo(49, 19, 50, 10, 50, 0)
  body.bezierCurveTo(50, -10, 49, -19, 37, -19)
  body.bezierCurveTo(27, -19, 27, -8, 18, -13)
  body.bezierCurveTo(11, -16, 1, -14, 1, 0)
  const hole = new T.Path()
  hole.absarc(13.1, 0, 4.8, 0, tau, false)
  body.holes.push(hole)
  const side = mesh(
    instrument,
    new T.ExtrudeGeometry(body, {
      depth: 7.4,
      bevelSegments: 4,
      bevelSize: 0.34,
      bevelThickness: 0.24,
      curveSegments: 16,
    }),
    sides,
    [0, 0.28, 0],
  )
  side.rotation.x = -pi / 2
  const surface = new T.ShapeGeometry(body, 24)
  const uv = surface.attributes.uv!
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 51, 0.5 + uv.getY(i) / 40)
  mesh(instrument, surface, upper, [0, 7.94, 0]).rotation.x = -pi / 2
  box(instrument, sides, [-16, 7, 0], [36, 2.4, 5.3], 1)
  box(instrument, maple, [-12.4, 8.52, 0], [41.2, 1.06, 5.7], 0.05)
  box(instrument, fingerboard, [-12.4, 8.71, 0], [41.29, 0.76, 5.55], 0.08)
  for (let i = 0; i < 19; i++) {
    const x = 32.4 - 64.8 * 2 ** (-i / 12)
    if (x > 7.9) break
    disc(instrument, fret, [x + 0.72, 9.104, 0], 0.091, 5.52, 12).rotation.x = pi / 2
    if ([3, 5, 7, 9, 12, 15, 17].includes(i))
      for (const pos of i === 12 ? [-0.89, 0.89] : [0]) {
        disc(instrument, pearl, [x - 0.22, 9.09, pos], 0.34, 0.02, 25)
      }
  }
  disc(instrument, mat(0x27180f), [13.1, 0.39, 0], 5.14, 0.22)
  const lining = new T.CylinderGeometry(4.78, 4.78, 6.72, 80, 1, true)
  mesh(instrument, lining, mat(0x311d0f, 0.8, 0, { side: T.BackSide }), [13.1, 3.97, 0])
  const ornament = new T.BoxGeometry(0.147, 0.05, 0.17)
  repeat(instrument, ornament, maple, 152, (item, i) => {
    const a = (tau * i) / 152
    item.position.set(13.1 + 5.55 * Math.cos(a), 8.268, 5.55 * Math.sin(a))
    item.rotation.y = pi / 4 - a
  })
  const guard = new T.Shape()
  guard.moveTo(8.5, 4.52)
  guard.bezierCurveTo(11, 8.27, 19.57, 8.59, 20.42, -1.8)
  guard.bezierCurveTo(26.6, 1.4, 26.5, 7.71, 22.4, 10.8)
  guard.bezierCurveTo(17, 13.41, 9.85, 11.51, 8.5, 4.52)
  const resin = paint(256, 256, (c) => {
    c.fillStyle = '#431911'
    c.fillRect(0, 0, 256, 256)
    const rng = randomSequence(47)
    for (let i = 0; i < 600; i++) {
      c.fillStyle = rng() > 0.45 ? '#ff9b38' : '#100704'
      c.globalAlpha = rng() * 0.2
      c.beginPath()
      c.ellipse(rng() * 256, rng() * 256, 1 + rng() * 24, 1 + rng() * 13, rng() * pi, 0, tau)
      c.fill()
    }
  })
  const shield = new T.ShapeGeometry(guard, 25)
  const tex = shield.attributes.uv!
  for (let i = 0; i < tex.count; i++) tex.setXY(i, (tex.getX(i) - 8) / 19, (tex.getY(i) + 3) / 17)
  mesh(instrument, shield, mat(0xb68f83, 0.23, 0.06, { map: resin }), [0, 7.997, 0]).rotation.x =
    -pi / 2
  for (const r of [4.85, 5.22, 5.55, 6.04])
    ring(instrument, r === 5.55 ? walnut : maple, [13.1, 8.01, 0], r, r === 5.55 ? 0.26 : 0.055)
  box(instrument, walnut, [32, 8.29, 0], [3, 0.69, 14], 0.28)
  box(instrument, maple, [31.6, 8.86, 0], [0.36, 0.77, 7.1], 0.1)
  box(instrument, maple, [-32.61, 9.04, 0], [0.47, 0.61, 5.66], 0.09)
  box(instrument, sides, [-39.88, 7.97, 0], [14, 1.21, 8.1], 0.4)
  for (let i = 0; i < 6; i++) {
    const z = (i - 2.5) * 0.935
    const string = i < 3 ? mat(0xce9352, 0.27, 0.72) : fret
    const thickness = 0.055 - i * 0.0086
    disc(instrument, string, [-0.4, 9.36, z], thickness, 64, 10).rotation.z = pi / 2
    const x = -35.87 - (i % 3) * 3.5,
      sign = Math.sign(z)
    disc(instrument, fret, [x, 8.98, sign * 3], 0.52, 1.5)
    globe(instrument, pearl, [32.72, 8.81, z], [0.28, 0.25, 0.28])
    branch(
      instrument,
      [
        [-32.3, 9.36, z],
        [-32.76, 9.35, z],
        [x, 9.18, sign * 2.75],
      ],
      thickness,
      string,
      12,
    )
    branch(
      instrument,
      [
        [31.53, 9.36, z],
        [32, 9.12, z],
        [32.72, 8.99, z],
      ],
      thickness,
      string,
      8,
    )
    box(instrument, pearl, [x, 7.7, sign * 4.75], [2.13, 0.61, 1.12], 0.29)
  }
  const pick = new T.Shape()
  pick.moveTo(-1.64, -0.5)
  pick.bezierCurveTo(-1.72, 1.7, -0.55, 2.02, 1.47, 1.1)
  pick.bezierCurveTo(2.52, -0.6, 0.89, -1.5, 0, -2)
  pick.bezierCurveTo(-0.5, -2.13, -1.32, -1.24, -1.64, -0.5)
  const red = mesh(
    instrument,
    new T.ExtrudeGeometry(pick, {
      depth: 0.074,
      bevelSize: 0.057,
      bevelThickness: 0.035,
      bevelSegments: 2,
    }),
    mat(0xbc3828, 0.45),
    [0, 0.23, 8],
  )
  red.rotation.x = -pi / 2
  const gold = mat(0xc5a464, 0.3, 0.72)
  const spare = group(g, 1.5, 0.18, -17.8)
  for (let i = 0; i < 4; i++) {
    ring(spare, gold, [0.05 * i, 0.095 * i + 0.09, 0], 4.13 - i * 0.11, 0.043)
  }
  branch(
    spare,
    [
      [4, 0, 0],
      [6, 0.08, 1],
      [10, 0.02, 0.2],
      [13, 0.08, -0.5],
    ],
    0.042,
    gold,
    32,
  )
  disc(spare, gold, [13, 0.14, -0.5], 0.28, 0.24, 28)
  const back = wood('#743f1b', 219)
  box(g, back, [0, 0.21, -38], [65, 0.41, 20], 0.22)
  lights(g, 4, 59, [0xfeb76b, 0xf2d6b1, 0xd9502b])
}

export function createStillLife(id: StillId): World {
  const info = STILLS[id]
  switch (id) {
    case 'keyboard':
      return tabletop(info, cloth('#182134'), '#1b2640', 0.27, keyboard)
    case 'watch':
      return tabletop(info, cloth('#2c343b', 13), '#292632', 0.18, watch)
    case 'ceramics':
      return tabletop(info, mat(0xcac2b0), '#a7b4ad', 0.64, ceramics)
    case 'tea':
      return tabletop(info, cloth('#958164', 7), '#c6bd9f', 0.39, tea)
    case 'fruits':
      return tabletop(info, cloth('#24676c', 8), '#b5bc99', 0.34, fruits)
    case 'perfume':
      return tabletop(info, mat(0xdb9e84, 0.5), '#dd9e78', 0.43, perfume)
    case 'guitar':
      return tabletop(info, cloth('#51373a', 5), '#57443e', 0.53, guitar)
    case 'terrarium':
      return tabletop(info, wood('#743f24', 784), '#224039', 0.37, terrarium)
    case 'bouquet':
      return tabletop(info, mat(0x8e6440), '#58807b', 0.78, bouquet)
    case 'chess':
      return tabletop(info, cloth('#2c3a36'), '#1d2d34', 0.48, chess)
    case 'workbench':
      return tabletop(info, mat(0x4e311e), '#2b2622', 0.28, workbench)
    case 'paper-cranes':
      return tabletop(info, mat(0xd5c2ae), '#305966', 0.69, cranes)
  }
}
