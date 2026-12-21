import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { World } from '../../types'
import {
  environment,
  instances,
  mesh,
  model,
  paint,
  randomSequence,
  shadowSpot,
  sun,
  surface,
  tau,
} from '../common'

const top = 0.818
const centre = -0.589

function rosetta() {
  const random = randomSequence(1978)
  return paint(768, 768, (ctx) => {
    ctx.translate(384, 384)
    const crema = ctx.createRadialGradient(-40, 36, 0, 0, 0, 382)
    crema.addColorStop(0, '#ddb17a')
    crema.addColorStop(0.66, '#b46632')
    crema.addColorStop(0.91, '#995126')
    crema.addColorStop(0.985, '#d99453')
    crema.addColorStop(1, '#57210f')
    ctx.fillStyle = crema
    ctx.fillRect(-384, -384, 768, 768)
    ctx.rotate(-0.56)
    // Nested crescent pours and a thin pull-through form a milk-foam rosetta.
    for (let row = 0; row < 9; row++) {
      const t = row / 9
      const y = 219 - 40 * row
      const w = (1 - t ** 2) * 242 + 12
      const h = w * 0.58
      for (const sign of [-1, 1]) {
        ctx.save()
        ctx.scale(sign, 1)
        ctx.translate(0, y)
        ctx.beginPath()
        ctx.moveTo(0, 12)
        ctx.bezierCurveTo(w * 0.53, 3, w * 1.08, -h * 0.73, w * 0.96, -h - 20)
        ctx.bezierCurveTo(w * 0.85, -h * 0.83, w * 0.54, -39, 0, -12)
        ctx.closePath()
        ctx.fillStyle = row % 2 === 0 ? '#fff4d4' : '#ffedca'
        ctx.fill()
        ctx.restore()
      }
    }
    ctx.beginPath()
    ctx.moveTo(0, 272)
    ctx.bezierCurveTo(-9, 90, -8, -93, -41, -153)
    ctx.bezierCurveTo(-108, -249, -34, -270, 0, -207)
    ctx.bezierCurveTo(34, -270, 108, -249, 41, -153)
    ctx.bezierCurveTo(8, -93, 9, 90, 0, 272)
    ctx.fillStyle = '#fff7df'
    ctx.fill()
    for (let i = 0; i < 5200; i++) {
      const angle = tau * random()
      const radius = 377 * (1 - random() ** 3)
      ctx.fillStyle = random() > 0.46 ? '#ffebc230' : '#6e2b1626'
      ctx.beginPath()
      ctx.arc(Math.cos(angle) * radius, Math.sin(angle) * radius, 0.3 + random() ** 4 * 3, 0, tau)
      ctx.fill()
    }
  })
}

/** Profiles are measured in millimetres, moving from the foot to the inner lip. */
function ceramic(profile: [number, number][]) {
  return new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r / 1000, y / 1000)),
    96,
  )
}

function service(scene: T.Scene) {
  const cup = new T.Group()
  cup.position.set(-0.049, top, centre)
  scene.add(cup)
  const ivory = new T.MeshStandardMaterial({ color: 0xf3e9d7, roughness: 0.22 })
  const glaze = new T.MeshStandardMaterial({ color: 0x296968, roughness: 0.26 })
  const gilt = new T.MeshStandardMaterial({ color: 0xffc078, roughness: 0.28, metalness: 0.9 })
  const dish = ceramic([
    [0, 2],
    [38, 2],
    [41, 0],
    [44, 0],
    [45, 2],
    [62, 3],
    [83, 10],
    [88, 12],
    [89, 13],
    [88, 15],
    [84, 15],
    [62, 8],
    [40, 6],
    [36, 7],
    [32, 6],
    [0, 6],
  ])
  mesh(cup, dish, ivory, [0, 0, 0])
  mesh(
    cup,
    ceramic([
      [0, 8],
      [24, 8],
      [24, 6],
      [29, 6],
      [32, 9],
      [32, 13],
      [38, 18],
      [46, 27],
      [50, 35],
      [54, 47],
      [57, 67],
      [58, 86],
      [57, 90],
      [55, 91],
      [53, 90],
      [52, 87],
      [51, 66],
      [48, 47],
      [40, 29],
      [29, 19],
      [0, 19],
    ]),
    glaze,
    [0, 0, 0],
  )
  const points: [number, number][] = [
    [55, 75],
    [70, 79],
    [83, 77],
    [87, 68],
    [84, 56],
    [73, 46],
    [51, 36],
  ]
  const grip = new T.CatmullRomCurve3(points.map(([x, y]) => new T.Vector3(x / 1000, y / 1000, 0)))
  mesh(cup, new T.TubeGeometry(grip, 28, 0.005, 12, false), glaze, [0, 0, 0]).rotation.y = -0.24
  mesh(cup, new T.TorusGeometry(0.0555, 0.00075, 8, 90), gilt, [0, 0.091, 0]).rotation.x =
    Math.PI / 2
  mesh(cup, new T.TorusGeometry(0.086, 0.0006, 8, 90), gilt, [0, 0.015, 0]).rotation.x = Math.PI / 2
  const latte = new T.MeshStandardMaterial({ map: rosetta(), roughness: 0.45 })
  mesh(cup, new T.CircleGeometry(0.0525, 96), latte, [0, 0.087, 0]).rotation.x = -Math.PI / 2
  shadowSpot(cup, [0, 0.0075, 0], 0.125, 0.125, 0.41)
  shadowSpot(cup, [0, 0.0005, 0], 0.21, 0.21, 0.47)
  const plate = mesh(scene, dish, ivory, [0.099, top, -0.739])
  plate.scale.set(1.24, 1.1, 1.24)
  mesh(scene, new T.TorusGeometry(0.106, 0.0007, 8, 90), gilt, [
    0.099,
    top + 0.0165,
    -0.739,
  ]).rotation.x = Math.PI / 2
  shadowSpot(scene, [0.099, top + 0.0005, -0.739], 0.25, 0.25, 0.42)
  shadowSpot(scene, [0.099, top + 0.008, -0.739], 0.2, 0.092, 0.52).rotation.z = -0.36
}

function napkin(scene: T.Scene) {
  const cloth = paint(512, 512, (ctx) => {
    ctx.fillStyle = '#dcdbcc'
    ctx.fillRect(0, 0, 512, 512)
    ctx.fillStyle = '#436266'
    for (const x of [28, 40, 69]) ctx.fillRect(x, 0, x === 40 ? 22 : 5, 512)
    for (let i = 0; i < 512; i += 3) {
      ctx.fillStyle = '#74130024'
      ctx.fillRect(i, 0, 1, 512)
      ctx.fillStyle = '#ffffff64'
      ctx.fillRect(0, i, 512, 1)
    }
  })
  const linen = new T.MeshStandardMaterial({
    map: cloth,
    roughness: 0.94,
    bumpMap: cloth,
    bumpScale: 0.0007,
  })
  const fold = new T.Group()
  fold.position.set(0.153, top + 0.002, -0.538)
  fold.rotation.y = -0.55
  scene.add(fold)
  const fabric = new RoundedBoxGeometry(0.153, 0.004, 0.195, 2, 0.002)
  mesh(fold, fabric, linen, [0, 0, 0])
  mesh(fold, fabric, linen, [-0.003, 0.004, 0]).rotation.y = -0.08
  shadowSpot(fold, [0, -0.0015, 0], 0.24, 0.32, 0.32)
  const brass = new T.MeshStandardMaterial({
    color: 0xf6c271,
    metalness: 0.86,
    roughness: 0.23,
    side: T.DoubleSide,
  })
  const handle = new T.CatmullRomCurve3([
    new T.Vector3(0, 0.013, -0.04),
    new T.Vector3(0, 0.018, 0.015),
    new T.Vector3(0, 0.009, 0.062),
  ])
  mesh(fold, new T.TubeGeometry(handle, 18, 0.002, 12, false), brass, [-0.021, 0, 0]).scale.x = 2
  mesh(
    fold,
    new T.SphereGeometry(1, 36, 12, 0, tau, Math.PI / 2, Math.PI / 2),
    brass,
    [-0.021, 0.014, -0.058],
  ).scale.set(0.014, 0.007, 0.021)
  mesh(fold, new T.SphereGeometry(1, 18, 10), brass, [-0.021, 0.009, 0.063]).scale.set(
    0.006,
    0.002,
    0.019,
  )
}

function tableDetails(scene: T.Scene) {
  const random = randomSequence(871)
  const leather = new T.MeshStandardMaterial({ color: 0x374a40, roughness: 0.62 })
  const paper = new T.MeshStandardMaterial({ color: 0xe3ca98, roughness: 0.97 })
  const notebook = new T.Group()
  notebook.position.set(-0.183, top, -0.824)
  notebook.rotation.y = 0.33
  scene.add(notebook)
  const cover = new RoundedBoxGeometry(0.139, 0.003, 0.195, 2, 0.0015)
  for (const y of [0.0015, 0.022]) mesh(notebook, cover, leather, [0, y, 0])
  mesh(notebook, new T.BoxGeometry(0.135, 0.018, 0.19), paper, [0, 0.012, 0])
  const binding = new T.MeshStandardMaterial({ color: 0x1a2322, roughness: 0.94 })
  mesh(notebook, new T.BoxGeometry(0.006, 0.025, 0.196), binding, [0.048, 0.012, 0])
  const pencil = new T.MeshStandardMaterial({ color: 0x9a3825 })
  mesh(
    notebook,
    new T.CylinderGeometry(0.004, 0.004, 0.147, 6),
    pencil,
    [-0.012, 0.0275, 0],
  ).rotation.x = Math.PI / 2
  mesh(notebook, new T.ConeGeometry(0.004, 0.015, 6), paper, [-0.012, 0.0275, 0.081]).rotation.x =
    Math.PI / 2
  mesh(notebook, new T.ConeGeometry(0.001, 0.003, 6), leather, [-0.012, 0.0275, 0.089]).rotation.x =
    Math.PI / 2
  // Crumbs at different depths make the thin focus plane legible.
  instances(
    scene,
    new T.IcosahedronGeometry(1, 0),
    new T.MeshStandardMaterial(),
    46,
    (obj, color) => {
      const a = random() * tau
      const r = 0.039 + random() * 0.037
      obj.position.set(
        0.099 + Math.cos(a) * r,
        top + 0.0075 + Math.max(0, r - 0.049) * 0.12,
        -0.739 + Math.sin(a) * r,
      )
      obj.scale.set(0.0003 + random() * 0.002, 0.0008, 0.0003 + random() * 0.001)
      obj.rotation.y = random() * tau
      color.setHex(random() > 0.34 ? 0x955223 : 0xe5933c)
    },
  )
}

export async function coffee(): Promise<World> {
  const scene = new T.Scene()
  const [pastry, wood] = await Promise.all([
    model('croissant', 0.173, 'x'),
    surface('wood_table', 2.4, 2.45),
    environment(scene, 'lebombo', 2.21, 16, 0.54),
  ])
  scene.environmentIntensity = 0.76
  scene.add(new T.HemisphereLight(0xfff1dd, 0x8a573a, 1.18))
  sun(scene, [0, top, centre], [-1.4, 1.2, -0.83], 0.61, 0xffedd6, 3.2)
  const table = new T.MeshStandardMaterial({
    map: wood,
    bumpMap: wood,
    bumpScale: 0.00035,
    roughness: 0.66,
    color: 0xb78e72,
  })
  mesh(scene, new T.BoxGeometry(1.58, 0.058, 1.58), table, [0, top - 0.029, -0.875])
  for (const x of [-0.7, 0.7])
    for (const z of [-0.16, -1.09]) {
      mesh(scene, new T.BoxGeometry(0.075, top - 0.058, 0.075), table, [x, (top - 0.058) / 2, z])
    }
  service(scene)
  napkin(scene)
  tableDetails(scene)
  pastry.position.set(0.099, top + 0.008, -0.739)
  pastry.rotation.y = -0.36
  scene.add(pastry)
  return { scene, subject: new T.Vector3(-0.049, top + 0.087, centre) }
}
