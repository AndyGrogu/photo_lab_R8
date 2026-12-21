import * as T from 'three'
import { branch, instances, mesh, paint, randomSequence, tau, type XYZ } from '../common'
import { box, column, daylight, finish, glow, grain, matte, rod } from '../field'
import { hoopMotion, rimHeight, rimX, tennisMotion } from './action-motion'

function bleachers(scene: T.Object3D, z: number, indoor: boolean) {
  const r = randomSequence(871)
  const stands = new T.Group()
  scene.add(stands)
  const concrete = grain(indoor ? 0x79838a : 0xd5d0bb, 12, 1)
  const rail = matte(0xb9b8b3)
  const plastic = matte(0xffffff, 0.5)
  const count = 16 * 62
  for (let layer = 0; layer < 16; layer++) {
    box(stands, concrete, [32, 0.36, 0.89], [0, layer * 0.36, z - 0.89 * layer])
  }
  for (const x of [-14, -8, -2, 4, 10]) {
    rod(stands, rail, [x, 1, z], [x, 6.46, z - 13.35], 0.035)
    for (let i = 0; i < 8; i++)
      column(stands, rail, 0.023, 0.023, 1.05, [x, 0.716 + i * 0.72, z - i * 1.78])
  }
  finish(stands)
  const seats = instances(
    scene,
    new T.BoxGeometry(0.441, 0.392, 0.086),
    plastic,
    count,
    (o, c, i) => {
      const n = i % 62,
        j = Math.floor(i / 62)
      o.position.set((n - 31) * 0.494, 0.79 + j * 0.36, z - 0.89 * j - 0.21)
      o.rotation.x = -0.165
      c.setHex(indoor ? (j % 6 === 4 ? 0xc37850 : 0x2b526d) : j % 5 === 2 ? 0xe0e4bd : 0x13584a)
      c.multiplyScalar(0.58 + r() * 0.42)
      if ((n + 10) % 12 < 2) o.scale.setScalar(0)
      else o.scale.setScalar(1)
    },
  )
  seats.receiveShadow = true
  instances(scene, new T.BoxGeometry(0.429, 0.097, 0.402), plastic, count, (o, c, i) => {
    const n = i % 62,
      j = Math.floor(i / 62)
    o.position.set((n - 31) * 0.494, 0.571 + j * 0.36, z - 0.89 * j)
    c.setHex(indoor ? 0x29415c : 0x376758)
    o.scale.setScalar((n + 10) % 12 < 2 ? 0 : 1)
  })
}

export function ball(radius: number, tennis: boolean) {
  const shell = new T.Group()
  const random = randomSequence(32)
  const hide = paint(1024, 512, (ctx) => {
    ctx.fillStyle = tennis ? '#dcf73d' : '#c5541b'
    ctx.fillRect(0, 0, 1024, 512)
    if (tennis) {
      for (let i = 0; i < 52000; i++) {
        ctx.fillStyle = i % 2 ? '#ffffef66' : '#91a10a7a'
        ctx.fillRect(random() * 1024, random() * 512, 1 + random() * 3, 1.3)
      }
      ctx.fillStyle = '#3a5328'
      ctx.textAlign = 'center'
      ctx.font = 'bold 54px Georgia'
      ctx.fillText('15', 512, 286)
    } else {
      for (let y = 0; y < 512; y += 5)
        for (let x = 0; x < 1024; x += 5) {
          ctx.beginPath()
          ctx.arc(x + (y % 10 ? 0.4 : 2.9), y, 1.94, 0, tau)
          ctx.fillStyle = '#ffb56a77'
          ctx.fill()
          ctx.beginPath()
          ctx.arc(x + (y % 10 ? 0.4 : 2.9), y + 1, 1.88, 0, tau)
          ctx.fillStyle = '#68261594'
          ctx.fill()
        }
    }
  })
  const surface = new T.MeshStandardMaterial({
    map: hide,
    bumpMap: hide,
    bumpScale: radius * 0.019,
    roughness: 0.83,
  })
  mesh(shell, new T.SphereGeometry(radius, 64, 42), surface, [0, 0, 0])
  const seam = matte(tennis ? 0xfff5df : 0x231f1a)
  for (const side of [-1, 1]) {
    const knots = Array.from({ length: 80 }, (_, i) => {
      const a = (tau * i) / 80
      const latitude = side * (0.785 + 0.437 * Math.cos(2 * a))
      const rad = radius * Math.cos(latitude)
      return new T.Vector3(Math.cos(a) * rad, radius * Math.sin(latitude), Math.sin(a) * rad)
    })
    const path = new T.CatmullRomCurve3(knots, true)
    mesh(
      shell,
      new T.TubeGeometry(path, 150, radius * (tennis ? 0.049 : 0.027), 6, true),
      seam,
      [0, 0, 0],
    )
  }
  if (!tennis) {
    for (const axis of [0, 1])
      mesh(shell, new T.TorusGeometry(radius, 0.0027, 7, 96), seam, [0, 0, 0]).rotation.set(
        (axis * Math.PI) / 2,
        ((1 - axis) * Math.PI) / 2,
        0,
      )
  }
  finish(shell)
  shell.traverse((child) => {
    child.castShadow = false
  })
  return shell
}

export async function tennis() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x97c5de)
  const court = new T.Group()
  scene.add(court)
  box(court, grain(0xba5930, 22, 24), [24, 0.11, 32], [0, -0.055, -9])
  const white = grain(0xfcf9e3, 16, 0.76)
  for (const z of [-2.8, -15.6, -21.1]) box(court, white, [10, 0.002, 0.053], [0, 0.001, z])
  const green = grain(0x145447, 16, 1)
  box(court, green, [32, 1.38, 0.05], [0, 0.69, -19.37])
  const label = paint(1024, 128, (ctx) => {
    ctx.fillStyle = '#f5ebcf'
    ctx.textAlign = 'center'
    ctx.font = 'bold 81px Georgia'
    ctx.fillText('COURT    •    08', 512, 93)
  })
  const mark = new T.MeshStandardMaterial({ map: label, transparent: true, alphaTest: 0.12 })
  for (const x of [-6, 0, 6]) mesh(court, new T.PlaneGeometry(4.9, 0.61), mark, [x, 0.81, -19.33])
  const thread = matte(0x27322e)
  const z = -9.0335
  for (let i = -85; i <= 85; i++)
    column(court, thread, 0.0018, 0.0018, 0.884, [i * 0.0625, 0.442, z], 5)
  for (let i = 0; i < 15; i++)
    rod(court, thread, [-5.32, 0.037 + i * 0.061, z], [5.32, 0.037 + i * 0.061, z], 0.0018, 6)
  box(court, white, [10.72, 0.056, 0.011], [0, 0.887, z])
  box(court, white, [0.054, 0.914, 0.018], [-0.47, 0.457, z])
  for (const x of [-5.38, 5.38]) column(court, green, 0.043, 0.047, 1.08, [x, 0.54, z])
  finish(court)
  bleachers(court, -20.5, false)
  // Rotate around the crossing, so the flight takes the ball across the
  // net while the photographer has a clear side view of its trajectory.
  const angle = 0.54
  court.rotation.y = angle
  court.position.set(-z * Math.sin(angle), 0, z * (1 - Math.cos(angle)))
  daylight(scene, [0, 1, -9], 10.3, -0.91, 1.61)
  const body = ball(0.0335, true)
  const balls = [body.clone(), body, body.clone()]
  scene.add(...balls)
  const subject = new T.Vector3()
  function setTime(seconds: number) {
    balls.forEach((ball, i) => {
      const { x, y, t } = tennisMotion(seconds, i - 1)
      ball.position.set(x, y, z)
      ball.rotation.set(0.4, 1.89, -0.46 - t * 35)
    })
    subject.copy(body.position)
    subject.z += 0.0335
  }
  setTime(0)
  return { scene, subject, setTime }
}

function basket(scene: T.Scene) {
  const frame = new T.Group()
  scene.add(frame)
  const red = matte(0xef4d23)
  const white = matte(0xfff8e2)
  const blue = matte(0x17354e)
  const clear = new T.MeshStandardMaterial({
    color: 0xa2d8e4,
    transparent: true,
    opacity: 0.23,
    roughness: 0.12,
  })
  box(frame, clear, [0.027, 1.05, 1.8], [0.415, 3.422, 0])
  for (const [h, w, y] of [
    [1.05, 1.8, 3.422],
    [0.445, 0.59, 3.276],
  ] as const) {
    for (const s of [-1, 1]) {
      box(frame, white, [0.02, h, 0.033], [0.392, y, (s * w) / 2])
      box(frame, white, [0.02, 0.033, w], [0.392, y + (s * h) / 2, 0])
    }
  }
  for (const z of [-0.9, 0.9]) box(frame, blue, [0.087, 1.16, 0.064], [0.427, 3.422, z])
  box(frame, blue, [0.133, 0.152, 1.97], [0.43, 2.902, 0])
  box(frame, red, [0.17, 0.096, 0.159], [0.306, 3.016, 0])
  box(frame, blue, [1.87, 0.154, 0.157], [1.373, 3.123, 0])
  box(frame, blue, [0.26, 3.21, 0.262], [2.143, 1.605, 0])
  rod(frame, blue, [0.47, 3.766, 0], [1.418, 3.166, 0], 0.045)
  const ring = mesh(frame, new T.TorusGeometry(0.231, 0.01, 10, 64), red, [0, rimHeight, 0])
  ring.rotation.x = Math.PI / 2
  const net = new T.Group()
  frame.add(net)
  for (let i = 0; i < 12; i++) {
    for (const s of [-1, 1]) {
      const pts: XYZ[] = Array.from({ length: 7 }, (_, j) => {
        const a = ((i + s * 0.5 * j) * tau) / 12,
          r = 0.228 - 0.103 * Math.sin(j * 0.376)
        return [r * Math.cos(a), -0.011 - j * 0.074, r * Math.sin(a)]
      })
      branch(net, pts, 0.0034, white, 18)
    }
  }
  finish(net)
  net.position.y = rimHeight
  const ropes = net.children[0] as T.Mesh
  ropes.castShadow = false
  const bend = ropes.geometry.getAttribute('position').clone()
  for (let i = 0; i < bend.count; i++) {
    const travel = 0.064 * (1 - Math.exp(Math.min(0, bend.getY(i) + 0.011) / 0.06))
    bend.setX(i, bend.getX(i) + travel)
  }
  ropes.geometry.morphAttributes.position = [bend]
  ropes.updateMorphTargets()
  finish(frame)
  frame.rotation.y = -0.23
  frame.position.set(rimX, 0, -10)
  return ropes.morphTargetInfluences!
}

export async function hoop() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x182638)
  const net = basket(scene)
  bleachers(scene, -18.7, true)
  const structure = new T.Group()
  scene.add(structure)
  const steel = matte(0x43576c)
  const lights = new T.MeshBasicMaterial({ color: new T.Color(4.2, 3.7, 2.74) })
  const score = paint(1024, 210, (ctx) => {
    ctx.fillStyle = '#132632'
    ctx.fillRect(0, 0, 1024, 210)
    ctx.fillStyle = '#edd7ae'
    ctx.textAlign = 'center'
    ctx.font = 'bold 44px Arial'
    for (const [name, x] of [
      ['HOME', 187],
      ['PERIOD   4', 512],
      ['GUEST', 833],
    ] as const)
      ctx.fillText(name, x, 53)
    ctx.font = 'bold 109px Consolas'
    ctx.fillStyle = '#f2b532'
    ctx.fillText('71', 187, 168)
    ctx.fillText('68', 833, 168)
    ctx.fillStyle = '#f55d41'
    ctx.fillText('02:20', 512, 168)
    ctx.fillStyle = '#06172988'
    for (let y = 0; y < 210; y += 5) ctx.fillRect(0, y, 1024, 1)
  })
  box(structure, steel, [2.32, 0.526, 0.115], [-1.126, 4.661, -18.33])
  mesh(
    structure,
    new T.PlaneGeometry(2.215, 0.446),
    new T.MeshBasicMaterial({ map: score }),
    [-1.126, 4.661, -18.271],
  )
  for (let i = -8; i <= 8; i++) {
    const x = i * 1.047
    rod(structure, steel, [x, 4.72, -22], [x, 6.65, -18], 0.068)
    box(structure, lights, [0.49, 0.095, 0.18], [x, 5.77, -19.54])
    if (Math.abs(i) <= 3) glow(scene, [x, 5.77, -19.42], 1.19, 0xffecd1)
  }
  finish(structure)
  daylight(scene, [0, 3, -10], 5.8, -0.87, 2.1, 0xfff3df, 2.41)
  const body = ball(0.119, false)
  scene.add(body)
  const subject = new T.Vector3()
  function setTime(seconds: number) {
    const { t, x, y } = hoopMotion(seconds)
    body.position.set(x, y, -10)
    body.rotation.set(0.47, 0.76, 0.29 + t * 5)
    subject.set(x, y - 0.018, -9.882)
    const release = Math.max(0, t - 0.106)
    net[0] = T.MathUtils.smoothstep(t, 0, 0.026) * Math.cos(release * 27) * Math.exp(-release * 14)
  }
  setTime(0)
  return { scene, subject, setTime }
}
