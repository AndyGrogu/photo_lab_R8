import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { branch, instances, mesh, paint, randomSequence, surface, tau, type XYZ } from './common'
import { box, column, daylight, finish, grain, matte, rod, sky } from './field'
import { contacts, hedge, masonry } from './surfaces'

function temple(scene: T.Scene) {
  const timber = new T.Group()
  scene.add(timber)
  timber.position.set(1.84, 0, -47.976)
  const crimson = grain(0xa33726, 0.53, 1.22)
  const vermilion = matte(0xe45426)
  const ivory = matte(0xf5deb0)
  const beams = grain(0x4f2922, 0.77, 1.53)
  const tiles = masonry(0x274750, 3.4, 1.2)
  tiles.roughness = 0.54
  const bronze = matte(0xd7a745, 0.46)
  const green = matte(0x11665c)
  const stone = masonry(0xcbbba5, 3.16, 2.2, 9)
  for (let i = 0; i < 6; i++) {
    box(timber, stone, [11.046 - i * 0.117, 0.206, 13 - i * 0.528], [0, 0.109 + i * 0.194, 0])
  }
  for (let level = 0; level < 3; level++) {
    const y = 1.24 + level * 4.26
    const width = 4.482 - level * 0.76
    const outer = width + 1.61,
      top = width * 0.239
    const eave = new T.Group()
    const panel = new T.Group()
    const rise = level === 2 ? 2.981 : 2.074
    function point(u: number, v: number, p: T.Vector3) {
      const f = u * 2 - 1
      const r = (1 - v) * outer + v * top
      p.set(f * r, rise * v ** 1.71 + 0.511 * f ** 6 * (1 - v) ** 1.4, r)
    }
    const surface = new ParametricGeometry(point, 44, 18)
    tiles.side = T.DoubleSide
    mesh(eave, surface, tiles, [0, 0, 0])
    for (let i = 0; i <= 32; i++) {
      const points: XYZ[] = []
      for (let j = 0; j <= 5; j++) {
        const p = new T.Vector3()
        point(i / 32, j / 5, p)
        points.push(p.toArray())
      }
      branch(eave, points, i % 32 ? 0.032 : 0.083, i % 32 ? tiles : bronze, 6)
    }
    for (const offset of [-0.174, -0.069, 0.066]) {
      const edge = Array.from({ length: 17 }, (_, i): XYZ => {
        const p = new T.Vector3()
        point(i / 16, 0, p)
        return [p.x, p.y + offset, p.z]
      })
      branch(eave, edge, 0.074, offset > 0 ? tiles : crimson, 32)
    }
    column(eave, bronze, 0.058, 0.097, 0.242, [outer, 0.258, outer], 10)
    box(panel, crimson, [width * 2, 0.277, width * 0.065], [0, 2.686, width])
    box(panel, green, [width * 2, 0.189, 0.26], [0, 2.864, width])
    box(panel, bronze, [width * 2, 0.05, 0.31], [0, 2.806, width])
    box(panel, beams, [width * 2, 2.67, 0.21], [0, 1.332, width - 0.34])
    for (let i = -3; i <= 3; i++) {
      const x = (i * width) / 3
      column(panel, vermilion, 0.125, 0.158, 2.64, [x, 1.24, width], 14)
      column(panel, bronze, 0.174, 0.148, 0.127, [x, 2.462, width], 14)
      for (let j = 0; j < 4; j++)
        box(
          panel,
          crimson,
          [0.261 + j * 0.154, 0.141, 0.629 + j * 0.248],
          [x, 2.864 + j * 0.139, width + j * 0.13],
        )
      if (i === 3) continue
      const dx = x + width / 6
      if (i !== -1 && i !== 0) {
        box(panel, ivory, [width * 0.27, 1.18, 0.078], [dx, 1.575, width - 0.197])
        for (let u = -3; u <= 3; u++)
          box(panel, beams, [0.038, 1.193, 0.065], [dx + u * width * 0.037, 1.575, width - 0.132])
        box(panel, beams, [width * 0.28, 0.042, 0.066], [dx, 1.59, width - 0.124])
      } else {
        box(panel, crimson, [width * 0.272, 2.178, 0.084], [dx, 1.129, width - 0.173])
        for (let j = 0; j < 4; j++) ovalBoss(panel, bronze, dx, 1.672 - j * 0.29, width - 0.076)
      }
    }
    box(timber, beams, [outer * 1.947, 0.161, outer * 1.947], [0, y + 3.061, 0])
    box(timber, crimson, [width * 2.36, 0.246, width * 2.36], [0, y - 0.076, 0])
    if (level > 0) {
      for (let k = -12; k <= 12; k++)
        column(panel, crimson, 0.022, 0.023, 0.548, [k * width * 0.089, 0.326, width * 1.069], 6)
      for (const h of [0.134, 0.592])
        box(panel, vermilion, [width * 2.18, 0.076, 0.077], [0, h, width * 1.069])
    }
    finish(panel)
    finish(eave)
    for (const [unit, height] of [
      [panel, y],
      [eave, y + 3.247],
    ] as const)
      for (const part of unit.children as T.Mesh<T.BufferGeometry, T.Material>[]) {
        const sides = instances(timber, part.geometry, part.material, 4, (o, _, i) => {
          o.position.y = height
          o.rotation.y = (i * Math.PI) / 2
        })
        sides.castShadow = sides.receiveShadow = true
      }
  }
  column(timber, tiles, 0.012, 1.021, 0.9, [0, 16.32, 0], 4).rotation.y = Math.PI / 4
  column(timber, bronze, 0.043, 0.106, 2.365, [0, 17.73, 0], 12)
  for (let i = 0; i < 7; i++)
    column(timber, bronze, 0.271 - i * 0.024, 0.316 - i * 0.024, 0.095, [0, 17.027 + i * 0.176, 0])
  const name = paint(512, 178, (ctx) => {
    ctx.fillStyle = '#153940'
    ctx.fillRect(0, 0, 512, 178)
    ctx.fillStyle = ctx.strokeStyle = '#f8cc7c'
    ctx.lineWidth = 11
    ctx.strokeRect(5, 5, 502, 168)
    ctx.font = 'bold 112px KaiTi,serif'
    ctx.textAlign = 'center'
    ctx.fillText('云 照 阁', 256, 126)
  })
  box(timber, bronze, [2.31, 0.741, 0.074], [0, 3.899, 4.841])
  mesh(
    timber,
    new T.PlaneGeometry(2.29, 0.728),
    new T.MeshStandardMaterial({ map: name }),
    [0, 3.899, 4.886],
  )
  finish(timber)
  return new T.Vector3(1.84, 3.899, timber.position.z + 4.886)
}

function ovalBoss(parent: T.Group, metal: T.Material, x: number, y: number, z: number) {
  column(parent, metal, 0.049, 0.049, 0.061, [x, y, z], 9).rotation.x = Math.PI / 2
}

function grove(scene: T.Scene) {
  const r = randomSequence(257)
  const trees = new T.Group()
  scene.add(trees)
  const wood = matte(0x42281e)
  const near: T.Vector3[] = []
  const far: T.Vector3[] = []
  for (const side of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const x = side * (9 + r() * 14)
      const z = -26 - r() * 40
      const y = 4 + r() * 8
      column(trees, wood, 0.094, 0.36, y, [x, y * 0.5, z], 9)
      for (let j = 0; j < 7; j++) {
        const b = new T.Vector3(x + r() * 9 - 4, y + r() * 4 - 2, z + r() * 4 - 2)
        rod(trees, wood, [x, y * 0.55, z], b.toArray(), 0.061)
        far.push(b)
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = side * (2.661 + r() * 2)
      const y = 3.65 + r() * 1.447
      const z = -8 - r() * 6
      const p = new T.Vector3(x, y, z)
      const b = branch(
        trees,
        [[side * 8, 2, -8], [side * 5.2, y - 0.673, z - 0.165], p.toArray()],
        0.037,
        wood,
        12,
      )
      for (let j = 0; j < 8; j++) near.push(b.getPoint(0.61 + r() * 0.39))
    }
  }
  finish(trees)
  const leaf = new T.Shape()
  leaf.moveTo(0, 0)
  for (let i = 0; i < 11; i++) {
    const a = (i - 5) * 0.411
    const length = (i % 2 ? 0.377 : 0.97) * (1 - 0.105 * Math.abs(i - 5))
    leaf.lineTo(Math.sin(a) * length, 0.221 + Math.cos(a) * length)
  }
  leaf.closePath()
  const autumn = matte(0xffffff)
  autumn.side = T.DoubleSide
  const maple = instances(scene, new T.ShapeGeometry(leaf), autumn, 2380, (o, c, i) => {
    o.position
      .copy(near[i % near.length]!)
      .add(new T.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.648))
    o.scale.setScalar(0.071 + r() * 0.139)
    o.rotation.set(r() * 0.9, r() * 2 - 1, r() * tau)
    c.setHSL(0.012 + r() * 0.113, 0.92, 0.23 + r() * 0.27)
  })
  maple.receiveShadow = true
  const fallen = instances(scene, maple.geometry, autumn, 1470, (o, c, i) => {
    const x = 1.84 + (i % 2 ? 1 : -1) * (r() ** 0.47 * 4.4)
    o.position.set(x, 0.031 + r() * 0.014, -41 + r() * 22)
    o.rotation.set(-Math.PI / 2 + r() * 0.122, 0, r() * tau)
    o.scale.setScalar(0.037 + 0.093 * r())
    c.setHSL(0.015 + r() * 0.091, 0.82, 0.17 + r() * 0.33)
  })
  fallen.receiveShadow = true
  const clusters = paint(256, 256, (ctx) => {
    for (let k = 0; k < 112; k++) {
      const a = r() * tau,
        radius = Math.sqrt(r()) * 103
      ctx.save()
      ctx.translate(128 + Math.cos(a) * radius, 128 + Math.sin(a) * radius)
      ctx.rotate(tau * r())
      const brightness = 72 + 183 * r()
      ctx.fillStyle = 'rgb(' + brightness + ',' + brightness + ',' + brightness + ')'
      ctx.beginPath()
      for (let p = 0; p < 14; p++) {
        const angle = (p * Math.PI) / 7
        const length = (p % 2 ? 7 : 21) * (0.5 + r() * 0.63)
        ctx.lineTo(Math.cos(angle) * length, Math.sin(angle) * length)
      }
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }
  })
  const canopy = new T.MeshStandardMaterial({
    map: clusters,
    alphaTest: 0.36,
    side: T.DoubleSide,
    roughness: 0.94,
  })
  const fall = instances(scene, new T.PlaneGeometry(1, 1), canopy, 8600, (o, c, i) => {
    o.position
      .copy(far[i % far.length]!)
      .add(new T.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(3.16))
    o.scale.set(1.47, 1.03, 1).multiplyScalar(0.57 + r() * 0.74)
    o.rotation.set((r() - 0.5) * 1.45, (r() - 0.5) * 2.37, tau * r())
    c.setHSL(0.016 + r() * 0.089, 0.86, 0.258 + r() * 0.34)
  })
  fall.castShadow = fall.receiveShadow = true
}

export async function pagoda() {
  const scene = new T.Scene()
  const [floor] = await Promise.all([
    surface('forest_floor', 14, 14),
    sky(scene, 'alps', 2.857, 0.111, 1.14),
  ])
  const ground = mesh(
    scene,
    new T.PlaneGeometry(142, 141),
    new T.MeshStandardMaterial({ map: floor }),
    [0, 0, -43],
  )
  ground.rotation.x = -Math.PI / 2
  const subject = temple(scene)
  grove(scene)
  hedge(scene, -63, 107, 4.6, 0.083)
  const walk = new T.Group()
  const bases: XYZ[] = []
  const slate = grain(0x998a7b, 1.27, 1.54),
    granite = grain(0xe0d0af, 0.76, 0.42)
  const amber = new T.MeshBasicMaterial({ color: 0xffba6a })
  for (let j = 0; j < 19; j++) {
    const z = -41.1 + j * 1.13
    for (let i = -2; i <= 2; i++)
      box(walk, slate, [1.049, 0.121, 1.111], [1.84 + i * 1.062, -0.033, z])
    if (j % 5 === 1)
      for (const side of [-1, 1]) {
        const x = 1.84 + side * 4.84
        bases.push([x, 0.006, z])
        box(walk, slate, [0.82, 0.263, 0.82], [x, 0.132, z])
        column(walk, granite, 0.163, 0.221, 1.03, [x, 0.72, z], 8)
        box(walk, granite, [0.791, 0.124, 0.791], [x, 1.289, z])
        box(walk, amber, [0.49, 0.449, 0.49], [x, 1.56, z])
        for (const a of [-1, 1])
          for (const b of [-1, 1])
            column(walk, slate, 0.042, 0.042, 0.47, [x + a * 0.24, 1.56, z + b * 0.24])
        column(walk, slate, 0.079, 0.751, 0.276, [x, 1.932, z], 4).rotation.y = Math.PI / 4
        column(walk, granite, 0.047, 0.109, 0.21, [x, 2.11, z], 8)
      }
  }
  finish(walk)
  contacts(scene, bases, 2.96, 2.65, 0.79)
  scene.add(walk)
  daylight(scene, [0, 7, -46], 26, -0.97, 0.73, 0xffe6c3, 3.18, 1.09)
  scene.fog = new T.FogExp2(0xe2be9e, 0.0036)
  return { scene, subject }
}
