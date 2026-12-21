import * as T from 'three'
import { instances, mesh, randomSequence, surface, tau, type XYZ } from '../common'
import { daylight, finish, grain, matte, oval, rod } from '../field'
import { ridge } from './ridge'
import { flyBy, gust } from '../air'
import { mist, skyLight } from '../atmosphere'

/** Sandstone spires share deep vertical fluting. The winter granite recedes
 * faster towards a sloping crown. Individual ribs continue across ledges. */
async function peaks(scene: T.Group, snow: boolean) {
  const random = randomSequence(1117)
  const cliff = new T.Group()
  const rock = new T.MeshStandardMaterial({
    color: snow ? 0xb3d2ff : 0xffdfbd,
    map: await surface('mossy_rock', 3, 9),
    roughness: 0.94,
    vertexColors: true,
  })
  const trees: XYZ[] = []
  const plants: XYZ[] = []
  function peak(x: number, z: number, y: number, radius: number, distant = false) {
    const geo = new T.CylinderGeometry(1, 1, 1, distant ? 42 : 60, distant ? 24 : 36)
    const p = geo.getAttribute('position')
    const colors = []
    const seed = tau * random()
    const tone = new T.Color()
    const tilt = random() - 0.5
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i))
      const t = 0.5 - p.getY(i)
      const flute = Math.sin(a * 12 + seed + 0.56 * t) + 0.55 * Math.cos(a * 23 + seed + 0.9 * t)
      const fold = 0.15 * Math.sin(a * 3 + seed) + 0.13 * Math.sin(a * 5 - seed) + 0.085 * flute
      const shelf = Math.sin(t * 32 + seed) * 0.041 + 0.023 * Math.cos(t * 88 - seed)
      const width = snow ? 0.23 + 1.97 * t ** 0.72 : 0.84 + 0.62 * t - 0.17 * Math.exp(-t * 35)
      // The UV seam and cap duplicate vertices. Keep the displacement periodic
      // in angle so every copy on the same ring meets its neighbour.
      const fissure =
        0.017 * Math.sin(a * 31 + seed + 113 * t) + 0.009 * Math.cos(a * 43 - 77 * t - seed)
      const r = radius * width * (1 + fold + shelf + fissure)
      const px = p.getX(i) * r + tilt * t * radius
      const py =
        -t * 175 -
        Math.max(0, y - 80) * t * t +
        radius *
          (tilt * p.getX(i) * 0.4 +
            0.16 * Math.cos(a * 4 + seed) * Math.exp(-t * 24) +
            0.026 * Math.sin(17 * a + seed + 71 * t))
      const pz = p.getZ(i) * r * 0.87
      p.setXYZ(i, px, py, pz)
      const top = t === 0
      const moss = top || (!snow && t < 0.63 && random() < 0.052 + Math.max(0, shelf))
      tone
        .set(moss ? (snow ? 0xffffff : 0x679466) : 0xfff2df)
        .multiplyScalar(snow && top ? 2.42 : 0.64 + 0.21 * flute + random() * 0.28)
      colors.push(tone.r, tone.g, tone.b)
      if (!snow && moss && px * x + pz * z < 0 && random() < 0.37)
        plants.push([x + px, y + py, z + pz])
      if (top && random() < 0.12) trees.push([x + px, y + py, z + pz])
    }
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geo.computeVertexNormals()
    mesh(cliff, geo, rock, [x, y, z])
  }
  for (let i = 0; i < 32; i++) {
    const d = 240 + random() * 420
    peak((random() - 0.5) * 1.6 * d, -d, 80 + (random() - 0.22) * d * 0.27, 14 + random() * 24)
  }
  if (snow) {
    peak(-90, -188, 109, 52)
    peak(-40, -212, 127, 47)
    peak(61, -165, 121, 37)
    peak(85, -161, 109, 28)
    peak(8, -171, 69, 31)
  } else {
    peak(-67, -194, 103, 14)
    peak(-34, -213, 69, 14)
    peak(-16, -182, 76, 8)
    peak(52, -230, 111, 14)
    peak(42, -201, 87, 10)
    peak(28, -221, 83, 7)
    peak(0, -181, 84, 11)
    peak(-48, -114, 75, 15)
    peak(41, -104, 66, 15)
  }
  for (let i = 0; i < 78; i++) {
    const a = 0.62 + random() * (tau - 1.24),
      d = 124 + random() * 486
    peak(
      d * Math.sin(a),
      -d * Math.cos(a),
      80 + (0.28 * random() - 0.08) * d,
      (snow ? 24 : 13) + random() * 28,
      true,
    )
  }
  if (!snow) trees.push([0, 84, -175])
  finish(cliff)
  scene.add(cliff)
  const leaves = matte(0xffffff)
  const foliage = new T.DodecahedronGeometry(1, 0)
  instances(scene, foliage, leaves, plants.length, (obj, color, i) => {
    obj.position.set(...plants[i]!)
    obj.scale.set(1.1 + random() * 1.7, 0.8 + random(), 1.4)
    obj.rotation.y = random() * tau
    color.setHSL(0.19 + random() * 0.14, 0.35, 0.14 + random() * 0.17)
  })
  const height = trees.map(() => 1.6 + random() * 3.5)
  if (!snow) height[height.length - 1] = 6.7
  instances(
    scene,
    new T.CylinderGeometry(0.09, 0.19, 1, 5),
    matte(0x302b22),
    trees.length,
    (obj, _, i) => {
      obj.position.set(...trees[i]!)
      obj.position.y += height[i]! * 0.34
      obj.scale.y = height[i]! * 0.96
    },
  )
  instances(scene, foliage, leaves, trees.length * 14, (obj, color, i) => {
    const index = Math.floor(i / 14)
    const h = height[index]!
    obj.position.set(...trees[index]!)
    obj.position.x += (random() - 0.5) * h * 0.7
    obj.position.y += h * (0.54 + random() * 0.46)
    obj.scale.set(h * (0.1 + random() * 0.23), h * 0.105, h * 0.25)
    color.set(snow ? 0xe1f2fe : 0x244732).multiplyScalar(0.53 + random() * 0.95)
  })
}

async function mountainView(snow: boolean) {
  const scene = new T.Scene()
  scene.fog = new T.FogExp2(snow ? 0xd0e6f9 : 0xa4bece, snow ? 0.005 : 0.0026)
  skyLight(
    scene,
    snow ? 0xf4fafb : 0xffdfbc,
    snow ? 0x538dbc : 0x719dba,
    [-0.24, 0.107, -1],
    snow ? 0xb5dbfa : 0xffcb86,
    0.68,
  )
  const mountains = new T.Group()
  if (snow) mountains.position.y = -84.48
  scene.add(mountains)
  daylight(
    scene,
    [0, 85 + mountains.position.y, 4],
    23,
    -1.22,
    0.51,
    snow ? 0xfff9e0 : 0xffda9b,
    3.62,
    1.34,
  )
  await peaks(mountains, snow)
  const cloud = mist(mountains, snow ? 0xf3fbff : 0xfaefe4, snow ? 0.46 : 0.29, 86)
  const random = randomSequence(4697)
  for (let i = 0; i < 85; i++) {
    const d = 110 + random() * 360
    cloud(
      (random() - 0.5) * d * 1.48,
      34 + random() * 24 + (d - 110) * 0.12,
      -d,
      d * (0.33 + random() * 0.5),
      12 + random() * 34,
    )
  }
  for (let i = 0; i < 52; i++) {
    const a = 0.62 + random() * (tau - 1.24),
      d = 100 + random() * 360
    cloud(d * Math.sin(a), 39 + random() * 32, -d * Math.cos(a), d * 0.8, 26 + random() * 52)
  }
  return scene
}

export async function zhangjiajie() {
  const scene = await mountainView(false)
  const breeze = ridge(scene, false)
  const birds = flyBy(
    scene,
    'raven',
    [
      [-55, 102, -40],
      [1, 90, -29],
      [49, 98, -51],
      [32, 116, -96],
      [-48, 112, -87],
    ],
    10.7,
    2,
  )
  return {
    scene,
    subject: new T.Vector3(0, 89.3, -175),
    animals: birds.animals,
    motionRate: birds.motionRate,
    setTime(t: number) {
      breeze(t)
      birds.setTime(t)
    },
  }
}

/** Ice builds up on the windward side of the needles, leaving the dark
 * underside and the scales of the cone visible at close focus. */
export async function huangshan() {
  const scene = await mountainView(true)
  const breeze = ridge(scene, true)
  const twig = new T.Group()
  const bark = new T.MeshStandardMaterial({
    map: await surface('bark_brown_01', 1, 3),
    color: 0xbf9d86,
    roughness: 0.92,
  })
  const ice = matte(0xf2fcff)
  const rng = randomSequence(315)
  const tips: XYZ[] = []
  function sprig(a: XYZ, b: XYZ, r: number) {
    rod(twig, bark, a, b, r)
    oval(twig, bark, [r, r, r], b, 8)
    rod(twig, ice, [a[0], a[1] + r * 0.78, a[2]], [b[0], b[1] + r * 0.91, b[2]], r * 0.74)
    const dir = new T.Vector3(...b).sub(new T.Vector3(...a))
    for (let i = 0; i < 9; i++) {
      const t = 0.35 + 0.65 * rng()
      tips.push([a[0] + dir.x * t, a[1] + dir.y * t, a[2] + dir.z * t])
    }
  }
  const limb: XYZ[] = [
    [-0.94, 1.15, -1.41],
    [-0.41, 1.43, -1.08],
    [-0.21, 1.47, -1.04],
    [-0.086, 1.57, -0.99],
    [0.011, 1.577, -0.977],
    [0.22, 1.63, -1.09],
    [0.35, 1.596, -1.16],
  ]
  for (let i = 1; i < limb.length; i++) {
    const a = limb[i - 1]!,
      b = limb[i]!
    sprig(a, b, 0.037 / i)
    for (let j = 0; j < 6; j++) {
      const end: XYZ = [
        b[0] + (rng() - 0.38) * 0.23,
        b[1] + 0.02 + rng() * 0.117,
        b[2] + (rng() - 0.56) * 0.21,
      ]
      sprig(b, end, 0.0035)
    }
  }
  instances(twig, new T.DodecahedronGeometry(1), ice, tips.length * 7, (obj, color, i) => {
    obj.position.set(...tips[Math.floor(i / 7)]!)
    obj.position.x += rng() * 0.019
    obj.position.y += rng() * 0.028
    obj.position.z += (rng() - 0.5) * 0.029
    obj.scale.setScalar(0.002 + rng() * 0.004)
    obj.rotation.z = rng() * tau
    color.setScalar(0.8 + rng() * 0.32)
  })
  const cone = new T.Group()
  cone.position.set(0, 1.523, -0.975)
  cone.rotation.z = -0.24
  const scales = grain(0x804221, 1, 1)
  const scale = new T.SphereGeometry(1, 8, 6)
  instances(cone, scale, scales, 130, (obj, color, i) => {
    const a = i * 2.39996
    const t = i / 130
    const r = 0.023 * Math.sin((0.08 + 0.92 * t) * Math.PI) ** 0.68
    obj.position.set(r * Math.cos(a), 0.043 - 0.096 * t, r * Math.sin(a))
    obj.rotation.set(0, -a, 0.49 + 0.25 * t, 'YXZ')
    obj.scale.set(0.012, 0.0046, 0.008)
    color.setScalar(0.45 + rng() * 0.96)
  })
  instances(cone, scale, ice, 85, (obj, _, i) => {
    const a = i * 2.39996,
      t = i / 130,
      r = 0.025 * Math.sin((0.08 + 0.92 * t) * Math.PI) ** 0.68 + 0.002
    obj.position.set(r * Math.cos(a), 0.049 - 0.096 * t, r * Math.sin(a))
    obj.rotation.set(0, -a, 0.42, 'YXZ')
    obj.scale.set(0.01 - rng() * 0.003, 0.004, 0.007)
  })
  rod(twig, bark, [0.011, 1.577, -0.977], [0, 1.56, -0.975], 0.005)
  finish(twig)
  twig.add(cone)
  instances(
    twig,
    new T.ConeGeometry(1, 1, 5),
    matte(0xffffff),
    tips.length * 39,
    (obj, color, i) => {
      const tip = tips[Math.floor(i / 39)]!
      const angle = rng() * tau
      const length = 0.019 + 0.042 * rng()
      const frosted = i % 5 !== 0
      const radius = frosted ? 0.00125 + 0.0011 * rng() : 0.0009
      const dir = new T.Vector3(
        Math.cos(angle) + 0.46,
        rng() * 1.65 - (frosted ? 0.13 : 0.88),
        Math.sin(angle),
      ).normalize()
      obj.position.set(...tip).addScaledVector(dir, length * 0.45)
      obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir)
      obj.scale.set(radius, length, radius)
      color.set(frosted ? 0xe1f4ff : 0x24514a).multiplyScalar(0.72 + rng() * 0.53)
    },
  )
  const base = new T.Vector3(...limb[0]!)
  const joint = new T.Group()
  joint.position.copy(base)
  twig.position.copy(base).negate()
  joint.add(twig)
  scene.add(joint)
  const subject = new T.Vector3(0, 1.52, -0.96)
  function tilt(t: number) {
    const wind = gust(t)
    return new T.Euler(
      0.008 * wind * Math.sin(t * 4),
      0.014 * wind,
      0.021 * wind * Math.sin(t * 5.8),
    )
  }
  const coneOffset = subject.clone().sub(base)
  return {
    scene,
    subject,
    setTime(t: number) {
      breeze(t)
      joint.rotation.copy(tilt(t))
      subject.copy(coneOffset).applyEuler(joint.rotation).add(base)
    },
    motionRate(camera: T.PerspectiveCamera, t: number) {
      const tip = subject.clone().project(camera)
      if (tip.z > 1 || Math.abs(tip.x) > 1.2 || Math.abs(tip.y) > 1.2) return 0
      const next = coneOffset
        .clone()
        .applyEuler(tilt(t + 0.01))
        .add(base)
      return (100 * next.distanceTo(subject)) / subject.distanceTo(camera.position)
    },
  }
}
