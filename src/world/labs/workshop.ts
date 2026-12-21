import * as T from 'three'
import { DIM_INTERIOR_RIG } from './dimInterior'
import { mesh, paint, randomSequence, tau } from '../sets/common'
import { box, column, finish, grain, matte, rod } from '../sets/field'
import { contacts } from '../sets/surfaces'

// Clay bands are painted in height coordinates so they follow the vessel
// rather than the number of vertices along a curved profile.
function vessel(i: number, h: number) {
  const clay = [0xba6238, 0xead3b5, 0x49747a, 0x939c78][i]!
  const radius = 0.073
  const throat = [0.039, 0.034, 0.051, 0.03][i]!
  const neck = [0.815, 0.782, 0.745, 0.823][i]!
  const points = new T.SplineCurve(
    [
      [0.001, 0],
      [0.047, 0],
      [0.056, 0.022],
      [0.056, 0.047],
      [0.061, 0.071],
      [radius, 0.31],
      [radius * 0.99, 0.469],
      [radius * 0.84, 0.617],
      [throat, neck],
      [throat * 0.97, 0.94],
      [throat + 0.004, 0.974],
      [throat + 0.003, 1],
      [throat - 0.004, 1],
      [throat - 0.005, 0.97],
      [throat - 0.006, 0.828],
      [throat - 0.004, 0.79],
    ].map(([r, y]) => new T.Vector2(r!, y! * h)),
  )
  const profile = points.getPoints(72)
  const geometry = new T.LatheGeometry(profile, 80)
  const uv = geometry.getAttribute('uv')
  for (let j = 0; j < uv.count; j++) uv.setY(j, profile[j % profile.length]!.y / h)
  const random = randomSequence(437 + i)
  const glaze = paint(1024, 512, (ctx) => {
    const c = new T.Color(clay)
    const wash = ctx.createLinearGradient(0, 0, 0, 512)
    for (const [stop, strength] of [
      [0, 0.58],
      [0.036, 1.13],
      [0.12, 0.9],
      [0.355, 1.06],
      [0.685, 0.94],
      [0.93, 0.72],
      [1, 0.51],
    ] as const)
      wash.addColorStop(stop, '#' + c.clone().multiplyScalar(strength).getHexString())
    ctx.fillStyle = wash
    ctx.fillRect(0, 0, 1024, 512)
    for (let row = 0; row < 512; row += 2) {
      ctx.fillStyle = 'rgba(65,35,16,' + random() * 0.081 + ')'
      ctx.fillRect(0, row, 1024, 0.6 + random() * 1.63)
    }
    for (let j = 0; j < 17500; j++) {
      ctx.fillStyle = j % 3 ? '#27160736' : '#ffeec043'
      const r = 0.33 + random() ** 6 * 2.65
      ctx.fillRect(random() * 1024, random() * 512, r, r * 0.81)
    }
    const ink = i === 1 ? '#315a66' : i === 3 ? '#4b4837' : '#f7dfb6'
    ctx.fillStyle = ink
    for (const [y, w] of [
      [10, 6],
      [35, 2],
      [244, 2],
      [269, 4],
      [283, 2],
      [310, 2],
      [325, 4],
      [343, 2],
      [465, 3],
    ] as const)
      ctx.fillRect(0, y, 1024, w)
    for (let k = 0; k < 32; k++) {
      const x = k * 32 + 16
      ctx.strokeStyle = ink
      ctx.lineWidth = 2.3
      ctx.beginPath()
      ctx.moveTo(x - 16, 297)
      ctx.quadraticCurveTo(x, 297 + (k % 2 ? 20 : -20), x + 16, 297)
      ctx.stroke()
      ctx.beginPath()
      ctx.ellipse(x, 297 + (k % 2 ? -4 : 4), 3.6, 2.6, 0, 0, tau)
      ctx.fill()
    }
    if (i === 1) {
      for (let k = 0; k <= 8; k++) {
        ctx.save()
        ctx.translate(k * 128, 221)
        ctx.rotate(-0.31)
        ctx.strokeStyle = '#2d525d'
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.bezierCurveTo(32, -52, -16, -64, 8, -114)
        ctx.stroke()
        for (let j = 0; j < 7; j++) {
          ctx.beginPath()
          ctx.ellipse(
            (j % 2 ? -7 : 18) + 6 * Math.sin(j),
            -18 - j * 12,
            5,
            14,
            j % 2 ? -0.92 : 0.83,
            0,
            tau,
          )
          ctx.fill()
        }
        ctx.restore()
      }
    }
  })
  glaze.anisotropy = 4
  glaze.wrapS = T.RepeatWrapping
  return {
    geometry,
    bore: throat - 0.004,
    material: new T.MeshStandardMaterial({
      map: glaze,
      bumpMap: glaze,
      bumpScale: 0.00029,
      roughness: i === 0 ? 0.74 : 0.35,
    }),
  }
}

function walnut() {
  const random = randomSequence(7256)
  const map = paint(1536, 768, (ctx) => {
    const image = ctx.createImageData(1536, 768)
    for (let y = 0; y < 768; y++) {
      const board = Math.floor(y / 96)
      const light = 1 + 0.088 * Math.sin(67 * board)
      for (let x = 0; x < 1536; x++) {
        const t = y + 3.2 * Math.sin(x * 0.009 + y * 0.018) + 7 * Math.sin(y * 0.108 + x * 0.004)
        const figure = 9 * Math.sin(t * 0.83) + 11 * Math.sin(t * 0.187) + 7 * Math.cos(t * 2.68)
        const v =
          light * (159 + figure + random() * 20) * (y % 96 < 1 ? 0.51 : y % 96 < 3 ? 0.84 : 1)
        const n = (y * 1536 + x) * 4
        image.data[n] = v
        image.data[n + 1] = v * 0.661
        image.data[n + 2] = v * 0.424
        image.data[n + 3] = 255
      }
    }
    ctx.putImageData(image, 0, 0)
    for (let j = 0; j < 1700; j++) {
      ctx.fillStyle = j % 2 ? '#431d0d37' : '#fcd39625'
      ctx.fillRect(random() * 1536, random() * 768, random() ** 2 * 84, 0.9)
    }
  })
  map.anisotropy = 8
  return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.003, roughness: 0.57 })
}

function windowLight(evening: boolean) {
  const random = randomSequence(4364)
  const map = paint(512, 840, (ctx) => {
    const sky = ctx.createLinearGradient(0, 0, 0, 840)
    sky.addColorStop(0, evening ? '#1b4263' : '#acdaf1')
    sky.addColorStop(0.58, evening ? '#73879d' : '#f9efde')
    sky.addColorStop(1, evening ? '#172c36' : '#8b9f87')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, 512, 840)
    for (let j = 0; j < 3; j++) {
      ctx.strokeStyle = evening ? '#14283488' : '#6775575c'
      ctx.lineWidth = 9
      ctx.beginPath()
      ctx.moveTo(95 + j * 167, 850)
      ctx.quadraticCurveTo(158 + j * 147, 511, 69 + j * 177, 214)
      ctx.stroke()
    }
    for (let j = 0; j < 900; j++) {
      const x = random() * 512,
        y = 382 + 76 * Math.sin(x * 0.022) + random() * 430
      ctx.fillStyle = evening
        ? ['#183747ac', '#313e43a0', '#7b8d797d'][j % 3]!
        : ['#819e7888', '#cadb99a0', '#f6efc68a'][j % 3]!
      ctx.beginPath()
      ctx.arc(x, y, 2 + random() * 23, 0, tau)
      ctx.fill()
    }
    for (let i = 0; i < 17; i++) {
      ctx.fillStyle = evening ? '#ffbe78c5' : '#fffcdaba'
      ctx.beginPath()
      ctx.arc(random() * 512, 405 + random() * 316, 2 + random() * 10, 0, tau)
      ctx.fill()
    }
  })
  return new T.MeshBasicMaterial({ map, color: new T.Color(evening ? 0.83 : 1.05, 1, 1.03) })
}

export function workshop(stage: T.Group, evening: boolean) {
  const { objects, subjectDistanceM: d, wallDistanceM } = DIM_INTERIOR_RIG
  const wallZ = -wallDistanceM
  const props = new T.Group()
  stage.add(props)
  const wood = walnut()
  const oak = grain(0x754729, 2, 0.72)
  const plaster = grain(evening ? 0x564d42 : 0x766d5c, 4.6, 2.1)
  const soot = matte(0x342821)
  const brass = matte(0xc39453, 0.45)
  const chalk = grain(0xc9b697, 1, 1)
  const jade = grain(0x53736d, 2, 1)
  box(props, plaster, [10, 5, 0.1], [0, 0, wallZ])
  box(props, wood, [3, 0.1, 2], [0, -0.25, -d])
  for (const x of [-1.31, 1.31])
    for (const z of [-0.76, 0.76]) box(props, oak, [0.112, 1.06, 0.112], [x, -0.829, z - d])
  box(props, oak, [9, 0.075, 7], [0, -1.389, -0.36])
  const panel = mesh(props, new T.PlaneGeometry(0.68, 1.65), windowLight(evening), [
    -1.08,
    0.36,
    wallZ + 0.06,
  ])
  panel.castShadow = false
  for (const x of [-1.44, -1.08, -0.72])
    box(props, oak, [x === -1.08 ? 0.029 : 0.059, 1.73, 0.109], [x, 0.36, wallZ + 0.125])
  for (const y of [-0.45, 0.4, 1.19])
    box(props, oak, [0.761, 0.045, 0.118], [-1.08, y, wallZ + 0.122])
  box(props, wood, [0.86, 0.052, 0.331], [-1.08, -0.428, wallZ + 0.218])
  const random = randomSequence(113)
  // Open shelves and a separate shelf of brushes behind the focal plane.
  for (const y of [0.164, 0.645]) {
    box(props, oak, [1.82, 0.054, 0.315], [0.557, y, wallZ + 0.214])
    for (const x of [-0.214, 1.32])
      rod(props, soot, [x, y - 0.223, wallZ + 0.074], [x, y - 0.028, wallZ + 0.34], 0.012)
    for (let k = 0; k < 10; k++) {
      const x = -0.201 + k * 0.169
      const h = 0.086 + random() * 0.127
      const glaze = [soot, jade, chalk, oak][Math.floor(4 * random())]!
      column(props, glaze, 0.043 + random() * 0.027, 0.053, h, [
        x,
        y + 0.028 + h * 0.5,
        wallZ + 0.243,
      ])
      column(props, glaze, 0.054, 0.054, 0.013, [x, y + 0.032 + h, wallZ + 0.243])
      if (k % 3) box(props, chalk, [0.049, 0.031, 0.016], [x, y + 0.032 + h * 0.61, wallZ + 0.3])
    }
  }
  for (const x of [-0.494, 0.796]) {
    const z = -2.426
    column(props, jade, 0.085, 0.071, 0.232, [x, -0.084, z], 28)
    column(props, soot, 0.078, 0.077, 0.007, [x, 0.034, z], 28)
    column(props, brass, 0.086, 0.086, 0.011, [x, 0.035, z], 28)
    for (let j = 0; j < 12; j++) {
      const dx = random() - 0.5
      const a = x + 0.209 * dx,
        b = 0.141 + random() * 0.207,
        c = z + (random() - 0.5) * 0.109
      rod(props, j % 2 ? oak : chalk, [x + 0.061 * dx, 0.032, z], [a, b, c], 0.006)
      rod(props, brass, [a, b, c], [a + 0.016 * dx, b + 0.025, c], 0.008)
      rod(props, soot, [a + 0.016 * dx, b + 0.025, c], [a + 0.034 * dx, b + 0.058, c], 0.009)
    }
  }
  // Window-side modelling boards. Keep the centre uncluttered for spot metering.
  for (let i = 0; i < 3; i++) {
    const x = 0.43 + i * 0.026,
      y = -0.178 + i * 0.034
    box(props, oak, [0.36, 0.032, 0.26], [x, y, -2.11]).rotation.y = i * 0.099
    box(props, chalk, [0.337, 0.019, 0.245], [x, y + 0.003, -2.09]).rotation.y = i * 0.099
  }
  for (let i = 0; i < 3; i++) {
    const y = -0.174 + i * 0.031
    column(props, chalk, 0.123, 0.097, 0.045, [-0.624, y, -1.93], 40)
    column(props, oak, 0.113, 0.112, 0.008, [-0.624, y + 0.024, -1.93], 40)
  }
  for (const [i, [x, h]] of objects.entries()) {
    const vase = vessel(i, h)
    mesh(props, vase.geometry, vase.material, [x + 0.05, -0.2, -d - 0.04])
    column(props, soot, vase.bore, vase.bore, 0.003, [x + 0.05, -0.2 + h * 0.796, -d - 0.04], 32)
  }
  finish(props)
  const anchors: [number, number, number][] = objects.map(([x]) => [x + 0.05, -0.1997, -d - 0.04])
  contacts(stage, anchors, 0.236, 0.207, 0.79)
  contacts(
    stage,
    anchors.map(([x, y, z]) => [x + 0.057, y, z - 0.037]),
    0.399,
    0.214,
    0.434,
  )
  contacts(
    stage,
    [
      [-0.494, -0.19965, -2.426],
      [0.796, -0.19965, -2.426],
      [0.43, -0.19965, -2.11],
      [-0.624, -0.19965, -1.93],
    ],
    0.565,
    0.353,
    0.71,
  )
}
