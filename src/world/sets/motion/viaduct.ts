import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { instances, mesh, paint, randomSequence, surface } from '../common'
import { arch } from '../urban/arcade'
import { box, column, crossing, daylight, finish, grain, matte, rod, sky } from '../field'
import { masonry as courses, pane, shade } from '../surfaces'

function masonry() {
  const random = randomSequence(785)
  const map = paint(512, 512, (ctx) => {
    ctx.fillStyle = '#86735f'
    ctx.fillRect(0, 0, 512, 512)
    for (let j = 0; j < 17; j++)
      for (let i = -1; i < 9; i++) {
        const n = 0.79 + random() * 0.32
        ctx.fillStyle =
          'rgb(' + Math.round(n * 183) + ',' + Math.round(n * 149) + ',' + Math.round(n * 128) + ')'
        ctx.fillRect(i * 64 + 32 * (j % 2), j * 32, 62, 30)
      }
    ctx.fillStyle = '#2e271b31'
    for (let i = 0; i < 3100; i++) ctx.fillRect(random() * 512, random() * 512, random() * 5, 1.6)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(0.116, 0.116)
  return new T.MeshStandardMaterial({ map, vertexColors: true, bumpMap: map, bumpScale: 0.023 })
}

function span(scene: T.Scene) {
  const stone = masonry()
  const grey = courses(0xa38a7a, 0.54, 4.5)
  const coping = grain(0xd4b898, 5, 0.7)
  const rails = matte(0x384952)
  const posts = new T.Group()
  scene.add(posts)
  const brickwork = arch(6.83, 1.17, 5)
  shade(
    brickwork,
    (_, y, z) =>
      0.46 +
      0.42 * T.MathUtils.smoothstep(Math.abs(z), 1.35, 2.5) +
      0.145 * T.MathUtils.smoothstep(y, 0.1, 5),
  )
  const wedges = new T.BoxGeometry(0.827, 0.558, 5.23)
  const points = wedges.getAttribute('position')
  for (let i = 0; i < points.count; i++) points.setX(i, points.getX(i) * (1 + points.getY(i) / 7.1))
  wedges.computeVertexNormals()
  const ring = instances(scene, wedges, grain(0xb8997c, 1.06, 2.71), 15 * 26, (o, c, i) => {
    const a = (((i % 26) + 0.5) * Math.PI) / 26
    o.position.set(
      (Math.floor(i / 26) - 7) * 16 + 7.103 * Math.cos(a),
      1.95 + 7.103 * Math.sin(a),
      -114.58,
    )
    o.rotation.z = a - Math.PI / 2
    c.setScalar(0.76 + 0.17 * Math.sin(i * 76))
  })
  ring.castShadow = ring.receiveShadow = true
  const arches = instances(scene, brickwork, stone, 15, (o, c, i) => {
    o.position.set((i - 7) * 16, 1.949, -114.58)
    c.setScalar(0.81 + Math.sin(i) * 0.079)
  })
  arches.castShadow = arches.receiveShadow = true
  for (let i = -8; i < 8; i++) {
    const x = i * 16 + 8
    box(posts, grey, [2.353, 32, 5.033], [x, -14, -114.58])
    box(posts, coping, [2.711, 0.437, 5.55], [x, 1.892, -114.58])
    box(posts, coping, [16, 0.417, 5.5], [x + 8, 10.092, -114.58])
    box(posts, grey, [16, 0.454, 5.16], [x + 8, 10.527, -114.58])
    for (let j = 0; j < 8; j++)
      column(posts, rails, 0.036, 0.036, 0.843, [x + j * 2, 10.986, -111.92], 6)
    if (i % 2 === 0) {
      column(posts, rails, 0.102, 0.132, 7.6, [x, 14.317, -116.89], 8)
      rod(posts, rails, [x, 17.866, -116.89], [x, 16.72, -113.74], 0.064)
    }
  }
  for (const y of [10.98, 11.393]) rod(posts, rails, [-120, y, -111.92], [120, y, -111.92], 0.053)
  rod(posts, rails, [-120, 16.92, -114.58], [120, 16.92, -114.58], 0.036)
  finish(posts)
}

function train() {
  const train = new T.Group()
  const white = matte(0xf1f4ef, 0.31),
    glass = pane()
  glass.color.setHex(0x71919e)
  glass.metalness = 0.17
  const red = matte(0xa81b12, 0.41),
    orange = matte(0xf58b2b)
  const round = (x: number) => Math.sign(x) * Math.abs(x) ** 0.43
  const nosePoint = (a: number, v: number, p: T.Vector3) => {
    const taper = Math.sqrt(1 - v ** 4 * 0.991)
    p.set(
      v * 6.12,
      1.541 - 0.71 * v + 1.524 * round(Math.sin(a)) * taper ** 1.65,
      1.569 * round(Math.cos(a)) * taper,
    )
  }
  const nose = new ParametricGeometry((u, v, p) => nosePoint(-2 * Math.PI * u, v, p), 128, 48)
  const panel = paint(1024, 512, (ctx) => {
    ctx.fillStyle = '#a81b12'
    ctx.fillRect(0, 0, 1024, 512)
    for (const side of [0, 1]) {
      ctx.save()
      ctx.translate(side ? 512 : 1024, 512)
      ctx.scale(side ? 1 : -1, -1)
      ctx.fillStyle = '#132633'
      ctx.beginPath()
      ctx.moveTo(-8, 0)
      ctx.lineTo(18, 0)
      ctx.lineTo(18, 225)
      ctx.lineTo(0, 301)
      ctx.lineTo(-8, 298)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }
  })
  mesh(train, nose, new T.MeshStandardMaterial({ map: panel, roughness: 0.39 }), [0, 0, 0])
  const lamps = new T.MeshBasicMaterial({ color: new T.Color(3.3, 2.5, 1.62) })
  for (const s of [-1, 1]) {
    box(train, glass, [1.91, 0.772, 0.12], [-0.889, 1.896, s * 1.568])
    box(train, orange, [2.845, 0.108, 0.073], [1.426, 0.896, s * 1.578]).rotation.z = -0.07
    box(train, lamps, [0.52, 0.17, 0.099], [4.658, 0.851, s * 1.271])
  }
  for (let j = 0; j < 4; j++) {
    const x = -9.48 - 19.26 * j
    box(train, white, [19, 2.855, 3.01], [x, 1.51, 0])
    box(train, red, [19, 0.723, 3.17], [x, 0.486, 0])
    box(train, orange, [19, 0.117, 3.224], [x, 0.957, 0])
    box(train, glass, [19.16, 0.19, 3.024], [x, 0.051, 0])
    box(train, glass, [0.38, 2.51, 2.85], [x - 9.62, 1.52, 0])
    box(train, white, [17.23, 0.231, 2.58], [x, 2.988, 0])
    for (const s of [-1, 1]) {
      box(train, glass, [18.7, 0.064, 0.139], [x, 2.836, s * 1.516])
      for (let i = -3; i < 4; i++)
        box(train, glass, [0.412, 0.158, 0.11], [x + i * 0.58, 3.099, s * 1.103])
      for (let i = -4; i <= 4; i++) {
        box(train, glass, [1.462, 0.861, 0.079], [x + i * 1.77, 1.869, s * 1.577])
      }
      for (const end of [-1, 1]) {
        const dx = x + end * 8.531
        if (j !== 0 || end < 0) {
          box(train, red, [1.09, 2.25, 0.109], [dx, 1.383, s * 1.621])
          box(train, glass, [0.637, 0.91, 0.114], [dx, 1.817, s * 1.713])
        }
        for (const w of [-1, 1])
          column(train, glass, 0.347, 0.347, 0.208, [
            x + end * 6.12 + w * 0.62,
            -0.104,
            s * 1.09,
          ]).rotation.x = Math.PI / 2
      }
    }
  }
  finish(train)
  return train
}

export async function viaduct() {
  const scene = new T.Scene()
  const [rock] = await Promise.all([
    surface('mossy_rock', 2.47, 2.47),
    sky(scene, 'alps', 3.04, 0.025, 1.03),
  ])
  span(scene)
  const random = randomSequence(738)
  instances(
    scene,
    new T.DodecahedronGeometry(1, 1),
    new T.MeshStandardMaterial({ map: rock }),
    129,
    (o, c, i) => {
      const x = random() * 195 - 97.5
      o.position.set(x, Math.abs(x) * 0.31 - 25, -103 + random() * 31)
      o.scale.set(8 + random() * 7, 6 + random() * 14, 9)
      o.rotation.set(random() * 0.82, random(), random() * 0.73)
      c.setScalar(0.65 + random() * 0.52)
      if (i % 3 === 0) o.position.y -= 5
    },
  )
  const body = train()
  body.position.set(-3.5, 11.246, -114.627)
  scene.add(body)
  // Four coaches trail the cab. Leave enough space for the last one to clear
  // the view, without waiting a full train length for the next approach.
  const motion = crossing('viaduct', body, [-4.044, 13.142, -112.999], 166, 46)
  scene.fog = new T.FogExp2(0xb9d3dc, 0.00172)
  daylight(scene, [0, 9, -114], 55, -0.826, 0.9, 0xffebcd, 3.02, 1.08)
  return { scene, ...motion }
}
