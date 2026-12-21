import * as T from 'three'
import { instances, mesh, paint, randomSequence, tau, type XYZ } from '../common'
import { box, column, finish, oval } from '../field'
import { traffic } from './bridge'

const lit = (color: number) => new T.MeshBasicMaterial({ color })
const ponds = [
  [-92, 588, 65, 37],
  [84, 665, 66, 32],
  [-8, 947, 133, 71],
  [56, 1109, 47, 26],
] as const
function shoreline(a: number) {
  return (
    1 +
    0.115 * Math.sin(3 * a) +
    0.104 * Math.cos(5 * a) -
    0.071 * Math.sin(7 * a) +
    0.087 * Math.cos(a)
  )
}
function drive(z: number) {
  return 163 + 16 * Math.sin(z * 0.023) + 11 * Math.cos(z * 0.066)
}

/** The view across the park is layered from the south end, with a clearing
 * and curving paths in front of the larger reservoir. */
export function centralPark(scene: T.Scene) {
  const rng = randomSequence(22984)
  const ground = new T.Group()
  const lawn = lit(0x203427),
    bark = lit(0x17181e),
    light = lit(0xffc77f),
    path = lit(0x695449)
  box(ground, lit(0x142823), [442, 0.2, 720], [0, 0.16, 829])
  const reflections = paint(512, 256, (c) => {
    const water = c.createLinearGradient(0, 0, 0, 256)
    water.addColorStop(0, '#0f2d49')
    water.addColorStop(0.58, '#344263')
    water.addColorStop(1, '#19253b')
    c.fillStyle = water
    c.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 30; i++) {
      const x = rng() * 512
      c.fillStyle = rng() > 0.46 ? '#c4daff77' : '#ffc27380'
      for (let j = 0; j < 72; j++) {
        const z = rng() ** 1.8 * 222
        c.fillRect(x + (rng() - 0.5) * (0.089 * z + 7), z, 0.5 + rng() * 6, 0.8 + 1.4 * rng())
      }
    }
  })
  const water = new T.MeshBasicMaterial({ map: reflections })
  for (const [x, z, w, d] of ponds) {
    const basin = new T.CircleGeometry(1, 97)
    const p = basin.getAttribute('position')
    for (let i = 1; i < p.count; i++) {
      const a = Math.atan2(-p.getY(i), p.getX(i))
      const r = shoreline(a)
      p.setXY(i, p.getX(i) * w * r, p.getY(i) * d * r)
    }
    mesh(ground, basin, water, [x, 0.58, z]).rotation.x = -Math.PI / 2
  }
  const loop: XYZ[] = []
  oval(ground, lawn, [85, 0.29, 76], [0, 0.36, 767], 56)
  const sand = lit(0x6c5945)
  for (let i = 0; i < 58; i++) {
    const a = (i * tau) / 58
    loop.push([83 * Math.cos(a), 0.63, 767 + 73 * Math.sin(a)])
  }
  // Softball infields and the path skirting the Great Lawn.
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6 + 0.42
    const patch = mesh(ground, new T.CircleGeometry(16, 18, -0.84, 1.68), sand, [
      66 * Math.cos(a),
      0.76,
      767 + 55 * Math.sin(a),
    ])
    patch.rotation.order = 'YXZ'
    patch.rotation.set(-Math.PI / 2, Math.PI - a, 0)
  }
  function trail(points: XYZ[], radius: number, closed = false) {
    const line = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
      closed,
    )
    const g = new T.TubeGeometry(line, 110, radius, 6, closed)
    g.scale(1, 0.27, 1)
    mesh(ground, g, path, [0, 0.58, 0])
  }
  trail(loop, 2, true)
  const clock = { time: { value: 0 }, interval: { value: 0 } }
  const trafficLanes: ((t: number) => void)[] = []
  for (const side of [-1, 1]) {
    const avenue = new T.Group()
    avenue.position.set(side * 241, 0.08, 813)
    avenue.rotation.y = (side * Math.PI) / 2
    avenue.scale.x = 1.24
    trafficLanes.push(traffic(avenue, clock))
    scene.add(avenue)
    box(ground, lit(0x2b2835), [22, 0.12, 739], [side * 241, 0.035, 817])
    box(ground, path, [5, 0.15, 725], [side * 224, 0.041, 828])
    for (let j = 0; j < 32; j++) {
      const z = 476 + j * 22.3
      for (const x of [229, 254]) {
        column(ground, bark, 0.17, 0.33, 9, [side * x, 4.5, z], 5)
        oval(ground, light, [1.21, 1.46, 1.21], [side * x, 9, z], 6)
      }
    }
    const line: XYZ[] = []
    for (let j = 0; j < 81; j++) {
      const z = 475 + j * 8.8,
        x = side * drive(z)
      line.push([x, 0.51, z])
      if (j % 2 === 0) oval(ground, light, [0.93, 1.25, 0.93], [x, 6, z], 6)
    }
    trail(line, 2.1)
    trail(
      [
        [side * 171, 0.52, 696],
        [side * 123, 0.61, 744],
        [side * 84, 0.72, 767],
        [side * 115, 0.65, 811],
        [side * 166, 0.5, 851],
      ],
      1.28,
    )
  }
  finish(ground)
  scene.add(ground)
  const forest: XYZ[] = []
  for (let i = 0; i < 12810; i++) {
    const x = (rng() - 0.5) * 439,
      z = 471 + rng() * 706
    if (Math.abs(Math.abs(x) - drive(z)) < 5) continue
    if (Math.hypot(x / 84, (z - 767) / 74) < 1) continue
    if (
      ponds.some(([cx, cz, w, d]) => {
        const u = (x - cx) / w,
          v = (z - cz) / d
        return Math.hypot(u, v) < shoreline(Math.atan2(v, u))
      })
    )
      continue
    forest.push([x, 3 + rng() * 3, z])
  }
  const crown = new T.IcosahedronGeometry(1, 0)
  const p = crown.getAttribute('position')
  const color = []
  for (let i = 0; i < p.count; i++) {
    const v = 0.43 + 0.56 * p.getY(i) + 0.23 * Math.sin(p.getX(i) * 5 + p.getZ(i))
    const shade = Math.max(0.18, v)
    color.push(shade, shade, shade)
  }
  crown.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  const leaf = lit(0xffffff)
  leaf.vertexColors = true
  instances(scene, crown, leaf, forest.length, (obj, c, i) => {
    const [x, y, z] = forest[i]!
    const scale = 3 + rng() * 4
    obj.position.set(x, y, z)
    obj.scale.set(scale, scale * (0.96 + rng() * 0.63), scale * 1.14)
    obj.rotation.y = tau * rng()
    const variation = Math.sin(x * 0.063 - z * 0.048) + Math.cos(x * 0.043 + z * 0.091)
    c.set(variation > 0.88 ? 0x58643a : variation < -0.69 ? 0x264452 : 0x2d634c).multiplyScalar(
      0.19 + 0.55 * rng(),
    )
  }).name = 'Park canopy'
  return {
    setTime(seconds: number) {
      clock.time.value = seconds
      for (const lane of trafficLanes) lane(seconds)
    },
    setExposure(seconds: number, samples: number) {
      clock.interval.value = seconds / samples
    },
  }
}
