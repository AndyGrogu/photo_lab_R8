import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import {
  box,
  branch,
  cloth,
  disc,
  face,
  glow,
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
  type XYZ,
} from './kit'

export function keyboard(g: T.Group) {
  const board = group(g)
  board.rotation.y = -0.078
  const base = mat(0x213854, 0.34, 0.42)
  const dark = mat(0x0c1524, 0.39, 0.2)
  const rim = mat(0xb7d7ec, 0.22, 0.82)
  box(board, base, [8.6, 0.88, 1.91], [30.65, 1.76, 10.3], 0.5)
  box(board, dark, [8.6, 1.73, 1.91], [30, 0.4, 9.97], 0.3)
  box(board, rim, [8.6, 0.53, 1.91], [30.68, 0.12, 10.4], 0.05)
  const rows = [
    ['Esc', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '−', '=', '⌫'],
    ['Tab', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\'],
    ['Caps', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', '’', '↵'],
    ['Shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', '↑', 'Fn'],
    ['Ctrl', 'Alt', '◇', ' ', 'Alt', 'Fn', '←', '↓', '→'],
  ]
  const keys: { x: number; y: number; z: number; w: number; color: number; title: string }[] = []
  const factors: Record<string, number> = {
    Tab: 1.5,
    Caps: 1.75,
    Shift: 2.25,
    ' ': 6.25,
    '↵': 2.25,
    '⌫': 2,
  }
  for (let row = 0; row < rows.length; row++) {
    let start = -2.99
    for (const title of rows[row]!) {
      const w = factors[title] ?? (row === 4 ? 1.13 : 1)
      const x = (start + w / 2) * 1.905
      const z = (row - 1) * 1.905
      const color =
        title === 'Esc' || title === '↵'
          ? 0xe98761
          : !/[A-Z0-9 ]/.test(title) ||
              title.length > 1 ||
              title === 'Q' ||
              title === 'A' ||
              title === 'Z'
            ? 0x649cc8
            : 0xe4e7e1
      keys.push({ x, y: 3.35 - 0.045 * z, z, w: w * 1.905 - 0.09, color, title })
      start += w
    }
  }
  const cap = new RoundedBoxGeometry(1, 1, 1, 3, 0.085)
  const pos = cap.attributes.position!
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    const scale = 1 - (y + 0.5) * 0.17
    pos.setXYZ(i, x * scale, y + (y > 0 ? 0.11 * x * x : 0), z * scale)
  }
  cap.computeVertexNormals()
  // Fine PBT grain, a darker skirt and cool LED spill in the gaps between keys.
  const grain = texture('#f7f8fa', 0.14, 28000)
  const shades: number[] = []
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) + 0.5
    shades.push(0.42 + 0.58 * y, 0.52 + 0.48 * y, 0.8 + 0.2 * y)
  }
  cap.setAttribute('color', new T.Float32BufferAttribute(shades, 3))
  repeat(
    board,
    cap,
    mat(0xffffff, 0.54, 0, { map: grain, vertexColors: true, bumpMap: grain, bumpScale: 0.00006 }),
    keys.length,
    (item, i) => {
      const k = keys[i]!
      item.position.set(k.x, k.y - 0.66, k.z)
      item.scale.set(k.w, 1.31, 1.78)
      item.rotation.x = 0.045
      return k.color
    },
  )
  const labels = paint(2048, 1024, (ctx) => {
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    keys.forEach((k, i) => {
      ctx.fillStyle = k.color === 0xe4e7e1 ? '#23334b' : '#f4f6f7'
      ctx.font = (k.title.length > 1 ? 'bold 42px' : 'bold 68px') + ' Arial, sans-serif'
      ctx.fillText(k.title, ((i % 16) + 0.5) * 128, (Math.floor(i / 16) + 0.53) * 128, 120)
    })
  })
  const planes = keys.map((k, i) => {
    const p = new T.PlaneGeometry(Math.min(1.38, k.w * 0.76), 1.34)
      .rotateX(0.045 - pi / 2)
      .translate(k.x, k.y + 0.021, k.z)
    const uv = p.attributes.uv!
    for (let v = 0; v < uv.count; v++)
      uv.setXY(v, (uv.getX(v) + (i % 16)) / 16, 1 - (Math.floor(i / 16) + 1 - uv.getY(v)) / 8)
    return p
  })
  labels.anisotropy = 8
  const letters = mesh(
    board,
    mergeGeometries(planes),
    mat(0xffffff, 0.5, 0, { map: labels, alphaTest: 0.19 }),
    [0, 0, 0],
  )
  letters.castShadow = false
  planes.forEach((p) => p.dispose())
  const ice = glow(0x52b5fd, 2.4),
    coral = glow(0xff623c, 3.1)
  for (let i = 0; i < 5; i++)
    box(board, i === 0 ? coral : ice, [8.6, 2.03, (i - 1.5) * 1.905], [27.8, 0.08, 0.11])
  repeat(board, new T.BoxGeometry(0.1, 0.16, 1.64), ice, keys.length, (item, i) => {
    const k = keys[i]!
    item.position.set(k.x + k.w / 2, 2.04, k.z)
  })
  branch(
    g,
    [
      [-2, 1.1, -3],
      [-2, 0.3, -11],
      [-11, 0.3, -16],
      [-14, 0.3, -28],
    ],
    0.19,
    dark,
  )
  const screen = paint(512, 256, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 512, 210)
    gradient.addColorStop(0, '#052050')
    gradient.addColorStop(0.46, '#14384c')
    gradient.addColorStop(0.64, '#d85a2c')
    gradient.addColorStop(0.74, '#ef4732')
    gradient.addColorStop(1, '#06152e')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 512, 256)
    ctx.strokeStyle = '#ff9662'
    ctx.lineWidth = 10
    ctx.beginPath()
    ctx.arc(347, 236, 172, 0, tau)
    ctx.stroke()
  })
  box(g, dark, [4, 16, -28], [62, 32, 1.6], 0.8)
  mesh(g, new T.PlaneGeometry(60, 30), new T.MeshBasicMaterial({ map: screen }), [4, 16, -27.15])
  const blue = new T.PointLight(0x3f9cff, 0.008, 0.15)
  blue.position.copy(g.position).add(new T.Vector3(-0.062, 0.05, 0.048))
  g.parent!.add(blue)
  const left = mat(0x2c4058, 0.33, 0.1)
  disc(g, left, [-13, 7, -13], 4, 14)
  ring(g, rim, [-13, 14, -13], 3.75, 0.21)
  disc(g, dark, [-13, 14.01, -13], 3.55, 0.04)
}

function dialMap() {
  return paint(1024, 1024, (c) => {
    c.translate(512, 512)
    const bg = c.createRadialGradient(-115, -135, 12, 0, 0, 553)
    bg.addColorStop(0, '#264059')
    bg.addColorStop(0.6, '#132637')
    bg.addColorStop(1, '#050e22')
    c.fillStyle = bg
    c.fillRect(-512, -512, 1024, 1024)
    c.strokeStyle = '#537082'
    c.lineWidth = 2
    for (const r of [474, 434, 316, 304, 195]) {
      c.beginPath()
      c.arc(0, 0, r, 0, tau)
      c.stroke()
    }
    const rand = randomSequence(120)
    for (let i = 0; i < 3000; i++) {
      c.globalAlpha = 0.025 + rand() * 0.022
      c.rotate(rand() * tau)
      c.fillStyle = '#c4d9e0'
      c.fillRect(0, -482, 1, 463)
      c.resetTransform()
      c.translate(512, 512)
    }
    c.globalAlpha = 1
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    for (let i = 0; i < 60; i++) {
      c.save()
      c.rotate((i * tau) / 60)
      c.fillStyle = i % 5 === 0 ? '#eacc8c' : '#adc4c7'
      c.fillRect(i % 5 === 0 ? -4 : -2, -468, i % 5 === 0 ? 8 : 4, i % 5 === 0 ? 46 : 24)
      if (i % 5 === 0) {
        c.translate(0, -369)
        c.rotate((-i * tau) / 60)
        c.font = 'bold 48px Georgia'
        c.fillText(String(i === 0 ? 12 : i / 5), 0, 0)
      }
      c.restore()
    }
    c.fillStyle = '#edd6a5'
    c.font = '40px Georgia'
    c.fillText('S O L I S', 0, -191)
    c.font = '23px Arial'
    c.fillStyle = '#abced6'
    c.fillText('M E C H A N I C A L', 0, 155)
    c.fillText('·   2 1   J E W E L S   ·', 0, 198)
    c.fillStyle = '#e6d6b6'
    c.fillRect(217, -35, 75, 70)
    c.fillStyle = '#14273d'
    c.font = 'bold 49px Arial'
    c.fillText('21', 254, 5)
  })
}
export function watch(g: T.Group) {
  const bezel = mat(0xe8b778, 0.21, 0.87)
  const crown = mat(0xc29766, 0.29, 0.86)
  const blue = mat(0x081a26, 0.26, 0.42)
  const fine = mat(0xebd3a1, 0.27, 0.44)
  const band = cloth('#653321', 5)
  const watch = group(g)
  watch.rotation.y = -0.42
  for (const sign of [-1, 1]) {
    const strap = group(watch)
    if (sign === -1) strap.rotation.y = pi
    box(strap, band, [0, 0.31, 6], [2.26, 0.6, 8.5], 0.19)
    for (const side of [-1, 1]) {
      box(strap, bezel, [side * 1.22, 0.7, 1.97], [0.33, 0.74, 1.26], 0.12)
      repeat(strap, new T.BoxGeometry(0.038, 0.04, 0.198), fine, 25, (o, i) => {
        o.position.set(side * 0.932, 0.61, 2.6 + i * 0.292)
      })
    }
    disc(strap, bezel, [0, 0.64, 2.33], 0.17, 2.56).rotation.z = pi / 2
    if (sign === 1)
      for (let i = 0; i < 5; i++) disc(strap, blue, [0, 0.61, 5.28 + i * 0.68], 0.097, 0.024, 18)
  }
  turn(
    watch,
    bezel,
    [0, 0, 0],
    [
      [0, 0],
      [1.83, 0.015],
      [2.12, 0.26],
      [2.19, 0.82],
      [2.16, 1.03],
      [2.22, 1.19],
      [2.13, 1.35],
      [2.02, 1.4],
      [1.94, 1.69],
      [1.82, 1.69],
      [1.84, 1.2],
      [0, 1.2],
    ],
    120,
  )
  ring(watch, crown, [0, 1.13, 0], 2.18, 0.05)
  ring(watch, blue, [0, 1.605, 0], 1.995, 0.049)
  const print = disc(
    watch,
    mat(0xffffff, 0.35, 0.16, { map: dialMap() }),
    [0, 1.27, 0],
    1.886,
    0.05,
    120,
  )
  print.rotation.y = pi
  repeat(watch, new T.BoxGeometry(0.088, 0.088, 0.195), bezel, 12, (o, i) => {
    const a = (i * pi) / 6
    o.position.set(1.57 * Math.sin(a), 1.347, -1.57 * Math.cos(a))
    o.rotation.y = -a
  })
  const glass = mat(0xc4ecff, 0.09, 0.36, { transparent: true, opacity: 0.085, depthWrite: false })
  disc(watch, glass, [0, 1.73, 0], 1.902, 0.023, 100).castShadow = false
  const needle = (at: number, length: number, width: number, y: number, m: T.Material) => {
    const hand = group(watch, 0, y, 0)
    hand.rotation.y = (-at * tau) / 60
    box(hand, m, [0, 0, -length * 0.405], [width, 0.038, length * 1.19], 0.018)
    if (width > 0.1)
      box(hand, fine, [0, 0.025, -length * 0.55], [width * 0.37, 0.012, length * 0.66])
  }
  needle(51, 1.08, 0.145, 1.43, bezel)
  needle(9, 1.49, 0.108, 1.5, bezel)
  needle(33, 1.65, 0.037, 1.57, mat(0xef603c, 0.31, 0.55))
  disc(watch, bezel, [0, 1.6, 0], 0.108, 0.14)
  disc(watch, blue, [0, 1.671, 0], 0.054, 0.012)
  disc(watch, crown, [2.3, 0.82, 0], 0.28, 0.47).rotation.z = pi / 2
  for (let i = 0; i < 6; i++)
    ring(watch, bezel, [2.2 + i * 0.058, 0.82, 0], 0.28, 0.02, false).rotation.y = pi / 2
  const journal = group(g, 7, 0.1, -5)
  journal.rotation.y = -0.22
  box(journal, mat(0x213e49), [4, 0.58, 0], [11, 1.17, 16], 0.2)
  box(journal, mat(0xe6d4b2), [4, 0.6, 0], [11.1, 0.92, 15.7], 0.14)
  box(journal, mat(0x213e49), [4, 1.14, 0], [11.3, 0.14, 16], 0.05)
  const pen = group(g, -7, 0.45, -2)
  pen.rotation.y = -0.38
  disc(pen, blue, [0, 0, 0], 0.44, 14).rotation.x = pi / 2
  for (const z of [-6.8, -2.8, -2.5, 5.9]) ring(pen, bezel, [0, 0, z], 0.445, 0.063, false)
}

export function workbench(g: T.Group) {
  const gold = mat(0xc68033, 0.31, 0.82),
    iron = mat(0x93a4b0, 0.36, 0.89),
    base = mat(0x111c23, 0.57, 0.27)
  const map = paint(1200, 800, (c) => {
    c.fillStyle = '#16343a'
    c.fillRect(0, 0, 1200, 800)
    for (let i = 0; i < 121; i++) {
      c.fillStyle = i % 10 === 0 ? '#83a3a0' : '#335557'
      c.fillRect(i * 10, 0, 1.3, 800)
      c.fillRect(0, i * 10, 1200, 1.3)
      if (i % 10 === 0) {
        c.font = '14px Arial'
        c.fillText(String(i / 10), i * 10 + 4, 680)
      }
    }
  })
  face(g, map, [0, 0.02, 0], 60, 40, true)
  function gear(position: XYZ, r: number, m: T.Material, n: number, thickness: number) {
    const wheel = group(g, ...position)
    disc(wheel, m, [0, 0, 0], r, thickness)
    ring(wheel, m, [0, thickness / 2, 0], r * 0.86, r * 0.035)
    disc(wheel, m, [0, thickness / 2, 0], r * 0.32, r * 0.29)
    disc(wheel, base, [0, thickness / 2 + r * 0.147, 0], r * 0.157, r * 0.01)
    repeat(wheel, new RoundedBoxGeometry(0.34, thickness, r * 0.23, 1, 0.042), m, n, (o, i) => {
      const a = (tau * i) / n
      o.position.set(r * Math.sin(a), 0, r * Math.cos(a))
      o.rotation.y = a
    })
    for (let i = 0; i < 6; i++) {
      const x = r * 0.58 * Math.cos((i * pi) / 3),
        z = r * 0.58 * Math.sin((i * pi) / 3)
      disc(wheel, base, [x, thickness / 2, z], r * 0.153, 0.025)
      ring(wheel, m, [x, thickness / 2 + 0.02, z], r * 0.153, r * 0.024)
    }
  }
  gear([0, 0.87, 0], 3.36, gold, 30, 1.68)
  gear([5.4, 0.51, 1.72], 1.82, iron, 18, 0.94)
  gear([-6.17, 0.91, 2.59], 2.81, iron, 26, 1.72)
  gear([6.63, 0.56, -5], 3.45, gold, 30, 0.96)
  const driver = group(g, -6, 0.85, -5.8)
  driver.rotation.y = -0.92
  const orange = mat(0xc94a23, 0.51)
  disc(driver, iron, [0, 0, -1], 0.255, 14).rotation.x = pi / 2
  disc(driver, orange, [0, 0, -8], 0.92, 7.4, 10).rotation.x = pi / 2
  for (let i = 0; i < 5; i++) ring(driver, base, [0, 0, -5 - i * 0.65], 0.9, 0.093, false)
  const random = randomSequence(583)
  for (let i = 0; i < 16; i++) {
    const x = -9 + random() * 20,
      z = 6.3 + random() * 5
    const screw = group(g, x, 0, z)
    disc(screw, iron, [0, 0.21, 0], 0.35, 0.36, 6)
    disc(screw, base, [0, 0.397, 0], 0.14, 0.026)
  }
  globe(g, gold, [12, 1.3, 3], [1.3, 1.3, 1.3])
  lights(g, 5, 13, [0xe98d30, 0x65cfff])
}
