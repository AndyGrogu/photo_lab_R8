import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import {
  branch,
  instances,
  leafShape,
  mesh,
  paint,
  randomSequence,
  shadowSpot,
  surface,
  tau,
  type XYZ,
} from '../sets/common'
import { box, column, finish, glow, matte, oval, rod } from '../sets/field'
import { masonry } from '../sets/surfaces'
import { canopy, horizon, limb } from './outdoors'
import { framed } from './interior'
import { accent, cutaway, light, panel, plane, wallLight } from './stage'

/** Windowless shop fronts would leave a flat backdrop in the glass. Separate
 * roofs, trees and shutters give the entire lane natural parallax. */
function courtyard(scene: T.Scene) {
  const street = new T.Group()
  scene.add(street)
  street.position.set(-2, -0.61, -11.23)
  street.rotation.y = 0.187
  const timber = matte(0x44302a),
    door = matte(0x762618),
    ridge = matte(0x313746)
  const stone = masonry(0x898984, 8, 1.36, 14)
  const cream = matte(0xe3cfb3)
  const glaze = matte(0x536d76, 0.32)
  const tile = matte(0x565b62)
  const yellow = matte(0xecac56)
  box(street, stone, [26, 3.2, 2.93], [0, 1.6, -1.53])
  box(street, cream, [26, 0.22, 0.34], [0, 2.754, 0.029])
  box(street, ridge, [26, 0.19, 0.68], [0, 2.927, 0.116])
  box(street, tile, [26, 0.13, 2.31], [0, 3.306, -0.452]).rotation.x = 0.27
  for (let j = 0; j < 181; j++) {
    const x = -12.79 + 0.142 * j
    column(street, ridge, 0.069, 0.069, 2.33, [x, 3.381, -0.441], 7).rotation.x = 1.84
    column(street, tile, 0.078, 0.078, 0.14, [x, 3.073, 0.697], 8).rotation.x = Math.PI / 2
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * 3.62
    if (i % 2 === 0) {
      box(street, timber, [1.81, 2.38, 0.19], [x, 1.19, 0.054])
      for (const side of [-1, 1]) {
        box(street, door, [0.79, 2.11, 0.22], [x + 0.41 * side, 1.093, 0.095])
        column(
          street,
          yellow,
          0.073,
          0.073,
          0.034,
          [x + 0.124 * side, 1.354, 0.213],
          12,
        ).rotation.x = Math.PI / 2
        column(street, timber, 0.104, 0.115, 2.32, [x + 0.844 * side, 1.16, 0.29], 9)
        column(street, ridge, 0.165, 0.184, 0.34, [x + 0.844 * side, 0.159, 0.29], 8)
      }
      box(street, door, [2.12, 0.19, 0.52], [x, 2.271, 0.14])
      box(street, ridge, [2.42, 0.17, 0.96], [x, 2.419, 0.216])
    } else {
      box(street, timber, [1.94, 1.575, 0.18], [x, 1.42, 0.027])
      box(street, glaze, [1.71, 1.42, 0.18], [x, 1.42, 0.041])
      for (let j = -3; j <= 3; j++)
        box(street, timber, [0.051, 1.46, 0.09], [x + j * 0.222, 1.42, 0.131])
      for (const y of [0.938, 1.416, 1.902])
        box(street, timber, [1.82, 0.066, 0.097], [x, y, 0.134])
    }
  }
  finish(street)
  const r = randomSequence(128)
  const wood = matte(0x463229)
  const trees = new T.Group()
  scene.add(trees)
  const tips: T.Vector3[] = []
  for (const x of [-6.71, -3.43, -1.64, 0.97]) {
    const z = -8.15 + 0.42 * r()
    limb(
      trees,
      wood,
      [
        [x, 0, z],
        [x + 0.12, 1.41, z],
        [x - 0.14, 2.04, z - 0.21],
        [x - 0.24, 3.71, z - 0.11],
      ],
      0.125,
      0.048,
    )
    for (let i = 0; i < 28; i++) {
      const origin: XYZ = [x, 1.67 + r(), z - 0.08]
      const to: XYZ = [x + 2.72 * r() - 1.61, 2.07 + 1.45 * r(), z + 0.83 * r() - 0.46]
      rod(trees, wood, origin, to, 0.017, 5)
      tips.push(new T.Vector3(...to))
    }
  }
  finish(trees)
  canopy(
    scene,
    tips,
    9,
    0.61,
    (c, r, y) => c.setHSL(0.174 + r() * 0.134, 0.49 + r() * 0.38, 0.09 + 0.23 * r() + 0.19 * y),
    523,
  )
  const lane = plane(scene, masonry(0xaaa096, 8, 6), 24, 9, [0, -0.014, -9])
  lane.receiveShadow = true
}

function interior(scene: T.Scene, oak: T.MeshStandardMaterial) {
  const timber = matte(0x4d2b21)
  const wall = wallLight(0xe0c09c, 0x8c7562, 0xb59875)
  const black = matte(0x211d1b)
  const frame = new T.Group()
  scene.add(frame)
  frame.position.set(-2.08, 0, -6.17)
  frame.rotation.y = 0.473
  for (const x of [-2.36, -1.21, 0.085, 1.924]) {
    box(frame, timber, [0.101, 3.47, 0.123], [x, 1.738, 0])
    box(frame, oak, [0.044, 3.43, 0.128], [x, 1.72, 0.014])
  }
  for (const y of [0.156, 0.375, 2.515, 2.94])
    box(frame, timber, [4.42, 0.072, 0.154], [-0.231, y, 0])
  box(frame, oak, [4.61, 0.157, 0.184], [-0.233, 0.107, 0.024])
  box(frame, oak, [4.53, 0.085, 0.33], [-0.229, 0.419, 0.07])
  box(frame, timber, [4.57, 0.292, 0.245], [-0.212, 3.094, 0.04])
  for (let i = -6; i < 6; i++) {
    const x = i * 0.354 - 0.039
    box(frame, timber, [0.029, 0.41, 0.117], [x, 2.719, 0])
  }
  const reflection = paint(512, 384, (c) => {
    const g = c.createLinearGradient(0, 0, 412, 178)
    g.addColorStop(0, '#fcffc353')
    g.addColorStop(0.68, '#d5fbffe3')
    g.addColorStop(1, '#c6e0f012')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 384)
    c.fillStyle = '#fffcea'
    c.fillRect(2, 0, 16, 384)
    c.fillRect(146, 0, 3, 384)
  })
  const glass = new T.MeshBasicMaterial({
    map: reflection,
    transparent: true,
    depthWrite: false,
    opacity: 0.22,
  })
  finish(frame)
  panel(frame, glass, 4.26, 2.91, [-0.226, 1.48, -0.04]).castShadow = false
  const shell = new T.Group()
  scene.add(shell)
  box(shell, wall, [7.25, 3.61, 0.24], [3.214, 1.81, -7.18])
  box(shell, timber, [7.14, 0.14, 0.24], [3.19, 0.09, -7.03])
  box(shell, wall, [0.24, 3.64, 13], [6.37, 1.82, -1.6])
  box(shell, wall, [0.192, 3.61, 12.31], [-5.64, 1.81, 1.15])
  box(shell, timber, [1.86, 3.63, 0.198], [-4.83, 1.82, -5.17])
  box(shell, wall, [12.2, 0.24, 14.6], [0.29, 3.595, -0.17])
  for (let k = -4; k <= 4; k++) box(shell, timber, [0.153, 0.263, 12.44], [k * 1.14, 3.372, -0.95])
  box(shell, oak, [0.103, 3.49, 0.226], [-0.337, 1.73, -6.996])
  for (let j = 0; j < 8; j++) {
    const x = j * 0.224 - 0.237
    box(shell, j % 4 ? oak : timber, [0.218, 0.841, 0.095], [x, 0.433, -7.024])
  }
  box(shell, timber, [1.83, 0.071, 0.151], [0.589, 0.879, -6.98])
  box(shell, oak, [1.82, 0.077, 0.39], [0.599, 0.934, -6.831])
  const floor = oak.clone()
  floor.roughness = 0.85
  for (let i = 0; i < 36; i++)
    box(shell, floor, [0.348, 0.044, 14.27], [-5.9 + 0.351 * i, -0.025, -0.45])
  box(shell, black, [12.84, 0.038, 14.36], [0.14, -0.052, -0.456])
  finish(shell)
  for (const p of shell.children) p.castShadow = false
}

function pendant(scene: T.Scene, support: T.Group, position: XYZ) {
  const [x, y, z] = position
  const cable = matte(0x271712)
  const gold = matte(0x8b4e19, 0.38)
  const diffuser = new T.MeshBasicMaterial({ color: new T.Color(2.91, 1.43, 0.51) })
  column(support, cable, 0.006, 0.006, 3.5 - y, [x, (3.5 + y) / 2, z], 5)
  column(support, gold, 0.053, 0.051, 0.16, [x, y + 0.189, z])
  column(support, gold, 0.081, 0.268, 0.189, [x, y + 0.088, z], 36)
  column(support, diffuser, 0.253, 0.257, 0.009, [x, y - 0.01, z], 36)
  oval(support, diffuser, [0.079, 0.083, 0.079], [x, y - 0.026, z], 16)
  const halo = glow(scene, [x, y - 0.052, z + 0.041], 1.07, 0xff9a4b)
  halo.material.opacity = 0.6
  const pool = new T.PointLight(0xffaf68, 1.76, 2.77)
  pool.position.set(x, y - 0.133, z)
  scene.add(pool)
}

function tabletop(scene: T.Scene, oak: T.Material) {
  const props = new T.Group()
  scene.add(props)
  const porcelain = matte(0xe9eee2, 0.19)
  const jade = matte(0x204f45, 0.24)
  const metal = matte(0x242522, 0.35)
  const edge = matte(0x926837, 0.4)
  const x = 1.328,
    z = -4.459
  const h = 0.801
  column(props, oak, 0.479, 0.478, 0.047, [x, h - 0.024, z], 56)
  column(props, edge, 0.475, 0.463, 0.015, [x, h - 0.057, z], 56)
  column(props, metal, 0.086, 0.057, 0.743, [x, 0.37, z])
  column(props, metal, 0.278, 0.29, 0.034, [x, 0.018, z], 36)
  column(props, edge, 0.063, 0.063, 0.029, [x, 0.136, z])
  const origin: XYZ = [1.065, h, -4.323]
  const [a, b, d] = origin
  column(props, porcelain, 0.109, 0.071, 0.012, [a, b + 0.007, d], 48)
  column(props, jade, 0.064, 0.037, 0.073, [a, b + 0.049, d], 48)
  const lip = mesh(props, new T.TorusGeometry(0.061, 0.004, 6, 44), porcelain, [a, b + 0.086, d])
  lip.rotation.x = -Math.PI / 2
  const handle = mesh(props, new T.TorusGeometry(0.032, 0.0056, 7, 31), jade, [
    a + 0.062,
    b + 0.055,
    d,
  ])
  handle.scale.set(1, 0.76, 1)
  const crema = paint(256, 256, (c) => {
    const caramel = c.createRadialGradient(125, 128, 34, 128, 128, 131)
    caramel.addColorStop(0, '#d89653')
    caramel.addColorStop(0.78, '#b7642c')
    caramel.addColorStop(1, '#5e341e')
    c.fillStyle = caramel
    c.fillRect(0, 0, 256, 256)
    c.fillStyle = '#ffeacc'
    for (let i = 0; i < 7; i++)
      for (const s of [-1, 1]) {
        c.beginPath()
        c.ellipse(128 + s * (32 - i * 3), 83 + i * 18, 38 - i * 3, 11, s * -0.38, 0, tau)
        c.fill()
      }
    c.fillRect(124, 63, 8, 143)
  })
  const top = mesh(
    props,
    new T.CircleGeometry(0.059, 44),
    new T.MeshStandardMaterial({ map: crema, roughness: 0.32 }),
    [a, b + 0.085, d],
  )
  top.rotation.x = -Math.PI / 2
  const paper = matte(0xf7edcd)
  const rust = matte(0xad4b2f)
  for (const [mat, y, thick] of [
    [rust, 0.004, 0.005],
    [paper, 0.019, 0.025],
    [rust, 0.034, 0.005],
  ] as const)
    box(props, mat, [0.196, thick, 0.232], [1.42, h + y, -4.298]).rotation.y = 0.27
  column(props, porcelain, 0.044, 0.072, 0.189, [1.478, 0.894, -4.68], 24)
  column(props, jade, 0.046, 0.053, 0.024, [1.478, 0.986, -4.68], 24)
  const stems = matte(0x617239)
  const tips: XYZ[] = []
  for (let i = 0; i < 7; i++) {
    const tip: XYZ = [
      1.478 + Math.cos(i * 2.4) * 0.143,
      1.23 + i * 0.022,
      -4.68 + 0.117 * Math.sin(i * 2.4),
    ]
    const stem = branch(
      props,
      [[1.478, 0.979, -4.68], [1.478 + 0.051 * Math.cos(i * 2.4), 1.127, -4.68], tip],
      0.0029,
      stems,
      8,
    )
    for (let j = 0; j < 5; j++) tips.push(stem.getPoint(0.28 + j * 0.156).toArray())
  }
  const green = matte(0x437755)
  green.side = T.DoubleSide
  instances(props, leafShape(), green, tips.length, (o, c, i) => {
    o.position.set(...tips[i]!)
    o.rotation.set(i * 2.44, 0.57 * Math.cos(i * 47), i % 2 ? 1 : -1)
    o.scale.set(0.053, 0.075, 0.048)
    c.setScalar(0.65 + 0.09 * (i % 7))
  })
  finish(props)
  shadowSpot(props, [x, 0.001, z], 1.32, 1.093, 0.61)
  shadowSpot(props, [a, b + 0.002, d], 0.39, 0.32, 0.56)
  shadowSpot(props, [1.478, b + 0.002, -4.68], 0.31, 0.25, 0.48)
  cutaway(scene, props, 106, 142)
}

function shelves(scene: T.Scene, oak: T.Material) {
  const back = new T.Group()
  scene.add(back)
  const dark = matte(0x40261a)
  const stone = matte(0xe0d6c9, 0.31)
  const brass = matte(0xbb8644, 0.52)
  const green = matte(0x416453, 0.27)
  const paper = matte(0xe0d0a5)
  const r = randomSequence(923)
  box(back, dark, [3.27, 2.51, 0.12], [3.03, 1.38, -6.929])
  for (const x of [1.45, 3.09, 4.63]) box(back, oak, [0.074, 2.74, 0.436], [x, 1.385, -6.74])
  for (let j = 0; j < 5; j++) {
    const y = 0.466 + j * 0.536
    box(back, oak, [3.28, 0.055, 0.447], [3.04, y, -6.74])
    if (j === 4) continue
    for (let i = 0; i < 10; i++) {
      const x = 1.584 + i * 0.31
      if (i < 5 && j % 2 === 1) {
        const h = 0.22 + 0.16 * r()
        const cover = i % 3 === 0 ? green : i % 3 === 1 ? paper : brass
        box(back, cover, [0.07 + 0.1 * r(), h, 0.228], [x, 0.028 + y + h / 2, -6.724])
        box(back, dark, [0.04, 0.029, 0.023], [x, 0.183 + y, -6.606])
      } else {
        const h = 0.16 + 0.14 * r()
        const tint = i % 2 ? stone : green
        column(back, tint, 0.064, 0.071, h, [x, 0.028 + y + h / 2, -6.689], 14)
        column(back, brass, 0.061, 0.079, 0.027, [x, 0.041 + y + h, -6.689], 14)
        box(back, i % 2 ? brass : paper, [0.057, 0.051, 0.009], [x, 0.033 + y + h * 0.48, -6.621])
      }
    }
  }
  const corner: XYZ = [1.395, 0.035, -6.301]
  column(back, stone, 0.199, 0.131, 0.36, [corner[0], 0.199, corner[2]])
  shadowSpot(scene, [corner[0], 0.002, corner[2]], 0.91, 0.81, 0.81)
  shadowSpot(scene, [3.03, 0.002, -6.837], 5.13, 0.95, 0.83)
  const foliage = new ParametricGeometry(
    (u, v, p) => {
      const w = 0.035 + Math.sin(v * Math.PI) ** 0.75
      p.set((u - 0.5) * w, v, 0.29 * (u - 0.5) ** 2 + 0.38 * v * v)
    },
    4,
    9,
  )
  green.side = T.DoubleSide
  for (let i = 0; i < 22; i++) {
    const angle = i * 2.4
    const a = 0.37 + r() * 0.39
    const tip: XYZ = [
      corner[0] + 0.26 * Math.sin(angle),
      0.44 + a * 0.452,
      corner[2] + 0.25 * Math.cos(angle),
    ]
    rod(back, green, [corner[0], 0.37, corner[2]], tip, 0.006, 5)
    const frond = mesh(back, foliage.clone(), green, tip)
    frond.rotation.set(0.17 + r() * 1.31, angle, 0.08 * r(), 'YXZ')
    frond.scale.set(0.119, 0.25 + r() * 0.215, 0.312)
  }
  foliage.dispose()
  const pale = new T.MeshBasicMaterial({ color: new T.Color(1.86, 0.74, 0.21) })
  for (let j = 0; j < 4; j++) {
    box(back, pale, [3.126, 0.008, 0.014], [3.03, 0.958 + j * 0.536, -6.57])
  }
  finish(back)
  const spots = new T.Group()
  scene.add(spots)
  pendant(scene, spots, [1.19, 2.19, -5.52])
  pendant(scene, spots, [3.66, 1.91, -5.69])
  finish(spots)
}

function coffeeBar(scene: T.Scene, oak: T.Material) {
  const bar = new T.Group()
  scene.add(bar)
  bar.rotation.y = -Math.PI / 2
  bar.position.set(6.17, 0, -2.51)
  const brass = matte(0xb48e57, 0.35)
  const milk = matte(0xf7ebd4, 0.34)
  const dark = matte(0x39271f)
  const green = matte(0x2c574e)
  const shade = matte(0x604233)
  const bulb = new T.MeshBasicMaterial({ color: new T.Color(1.49, 1.09, 0.54) })
  box(bar, dark, [4.88, 1, 0.78], [0, 0.5, 1.33])
  for (let i = 0; i < 38; i++)
    box(bar, oak, [0.118, 0.893, 0.074], [-2.364 + 0.128 * i, 0.501, 1.743])
  box(bar, milk, [5.03, 0.066, 0.976], [0, 1, 1.34])
  box(bar, brass, [5.023, 0.03, 0.034], [0, 0.933, 1.787])
  box(bar, green, [0.94, 0.47, 0.49], [-0.83, 1.319, 1.29])
  for (const y of [1.103, 1.517]) box(bar, brass, [1, 0.049, 0.55], [-0.83, y, 1.29])
  for (const x of [-1.164, -0.84, -0.509]) {
    column(bar, milk, 0.066, 0.066, 0.028, [x, 1.34, 1.552], 16).rotation.x = Math.PI / 2
    box(bar, dark, [0.063, 0.008, 0.019], [x, 1.348, 1.572]).rotation.z = x * 2
  }
  for (let i = 0; i < 12; i++) {
    const x = 0.138 + (i % 4) * 0.152
    const y = 1.11 + Math.floor(i / 4) * 0.093
    column(bar, milk, 0.075, 0.052, 0.078, [x, y, 1.48])
    column(bar, brass, 0.076, 0.076, 0.01, [x, y + 0.041, 1.48])
  }
  for (let j = 0; j < 3; j++) {
    const x = -1.64 + j * 1.64
    column(bar, dark, 0.01, 0.01, 1.14, [x, 2.88, 1.34], 6)
    column(bar, green, 0.081, 0.319, 0.261, [x, 2.288, 1.34], 24)
    column(bar, bulb, 0.312, 0.28, 0.046, [x, 2.144, 1.34], 22)
  }
  for (const y of [0.93, 1.36, 1.79, 2.22]) {
    box(bar, shade, [2.02, 0.052, 0.37], [1.836, y, 0.183])
    for (let i = 0; i < 9; i++) {
      const x = 1 + i * 0.206
      column(bar, i % 3 === 0 ? green : milk, 0.071, 0.082, 0.231, [x, y + 0.143, 0.176], 12)
      column(bar, brass, 0.068, 0.077, 0.027, [x, y + 0.263, 0.176], 12)
    }
  }
  const board = paint(768, 510, (c) => {
    c.fillStyle = '#203c35'
    c.fillRect(0, 0, 768, 510)
    c.fillStyle = '#f8e5c0'
    c.font = 'italic 68px Georgia'
    c.fillText('Coffee & Tea', 62, 93)
    c.fillRect(62, 122, 643, 3)
    c.font = '38px "Microsoft YaHei"'
    ;[
      '拿铁     Caffè latte',
      '浓缩     Espresso',
      '桂花     Osmanthus',
      '茉莉     Jasmine',
    ].forEach((line, i) => {
      c.fillText(line, 66, 202 + 79 * i)
      c.fillText(['32', '22', '28', '26'][i]!, 637, 202 + 79 * i)
    })
  })
  framed(bar, board, 2.47, 1.62, [-0.863, 1.88, 0.044], 0)
  finish(bar)
  shadowSpot(scene, [4.83, 0.002, -2.51], 1.94, 6.67, 0.53)
}

function vestibule(scene: T.Scene, oak: T.Material) {
  const entrance = new T.Group()
  scene.add(entrance)
  const teal = matte(0x395b56)
  const mahogany = matte(0x603728)
  const glass = matte(0x7c9691)
  const brass = matte(0xc49559, 0.43)
  const paper = new T.MeshBasicMaterial({ color: 0xe6d2ae })
  box(entrance, wallLight(0xd6b998, 0x8a705b, 0x9e7d64), [12.1, 3.6, 0.21], [0.31, 1.784, 4.72])
  for (let i = 0; i < 35; i++) {
    const x = -5.46 + 0.336 * i
    box(entrance, oak, [0.327, 0.854, 0.08], [x, 0.438, 4.548])
  }
  box(entrance, mahogany, [11.89, 0.071, 0.124], [0.38, 0.89, 4.51])
  box(entrance, teal, [2.02, 2.78, 0.14], [1.08, 1.39, 4.38])
  for (const x of [0.603, 1.558]) {
    box(entrance, glass, [0.78, 1.79, 0.063], [x, 1.657, 4.296])
    for (const y of [0.45, 0.937, 1.42, 1.899, 2.378])
      box(entrance, teal, [0.8, 0.043, 0.084], [x, y, 4.287])
    box(entrance, teal, [0.048, 1.92, 0.079], [x, 1.67, 4.28])
    box(entrance, brass, [0.04, 0.277, 0.092], [x < 1 ? 0.984 : 1.18, 1.077, 4.245])
  }
  for (const x of [-3.37, 3.69]) {
    box(entrance, mahogany, [2.72, 1.95, 0.13], [x, 1.94, 4.431])
    box(entrance, paper, [2.53, 1.79, 0.039], [x, 1.94, 4.333])
    for (let i = -5; i <= 5; i++)
      box(entrance, oak, [0.04, 1.84, 0.063], [x + 0.227 * i, 1.94, 4.285])
    for (const y of [1.22, 1.69, 2.09, 2.43, 2.54])
      box(entrance, oak, [2.52, 0.038, 0.063], [x, y, 4.281])
  }
  for (const side of [-1, 1]) {
    const x = side < 0 ? -5.48 : 6.18
    box(entrance, mahogany, [0.077, 0.123, 9.38], [x, 0.902, -0.192])
    for (let i = 0; i < 35; i++)
      box(entrance, oak, [0.074, 0.91, 0.26], [x + 0.025 * side, 0.46, -4.97 + i * 0.267])
  }
  finish(entrance)
  for (const p of entrance.children) p.castShadow = false
  for (let k = 0; k < 3; k++) {
    const print = paint(384, 544, (c) => {
      c.fillStyle = ['#edd5b5', '#dbc8a8', '#e2ceb3'][k]!
      c.fillRect(0, 0, 384, 544)
      c.fillStyle = '#bd5a39'
      c.beginPath()
      c.arc(230 - k * 35, 156, 86 - k * 9, 0, tau)
      c.fill()
      for (let i = 0; i < 5; i++) {
        c.fillStyle = ['#b69876', '#d2b496', '#8d9982', '#56766d', '#304d49'][i]!
        c.beginPath()
        c.moveTo(0, 504)
        for (let j = 0; j <= 384; j++)
          c.lineTo(
            j,
            232 + 39 * i + 32 * Math.sin(j * 0.016 + 1.41 * i + k) + 14 * Math.cos(j * 0.034 - i),
          )
        c.lineTo(384, 504)
        c.fill()
      }
    })
    framed(scene, print, 0.95, 1.36, [-5.477, 1.88, -4.13 + 1.404 * k], Math.PI / 2)
  }
}

export async function hutong(scene: T.Scene) {
  const oak = await surface('wood_table', 1.03, 0.47)
  const timber = new T.MeshStandardMaterial({ map: oak, color: 0x9f714f, roughness: 0.6 })
  scene.fog = new T.FogExp2(0xffedd6, 0.018)
  light(scene, [-5.17, 2.45, 2.73], 0xf4faff, 2.36, 0xfff1dd, 0xffcc9b, 1.57)
  accent(scene, [0.69, 0.46, 2.9], 0xffefde, 0.86)
  accent(scene, [2.4, 1.82, -2.71], 0xffad5d, 1.53)
  horizon(scene, 0xaccbe7, 0xf3efdd, 0.32)
  courtyard(scene)
  interior(scene, timber)
  tabletop(scene, timber)
  shelves(scene, timber)
  coffeeBar(scene, timber)
  vestibule(scene, timber)
}
