import * as T from 'three'
import {
  branch,
  environment,
  instances,
  leafShape,
  mesh,
  model,
  randomSequence,
  tau,
  type XYZ,
} from '../common'
import { daylight, matte, oval } from '../field'
import { reflectingWater } from '../water'

function lavender(scene: T.Scene, root: XYZ, tip: XYZ, tint: T.Color, seed: number) {
  const stem = matte(0x577043)
  const random = randomSequence(seed)
  const path = branch(
    scene,
    [
      root,
      [(root[0] + tip[0]) * 0.5 - 0.018, (root[1] + tip[1]) * 0.5, (root[2] + tip[2]) * 0.5],
      tip,
    ],
    0.0017,
    stem,
    10,
  )
  const leaves = instances(
    scene,
    leafShape(),
    new T.MeshStandardMaterial({ side: T.DoubleSide }),
    14,
    (obj, c, i) => {
      const a = i * 2.38
      path.getPoint(0.21 + 0.046 * i, obj.position)
      obj.rotation.set(0.84, a, 0.08, 'YXZ')
      obj.scale.set(0.006, 0.086 - i * 0.003, 0.015)
      c.setHex(0x83a169)
    },
  )
  leaves.receiveShadow = true
  const flower = instances(
    scene,
    new T.SphereGeometry(1, 7, 5),
    matte(0xffffff),
    114,
    (obj, c, i) => {
      const a = i * 2.4
      const u = i / 114
      path.getPoint(0.82 + u * 0.18, obj.position)
      const r = (0.006 + 0.002 * Math.sin(u * 33)) * (1 - 0.86 * u ** 5)
      obj.position.x += r * Math.sin(a)
      obj.position.z += r * Math.cos(a)
      obj.rotation.set(0.68, a, 0.03, 'YXZ')
      obj.scale.set(0.0026, 0.005 - random() * 0.001, 0.0031)
      c.copy(tint).multiplyScalar(0.58 + random() * 0.94)
    },
  )
  flower.castShadow = flower.receiveShadow = true
}

export async function butterfly() {
  const scene = new T.Scene()
  const [insect] = await Promise.all([
    model('monarch-butterfly', 0.086),
    environment(scene, 'eilenriede_park', -0.38, 44, 1.16),
  ])
  const random = randomSequence(318)
  const target = new T.Vector3(-0.012, 0.816, -0.408)
  insect.rotation.set(-0.11, 0.34, -0.38)
  const local = new T.Vector3(0, 0.60076, 0.22305)
    .multiplyScalar(0.086)
    .applyQuaternion(insect.quaternion)
  insect.position.copy(target).sub(local)
  scene.add(insect)
  // Keep two fine antennae readable when inspecting a macro crop.
  const dark = matte(0x261829)
  for (const side of [-1, 1]) {
    const tip: XYZ = [side * 0.013, 0.075, 0.023]
    branch(
      insect,
      [[side * 0.003, 0.054, 0.018], [side * 0.006, 0.062, 0.021], tip],
      0.00026,
      dark,
      12,
    )
    oval(insect, dark, [0.0006, 0.0012, 0.0006], tip)
  }
  lavender(scene, [0.074, 0.34, -0.445], [-0.016, 0.815, -0.418], new T.Color(0xaf87de), 88)
  lavender(scene, [0.105, 0.36, -0.44], [0.056, 0.836, -0.461], new T.Color(0x805ec8), 21)
  lavender(scene, [-0.092, 0.32, -0.356], [-0.109, 0.799, -0.402], new T.Color(0x886ac0), 2)
  // Hundreds of more distant flower spikes share just two draw calls.
  const tips = Array.from(
    { length: 820 },
    () => new T.Vector3(random() * 3.8 - 1.9, 0.64 + random() * 0.36, -0.63 - random() * 2.8),
  )
  instances(
    scene,
    new T.CylinderGeometry(0.002, 0.004, 0.71, 5),
    matte(0x799044),
    tips.length,
    (obj, c, i) => {
      obj.position.copy(tips[i]!)
      obj.position.y -= 0.36
      c.setScalar(0.8 + random() * 0.7)
    },
  )
  instances(scene, new T.SphereGeometry(1, 6, 4), matte(0xffffff), tips.length * 6, (obj, c, i) => {
    obj.position.copy(tips[Math.floor(i / 6)]!)
    obj.position.y += 0.014 * (i % 6)
    obj.scale.set(0.012, 0.019, 0.012).multiplyScalar(0.62 + random() * 0.43)
    c.setHSL(0.722 + random() * 0.05, 0.51, 0.28 + random() * 0.27)
  })
  instances(
    scene,
    new T.SphereGeometry(0.007, 6, 4),
    new T.MeshBasicMaterial({ color: new T.Color(2.3, 1.96, 0.78) }),
    128,
    (obj, c) => {
      obj.position.set(random() * 2 - 1, 0.69 + 0.5 * random(), -0.78 - random() * 1.8)
      obj.scale.setScalar(0.53 + random() * 0.94)
      c.setScalar(0.55 + random())
    },
  )
  daylight(scene, target.toArray(), 0.42, -0.7, 0.85, 0xffecd5, 2.4)
  return { scene, subject: target }
}

function rushes(scene: T.Scene) {
  const random = randomSequence(108)
  const reeds = Array.from({ length: 3900 }, () => {
    const z = -(27 + random() ** 1.65 * 25)
    const x = random() * 42 - 21
    const open = Math.min(1, Math.abs(x + 0.18) * 0.52)
    return [x, 0.27 + random() * (0.48 + open * 0.92) + (-z - 27) * 0.018, z] as XYZ
  })
  for (const side of [-1, 1]) {
    for (let i = 0; i < 62; i++)
      reeds.push([side * (0.9 + random() * 0.87), 0.35 + random() ** 2 * 1.07, -17 - random() * 4])
  }
  const stalk = matte(0xf9dc91)
  const seeds = matte(0xffefcc)
  instances(
    scene,
    new T.CylinderGeometry(0.003, 0.009, 1, 4, 1, true),
    stalk,
    reeds.length,
    (obj, c, i) => {
      const [x, y, z] = reeds[i]!
      obj.position.set(x - 0.05 * y, y * 0.5 - 0.09, z)
      obj.rotation.z = -0.1
      obj.scale.set(1, y, 1)
      c.setHSL(0.114 + random() * 0.09, 0.58, 0.24 + random() * 0.37)
    },
  )
  instances(scene, new T.SphereGeometry(1, 5, 3), seeds, reeds.length, (obj, c, i) => {
    const [x, y, z] = reeds[i]!
    obj.position.set(x, y - 0.1, z)
    obj.rotation.z = -0.21 - random() * 0.65
    obj.scale.set(0.009, 0.083, 0.009).multiplyScalar(0.55 + random())
    c.setHSL(0.087 + random() * 0.04, 0.67, 0.26 + random() * 0.55)
  })
  const grasses = instances(
    scene,
    leafShape(1, 3),
    new T.MeshStandardMaterial({ side: T.DoubleSide }),
    9000,
    (obj, c, i) => {
      const [x, y, z] = reeds[i % reeds.length]!
      obj.position.set(x - 0.058 * y, random() * 0.45 * y, z)
      obj.rotation.set(random() * 0.74, random() * tau, random() * 0.78)
      obj.scale.set(0.043, 0.17 + 0.29 * y, 0.07)
      c.setHSL(0.13 + random() * 0.1, 0.59, 0.1 + random() * 0.35)
    },
  )
  grasses.receiveShadow = true
}

export async function crane() {
  const scene = new T.Scene()
  const [bird] = await Promise.all([
    model('red-crowned-crane', 1.56),
    environment(scene, 'eilenriede_park', 1.11, 95, 0.78),
  ])
  bird.rotation.y = 1.35
  bird.position.set(-0.297, -0.165, -24.117)
  scene.add(bird)
  // Submerge the scan's stand, but leave a clean reflection of the legs.
  const iris = new T.Vector3(-0.01994, 0.96715, 0.22905).multiplyScalar(1.56)
  const eye = mesh(bird, new T.SphereGeometry(0.0082, 18, 12), matte(0x402314), iris.toArray())
  mesh(
    eye,
    new T.SphereGeometry(0.0019, 10, 6),
    new T.MeshBasicMaterial({ color: 0xfff6df }),
    [-0.0076, 0.0026, 0.0009],
  )
  const subject = bird.localToWorld(iris.clone().add(new T.Vector3(-0.008, 0, 0.0018)))
  rushes(scene)
  scene.fog = new T.FogExp2(0xc9b198, 0.008)
  daylight(scene, [0, 0.7, -24], 4.2, -1.04, 0.62, 0xffd8a0, 1.76)
  const { setTime, setExposure, dispose } = reflectingWater(scene, 'calm')
  return { scene, subject, setTime, setExposure, dispose }
}
