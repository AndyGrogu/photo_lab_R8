import * as T from 'three'
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js'
import {
  branch,
  environment,
  instances,
  leafMaterial,
  leafShape,
  mesh,
  model,
  modelMesh,
  randomSequence,
  shadowSpot,
  tau,
  type XYZ,
} from '../common'
import { box, column, daylight, finish, grain, matte, oval, rod } from '../field'
import { contacts, pane, shade } from '../surfaces'

function rooftop(scene: T.Scene) {
  const random = randomSequence(578)
  const clay = grain(0xbf6f4c, 1.26, 1.53)
  clay.bumpMap = clay.map
  clay.bumpScale = 0.0016
  const eaves = new T.Group()
  scene.add(eaves)
  box(eaves, grain(0xffd8a6, 3, 0.37), [7, 1.9, 1.1], [0, 0.22, -4.39])
  box(eaves, matte(0x574c3c), [7.1, 0.025, 1.13], [0, 1.178, -4.39])
  const roof = new T.BoxGeometry(0.298, 0.047, 1.16)
  const coping = instances(eaves, roof, clay, 25, (obj, color, i) => {
    obj.position.set((i - 12) * 0.3, 1.2075, -4.39)
    color.setScalar(0.89 + 0.22 * random())
  })
  coping.receiveShadow = true
  for (const z of [-3.815, -4.958]) {
    const rows = instances(
      scene,
      new T.CylinderGeometry(0.042, 0.049, 0.235, 12, 1, true, Math.PI / 2, Math.PI),
      clay,
      50,
      (obj, color, i) => {
        obj.position.set((i - 25) * 0.136, 1.163, z)
        obj.rotation.x = -1.32
        color.setScalar(0.56 + random() * 0.6)
      },
    )
    rows.receiveShadow = true
  }
  const iron = matte(0x3a3330)
  const shutter = grain(0x287c74, 0.68, 0.48)
  const glass = pane()
  const wall = [grain(0xf3cc9d, 1.34, 2.87), grain(0xdeb07b, 1.67, 3.18)]
  const trim = matte(0xfaedd0)
  for (let i = -2; i < 3; i++) {
    const x = i * 1.82 + 0.088
    box(eaves, wall[Math.abs(i % 2)]!, [1.81, 4, 0.5], [x, 1, -9.7])
    box(eaves, glass, [0.83, 1.28, 0.06], [x, 1.47, -9.42])
    for (const y of [0.98, 1.217]) box(eaves, iron, [1.262, 0.037, 0.042], [x, y, -9.135])
    for (let j = -5; j <= 5; j++)
      column(eaves, iron, 0.011, 0.013, 0.394, [x + j * 0.111, 1.038, -9.134], 6)
    box(eaves, trim, [1.29, 0.074, 0.37], [x, 0.826, -9.267])
    box(eaves, trim, [1.18, 0.07, 0.252], [x, 2.146, -9.311])
    for (const a of [-1, 1]) {
      for (let j = 0; j < 11; j++)
        box(
          eaves,
          shutter,
          [0.41, 0.11, 0.04],
          [x + a * 0.64, 0.903 + j * 0.108, -9.379],
        ).rotation.x = -0.27
      box(eaves, trim, [0.037, 1.33, 0.067], [x + a * 0.428, 1.47, -9.385])
    }
    box(eaves, trim, [1.05, 0.067, 0.17], [x, 0.81, -9.36])
    box(eaves, trim, [0.86, 0.021, 0.038], [x, 1.49, -9.37])
    column(eaves, trim, 0.014, 0.014, 1.2, [x, 1.47, -9.37], 8)
  }
  finish(eaves)
  const leaves = instances(scene, leafShape(), leafMaterial(), 560, (o, c, i) => {
    const a = i * 2.4
    const centre = i % 2 ? 0.417 : -0.63
    o.position.set(
      centre + random() * 0.29 - 0.138,
      1.341 + random() ** 2 * 0.344,
      -4.58 + 0.18 * Math.cos(a),
    )
    o.scale.set(0.036, 0.084, 0.035)
    o.rotation.set(0.72, a, random() * 2.7 - 1.35)
    c.setHSL(0.21 + random() * 0.09, 0.64, 0.12 + random() * 0.25)
  })
  leaves.castShadow = leaves.receiveShadow = true
  const flowers = new T.Group()
  scene.add(flowers)
  const pink = matte(0xe67374)
  const cream = matte(0xffda71)
  const green = matte(0x6f8635)
  const pots = grain(0x9a452e, 1.12, 0.42)
  pots.vertexColors = true
  for (const x of [0.417, -0.63]) {
    const pot = column(flowers, pots, 0.177, 0.126, 0.127, [x, 1.295, -4.604], 32)
    shade(pot.geometry, (_, y) => 0.62 + (0.34 * y) / 0.064)
    const lip = column(flowers, pots, 0.187, 0.181, 0.021, [x, 1.36, -4.604], 32)
    shade(lip.geometry, (_, y) => 0.74 + (0.21 * y) / 0.011)
    column(flowers, iron, 0.164, 0.164, 0.012, [x, 1.369, -4.604], 32)
  }
  contacts(
    scene,
    [
      [0.417, 1.232, -4.604],
      [-0.63, 1.232, -4.604],
    ],
    0.521,
    0.446,
    0.78,
  )
  for (let i = 0; i < 20; i++) {
    const x = (i % 2 ? 0.435 : -0.646) + random() * 0.25 - 0.15
    const y = 1.421 + random() * 0.306
    const z = -4.66 + 0.21 * Math.sin(i * 7)
    rod(flowers, green, [i % 2 ? 0.417 : -0.63, 1.366, -4.604], [x, y, z], 0.0018, 5)
    for (let j = 0; j < 5; j++) {
      const a = (j * tau) / 5
      oval(
        flowers,
        pink,
        [0.012, 0.019, 0.007],
        [x + 0.014 * Math.sin(a), y + 0.014 * Math.cos(a), z],
        8,
      ).rotation.z = -a
    }
    oval(flowers, cream, [0.009, 0.009, 0.007], [x, y, z + 0.004], 8)
  }
  finish(flowers)
}

function face(body: T.Group, height: number) {
  const whiskers = matte(0xb09177)
  const face = new T.Group()
  face.scale.setScalar(height)
  body.add(face)
  const blue = matte(0x408fbc, 0.28)
  const pupil = matte(0x100f15, 0.18)
  const shine = new T.MeshBasicMaterial({ color: 0xffffff })
  for (const side of [-1, 1]) {
    const x = -0.08 + side * 0.0568
    oval(face, blue, [0.0233, 0.0164, 0.009], [x, 0.8156, 0.4628])
    oval(face, pupil, [0.0115, 0.0142, 0.007], [x, 0.817, 0.4688])
    oval(face, shine, [0.0037, 0.0037, 0.002], [x - 0.006, 0.822, 0.4755])
    for (let i = 0; i < 5; i++) {
      const start: XYZ = [-0.08 + side * 0.034, 0.747 - i * 0.005, 0.501]
      const mid: XYZ = [-0.08 + side * 0.105, 0.719 + i * 0.008, 0.527 + i * 0.001]
      const end: XYZ = [-0.08 + side * (0.218 - i * 0.007), 0.654 + i * 0.021, 0.513 - i * 0.003]
      branch(face, [start, mid, end], 0.00046, whiskers, 12)
    }
  }
  finish(face)
  return body.localToWorld(new T.Vector3(-0.1368, 0.817, 0.4758).multiplyScalar(height))
}

function fur(body: T.Group) {
  const source = modelMesh(body)
  const random = randomSequence(172)
  // setRandomGenerator is present in r185 but absent from its declaration.
  const sampler = new MeshSurfaceSampler(source) as MeshSurfaceSampler & {
    setRandomGenerator(fn: () => number): MeshSurfaceSampler
  }
  sampler.setRandomGenerator(random).build()
  const count = 56000
  const geometry = new T.BufferGeometry()
  const position = new T.BufferAttribute(new Float32Array(count * 9), 3)
  const normal = new T.BufferAttribute(new Float32Array(count * 9), 3)
  const uv = new T.BufferAttribute(new Float32Array(count * 6), 2)
  const p = new T.Vector3(),
    n = new T.Vector3(),
    tex = new T.Vector2()
  const sideways = new T.Vector3(),
    tip = new T.Vector3()
  const down = new T.Vector3(0, -1, 0)
  for (let i = 0; i < count; i++) {
    sampler.sample(p, n, undefined, tex)
    const length = (0.008 + random() * 0.047) * (p.y > 0.37 ? 0.29 : 1)
    const r = 0.001 + random() * 0.002
    sideways.crossVectors(down, n).normalize().multiplyScalar(r)
    tip
      .copy(p)
      .addScaledVector(n, length * 0.41)
      .addScaledVector(down, length * 0.9)
    tip.x += (random() - 0.5) * length * 0.51
    position.setXYZ(3 * i, p.x - sideways.x, p.y, p.z - sideways.z)
    position.setXYZ(3 * i + 1, p.x + sideways.x, p.y, p.z + sideways.z)
    position.setXYZ(3 * i + 2, tip.x, tip.y, tip.z)
    for (let j = 0; j < 3; j++) {
      uv.setXY(3 * i + j, tex.x, tex.y)
      normal.setXYZ(3 * i + j, n.x, n.y, n.z)
    }
  }
  geometry.setAttribute('position', position)
  geometry.setAttribute('normal', normal)
  geometry.setAttribute('uv', uv)
  const coat = mesh(
    source,
    geometry,
    new T.MeshStandardMaterial({ map: source.material.map, roughness: 1 }),
    [0, 0, 0],
  )
  coat.raycast = () => {}
  coat.castShadow = false
}

export async function cat() {
  const scene = new T.Scene()
  const [cat] = await Promise.all([
    model('birman-cat', 0.39),
    environment(scene, 'cambridge', -0.39, 40, 1.15),
  ])
  cat.position.set(-0.058, 1.231, -4.291)
  cat.rotation.y = 0.116
  scene.add(cat)
  fur(cat)
  const subject = face(cat, 0.39)
  rooftop(scene)
  shadowSpot(scene, [-0.085, 1.2314, -4.235], 0.386, 0.41, 0.71)
  scene.environmentIntensity = 0.77
  daylight(scene, subject.toArray(), 1.17, -0.89, 0.67, 0xffdeac, 2.78, 1.24)
  return { scene, subject }
}
