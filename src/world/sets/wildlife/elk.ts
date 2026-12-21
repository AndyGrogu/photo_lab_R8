import * as T from 'three'
import { tau, type XYZ } from '../common'
import { column, finish, matte, oval } from '../field'

// The animal stops on the near part of the loop before heading back into
// the trees. Distances are metres, measured from the overlook.
export function elkClearing(x: number, z: number) {
  return Math.abs(Math.hypot((x - 8.5) / 20, (z - 48) / 13) - 1) < 0.09
}

export function meadowElk(scene: T.Scene, height: (x: number, z: number) => number) {
  const animal = new T.Group()
  animal.name = 'wapiti'
  const coat = matte(0xaf7946),
    shade = matte(0x62412d),
    bib = matte(0x51372a)
  const rump = matte(0xe9c28a),
    nose = matte(0x231914),
    glint = matte(0xf1dbc2)
  oval(animal, coat, [0.77, 0.326, 0.273], [0, 1.034, 0], 23)
  oval(animal, coat, [0.324, 0.36, 0.253], [0.443, 1.015, 0], 18)
  oval(animal, coat, [0.337, 0.31, 0.265], [-0.435, 1.049, 0], 18)
  oval(animal, rump, [0.151, 0.224, 0.214], [-0.674, 1.096, 0], 17)
  oval(animal, shade, [0.048, 0.124, 0.049], [-0.806, 1.119, 0], 11).rotation.z = -0.26
  oval(animal, bib, [0.237, 0.309, 0.226], [0.563, 1.03, 0], 16)
  for (const side of [-1, 1]) {
    const haunch = oval(animal, coat, [0.213, 0.286, 0.13], [-0.46, 0.926, side * 0.13], 16)
    haunch.rotation.z = -0.32
    const shoulder = oval(animal, coat, [0.145, 0.268, 0.115], [0.434, 0.938, side * 0.139], 16)
    shoulder.rotation.z = 0.19
  }
  const neck = new T.Group()
  neck.position.set(0.513, 1.124, 0)
  column(neck, bib, 0.116, 0.225, 0.69, [0.287, 0, 0], 15).rotation.z = -Math.PI * 0.5
  oval(neck, shade, [0.35, 0.122, 0.121], [0.28, 0.08, 0], 12)
  const head = new T.Group()
  head.position.x = 0.64
  oval(head, shade, [0.204, 0.132, 0.116], [0.062, 0.018, 0], 16)
  oval(head, shade, [0.202, 0.089, 0.093], [0.203, -0.033, 0], 16).rotation.z = -0.14
  oval(head, rump, [0.126, 0.05, 0.073], [0.26, -0.099, 0], 14)
  oval(head, nose, [0.061, 0.057, 0.08], [0.374, -0.061, 0], 12)
  const ears: T.Object3D[] = []
  for (const side of [-1, 1]) {
    oval(head, nose, [0.032, 0.022, 0.018], [0.136, 0.058, 0.103 * side], 12)
    oval(head, glint, [0.008, 0.007, 0.007], [0.147, 0.067, 0.118 * side], 6)
    const ear = new T.Group()
    ear.position.set(-0.041, 0.094, 0.061 * side)
    oval(ear, shade, [0.051, 0.147, 0.029], [0, 0.095, 0], 12)
    oval(ear, rump, [0.038, 0.1, 0.026], [0.016, 0.092, 0.008 * side], 10)
    ear.rotation.x = side * 0.72
    ears.push(ear)
    head.add(ear)
  }
  finish(head)
  finish(neck)
  neck.add(head)
  animal.add(neck)
  finish(animal)
  const legs: ((stride: number, walking: number) => void)[] = []
  const up = new T.Vector3(0, 1, 0)
  for (const fore of [true, false]) {
    for (const side of [-1, 1]) {
      const limb = new T.Group()
      const upper = column(limb, coat, fore ? 0.092 : 0.132, 0.046, 0.51, [0, 0.71, 0], 10)
      const shin = column(limb, shade, 0.048, 0.025, 0.48, [0, 0.28, 0], 9)
      const knee = oval(limb, shade, [0.059, 0.068, 0.051], [0, 0.46, 0], 9)
      const hoof = oval(limb, nose, [0.078, 0.052, 0.043], [0, 0.05, 0], 9)
      const hip = new T.Vector3(fore ? 0.472 : -0.461, 0.949, side * 0.148)
      const axis = new T.Vector3()
      const between = (bone: T.Mesh, a: T.Vector3, b: T.Vector3, length: number) => {
        axis.subVectors(a, b)
        bone.scale.y = axis.length() / length
        bone.position.lerpVectors(a, b, 0.5)
        bone.quaternion.setFromUnitVectors(up, axis.normalize())
      }
      legs.push((stride: number, walking: number) => {
        const phase = stride + (side < 0 ? Math.PI : 0) + (fore ? Math.PI * 0.57 : 0)
        const lift = Math.max(0, Math.sin(phase)) * walking
        hoof.position.set(
          hip.x + (fore ? 1 : -1) * side * 0.083 + 0.265 * walking * Math.cos(phase),
          0.041 + 0.138 * lift,
          hip.z,
        )
        knee.position.lerpVectors(hip, hoof.position, 0.5)
        knee.position.x += (fore ? 1 : -1) * (0.048 + 0.098 * lift)
        between(upper, hip, knee.position, 0.51)
        between(shin, knee.position, hoof.position, 0.48)
      })
      animal.add(limb)
    }
  }
  scene.add(animal)
  // The head reaches down while the legs are planted. Both branches of the
  // closed track meet at zero velocity, so pause and seek are reversible.
  function phase(t: number) {
    const seconds = T.MathUtils.euclideanModulo(t - 9, 82)
    const u = (Math.max(0, seconds - 6) / 76) * tau
    return u - 0.56 * Math.sin(u) - 0.22 * Math.sin(2 * u)
  }
  function position(a: number): XYZ {
    const x = 8.5 + 20 * Math.sin(a),
      z = 48 - 13 * Math.cos(a)
    return [x, height(x, z), z]
  }
  const ahead = new T.Vector3()
  const face = new T.Vector3()
  function setTime(t: number) {
    const a = phase(t)
    const [x, y, z] = position(a)
    animal.position.set(x, y, z)
    const d = ahead.set(...position(a + 0.023)).sub(animal.position)
    animal.rotation.set(0, -Math.atan2(d.z, d.x), Math.atan2(d.y, Math.hypot(d.x, d.z)), 'YXZ')
    const speed = ((phase(t + 0.01) - a + tau) % tau) * 100
    const walking = T.MathUtils.smoothstep(speed, 0.002, 0.042)
    const at = T.MathUtils.euclideanModulo(t - 9, 82)
    const feed = T.MathUtils.smoothstep(at, 0.4, 1.9) * (1 - T.MathUtils.smoothstep(at, 3.6, 5.14))
    neck.rotation.z = 0.927 - 2.08 * feed + 0.038 * Math.sin(t * 4)
    head.rotation.z = -1.39 + 1.32 * feed + 0.018 * Math.cos(3 * t)
    head.rotation.y = 0.25 * Math.sin(t * 0.92)
    ears.forEach((ear, i) => (ear.rotation.z = 0.54 + 0.27 * Math.sin(t * 2.03 + i)))
    for (const leg of legs) leg(a * 68, walking)
    head.localToWorld(face.set(0.136, 0.058, 0))
  }
  function motionRate(camera: T.PerspectiveCamera, t: number) {
    const p = animal.position.clone()
    p.y += 1
    const distance = p.distanceTo(camera.position)
    p.project(camera)
    if (Math.abs(p.x) > 1.3 || Math.abs(p.y) > 1.3 || p.z > 1) return 0
    return (0.37 + 20 * ((phase(t + 0.01) - phase(t) + tau) % tau) * 100) / distance
  }
  return { setTime, motionRate, face }
}
