import * as T from 'three'
import {
  branch,
  environment,
  instances,
  leafMaterial,
  leafShape,
  mesh,
  paint,
  randomSequence,
  shadowSpot,
  surface,
  tau,
} from '../common'
import { box, column, crossing, daylight, finish, grain, matte, rod } from '../field'
import { contacts, masonry, pane as windowPane } from '../surfaces'

function coach() {
  const car = new T.Group()
  const ivory = grain(0xffe3b5, 3, 0.59)
  const enamel = grain(0x06685f, 1, 1)
  enamel.roughness = 0.33
  enamel.metalness = 0.29
  const paintwork = (enamel.map as T.CanvasTexture).image.getContext('2d')!
  const lacquer = paintwork.createLinearGradient(0, 0, 0, 384)
  lacquer.addColorStop(0, '#092329bb')
  lacquer.addColorStop(0.27, '#66c8b835')
  lacquer.addColorStop(0.54, '#358a8400')
  lacquer.addColorStop(1, '#010c1c99')
  paintwork.fillStyle = lacquer
  paintwork.fillRect(0, 0, 384, 384)
  const metal = matte(0x344448, 0.4)
  const wood = grain(0x783d21, 1.25, 0.3)
  const brass = matte(0xeeba5d, 0.34)
  brass.metalness = 0.57
  const dark = matte(0x1b2530)
  const pane = paint(512, 256, (ctx) => {
    const tint = ctx.createLinearGradient(0, 0, 0, 256)
    tint.addColorStop(0, '#4b7d8d')
    tint.addColorStop(0.65, '#2d4852')
    tint.addColorStop(1, '#12232b')
    ctx.fillStyle = tint
    ctx.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 17; i++) {
      ctx.fillStyle = '#f9d9a320'
      ctx.fillRect(i * 31, 0, 5, 114)
      ctx.fillStyle = '#171c2866'
      ctx.fillRect(i * 31 + 8, 0, 18, 127)
    }
    ctx.fillStyle = '#bed8d528'
    ctx.transform(1, 0, -0.53, 1, 0, 0)
    ctx.fillRect(215, 0, 120, 256)
    ctx.fillRect(355, 0, 34, 256)
  })
  const glass = new T.MeshStandardMaterial({
    map: pane,
    roughness: 0.21,
    metalness: 0.6,
    emissive: 0x04090d,
  })
  box(car, metal, [8.62, 0.32, 1.92], [0, 0.522, 0])
  box(car, enamel, [9.6, 1.05, 2.12], [0, 1.103, 0])
  box(car, ivory, [9.58, 1.47, 2.106], [0, 2.278, 0])
  box(car, metal, [9.83, 0.137, 2.32], [0, 3.017, 0])
  box(car, ivory, [8.38, 0.21, 1.68], [0, 3.16, 0])
  box(car, metal, [8.48, 0.063, 1.77], [0, 3.292, 0])
  const crest = paint(384, 384, (ctx) => {
    ctx.fillStyle = '#ffda85'
    ctx.beginPath()
    ctx.arc(192, 192, 190, 0, tau)
    ctx.fill()
    ctx.fillStyle = '#15544b'
    ctx.beginPath()
    ctx.arc(192, 192, 174, 0, tau)
    ctx.fill()
    ctx.textAlign = 'center'
    ctx.fillStyle = '#ffe7ab'
    ctx.font = 'bold 171px Georgia'
    ctx.fillText('07', 193, 238)
    ctx.font = '38px Georgia'
    ctx.fillText('◆  1928  ◆', 192, 299)
  })
  const badge = new T.MeshStandardMaterial({ map: crest, alphaTest: 0.5 })
  const destination = paint(512, 84, (ctx) => {
    ctx.fillStyle = '#1e2421'
    ctx.fillRect(0, 0, 512, 84)
    ctx.font = 'bold 55px Georgia'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#ffe5a1'
    ctx.fillText('07   CENTRAL', 256, 61)
  })
  const headsign = new T.MeshBasicMaterial({ map: destination })
  const lamp = new T.MeshBasicMaterial({ color: new T.Color(2.13, 1.55, 0.84) })
  for (const s of [-1, 1]) {
    box(car, dark, [8.19, 0.19, 0.025], [0, 3.139, 0.849 * s])
    for (let k = -15; k <= 15; k++)
      box(car, brass, [0.044, 0.148, 0.031], [k * 0.245, 3.154, 0.884 * s])
    box(car, wood, [1.99, 0.31, 0.115], [0, 3.208, 0.98 * s])
    mesh(car, new T.PlaneGeometry(1.91, 0.286), headsign, [0, 3.208, 1.046 * s]).rotation.y =
      s < 0 ? Math.PI : 0
    box(car, metal, [8.29, 0.058, 0.084], [0, 1.625, s * 1.096])
    for (const y of [0.69, 0.758, 1.406, 1.537, 2.837])
      box(car, brass, [9.57, 0.024, 0.018], [0, y, 1.073 * s])
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.944
      box(car, wood, [0.923, 1.112, 0.024], [x, 2.184, s * 1.076])
      box(car, glass, [0.832, 1.023, 0.032], [x, 2.184, s * 1.089])
      box(car, ivory, [0.862, 0.046, 0.029], [x, 2.426, s * 1.108])
      for (const side of [-1, 1]) {
        box(car, wood, [0.028, 1.079, 0.034], [x + side * 0.415, 2.179, s * 1.111])
        for (const y of [0.824, 1.338])
          column(car, brass, 0.015, 0.015, 0.048, [x + side * 0.395, y, 1.097 * s], 6).rotation.x =
            Math.PI / 2
      }
      if (i !== 0) {
        box(car, dark, [0.842, 0.499, 0.026], [x, 1.095, s * 1.072])
        box(car, enamel, [0.808, 0.462, 0.026], [x, 1.095, s * 1.098])
      }
    }
    mesh(car, new T.PlaneGeometry(0.58, 0.58), badge, [0, 1.089, s * 1.103]).rotation.y =
      s < 0 ? Math.PI : 0
    for (const end of [-1, 1]) {
      const x = end * 3.939
      box(car, wood, [1.12, 2.19, 0.052], [x, 1.651, s * 1.084])
      for (const dir of [-1, 1]) {
        const dx = x + dir * 0.257
        box(car, glass, [0.416, 1.029, 0.036], [dx, 2.142, s * 1.121])
        box(car, enamel, [0.412, 0.818, 0.038], [dx, 1.091, s * 1.121])
        column(car, brass, 0.022, 0.022, 0.476, [dx, 0.996, s * 1.166])
        const wheel = column(car, dark, 0.37, 0.37, 0.189, [
          end * 2.67 + dir * 0.457,
          0.382,
          s * 0.847,
        ])
        wheel.rotation.x = Math.PI / 2
        column(car, metal, 0.239, 0.239, 0.043, [
          end * 2.67 + dir * 0.457,
          0.382,
          s * 0.954,
        ]).rotation.x = Math.PI / 2
        column(car, dark, 0.105, 0.105, 0.071, [
          end * 2.67 + dir * 0.457,
          0.382,
          s * 0.993,
        ]).rotation.x = Math.PI / 2
        column(car, brass, 0.054, 0.054, 0.026, [
          end * 2.67 + dir * 0.457,
          0.382,
          s * 1.039,
        ]).rotation.x = Math.PI / 2
        column(car, brass, 0.143, 0.143, 0.097, [end * 4.835, 1.164, dir * 0.779]).rotation.z =
          Math.PI / 2
        column(car, lamp, 0.103, 0.103, 0.101, [end * 4.852, 1.164, dir * 0.779]).rotation.z =
          Math.PI / 2
      }
      box(car, metal, [1.17, 0.095, 0.28], [x, 0.49, s * 1.106])
      box(car, metal, [0.95, 0.157, 0.112], [end * 4.486, 0.512, s * 0.902])
      box(car, glass, [0.052, 1.029, 0.826], [end * 4.806, 2.16, s * 0.455])
      rod(car, metal, [end * 4.855, 1.691, s * 0.819], [end * 4.855, 2.226, s * 0.192], 0.02)
      box(car, wood, [0.042, 1.172, 0.042], [end * 4.818, 2.159, s * 0.916])
      box(car, dark, [1.899, 0.11, 0.093], [end * 2.67, 0.542, s * 1.019])
      for (let j = 0; j < 5; j++)
        box(car, metal, [1.324, 0.023, 0.079], [end * 1.428, 0.196 + 0.042 * j, s * 0.795])
    }
    box(car, metal, [0.192, 0.145, 2.174], [4.789 * s, 0.625, 0])
    box(car, metal, [0.453, 0.161, 1.096], [s * 4.911, 0.582, 0])
    box(car, brass, [0.081, 0.047, 1.968], [s * 4.821, 1.497, 0])
    mesh(car, new T.PlaneGeometry(1.291, 0.211), headsign, [4.815 * s, 2.828, 0]).rotation.y =
      (s * Math.PI) / 2
    rod(car, metal, [-0.78 * s, 3.295, 0], [-1.27 * s, 4.007, 0], 0.045)
    rod(car, metal, [-1.27 * s, 4.007, 0], [0, 4.764, 0], 0.041)
  }
  box(car, metal, [0.65, 0.063, 0.956], [0, 4.772, 0])
  finish(car)
  shadowSpot(car, [0, 0.067, 0], 12.5, 3.54, 0.71)
  shadowSpot(car, [-1.62, 0.064, -0.8], 14.27, 5.18, 0.56)
  contacts(
    car,
    [-3.127, -2.213, 2.213, 3.127].map((x) => [x, 0.062, 0.87]),
    1.22,
    1.237,
    0.97,
  )
  return car
}

export async function tram() {
  const scene = new T.Scene()
  const [road, bark] = await Promise.all([
    surface('clean_asphalt', 11, 6),
    surface('bark_brown_01', 1, 2),
    environment(scene, 'cambridge', 1.59, 69, 1.04),
  ])
  scene.environmentIntensity = 0.42
  const block = new T.Group()
  scene.add(block)
  const iron = matte(0x4b514c, 0.39),
    curb = grain(0xf2d19f, 6, 0.43)
  box(
    block,
    new T.MeshStandardMaterial({
      map: road,
      color: 0xcabfb9,
      bumpMap: road,
      bumpScale: 0.016,
      roughness: 0.64,
    }),
    [110, 0.3, 40],
    [0, -0.15, -12],
  )
  const rail = matte(0xaea798, 0.29)
  const gutter = matte(0x292528)
  for (const z of [-19.96, -18.22, -15.51, -13.77]) {
    box(block, gutter, [100, 0.013, 0.232], [0, 0.005, z])
    box(block, iron, [100, 0.035, 0.118], [0, 0.015, z])
    box(block, rail, [100, 0.012, 0.054], [0, 0.038, z])
  }
  const chalk = grain(0xd9d4c1, 1, 4)
  const scuff = (chalk.map as T.CanvasTexture).image.getContext('2d')!
  const wear = randomSequence(37)
  for (let i = 0; i < 5500; i++) {
    scuff.fillStyle = i % 2 ? '#36343695' : '#7b7e6d8e'
    scuff.fillRect(wear() * 384, wear() * 384, 1 + wear() * 11, wear() * 7)
  }
  for (let i = -11; i < 12; i++)
    box(block, chalk, [0.39, 0.005, 2.8], [i * 0.73 - 0.33, 0.005, -11.45])
  rod(block, iron, [-80, 4.817, -19.104], [80, 4.817, -19.104], 0.014)
  box(block, masonry(0xd9bf99, 20, 1, 5), [110, 0.217, 3.24], [0, 0.109, -23.716])
  const colors = [0xdda377, 0xc9aa8c, 0xe1c69e, 0xb56b45, 0xf5dfb0]
  const glass = windowPane()
  const wood = matte(0x743f26)
  const trunk = new T.MeshStandardMaterial({ map: bark, roughness: 1 })
  const stripe = matte(0x993f35)
  const linen = matte(0xf3d693)
  const shutter = grain(0x365b58, 1, 1)
  const ironwork = matte(0x283638)
  const stone = masonry(0xb89179, 1, 1, 7)
  const lights = new T.MeshBasicMaterial({ color: 0xffe2a4 })
  const lamps = paint(512, 112, (ctx) => {
    ctx.fillStyle = '#253337'
    ctx.fillRect(0, 0, 512, 112)
    ctx.font = 'bold 66px Georgia'
    ctx.fillStyle = '#fbddac'
    ctx.textAlign = 'center'
    ctx.fillText('C A F É', 256, 80)
  })
  const sign = new T.MeshStandardMaterial({ map: lamps })
  for (let j = -3; j <= 3; j++) {
    const x = j * 6.47 + 0.24
    const tint = grain(colors[(j + 5) % 5]!, 3, 2)
    box(block, tint, [6.46, 12, 3.5], [x, 6, -27.26])
    box(block, stone, [6.458, 0.782, 0.242], [x, 0.547, -25.389])
    column(block, iron, 0.045, 0.067, 11.2, [x + 3.072, 5.809, -25.236], 8)
    for (let k = 0; k < 3; k++) {
      const y = 2.059 + 3.53 * k
      for (let w = -1; w <= 1; w++) {
        const dx = x + 1.91 * w
        box(block, curb, [1.49, 2.536, 0.12], [dx, y, -25.44])
        box(block, glass, [1.323, 2.39, 0.13], [dx, y, -25.32])
        box(block, wood, [1.34, 0.091, 0.08], [dx, y + 0.324, -25.224])
        box(block, wood, [0.064, 2.41, 0.08], [dx, y, -25.224])
        box(block, curb, [1.644, 0.127, 0.422], [dx, y - 1.223, -25.144])
        if (k > 0) {
          box(block, curb, [1.615, 0.157, 0.349], [dx, y + 1.244, -25.253])
          if ((k + w + j) % 2) {
            for (const s of [-1, 1]) {
              box(block, shutter, [0.219, 2.285, 0.116], [dx + s * 0.791, y, -25.204])
              for (let l = -4; l <= 4; l++)
                box(
                  block,
                  ironwork,
                  [0.203, 0.033, 0.068],
                  [dx + s * 0.791, y + l * 0.225, -25.143],
                ).rotation.x = 0.7
            }
          }
          box(block, ironwork, [1.53, 0.055, 0.08], [dx, y - 0.497, -24.919])
          box(block, ironwork, [1.53, 0.045, 0.08], [dx, y - 1.084, -24.919])
          for (let l = -5; l <= 5; l++)
            column(block, ironwork, 0.021, 0.026, 0.777, [dx + l * 0.139, y - 0.84, -24.931], 5)
        }
      }
      box(block, curb, [6.469, 0.163, 0.381], [x, y + 1.58, -25.421])
    }
    if (j % 2) {
      mesh(block, new T.PlaneGeometry(2.42, 0.525), sign, [x, 3.36, -24.23])
      box(block, ironwork, [2.526, 0.597, 0.137], [x, 3.353, -24.313])
    }
    for (let i = -7; i <= 7; i++) {
      box(
        block,
        i % 2 ? stripe : linen,
        [0.369, 0.096, 1.551],
        [x + i * 0.368, 3.12, -24.72],
      ).rotation.x = 0.397
      box(block, i % 2 ? stripe : linen, [0.369, 0.264, 0.078], [x + i * 0.368, 2.728, -24.014])
    }
  }
  for (const x of [-16, -6.45, 7.03, 16]) {
    column(block, iron, 0.045, 0.084, 5.91, [x, 2.95, -22.129])
    rod(block, iron, [x, 5.744, -22.12], [x, 4.827, -19.1], 0.021)
    column(block, iron, 0.163, 0.114, 0.953, [x, 0.586, -22.129])
    column(block, iron, 0.073, 0.263, 0.17, [x, 5.866, -22.129])
    column(block, lights, 0.2, 0.124, 0.402, [x, 5.588, -22.129])
  }
  for (const s of [-1, 1]) {
    column(block, trunk, 0.157, 0.24, 3.56, [s * 8.25, 1.78, -21.73])
    for (let i = 0; i < 6; i++) {
      const x = s * 8.25 + (i - 2.5) * 0.662
      branch(
        block,
        [
          [s * 8.25, 2.43, -21.73],
          [(s * 8.25 + x) * 0.5, 3.42, -21.73],
          [x, 4.43 + Math.cos(i) * 0.47, -21.62],
        ],
        0.057,
        trunk,
      )
    }
  }
  finish(block)
  const random = randomSequence(732)
  const leaves = instances(scene, leafShape(), leafMaterial(), 4600, (o, c, i) => {
    const a = i * 2.39
    o.position.set(
      (i % 2 ? -1 : 1) * (6.3 + 3.72 * random()) + 0.53 * Math.sin(a),
      3.75 + random() * 2.37 + 0.41 * Math.sin(a),
      -21.72 + Math.cos(a),
    )
    o.scale.set(0.173, 0.285, 0.143)
    o.rotation.set(Math.cos(i * 2.17), a * 0.395, a)
    c.setHSL(0.16 + 0.096 * random(), 0.57, 0.11 + 0.23 * random())
  })
  leaves.castShadow = leaves.receiveShadow = true
  contacts(
    scene,
    [
      [-8.25, 0.012, -21.73],
      [8.25, 0.012, -21.73],
    ],
    2.99,
    2.44,
    0.74,
  )
  daylight(scene, [0, 1.7, -20], 15, 0.974, 0.854, 0xffe9cb, 3.47, 0.87)
  const body = coach()
  body.position.z = -19.103
  scene.add(body)
  return { scene, ...crossing('tram', body, [0, 1.089, -18], 36) }
}
