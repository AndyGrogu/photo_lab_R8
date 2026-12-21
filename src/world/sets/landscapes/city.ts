import { pudong } from './pudong'
import { midtown } from './midtown'
import * as T from 'three'
import { instances, mesh, paint, randomSequence, tau } from '../common'
import { box, column, finish, glow, oval } from '../field'
import { skyLight } from '../atmosphere'
import { glass } from '../urban/skyline'
import { reflectingWater } from '../water'

const lit = (color: number, amount = 1) =>
  new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(amount) })

/** A façade keeps its own floor plan as the lens zooms in. The room lights
 * belong to the surface, so a river reflection shows the same windows. */
function facade(cols: number, rows: number, night: boolean) {
  const rng = randomSequence(1411 + cols)
  const map = paint(cols * 26, rows * 40, (ctx) => {
    for (let x = 0; x < cols; x++)
      for (let y = 0; y < rows; y++) {
        const i = x * 26,
          j = y * 40
        const wash = ctx.createLinearGradient(0, j, 0, j + 40)
        wash.addColorStop(0, night ? '#344055' : '#976544')
        wash.addColorStop(1, night ? '#111527' : '#ffcd85')
        ctx.fillStyle = wash
        ctx.fillRect(i, j, 26, 40)
        ctx.fillStyle = '#151628'
        ctx.fillRect(i + 4, j + 7, 18, 27)
        if (rng() > 0.51) {
          ctx.fillStyle = rng() < 0.72 ? '#ffe1a5' : '#b5d6f9'
          ctx.fillRect(i + 5, j + 9, 16, 24)
          ctx.fillStyle = '#382f3599'
          ctx.fillRect(i + 5, j + 9, 16, rng() * 15)
        }
        ctx.fillStyle = '#04081aac'
        ctx.fillRect(i + 12, j + 8, 2, 26)
        ctx.fillRect(i + 4, j + 15, 18, 2)
        ctx.fillRect(i, j, 26, 2)
      }
  })
  map.anisotropy = 8
  return new T.MeshBasicMaterial({ map })
}

function clockFace() {
  const map = paint(512, 512, (ctx) => {
    ctx.translate(256, 256)
    ctx.fillStyle = '#fff5c9'
    ctx.beginPath()
    ctx.arc(0, 0, 254, 0, tau)
    ctx.fill()
    ctx.fillStyle = ctx.strokeStyle = '#422116'
    ctx.font = 'bold 41px Georgia,serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (let i = 0; i < 60; i++) {
      ctx.fillRect(-3, -242, 6, i % 5 ? 12 : 21)
      if (!(i % 5))
        ctx.fillText(
          ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i / 5]!,
          0,
          -188,
        )
      ctx.rotate(tau / 60)
    }
    ctx.lineWidth = 17
    ctx.beginPath()
    ctx.moveTo(-84, -88)
    ctx.lineTo(0, 0)
    ctx.lineTo(139, -105)
    ctx.stroke()
  })
  return new T.MeshBasicMaterial({ map })
}

export function bund() {
  const scene = new T.Scene()
  skyLight(scene, 0x665984, 0x041539, [0.6, -0.14, -1], 0x933f46, 0.23)
  const water = reflectingWater(scene, 'river')
  const waterfront = new T.Group()
  waterfront.position.z = -355
  const cornice = lit(0xfbd18a, 1.25)
  const walls = lit(0xc58444)
  const limestone = new T.MeshStandardMaterial({ color: 0xf5bd82, emissive: 0x764022 })
  const flood = new T.DirectionalLight(0xffddaa, 2.9)
  flood.position.set(-4, 1, 4)
  scene.add(flood, new T.HemisphereLight(0xffd78a, 0xfec08e, 0.63))
  const shadow = lit(0x362436)
  const windows = facade(20, 8, false)
  const lamp = lit(0xffce75, 4)
  const blocks = lit(0x0f1327)
  box(waterfront, blocks, [1230, 6.1, 88], [0, 2, 0])
  for (let i = -9; i <= 9; i++) {
    const x = i * 52,
      h = i === 0 ? 39 : i === -1 ? 31 : 26 + 9 * Math.cos(i * 4.4)
    box(waterfront, windows, [51, h, 36], [x, 4 + h * 0.5, -10])
    for (const y of [5, 14, h + 3.8]) box(waterfront, cornice, [51.6, 0.75, 37], [x, y, -10])
    for (let j = -5; j <= 5; j++)
      box(waterfront, limestone, [0.57, h, 1], [x + j * 5, 4 + h * 0.5, 8])
  }
  // Bank dome, octagonal drum and columned portico.
  for (const [y, r, h, mat] of [
    [37, 15, 5, limestone],
    [43, 12, 8, walls],
    [47.5, 13, 0.7, cornice],
  ] as const)
    column(waterfront, mat, r, r, h, [-52, y, -7], 16)
  oval(waterfront, limestone, [11.8, 8.8, 11.8], [-52, 47.6, -7], 32)
  column(waterfront, cornice, 1.68, 1.68, 3.2, [-52, 57, -7])
  oval(waterfront, cornice, [1.75, 1.2, 1.75], [-52, 58.7, -7])
  for (let i = 0; i < 32; i++) {
    const a = (i * tau) / 32
    column(
      waterfront,
      cornice,
      0.31,
      0.43,
      7.4,
      [-52 + 12 * Math.cos(a), 43, -7 + 12 * Math.sin(a)],
      8,
    )
  }
  for (const x of [-52, 0]) {
    box(waterfront, shadow, [32, 16, 2], [x, 12.8, 9])
    for (let j = 0; j < 8; j++) {
      const left = x - 14 + j * 4
      column(waterfront, limestone, 0.91, 1.08, 15, [left, 12.7, 12])
      for (const y of [5.6, 19.7]) column(waterfront, cornice, 1.34, 1.34, 1, [left, y, 12])
    }
    box(waterfront, cornice, [36, 1.38, 7], [x, 20.8, 10])
  }
  // Customs House. The dial and metal hands remain readable at 400 mm.
  box(waterfront, facade(8, 5, false), [21, 21, 22], [0, 49, -5])
  for (const y of [43, 58, 61, 76, 79]) box(waterfront, cornice, [23, 1, 24], [0, y, -5])
  box(waterfront, walls, [19, 20, 19], [0, 68, -5])
  for (let i = -4; i <= 4; i++) box(waterfront, limestone, [0.67, 16, 1], [i * 2.4, 51, 5.9])
  box(waterfront, shadow, [14, 14, 0.7], [0, 69, 6.57])
  mesh(waterfront, new T.CircleGeometry(6.27, 72), clockFace(), [0, 69, 7.03])
  column(waterfront, shadow, 9.25, 13.8, 5, [0, 81, -5], 4).rotation.y = Math.PI / 4
  box(waterfront, limestone, [11, 4, 11], [0, 85, -5])
  column(waterfront, lamp, 0.1, 0.13, 13, [0, 93, -5], 8)
  for (let x = -420; x <= 420; x += 7) {
    column(waterfront, blocks, 0.095, 0.13, 4, [x, 7, 39], 6)
    oval(waterfront, lamp, [0.37, 0.43, 0.38], [x, 9, 39], 8)
    if (Math.abs(x) < 158) glow(waterfront, [x, 9, 39.41], 7, 0xffba5e)
  }
  finish(waterfront)
  scene.add(waterfront)
  const rng = randomSequence(412)
  instances(scene, new T.BoxGeometry(), glass(false), 93, (obj, color) => {
    const x = (rng() - 0.5) * 720
    const h = 8 + Math.min(1, Math.abs(x) * 0.008) * rng() * 107
    obj.position.set(x, h / 2, -468 - rng() * 156)
    obj.scale.set(19 + rng() * 24, h, 26)
    obj.rotation.y = -0.29
    color.setRGB(rng(), rng(), rng())
  })
  const cruise = pudong(scene)
  return {
    scene,
    subject: new T.Vector3(0, 69, -347.97),
    ...water,
    setTime(t: number) {
      water.setTime(t)
      cruise(t)
    },
  }
}

export function manhattan() {
  const scene = new T.Scene()
  skyLight(scene, 0x645078, 0x071431, [-0.6, -0.13, -1], 0x86401d, 0.32)
  const tower = new T.Group()
  tower.position.z = -863
  tower.rotation.y = -0.48
  const ribs = lit(0x5b5361)
  const stone = lit(0xa69c98)
  const white = lit(0xffe6be, 1.14)
  const crown = lit(0xffad49, 1.19)
  const red = lit(0xff2211, 3)
  const spire = lit(0xbde6ff)
  const base = lit(0x292538)
  const dark = facade(18, 40, true)
  for (const [w, d, y, h] of [
    [108, 77, 0, 72],
    [83, 63, 72, 48],
    [66, 51, 120, 145],
    [58, 46, 265, 36],
    [51, 42, 301, 18],
    [40, 34, 319, 13],
    [33, 29, 332, 12],
  ] as const) {
    const wall = y === 120 ? dark : facade(Math.round(w / 3.2), Math.round(h / 3.6), true)
    box(tower, wall, [w, h, d], [0, y + h * 0.5, 0])
    for (const side of [-1, 1]) {
      for (let i = -5; i <= 5; i++)
        box(
          tower,
          y >= 301 ? stone : ribs,
          [0.96, h, 0.75],
          [(i * (w - 0.6)) / 10, y + h * 0.5, d * 0.5 * side],
        )
      for (let i = -4; i <= 4; i++)
        box(
          tower,
          y >= 301 ? stone : ribs,
          [0.76, h, 0.92],
          [side * w * 0.5, y + h * 0.5, (i * (d - 0.6)) / 8],
        )
    }
    box(tower, y < 300 ? stone : white, [w + 1.2, 1, d + 1.2], [0, y + h - 0.55, 0])
    if (y >= 265)
      for (const s of [-1, 1]) {
        for (const t of [-1, 1])
          box(
            tower,
            y >= 319 ? white : crown,
            [2.5, h, 2.5],
            [s * (w - 2) * 0.5, y + h * 0.5, t * (d - 2) * 0.5],
          )
      }
  }
  for (const [y, r, h, material] of [
    [344, 17, 4, base],
    [348, 17, 2, white],
    [350, 12, 5, crown],
    [355, 10, 16, white],
    [371, 7, 6, base],
    [377, 7, 4, crown],
    [381, 3, 21, stone],
    [402, 1.5, 23, spire],
    [425, 0.72, 18, white],
  ] as const) {
    column(tower, material, r * 0.86, r, h, [0, y + h / 2, 0], 16)
  }
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12
    column(tower, crown, 0.44, 0.95, 17, [9.4 * Math.cos(a), 363, 9.4 * Math.sin(a)])
  }
  for (let y = 383; y < 410; y += 4) column(tower, white, 4, 4, 0.8, [0, y, 0])
  for (const y of [379, 417, 443]) {
    oval(tower, red, [1.3, 1, 1.3], [0, y, 0])
    glow(tower, [1.25, y, 2.25], 18, 0xff5242)
  }
  glow(tower, [11, 355, 21], 116, 0xffb358)
  finish(tower)
  scene.add(tower)
  const city = midtown(scene)
  return { scene, subject: new T.Vector3(0, 346, -842), ...city }
}
