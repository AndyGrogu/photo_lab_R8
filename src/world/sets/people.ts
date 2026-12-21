import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import type { World } from '../types'
import {
  branch,
  environment,
  instances,
  leafMaterial,
  leafShape,
  mesh,
  model,
  modelMesh,
  paint,
  randomSequence,
  shadowSpot,
  sun,
  surface,
  tau,
  type XYZ,
} from './common'

/** At 70 mm the head occupies a large part of the frame. Swap in a portrait mesh
 * with its own full-resolution textures; the original body is retained below the collar. */
function cropAtCollar(body: T.Group, height: number) {
  body.updateMatrixWorld()
  const node = modelMesh(body)
  const geometry = node.geometry
  const position = geometry.getAttribute('position')
  const original = geometry.getIndex()!
  const belowCollar: number[] = []
  const neck = node.worldToLocal(new T.Vector3(0, height, 0)).y
  for (let i = 0; i < original.count; i += 3) {
    const a = original.getX(i),
      b = original.getX(i + 1),
      c = original.getX(i + 2)
    if (Math.max(position.getY(a), position.getY(b), position.getY(c)) <= neck)
      belowCollar.push(a, b, c)
  }
  geometry.setIndex(belowCollar)
}

// Local iris surfaces measured on the fitted meshes, in the subject's own
// left/right convention. Place the anchors with the body when posing a group.
interface Person {
  body: T.Group
  left: XYZ
  right: XYZ
}

async function friend(): Promise<Person> {
  const [body, head] = await Promise.all([
    model('korean-man-in-casual-clothes', 1.8),
    model('east-asian-man-head', 0.345),
  ])
  cropAtCollar(body, 1.524)
  head.position.set(0, 1.452, 0.007)
  head.rotation.y = 0.1
  body.add(head)
  return {
    body,
    left: [0.044688, 1.654375, 0.097529],
    right: [-0.026562, 1.654063, 0.103561],
  }
}

async function sitter(style: 'classic' | 'floral' | 'studio' = 'classic'): Promise<Person> {
  const floral = style !== 'classic'
  const [body, head] = await Promise.all([
    model(style === 'floral' ? 'woman-in-summer-dress' : 'chinese-woman-in-casual-clothes', 1.68),
    model(floral ? 'young-woman-head' : 'east-asian-woman-head', 0.337),
  ])
  cropAtCollar(body, style === 'studio' ? 1.337 : 1.425)
  head.position.set(0, 1.346, floral ? 0.009 : 0.026)
  head.rotation.set(0.036, floral ? -0.21 : 0.09, floral ? 0.035 : -0.035)
  body.add(head)
  const left: XYZ = floral ? [0.009375, 1.559625, 0.106773] : [0.0485, 1.5556, 0.1151]
  const right: XYZ = floral ? [-0.06, 1.55775, 0.091958] : [-0.0176, 1.5571, 0.1199]
  if (style === 'studio') {
    // At grazing angles the back faces alone let the rim leak through the
    // bridge of the nose. Use both surfaces for this close-up shadow map.
    modelMesh(head).material.shadowSide = T.DoubleSide
    return { body, left, right }
  }
  if (!floral) {
    // The original texture lacks catchlights. Place the AF target 0.03 mm
    // inside the pupil so an oblique ray misses the shared tip vertex.
    const pupil = new T.MeshStandardMaterial({ color: 0x170e0e, roughness: 0.17 })
    const glint = new T.MeshBasicMaterial({ color: 0xe2f3fe })
    for (const [x, y, z] of [right, left]) {
      mesh(body, new T.SphereGeometry(1, 24, 12), pupil, [x, y, z - 0.0026]).scale.set(
        0.00545,
        0.00453,
        0.00263,
      )
      mesh(body, new T.SphereGeometry(0.00082, 10, 8), glint, [
        x - 0.00118,
        y + 0.0017,
        z - 0.00028,
      ])
    }
  }
  const weave = paint(512, 128, (ctx) => {
    ctx.fillStyle = floral ? '#437283' : '#a32e21'
    ctx.fillRect(0, 0, 512, 128)
    for (let i = 0; i < 512; i += 3) {
      ctx.fillStyle = '#ffd5ae30'
      ctx.fillRect(i, 0, 1, 128)
    }
    for (let i = 0; i < 128; i += 3) {
      ctx.fillStyle = '#3c202833'
      ctx.fillRect(0, i, 512, 1)
    }
    ctx.fillStyle = '#ffe3b5cb'
    for (const y of [5, 10, 115, 120]) ctx.fillRect(0, y, 512, 1)
  })
  const folds = new ParametricGeometry(
    (u, v, p) => {
      const a = tau * u
      const edge = Math.cos(a)
      const fold = 0.008 * Math.sin(v * 20 + 2.8 * Math.sin(a)) + 0.003 * Math.cos(a * 10 + v * 3)
      const y =
        1.44 +
        0.009 * Math.cos(2 * a + v) -
        (1 - v) * (0.072 + 0.213 * Math.max(0, edge) ** 1.4 + 0.027 * Math.sin(a))
      const xRadius = 0.101 + 0.106 * (1 - v) ** 1.32 + fold
      const zRadius = 0.094 + 0.083 * (1 - v) + fold
      p.set(xRadius * Math.sin(a), y, zRadius * edge + 0.02)
    },
    72,
    42,
  )
  mesh(
    body,
    folds,
    new T.MeshStandardMaterial({ map: weave, roughness: 0.88, side: T.DoubleSide }),
    [0, 0, 0],
  )
  return { body, left, right }
}

function groundShadows(scene: T.Scene, depth: number) {
  const floor = mesh(
    scene,
    new T.PlaneGeometry(18, 17),
    new T.ShadowMaterial({ opacity: 0.44, depthWrite: false }),
    [0, 0, -depth],
  )
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  floor.raycast = () => {}
}

function place(scene: T.Scene, { body, left, right }: Person, x: number, z: number, yaw: number) {
  body.position.set(x, 0, z)
  body.rotation.y = yaw
  scene.add(body)
  shadowSpot(body, [0, 0.002, 0.04], 0.78, 0.54, 0.56)
  return {
    left: body.localToWorld(new T.Vector3(...left)),
    right: body.localToWorld(new T.Vector3(...right)),
  }
}

export async function bookseller(scene: T.Scene) {
  const seller = await friend()
  const knit = new T.MeshStandardMaterial({ color: 0x25404c, roughness: 0.94 })
  const collar = new ParametricGeometry(
    (u, v, p) => {
      const a = (u - 0.5) * tau,
        front = Math.max(0, Math.cos(a))
      const fold = 0.003 * Math.cos(v * 21 + Math.sin(a) * 0.74)
      p.set(
        (0.116 - 0.033 * v + fold) * Math.sin(a),
        1.541 - (1 - v) * (0.055 + 0.078 * front ** 3),
        (0.11 - 0.043 * v + fold) * Math.cos(a) + 0.033,
      )
    },
    80,
    26,
  )
  mesh(seller.body, collar, knit, [0, 0, 0])
  const eyes = place(scene, seller, 0.223, -3.70454, -0.203)
  return { subject: eyes.left.clone(), eyes: [eyes] }
}

export async function studioSitter(scene: T.Scene) {
  const person = await sitter('studio')
  const anchors = place(scene, person, 0.062, -2.6051, 0.11)
  return { body: person.body, subject: anchors.left.clone(), eyes: [anchors] }
}

function autumn(scene: T.Scene, bark: T.Texture) {
  sun(scene, [0, 1.3, -3], [3.2, 2.4, -5.2], 3.1, 0xffc378, 5.1)
  scene.add(new T.HemisphereLight(0xfffdf9, 0xfdd4ad, 1.7))
  const bounce = new T.DirectionalLight(0xffeddd, 0.92)
  bounce.position.set(-2, 1, 3)
  scene.add(bounce)
  // Nearby boughs and the lights behind the face make aperture changes easy to see.
  const random = randomSequence(1559)
  const trunk = new T.MeshStandardMaterial({ map: bark, roughness: 1 })
  const twigs: T.CatmullRomCurve3[] = []
  for (const x of [-1.74, 2.4]) {
    const z = x < 0 ? -5.7 : -7.6
    mesh(scene, new T.CylinderGeometry(0.13, 0.25, 5.8, 16), trunk, [x, 2.86, z]).rotation.z =
      0.041 * x
    shadowSpot(scene, [x * 1.12, 0.002, z], 1.02, 1.05, 0.56)
    const bough = branch(
      scene,
      [
        [x, 1.51, z],
        [x * 0.84, 2.2, z],
        [x * 0.56, 2.71, z - 0.18],
        [x * 0.2, 3.02, z - 0.28],
      ],
      0.047,
      trunk,
    )
    for (let i = 0; i < 9; i++) {
      const start = bough.getPoint(0.36 + 0.078 * i)
      const end = start
        .clone()
        .add(new T.Vector3(random() * 1.6 - 0.9, 0.15 + random() * 0.49, i % 2 ? 0.67 : -0.67))
      const midpoint = start.clone().lerp(end, 0.5)
      midpoint.y += 0.17
      twigs.push(
        branch(scene, [start.toArray(), midpoint.toArray(), end.toArray()], 0.011, trunk, 7),
      )
    }
  }
  const foliage = leafMaterial()
  foliage.emissive.setHex(0x341000)
  instances(scene, leafShape(), foliage, twigs.length * 58, (obj, color, i) => {
    twigs[i % twigs.length]!.getPoint(random(), obj.position)
    obj.rotation.set(random() * tau, random() * tau, random() * tau)
    obj.scale.set(0.067 + random() * 0.058, 0.13 + random() * 0.08, 0.11)
    color.setHSL(0.04 + 0.15 * random(), 0.72, 0.15 + 0.24 * random())
  })
  const rays = paint(512, 512, (ctx) => {
    const glow = ctx.createRadialGradient(256, 256, 0, 256, 256, 256)
    glow.addColorStop(0, '#fffed4')
    glow.addColorStop(0.043, '#ffeec6f8')
    glow.addColorStop(0.073, '#ffc779c2')
    glow.addColorStop(0.16, '#ffa84c76')
    glow.addColorStop(0.53, '#ff9e4128')
    glow.addColorStop(1, '#ff9e4100')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, 512, 512)
  })
  const sunGlow = new T.Sprite(
    new T.SpriteMaterial({
      map: rays,
      depthWrite: false,
      blending: T.AdditiveBlending,
      opacity: 0.89,
    }),
  )
  sunGlow.position.set(3.23, 4.47, -23)
  sunGlow.scale.setScalar(8.25)
  sunGlow.raycast = () => {}
  scene.add(sunGlow)
}

function festoon(scene: T.Scene, dusk: boolean) {
  const random = randomSequence(5166)
  const wire = new T.MeshStandardMaterial({ color: 0x353321 })
  const bulbs = new T.MeshBasicMaterial({
    color: dusk ? new T.Color(5.8, 2.9, 0.82) : new T.Color(3.6, 1.93, 0.78),
  })
  for (let row = 0; row < 2; row++) {
    const pts: XYZ[] = []
    const point = (u: number): XYZ => [
      -4.05 + u * 8,
      1.34 + 0.96 * row + (u - 0.52) ** 2 * 4.6 + 0.36 * (row ? u : 1 - u),
      -7.2 - row * 2.3 + u * 0.26,
    ]
    for (let i = 0; i <= 12; i++) pts.push(point(i / 12))
    branch(scene, pts, 0.006, wire, 22)
    for (const side of [0, 1]) {
      const [x, y, z] = point(side)
      mesh(scene, new T.CylinderGeometry(0.035, 0.045, y, 12), wire, [x, y / 2, z])
    }
    const radius = dusk ? 0.037 : 0.026
    instances(scene, new T.SphereGeometry(radius, 10, 6), bulbs, 24, (o, color, i) => {
      o.position.set(...point((i + 0.5) / 24))
      o.position.y -= radius
      color.setScalar(0.65 + random() * 0.7)
    })
  }
}

async function portrait(scene: T.Scene, dusk: boolean): Promise<World> {
  const [woman, bark] = await Promise.all([
    sitter(),
    dusk ? null : surface('bark_brown_01', 1.6, 1.1),
    dusk
      ? environment(scene, 'neuer_zollhof', 1.61, 54, 0.37)
      : environment(scene, 'eilenriede_park', -0.63, 46, 1.15),
  ])
  const eyes = [place(scene, woman, -0.068, -2.621, 0.19)]
  const subject = new T.Vector3(-0.063, 1.557, -2.5)
  groundShadows(scene, 4)
  festoon(scene, dusk)
  if (bark) {
    autumn(scene, bark)
    return { scene, subject, eyes }
  }
  scene.environmentIntensity = 0.35
  scene.add(new T.HemisphereLight(0x8cb9ff, 0xffb582, 0.59))
  sun(scene, [0, 1.35, -2.6], [1.48, 1, -1.2], 2.15, 0xffa055, 4.25)
  const edge = new T.DirectionalLight(0x65a4ff, 1.42)
  edge.position.set(-4, 2, -3)
  // A camera-mounted fill with inverse-square falloff, calibrated for the
  // starting portrait distance. It does not model E-TTL or a specific flash.
  const flash = new T.PointLight(0xfff0df, 0, 7)
  scene.add(edge, flash)
  scene.onBeforeRender = (_renderer, _scene, camera) => {
    flash.position.set(0, 0.16, 0).applyQuaternion(camera.quaternion).add(camera.position)
    flash.updateMatrixWorld()
  }
  return {
    scene,
    subject,
    eyes,
    setFlash(active) {
      flash.intensity = active ? 14.2 : 0
    },
  }
}

async function friends(scene: T.Scene) {
  const [centre, left, right, wood] = await Promise.all([
    sitter('floral'),
    sitter(),
    friend(),
    surface('wood_table', 3.7, 0.23),
    environment(scene, 'lakeside', 2.95, 75, 0.92),
  ])
  sun(scene, [0, 1.1, -4.5], [-3.9, 5.6, 4.1], 4.8, 0xfff3dc, 2.36)
  scene.add(new T.HemisphereLight(0xc9e8ff, 0xffeecc, 1.54))
  const eyes = [
    place(scene, centre, 0, -4.604, 0.11),
    place(scene, left, -0.67, -3.967, 0.36),
    place(scene, right, 0.73, -5.242, -0.24),
  ]
  const boards = new T.MeshStandardMaterial({ map: wood, color: 0xc6ab95, roughness: 0.86 })
  const plank = instances(scene, new T.BoxGeometry(5.2, 0.18, 0.223), boards, 52, (o, color, i) => {
    o.position.set(0, -0.09, 2 - i * 0.227)
    color.setScalar(0.62 + 0.27 * Math.sin(1.7 * i) ** 2)
  })
  plank.receiveShadow = true
  const rope = new T.MeshStandardMaterial({ color: 0xbda684 })
  for (const z of [-7.8, -5.5, -3.2, -0.9]) {
    for (const x of [-2.5, 2.5]) {
      mesh(scene, new T.CylinderGeometry(0.067, 0.08, 1.25, 10), boards, [x, 0.46, z])
      if (z < -1)
        branch(
          scene,
          [
            [x, 0.94, z],
            [x, 0.75, z + 1.15],
            [x, 0.94, z + 2.3],
          ],
          0.018,
          rope,
        )
    }
  }
  branch(
    scene,
    [
      [-2.5, 0.94, -7.8],
      [0, 0.64, -7.8],
      [2.5, 0.94, -7.8],
    ],
    0.018,
    rope,
  )
  return { scene, subject: new T.Vector3(0.022, 1.554, -4.5), eyes }
}

async function street(scene: T.Scene) {
  const [tourist] = await Promise.all([
    model('tourist-with-camera', 1.74),
    environment(scene, 'cambridge', -0.13, 28, 1.11),
  ])
  const person: Person = {
    body: tourist,
    left: [0.0325, 1.585625, 0.114925],
    right: [-0.036875, 1.585938, 0.112772],
  }
  const eyes = [place(scene, person, 0, -5.726, -0.29)]
  groundShadows(scene, 4.8)
  scene.add(new T.HemisphereLight(0xe2efff, 0xf6cfae, 1.5))
  sun(scene, [0, 0.9, -4.9], [-4, 6, 2.5], 4.3, 0xffefd8, 1.6)
  const iron = new T.MeshStandardMaterial({ color: 0x2d3334, metalness: 0.4, roughness: 0.59 })
  const frame = new T.MeshStandardMaterial({ color: 0x694229, roughness: 0.75 })
  const glow = new T.MeshBasicMaterial({ color: new T.Color(2.3, 1.35, 0.64) })
  for (const z of [-3.9, -7.4, -10.9]) {
    const x = -1.21
    shadowSpot(scene, [x, 0.002, z], 0.65, 0.65, 0.62)
    mesh(scene, new T.CylinderGeometry(0.036, 0.06, 2.34, 14), iron, [x, 1.17, z])
    mesh(scene, new T.CylinderGeometry(0.101, 0.142, 0.53, 12), iron, [x, 0.265, z])
    mesh(scene, new T.CylinderGeometry(0.146, 0.106, 0.37, 6), glow, [x, 2.47, z])
    mesh(scene, new T.ConeGeometry(0.211, 0.184, 6), iron, [x, 2.741, z])
    mesh(scene, new T.CylinderGeometry(0.128, 0.075, 0.074, 6), iron, [x, 2.274, z])
    instances(scene, new T.CylinderGeometry(0.009, 0.009, 0.39, 6), iron, 6, (o, _, i) => {
      const a = (i * Math.PI) / 3
      o.position.set(x + 0.126 * Math.sin(a), 2.47, z + 0.126 * Math.cos(a))
      o.rotation.set(0.105, a, 0, 'YXZ')
    })
  }
  const board = new T.Group()
  board.position.set(1.09, 0.59, -4.35)
  board.rotation.set(-0.115, -0.42, 0)
  scene.add(board)
  const writing = paint(384, 512, (ctx) => {
    ctx.fillStyle = '#243736'
    ctx.fillRect(0, 0, 384, 512)
    ctx.strokeStyle = ctx.fillStyle = '#ffefd0'
    ctx.textAlign = 'center'
    ctx.font = 'italic 75px Georgia'
    ctx.fillText('Café', 192, 127)
    ctx.lineWidth = 3
    ctx.strokeRect(15, 15, 354, 482)
    ctx.beginPath()
    ctx.ellipse(192, 260, 80, 14, 0, 0, tau)
    ctx.moveTo(113, 260)
    ctx.bezierCurveTo(115, 383, 269, 383, 271, 260)
    ctx.moveTo(271, 276)
    ctx.bezierCurveTo(345, 273, 299, 339, 245, 332)
    for (const x of [155, 187, 219]) {
      ctx.moveTo(x, 224)
      ctx.bezierCurveTo(x + 20, 201, x - 18, 185, x, 161)
    }
    ctx.stroke()
    ctx.font = '30px Georgia'
    ctx.fillText('FRESH   •   DAILY', 192, 439)
  })
  mesh(board, new T.BoxGeometry(0.674, 0.96, 0.041), frame, [0, 0, 0])
  mesh(
    board,
    new T.PlaneGeometry(0.61, 0.89),
    new T.MeshStandardMaterial({ map: writing }),
    [0, 0, 0.022],
  )
  for (const x of [-0.299, 0.299])
    for (const z of [-0.174, 0]) {
      mesh(board, new T.BoxGeometry(0.042, 1.12, 0.043), frame, [x, -0.062, z]).rotation.x =
        z === 0 ? 0 : 0.32
    }
  shadowSpot(scene, [1.09, 0.001, -4.38], 1.26, 0.66, 0.52)
  return { scene, subject: new T.Vector3(-0.03, 1.58, -5.6), eyes }
}

export async function people(
  id: 'portrait' | 'night-portrait' | 'group' | 'street',
): Promise<World> {
  const scene = new T.Scene()
  if (id === 'portrait' || id === 'night-portrait') return portrait(scene, id === 'night-portrait')
  return id === 'group' ? friends(scene) : street(scene)
}
