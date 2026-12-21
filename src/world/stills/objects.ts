import * as T from 'three'
import {
  box,
  branch,
  disc,
  face,
  globe,
  group,
  lights,
  mat,
  mesh,
  paint,
  pi,
  randomSequence,
  repeat,
  ring,
  tau,
  turn,
  texture,
  wood,
  type XYZ,
} from './kit'

function porcelain(cold: boolean) {
  const r = randomSequence(cold ? 121 : 810)
  const map = paint(512, 512, (c) => {
    const tone = c.createLinearGradient(0, 0, 0, 512)
    tone.addColorStop(0, cold ? '#b3d9d2' : '#fcf2db')
    tone.addColorStop(0.3, cold ? '#84b4ae' : '#f5ebd6')
    tone.addColorStop(1, cold ? '#3c6972' : '#e5dac3')
    c.fillStyle = tone
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 21000; i++) {
      c.fillStyle = r() > 0.5 ? '#ffffff' : '#3b2c11'
      c.globalAlpha = r() * 0.26
      const size = 0.45 + 1.75 * r() ** 12
      c.fillRect(r() * 512, r() * 512, size, size)
    }
    c.globalAlpha = 0.8
    c.fillStyle = cold ? '#32595d' : '#163754'
    for (const y of [33, 38, 411, 438, 460]) c.fillRect(0, y, 512, 1.6)
    if (cold)
      for (let x = -50; x < 600; x += 64)
        for (const y of [154, 215, 276]) {
          c.save()
          c.translate(x + (y === 215 ? 32 : 0), y)
          c.strokeStyle = '#34575a'
          c.lineWidth = 1
          c.globalAlpha = 0.43
          for (let j = 0; j < 8; j++) {
            c.rotate(pi / 4)
            c.beginPath()
            c.ellipse(0, 10, 3.4, 7.6, 0, 0, tau)
            c.stroke()
          }
          c.restore()
        }
  })
  map.wrapS = T.RepeatWrapping
  map.repeat.x = 3
  map.anisotropy = 6
  return mat(0xffffff, 0.24, 0.05, { map, bumpMap: map, bumpScale: 0.005 })
}
function stem(parent: T.Group, base: XYZ, tip: XYZ, color: T.Material) {
  const [x, y, z] = tip
  const r = randomSequence(543 + Math.round(x + z))
  branch(parent, [base, [x * 0.45, (y + base[1]) * 0.5, z * 0.65], tip], 0.14, mat(0x6a6841))
  const side = new T.SphereGeometry(1, 18, 10)
  repeat(parent, side, color, 13, (item, i) => {
    const t = 0.24 + i * 0.058,
      sign = i % 2 ? 1 : -1
    item.position.set(base[0] + (x - base[0]) * t + sign * 1.2, base[1] + (y - base[1]) * t, z * t)
    item.scale.set(2.3, 0.23, 1.28)
    item.rotation.set(r() * 2, r() - 0.5, sign * 0.6)
    return new T.Color(0x95b8a3).multiplyScalar(0.53 + r() * 0.61)
  })
}
export function ceramics(g: T.Group) {
  const jade = porcelain(true),
    white = porcelain(false),
    tan = mat(0xd7a264, 0.29, 0.58)
  turn(
    g,
    jade,
    [0, 0, -8.35],
    [
      [0, 0],
      [5, 0],
      [5.3, 0.35],
      [5.36, 1],
      [6.6, 2.3],
      [7.63, 5],
      [8.52, 10],
      [8.89, 14],
      [8.35, 18],
      [7.15, 20],
      [5.4, 22],
      [3.3, 24],
      [3.2, 25],
      [3.17, 29],
      [3.45, 30],
      [3.42, 30.5],
      [2.95, 30.5],
      [2.84, 29.9],
      [2.72, 25],
      [2.83, 23],
      [0, 19],
    ],
    96,
  )
  ring(g, tan, [0, 30.48, -8.35], 3.24, 0.105)
  ring(g, tan, [0, 1.02, -8.35], 5.33, 0.095)
  const left = group(g, -15, 0, 2)
  for (let i = 0; i < 4; i++) {
    const v = group(left, 0, i * 1.5, 0)
    v.rotation.z = (i % 2) * 0.022
    turn(
      v,
      white,
      [0, 0, 0],
      [
        [0, 0],
        [4, 0],
        [4, 0.5],
        [6.65, 2],
        [8.28, 4],
        [8.79, 5.5],
        [8.47, 5.56],
        [8, 4.6],
        [6.46, 2.63],
        [3.8, 0.88],
        [0, 0.88],
      ],
    )
    ring(v, tan, [0, 5.54, 0], 8.67, 0.115)
  }
  const jar = group(g, 14.2, 0, -1.8)
  turn(
    jar,
    white,
    [0, 0, 0],
    [
      [0, 0.1],
      [4.5, 0.1],
      [5.5, 1],
      [5.95, 3.2],
      [6, 8],
      [5.83, 11.2],
      [5.1, 12],
      [4, 12.2],
      [4, 13.5],
      [0, 13.6],
    ],
  )
  disc(jar, mat(0x744629), [0, 14, 0], 4.85, 1.38)
  disc(jar, tan, [0, 15.2, 0], 1.3, 1.13)
  const leaves = mat(0x6d8a77, 0.63)
  stem(g, [0, 25, -8.35], [-18, 50, -8.8], leaves)
  stem(g, [0, 25, -8.35], [14, 55, -7], leaves)
  stem(g, [0, 25, -8.35], [0.7, 57, -10], leaves)
  const lattice = mat(0x70482d)
  for (let i = 0; i < 8; i++) box(g, lattice, [-87 + i * 7, 46, -86], [1.2, 144, 1.2])
  for (let i = 0; i < 4; i++) box(g, lattice, [-65, i * 24, -85], [68, 1, 1])
}

export function tea(g: T.Group) {
  const white = porcelain(false),
    green = porcelain(true),
    gold = mat(0xb98755, 0.32, 0.6)
  const tray = group(g, 0, 0.04, -4)
  tray.rotation.y = -0.24
  box(tray, wood('#895126', 211), [0, 0.38, 0], [42, 0.76, 26], 0.38)
  for (let i = 0; i < 20; i++)
    box(tray, mat(0x592f1f, 0.8), [-19 + i * 2, 0.77, 0], [0.11, 0.04, 24])
  const cup = group(g, 0, 0.84, 0)
  turn(
    cup,
    white,
    [0, 0, 0],
    [
      [0, 0],
      [2.3, 0],
      [2.35, 0.4],
      [3.35, 0.84],
      [4.12, 2],
      [4.7, 4.2],
      [4.84, 5.8],
      [4.78, 5.9],
      [4.53, 5.9],
      [4.1, 3.4],
      [3.7, 2.3],
      [2.8, 1.5],
      [0, 1.2],
    ],
  )
  ring(cup, gold, [0, 5.86, 0], 4.7, 0.088)
  ring(cup, green, [0, 1.24, 0], 3.62, 0.12)
  const liquid = paint(512, 512, (c) => {
    const grad = c.createRadialGradient(174, 320, 9, 256, 256, 263)
    grad.addColorStop(0, '#ef9c1c')
    grad.addColorStop(0.57, '#ac4706')
    grad.addColorStop(0.93, '#662404')
    grad.addColorStop(1, '#e79324')
    c.fillStyle = grad
    c.fillRect(0, 0, 512, 512)
  })
  const brew = mat(0xffffff, 0.11, 0.025, { map: liquid })
  disc(g, brew, [0, 5.695, 0], 4.43, 0.05)
  ring(g, mat(0xf5a52e, 0.21), [0, 5.72, 0], 4.39, 0.065)
  const rng = randomSequence(761)
  repeat(g, new T.SphereGeometry(1, 12, 7), mat(0xffc86f, 0.07, 0.25), 54, (d) => {
    const angle = rng() * pi * 0.78 - 0.58,
      r = 4.27 - rng() ** 3 * 0.55
    d.position.set(r * Math.cos(angle), 5.74, r * Math.sin(angle))
    d.scale.setScalar(0.018 + rng() ** 2 * 0.118)
  })
  const pot = group(g, -10.8, 0.82, -9.3)
  pot.rotation.y = -0.38
  turn(
    pot,
    green,
    [0, 0, 0],
    [
      [0, 0],
      [3.4, 0],
      [3.6, 0.6],
      [5.2, 1.1],
      [6.63, 3.1],
      [6.82, 6.38],
      [6.19, 8],
      [4, 9.2],
      [3.5, 9.6],
      [3.6, 10],
      [0, 10],
    ],
  )
  disc(pot, white, [0, 10, 0], 3.88, 0.36)
  globe(pot, green, [0, 10.14, 0], [3.65, 1.05, 3.65])
  globe(pot, gold, [0, 11.55, 0], [1, 0.9, 1])
  branch(
    pot,
    [
      [-5.2, 2.5, 0],
      [-9.3, 3.4, 0],
      [-10.63, 7.8, 0],
      [-8.3, 9.3, 0],
      [-5.1, 8, 0],
    ],
    0.63,
    green,
    35,
  )
  const spout = group(pot, 4.85, 4.6, 0)
  spout.rotation.z = -0.92
  turn(
    spout,
    green,
    [0, 0, 0],
    [
      [2.2, 0],
      [1.8, 3],
      [0.89, 6.1],
      [0.96, 7.3],
      [0.72, 7.3],
      [0.55, 6.2],
      [1.5, 1],
    ],
  )
  const dish = group(g, 11, 0.9, -3)
  disc(dish, white, [0, 0.4, 0], 6, 0.73, 54, 4.14)
  ring(dish, gold, [0, 0.72, 0], 5.78, 0.2)
  const powder = texture('#9ca954', 0.41, 92000)
  const cake = mat(0xffffff, 0.83, 0, { map: powder, bumpMap: powder, bumpScale: 0.0007 })
  const crumb = mat(0xf7e1a5)
  const sesame = new T.SphereGeometry(1, 6, 4)
  for (let i = 0; i < 3; i++) {
    const x = 2.53 * Math.cos((i * tau) / 3),
      z = 2.53 * Math.sin((i * tau) / 3)
    globe(dish, cake, [x, 2.21, z], [2.08, 1.65, 2.08])
    repeat(dish, sesame, crumb, 38, (item) => {
      const a = rng() * tau,
        d = rng() ** 2 * 1.43
      item.position.set(
        x + d * Math.cos(a),
        2.23 + 1.65 * Math.sqrt(1 - (d / 2.08) ** 2),
        z + d * Math.sin(a),
      )
      item.rotation.set(0, a + rng(), -d * 0.39)
      item.scale.set(0.08 + rng() * 0.08, 0.047, 0.068)
    })
  }
  const teaLeaves = mat(0x457143)
  for (let i = 0; i < 3; i++) {
    const leaf = globe(g, teaLeaves, [6.1 + i * 1.5, 1.02, 5.64 + i * 0.52], [2.02, 0.15, 0.69])
    leaf.rotation.y = i * 0.73 + 0.79
  }
  lights(g, 2, 551, [0xf6ce7b, 0xf8f1df])
}

function citrus(color: string, edge: string, seed: number) {
  const rng = randomSequence(seed)
  const map = paint(768, 768, (c) => {
    c.translate(384, 384)
    function circle(r: number, hue: string) {
      c.fillStyle = hue
      c.beginPath()
      c.arc(0, 0, r, 0, tau)
      c.fill()
    }
    circle(384, edge)
    circle(361, '#fbdca4')
    circle(336, '#edc68b')
    for (let i = 0; i < 10; i++) {
      c.rotate(tau / 10)
      c.beginPath()
      c.arc(0, 0, 330, 0.017, tau / 10 - 0.013)
      c.lineTo(16, 4)
      c.closePath()
      c.fillStyle = color
      c.fill()
      for (let j = 0; j < 610; j++) {
        const a = 0.023 + rng() * 0.58,
          d = 36 + Math.sqrt(rng()) * 275
        c.save()
        c.rotate(a)
        c.globalAlpha = 0.032 + rng() * 0.37
        c.fillStyle = rng() > 0.35 ? '#ffffcd' : '#6d1303'
        c.beginPath()
        c.ellipse(d, 0, 2 + rng() * 16, 1 + rng() * 3.7, 0, 0, tau)
        c.fill()
        c.restore()
      }
    }
    circle(30, '#fff2ba')
  })
  map.anisotropy = 6
  return mat(0xffffff, 0.27, 0.025, { map, bumpMap: map, bumpScale: 0.004 })
}
export function fruits(g: T.Group) {
  const ruby = citrus('#cf2d14', '#ec7c14', 817),
    orange = citrus('#f58414', '#ff900e', 56),
    lime = citrus('#bdc83e', '#92b52d', 619)
  const rind = texture('#e2e2d8', 0.28, 115000)
  const peel = [0xfc851a, 0xff9c23, 0x8bb832].map((c) =>
    mat(c, 0.51, 0, { map: rind, bumpMap: rind, bumpScale: 0.00065 }),
  )
  const board = group(g)
  board.rotation.y = 0.28
  box(board, wood('#b16a3d', 72), [0, 0.31, 0], [34, 0.62, 24], 0.31)
  const pieces: [number, number, number, number, number][] = [
    [0, 0, 0, 4.56, 0],
    [-8.75, 1.5, 1, 4.04, 0],
    [-4.55, -6.45, 2, 3.28, 0],
    [8.79, 1.83, 2, 3.69, 0],
    [4.35, -6.03, 1, 4.1, 0.82],
    [4.51, 6.6, 0, 3.9, 0],
    [-4.1, 7.4, 1, 3.26, 0],
  ]
  for (const [x, z, id, r, lift] of pieces) {
    const fruit = group(g, x, 0.63 + lift, z)
    fruit.rotation.y = x * 0.63
    disc(fruit, peel[id]!, [0, 0.555, 0], r, 1.12)
    ring(fruit, peel[id]!, [0, 1.08, 0], r - 0.055, 0.075)
    const surface = mesh(
      fruit,
      new T.CircleGeometry(r - 0.06, 84),
      [ruby, orange, lime][id]!,
      [0, 1.15, 0],
    )
    surface.rotation.x = -pi / 2
  }
  const side = mat(0x306d39, 0.52)
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10
    const leaf = globe(
      board,
      side,
      [12.5 * Math.cos(a), 1.25, 10 * Math.sin(a)],
      [3.65, 0.31, 1.05],
    )
    leaf.rotation.set(0.22, a + 0.4, 0.04)
  }
  const dots = randomSequence(687)
  repeat(g, new T.SphereGeometry(1, 8, 6), mat(0xffeebe, 0.2, 0.5), 90, (d) => {
    d.position.set((dots() - 0.5) * 30, 0.72, (dots() - 0.5) * 21)
    d.scale.setScalar(0.028 + dots() * 0.071)
  })
  for (const side of [-1, 1]) {
    const x = side * 14.5
    globe(g, peel[side > 0 ? 1 : 2]!, [x, 4, side * -8.5], [4.26, 4, 4.14])
    disc(g, mat(0x416332), [x, 8.01, side * -8.5], 0.63, 0.32, 6)
  }
}

export function perfume(g: T.Group) {
  const glass = mat(0xffebc9, 0.15, 0.55, { transparent: true, opacity: 0.24, depthWrite: false })
  const gold = mat(0xefba66, 0.19, 0.93)
  const amber = mat(0xb65e1b, 0.16, 0.42)
  const dark = mat(0x241f21, 0.26, 0.68)
  const stone = mat(0xefd9c4, 0.8)
  disc(g, stone, [0, 0.9, -2.3], 9.35, 1.8, 96)
  ring(g, gold, [0, 1.45, -2.3], 9.28, 0.13)
  const bottle = group(g, 0, 1.83, -2.4)
  box(bottle, amber, [0, 5.05, 0], [7.32, 8.61, 3.97], 0.72)
  box(bottle, glass, [0, 5.53, 0], [8.3, 11, 4.74], 0.65).castShadow = false
  const edge = mat(0xffd89f, 0.15, 0.65, { transparent: true, opacity: 0.54 })
  for (const x of [-3.91, 3.91]) box(bottle, edge, [x, 5.63, 1.86], [0.32, 9.75, 0.42], 0.16)
  box(bottle, edge, [0, 0.52, 0], [8.15, 0.95, 4.69], 0.46)
  disc(bottle, gold, [0, 11.27, 0], 1.36, 1.34)
  disc(bottle, dark, [0, 13.52, 0], 2.35, 3.5)
  ring(bottle, gold, [0, 12.17, 0], 2.32, 0.056)
  ring(bottle, gold, [0, 15.1, 0], 2.32, 0.048)
  face(
    bottle,
    paint(640, 480, (c) => {
      c.fillStyle = '#fff7e8'
      c.fillRect(0, 0, 640, 480)
      c.strokeStyle = '#94703b'
      c.lineWidth = 4
      c.strokeRect(19, 19, 602, 442)
      c.fillStyle = '#2a2430'
      c.textAlign = 'center'
      c.font = '38px Georgia'
      c.fillText('Nº  08', 320, 109)
      c.font = '90px Georgia'
      c.fillText('AMBRE', 320, 232)
      c.fillStyle = '#74522c'
      c.font = '27px Georgia'
      c.fillText('E A U   D E   P A R F U M', 320, 301)
      c.font = '22px Georgia'
      c.fillText('50 ml     ·     1.7 fl oz', 320, 405)
    }),
    [0, 6.37, 2.4],
    6.15,
    4.6,
  )
  const stand = group(g, -12, 0, -16)
  stand.rotation.y = 0.4
  box(stand, mat(0xbf7c60), [0, 12, 0], [13, 24, 8], 0.08)
  disc(g, mat(0xd88c78), [11, 3.9, -9], 5, 7.8, 72)
  globe(g, gold, [10, 10.25, -9], [2.45, 2.45, 2.45])
  const arch = mesh(g, new T.TorusGeometry(11, 0.345, 12, 100, pi), gold, [2.4, 10.5, -14])
  arch.rotation.y = 0.28
  for (const x of [-8.17, 12.97]) disc(g, gold, [x, 5.24, -14 - (x - 2.4) * 0.28], 0.34, 10.48)
  lights(g, 5, 68, [0xeec7a4, 0xd78045, 0xffdf8c])
}
