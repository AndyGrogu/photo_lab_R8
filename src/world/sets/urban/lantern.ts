import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { branch, instances, mesh, paint, randomSequence, tau, type XYZ } from '../common'
import { box, column, finish, glow, grain, matte } from '../field'
import { contacts } from '../surfaces'

function paper(red: boolean, character: string) {
  const random = randomSequence(1215)
  const map = paint(1024, 512, (ctx) => {
    const glow = ctx.createLinearGradient(0, 0, 0, 512)
    glow.addColorStop(0, red ? '#701009' : '#a5490f')
    glow.addColorStop(0.23, red ? '#f32f13' : '#ffb044')
    glow.addColorStop(0.52, red ? '#ff742b' : '#feedb9')
    glow.addColorStop(0.78, red ? '#e83216' : '#ffa630')
    glow.addColorStop(1, red ? '#740c09' : '#962708')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, 1024, 512)
    for (let i = 0; i < 21000; i++) {
      ctx.fillStyle = i % 2 ? '#7e170845' : '#fbe8bc51'
      ctx.fillRect(random() * 1024, random() * 512, random() * 3, 1)
    }
    for (let x = 0; x < 1024; x += 32) {
      ctx.fillStyle = '#8810055a'
      ctx.fillRect(x, 0, 2, 512)
      ctx.fillStyle = '#ffe5b94f'
      ctx.fillRect(x + 2, 0, 1, 512)
    }
    ctx.font = 'bold 204px KaiTi, "Microsoft YaHei", serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = ctx.strokeStyle = red ? '#fff0ac' : '#60261c'
    ctx.lineWidth = 5
    for (let x = 0; x <= 1024; x += 256) {
      ctx.fillText(character, x, 324, 153)
      ctx.beginPath()
      ctx.ellipse(x, 248, 105, 147, 0, 0, tau)
      ctx.stroke()
    }
    for (const y of [52, 61, 449, 458]) ctx.fillRect(0, y, 1024, 3)
    ctx.fillStyle = '#50160c4f'
    for (let y = 0; y < 512; y += 16) ctx.fillRect(0, y, 1024, 2)
  })
  return new T.MeshBasicMaterial({ map, color: new T.Color(1.27, 1.08, 0.84) })
}

function lane(scene: T.Scene) {
  const block = new T.Group()
  scene.add(block)
  const wood = grain(0x663e24, 0.36, 1.31)
  wood.roughness = 0.43
  const black = matte(0x222539)
  const cream = new T.MeshStandardMaterial({ color: 0xdda86b, emissive: 0x532710 })
  const light = new T.MeshBasicMaterial({ color: new T.Color(1.05, 0.435, 0.14) })
  const bases: XYZ[] = []
  for (const side of [-1, 1]) {
    const x = side * 2.5
    box(block, wood, [0.46, 5.4, 39], [x, 2.62, -12])
    for (let j = -2; j < 9; j++) {
      const z = -j * 3.2
      box(block, cream, [0.079, 2.33, 2.79], [x * 0.891, 1.54, z])
      box(block, light, [0.092, 1.13, 2.35], [x * 0.87, 1.67, z])
      box(block, black, [1.19, 0.139, 3.184], [x * 0.84, 3.012, z]).rotation.z = 0.319 * side
      box(block, wood, [0.159, 3.7, 0.156], [x * 0.816, 1.76, z - 1.551])
      box(block, black, [0.286, 0.37, 0.271], [x * 0.816, 0.192, z - 1.551])
      box(block, wood, [0.338, 0.069, 0.294], [x * 0.816, 0.378, z - 1.551])
      bases.push([x * 0.816, 0.005, z - 1.551])
      box(block, wood, [0.372, 0.122, 3.22], [x * 0.834, 2.726, z])
      for (let k = -6; k <= 6; k++)
        box(block, wood, [0.146, 2.06, 0.056], [x * 0.846, 1.52, z + k * 0.198])
      for (const y of [1.01, 1.74, 2.02, 2.34])
        box(block, wood, [0.126, 0.075, 2.66], [x * 0.835, y, z])
    }
  }
  finish(block)
  contacts(scene, bases, 1.47, 1.28, 0.78)
  const paving = grain(0x76859b, 1, 0.56)
  paving.roughness = 0.24
  paving.bumpMap = paving.map
  paving.bumpScale = 0.0048
  const damp = (paving.map as T.CanvasTexture).image.getContext('2d')!
  damp.strokeStyle = '#291f2580'
  damp.lineWidth = 9
  damp.strokeRect(0, 0, 384, 384)
  const bricks = instances(
    scene,
    new T.BoxGeometry(0.697, 0.046, 0.337),
    paving,
    7 * 95,
    (o, c, i) => {
      const row = Math.floor(i / 7)
      o.position.set(((i % 7) - 3) * 0.704 + 0.17 * (row % 2), -0.022, 2 - row * 0.342)
      c.setScalar(0.87 + 0.17 * Math.sin(i * 74))
    },
  )
  bricks.receiveShadow = true
}

export async function lantern() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x102b49)
  scene.fog = new T.FogExp2(0x233954, 0.062)
  lane(scene)
  const beam = matte(0x331b11)
  const paperLamp = new ParametricGeometry(
    (u, v, p) => {
      const a = (u - 0.5) * tau
      const r = 0.116 + 0.169 * Math.sin(Math.PI * v) ** 0.74 + 0.0023 * Math.cos(32 * tau * v)
      p.set(Math.sin(a) * r, (v - 0.5) * 0.728, Math.cos(a) * r)
    },
    56,
    128,
  )
  const support = new T.Group()
  scene.add(support)
  const long = matte(0xb1140c)
  const gold = matte(0xeabe63)
  const random = randomSequence(312)
  const shadeA = paper(true, '福')
  const shadeB = paper(false, '春')
  const glowA = glow(scene, [-0.377, 1.756, -3.859], 1.86, 0xff5816)
  const line = new T.Group()
  for (const s of [-1, 1]) {
    column(line, beam, 0.129, 0.129, 0.059, [0, 0.373 * s, 0])
    column(line, gold, 0.13, 0.13, 0.009, [0, 0.359 * s, 0])
  }
  column(line, gold, 0.019, 0.018, 0.12, [0, -0.44, 0])
  column(line, long, 0.027, 0.008, 0.16, [0, -0.56, 0])
  finish(line)
  const positions: XYZ[] = [[-0.377, 1.756, -3.7873]]
  for (let i = 0; i < 10; i++) {
    const z = -5.42 - i * 2.075
    branch(
      support,
      [
        [-2.24, 3.65, z],
        [0, 3.1, z],
        [2.24, 3.65, z],
      ],
      0.012,
      beam,
      20,
    )
    for (const x of [-1.61, -0.802, 0.03, 0.904, 1.63])
      positions.push([x, 2.322 + x * x * 0.155 + random() * 0.21, z])
    for (const s of [-1, 1]) positions.push([1.72 * s, 1.49 + 0.466 * random(), z - 1.1])
  }
  const sizes = positions.map((_, i) => (i ? 0.43 + random() * 0.27 : 1))
  const lamps = new T.SphereGeometry(1, 20, 14)
  mesh(scene, paperLamp, shadeA, positions[0]!)
  for (const node of line.children as T.Mesh<T.BufferGeometry, T.Material>[]) {
    instances(scene, node.geometry, node.material, positions.length, (o, _, i) => {
      o.position.set(...positions[i]!)
      o.scale.setScalar(sizes[i]!)
    })
  }
  for (const [k, shade] of [shadeA, shadeB].entries()) {
    const ids = positions
      .map((_, i) => i)
      .filter((i) => i > 0 && (i % 3 === 0 || i % 4 === 2) === (k === 0))
    instances(scene, lamps, shade, ids.length, (o, _, i) => {
      const id = ids[i]!,
        size = sizes[id]!
      o.position.set(...positions[id]!)
      o.scale.set(0.291 * size, 0.388 * size, 0.291 * size)
    })
  }
  for (const [i, [x, y, z]] of positions.entries()) {
    column(support, beam, 0.004, 0.004, 4 - y, [x, (y + 4) * 0.5, z], 5)
    if (i && i <= 14) {
      const halo = glowA.clone()
      halo.position.set(x, y, z + 0.034)
      halo.scale.setScalar(1.71 * sizes[i]!)
      scene.add(halo)
    }
  }
  finish(support)
  for (const [x, y, z] of [
    [-0.45, 1.82, -3.54],
    [1.41, 1.55, -7.67],
    [-1.46, 1.6, -13],
  ] as const) {
    const bulb = new T.PointLight(0xff8138, 4.43, 7)
    bulb.position.set(x, y, z)
    scene.add(bulb)
  }
  scene.add(new T.HemisphereLight(0xa7caff, 0xf3b474, 0.76))
  return { scene, subject: new T.Vector3(-0.377, 1.756, -3.5) }
}
