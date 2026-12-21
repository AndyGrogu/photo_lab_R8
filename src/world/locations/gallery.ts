import * as T from 'three'
import { plinth as plinthMark } from '../../portrait/scene/alignment'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { mesh, paint, randomSequence, shadowSpot, tau, type XYZ } from '../sets/common'
import { box, column, finish, grain, matte, rod } from '../sets/field'
import { masonry } from '../sets/surfaces'
import { accent, light, panel, paving, plane, wallLight } from './stage'

const labels = {
  blue: '01    Side Light',
  copper: '02    Interval',
  dusk: '03    Dusk',
  tide: '04    Tide',
}
type Study = keyof typeof labels

/** The dry edges of each acrylic study reveal warm ground between strokes. */
function acrylic(work: Study) {
  const rng = randomSequence(work === 'blue' ? 6482 : 43)
  const map = paint(768, 960, (c) => {
    c.fillStyle = work === 'copper' ? '#1f4c56' : '#e9e0cc'
    c.fillRect(0, 0, 768, 960)
    const swath = (
      x: number,
      y: number,
      radius: number,
      a: number,
      b: number,
      width: number,
      color: string,
    ) => {
      for (let j = 0; j < 190; j++) {
        const r = radius + width * (rng() - 0.5)
        c.globalAlpha = 0.13 + rng() * 0.76
        c.lineWidth = 0.73 + width * rng() * 0.064
        c.beginPath()
        c.strokeStyle = color
        c.arc(x, y, r, a + 0.19 * rng() - 0.02, b - 0.26 * rng() + 0.05)
        c.stroke()
      }
    }
    if (work === 'blue') {
      c.fillStyle = '#e97142'
      c.beginPath()
      c.arc(579, 219, 109, 0, tau)
      c.fill()
      swath(515, 361, 378, 1.11, 4.74, 164, '#11235f')
      swath(618, 485, 431, 1.78, 4.62, 144, '#1246aa')
      swath(126, 938, 531, -2, 0.24, 146, '#173fa5')
      swath(55, 913, 430, -1.3, 0.17, 82, '#151c45')
      swath(376, 424, 337, 0.37, 2.64, 14, '#d5975e')
      swath(552, 404, 364, 2.35, 4.28, 7, '#f4e9d4')
    } else if (work === 'copper') {
      c.fillStyle = '#ecac67'
      c.fillRect(247, 289, 442, 475)
      swath(444, 490, 329, -1.4, 4.08, 119, '#c45435')
      swath(461, 494, 292, 1.29, 5.19, 62, '#f3dec0')
    } else if (work === 'dusk') {
      c.fillStyle = '#6e3241'
      c.fillRect(0, 197, 574, 581)
      swath(542, 431, 383, -1.1, 2.9, 198, '#df7547')
      swath(566, 520, 252, 0.32, 3.61, 46, '#eec263')
    } else {
      c.fillStyle = '#284f5f'
      c.fillRect(0, 0, 768, 566)
      swath(269, 188, 462, 0.34, 2.94, 152, '#419396')
      swath(138, 498, 479, 5.21, 7.04, 34, '#f4e9d4')
    }
    c.globalAlpha = 1
    for (let i = 0; i < 960; i += 3) {
      c.fillStyle = i % 2 ? '#fffaf10d' : '#2520260c'
      c.fillRect(0, i, 768, 1)
      c.fillRect(i, 0, 1, 960)
    }
    for (let i = 0; i < 27000; i++) {
      c.fillStyle = i % 3 ? '#efeadc17' : '#100c211c'
      c.fillRect(768 * rng(), 960 * rng(), 1, 1 + 2 * rng())
    }
  })
  return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.002 })
}

function galleryWall(
  scene: T.Scene,
  x: number,
  z: number,
  bearing: number,
  width: number,
  work: Study,
) {
  const large = work === 'blue' || work === 'tide'
  const wall = new T.Group()
  wall.position.set(x, 0, z)
  wall.rotation.y = bearing
  scene.add(wall)
  const plaster = wallLight(0xe8e8e8, 0xbebbb5, 0xb4b9c8)
  const light = (plaster.map as T.CanvasTexture<HTMLCanvasElement>).image.getContext('2d')!
  const xLight = large ? 330 : 180
  const grad = light.createRadialGradient(xLight, 141, 30, xLight, 141, 370)
  grad.addColorStop(0, '#fffbee22')
  grad.addColorStop(0.52, '#332f2909')
  grad.addColorStop(1, '#10162835')
  light.fillStyle = grad
  light.fillRect(0, 0, 512, 512)
  const edge = matte(0x655b54)
  box(wall, plaster, [width, 4.21, 0.29], [0, 2.105, -0.145])
  box(wall, edge, [width, 0.021, 0.018], [0, 0.011, 0.002])
  const size = large ? 1.62 : 1.29
  const h = size * 1.25
  const offset = large ? 0.87 : -0.86
  box(wall, matte(0xd2c4b0), [size + 0.09, h + 0.09, 0.015], [offset, 1.69, 0.009])
  box(wall, edge, [size + 0.046, h + 0.046, 0.084], [offset, 1.707, 0.044])
  box(wall, matte(0xcebfa6), [size + 0.012, h + 0.012, 0.086], [offset, 1.707, 0.047])
  panel(wall, acrylic(work), size, h, [offset, 1.707, 0.091])
  const label = paint(376, 239, (c) => {
    c.fillStyle = '#f7f4ea'
    c.fillRect(0, 0, 376, 239)
    c.fillStyle = '#353539'
    c.font = 'bold 35px Georgia'
    c.fillText(labels[work], 20, 50)
    c.font = '20px Arial'
    c.fillText('Pigment on linen', 20, 91)
    c.fillText(large ? '162 x 203 cm' : '129 x 161 cm', 20, 122)
    c.fillRect(20, 146, 155, 2)
    c.fillText('OPEN STUDIO      798', 20, 208)
  })
  const at = offset + (large ? 1 : -1) * (size * 0.5 + 0.244)
  box(wall, edge, [0.197, 0.126, 0.018], [at, 1.192, 0.01])
  panel(wall, new T.MeshStandardMaterial({ map: label }), 0.194, 0.123, [at, 1.195, 0.022])
  finish(wall)
  shadowSpot(wall, [0, 0.002, 0], width * 1.4, 1.05, 0.53)
}

/** An elliptical steel ribbon makes one complete twist as it sweeps
 * upwards. The real centre opening can be used for a frame within a frame. */
function ribbon(scene: T.Scene) {
  const stand = new T.Group()
  scene.add(stand)
  stand.position.set(...plinthMark)
  stand.rotation.y = -0.22
  const plinth = grain(0xeae9e5, 2.26, 1.69)
  const base = matte(0x535150)
  box(stand, base, [1.24, 0.068, 0.76], [0, 0.034, 0])
  box(stand, plinth, [1.42, 0.256, 0.88], [0, 0.186, 0])
  box(stand, base, [0.63, 0.033, 0.4], [0.08, 0.331, 0.03])
  finish(stand)
  shadowSpot(stand, [0, 0.002, 0], 2.83, 1.94, 0.68)
  const orange = matte(0xdf3e1c, 0.29)
  orange.metalness = 0.09
  const metal = new ParametricGeometry(
    (u, v, p) => {
      const a = u * tau,
        b = v * tau,
        turn = a + 0.96 + 0.25 * Math.sin(3 * a),
        ca = Math.cos(a),
        sa = Math.sin(a),
        // The upper steel edge turns into profile above the subject's hair.
        taper = 1 - 0.59 * Math.max(0, sa) ** 2,
        dx = 0.208 * taper * Math.cos(b),
        dy = 0.072 * taper * Math.sin(b),
        offset = dx * Math.cos(turn) - dy * Math.sin(turn),
        corrugation = dx * Math.sin(turn) + dy * Math.cos(turn)
      p.set(
        0.658 * ca + 0.08 * Math.sin(2 * a) + ca * offset,
        0.619 * sa + 0.065 * ca + sa * offset,
        0.144 * Math.sin(2 * a - 0.6) + corrugation,
      )
    },
    136,
    20,
  )
  metal.computeBoundingBox()
  const ring = mesh(stand, metal, orange, [0, 0.344 - metal.boundingBox!.min.y, 0.02])
  ring.name = 'Vermilion • folded steel'
  ring.material.side = T.DoubleSide
  shadowSpot(stand, [0.07, 0.315, 0.08], 1.33, 0.64, 0.31)
}

function ceiling(scene: T.Scene) {
  const rafters = new T.Group()
  scene.add(rafters)
  const iron = matte(0x554e49)
  const concrete = grain(0xe7e4db, 3, 1)
  const slate = matte(0x262527)
  const opal = new T.MeshBasicMaterial({ color: new T.Color(2.09, 2.21, 2.45) })
  const bulb = new T.MeshBasicMaterial({ color: new T.Color(4, 3.34, 2.37) })
  for (let i = 0; i < 7; i++) {
    const p = -15 + i * 4.6
    box(rafters, concrete, [4.11, 0.17, 37], [p, 6.92, -5.1]).rotation.z = 0.299
    box(rafters, opal, [0.124, 1.23, 37], [p + 2.275, 6.93, -5.1])
    box(rafters, iron, [0.19, 0.2, 37], [p - 2.03, 6.24, -5.1])
    for (let j = 0; j < 8; j++) {
      const z = -19 + j * 4.1
      box(rafters, iron, [0.114, 1.35, 0.071], [p + 2.198, 6.87, z])
      box(rafters, iron, [4.5, 0.1, 0.082], [p, 5.49, z])
      for (let k = 0; k < 4; k++) {
        const x = p - 2.21 + 1.11 * k
        const origin: XYZ = [x, 5.48 + (k % 2) * 0.8, z]
        rod(rafters, iron, origin, [x + 1.11, 5.48 + ((k + 1) % 2) * 0.8, z], 0.034, 5)
      }
    }
  }
  for (const z of [-4.7, -8.8, -11.9]) {
    box(rafters, slate, [16, 0.067, 0.088], [0, 4.69, z])
    for (let i = -3; i <= 3; i++) {
      const x = i * 2.51
      column(rafters, slate, 0.01, 0.01, 0.85, [x, 5.115, z], 5)
      column(rafters, slate, 0.055, 0.055, 0.17, [x, 4.598, z], 10)
      column(rafters, slate, 0.09, 0.109, 0.31, [x, 4.41, z - 0.052], 16).rotation.x = 0.52
      column(rafters, bulb, 0.096, 0.097, 0.012, [x, 4.271, z - 0.136], 16).rotation.x = 0.52
    }
  }
  finish(rafters)
  for (const child of rafters.children) child.castShadow = false
}

/** A second bay in the old factory. The slats and hanging mobile overlap
 * differently at each bearing, leaving a clear passage down the centre. */
function southHall(scene: T.Scene) {
  const bay = new T.Group()
  scene.add(bay)
  const brick = masonry(0xb17754, 9, 3, 14)
  const iron = matte(0x363d40)
  const ochre = matte(0xefad38)
  const blue = matte(0x1a5465)
  const rust = matte(0xb83622)
  const paper = matte(0xf1e8d4)
  box(bay, brick, [22, 6.33, 0.32], [0, 3.165, 7.91])
  for (let i = -4; i <= 4; i++) {
    const x = 2.35 * i
    box(bay, iron, [0.22, 6.32, 0.21], [x, 3.16, 7.67])
    box(bay, iron, [0.34, 0.41, 0.35], [x, 0.2, 7.67])
  }
  box(bay, iron, [21.3, 0.19, 0.36], [0, 4.48, 7.66])
  const daylight = new T.MeshBasicMaterial({ color: 0xc7d8d9 })
  for (let i = -4; i < 4; i++) {
    const x = (i + 0.5) * 2.35
    box(bay, daylight, [2.18, 1.21, 0.105], [x, 5.34, 7.66])
    box(bay, iron, [2.19, 0.035, 0.128], [x, 5.34, 7.62])
    for (const shift of [-0.69, -0.23, 0.23, 0.69])
      box(bay, iron, [0.031, 1.215, 0.13], [x + shift, 5.34, 7.62])
  }
  // Each panel is a separate powder-coated fin.
  for (let i = 0; i < 22; i++) {
    const t = i / 21
    const h = 1.43 + 2.64 * (0.5 + 0.5 * Math.cos(5.88 * t + 0.43))
    const z = 6.31 + 0.53 * Math.sin(t * 7.84)
    box(
      bay,
      t < 0.25 ? rust : t < 0.71 ? ochre : paper,
      [0.14, h, 0.53],
      [-6.12 + t * 6.2, h * 0.5, z],
    ).rotation.y = 0.42 + t * 0.97
  }
  box(bay, paper, [3.6, 0.157, 1.78], [4.35, 0.092, 5.88])
  for (let i = 0; i < 7; i++) {
    const x = 3.18 + i * 0.385
    const z = 5.97 + Math.sin(i * 1.6) * 0.43
    const y = 0.83 + Math.sin(i * 0.77) * 0.59 + i * 0.317
    rod(bay, iron, [x, y, z], [x, 5.49, z], 0.007, 5)
    const disk = column(
      bay,
      i % 3 === 1 ? paper : i % 3 === 0 ? blue : rust,
      0.583,
      0.583,
      0.056,
      [x, y, z],
      42,
    )
    disk.rotation.set(Math.PI / 2 + 0.28 * Math.cos(i * 0.76), 0, i * 0.68, 'ZXY')
  }
  const title = paint(768, 512, (c) => {
    c.fillStyle = '#e8e1d4'
    c.fillRect(0, 0, 768, 512)
    c.fillStyle = '#1d424d'
    c.font = 'bold 221px Georgia'
    c.fillText('798', 42, 274)
    c.fillRect(54, 312, 655, 7)
    c.font = '40px Georgia'
    c.fillText('SOUTH HALL    /    动 态 装 置', 54, 396)
    c.fillStyle = '#c44726'
    c.beginPath()
    c.arc(610, 171, 86, 0, tau)
    c.fill()
  })
  panel(bay, new T.MeshStandardMaterial({ map: title }), 2.92, 1.95, [1.32, 2.12, 7.36], Math.PI)
  finish(bay)
  shadowSpot(scene, [-3.215, 0.002, 6.7], 8.16, 2.71, 0.56)
  shadowSpot(scene, [4.35, 0.002, 5.83], 5.1, 2.68, 0.57)
}

export function gallery(scene: T.Scene) {
  scene.background = new T.Color(0xeaeae3)
  scene.fog = new T.FogExp2(0xd1cfc8, 0.013)
  light(scene, [-4, 6.9, 3.2], 0xfffbf6, 2.15, 0xf5f8ff, 0xf5eee3, 1.54)
  accent(scene, [3.6, 3, -1.9], 0xe5efff, 1.32)
  accent(scene, [1, 1.2, 5.1], 0xfff6ee, 0.83)
  const terrazzo = paving(0xb0aeab, 21, 20, 0.58)
  plane(scene, terrazzo, 28, 27, [0, 0, -4.5])
  galleryWall(scene, -2.71, -8.47, 0.32, 4.34, 'blue')
  galleryWall(scene, 6.23, -10.7, -0.46, 5.18, 'copper')
  ribbon(scene)
  const windowLight = paint(512, 512, (c) => {
    c.translate(270, 248)
    c.rotate(0.313)
    c.filter = 'blur(4px)'
    c.fillStyle = '#f9fbff'
    c.beginPath()
    for (let j = -4; j < 4; j++) {
      const x = 66 * j
      for (let k = -2; k <= 1; k++) c.rect(x, k * 112, 51, 104)
    }
    c.fill()
    c.filter = 'none'
    c.resetTransform()
    const g = c.createRadialGradient(260, 241, 36, 256, 256, 237)
    g.addColorStop(0, '#00000000')
    g.addColorStop(1, '#000000ff')
    c.globalCompositeOperation = 'destination-out'
    c.fillStyle = g
    c.fillRect(0, 0, 512, 512)
  })
  const streaks = new T.MeshBasicMaterial({
    map: windowLight,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity: 0.23,
  })
  const reflection = plane(scene, streaks, 14, 6.3, [-2, 0.002, -5.75])
  reflection.raycast = () => {}
  const stripe = panel(scene, streaks, 11, 3, [0.85, 1.56, -15.51])
  stripe.raycast = () => {}
  const backdrop = new T.Group()
  scene.add(backdrop)
  const plaster = wallLight(0xbabbbc, 0x80786d, 0x95959c)
  const trim = matte(0x827971)
  const brick = masonry(0xbf8866, 4, 2.34, 11)
  const window = new T.MeshBasicMaterial({ color: new T.Color(0.76, 0.876, 0.931) })
  box(backdrop, plaster, [23, 6.29, 0.34], [0, 3.144, -15.7])
  for (const side of [-1, 1]) {
    box(backdrop, plaster, [0.22, 6.3, 24], [side * 11, 3.15, -4])
    for (let k = -3; k < 4; k++) {
      const z = -1.44 + k * 3.57
      box(backdrop, brick, [0.55, 6.3, 0.62], [side * 8.34, 3.15, z])
      box(backdrop, window, [0.142, 4.92, 3.17], [side * 8.39, 3.37, z - 1.78])
      for (let j = 0; j < 4; j++)
        box(backdrop, trim, [0.118, 4.96, 0.044], [side * 8.28, 3.37, z - 0.28 - j * 0.915])
      for (let j = 0; j < 7; j++)
        box(backdrop, trim, [0.096, 0.034, 3.17], [side * 8.28, 0.957 + j * 0.8, z - 1.78])
    }
  }
  const label = paint(1024, 512, (c) => {
    c.fillStyle = '#4c5150'
    c.font = 'bold 328px Georgia'
    c.textAlign = 'left'
    c.fillText('798', 25, 343)
    c.fillRect(35, 378, 850, 6)
    c.font = '46px Georgia'
    c.fillText('NORTH  HALL     /     空 间', 35, 441)
    c.fillStyle = '#d75937'
    c.fillRect(645, 121, 119, 119)
  })
  const wallInk = new T.MeshStandardMaterial({ map: label, alphaTest: 0.43 })
  const lettering = panel(backdrop, wallInk, 2.67, 1.34, [7.54, 2.18, -15.49])
  lettering.castShadow = false
  galleryWall(scene, -6.8, -4.68, 1.21, 4.78, 'dusk')
  galleryWall(scene, 6.83, -4.29, -1.38, 4.35, 'tide')
  finish(backdrop)
  for (const child of backdrop.children) child.castShadow = false
  ceiling(scene)
  southHall(scene)
}
