import * as T from 'three'
import { instances, leafShape, randomSequence, tau } from '../common'
import { box, column, daylight, finish, grain, matte, oval, rod, sky } from '../field'
import { gable, hedge, masonry, pane } from '../surfaces'

function mill(scene: T.Scene, x: number, z: number) {
  const base = new T.Group()
  base.position.set(x, 0, z)
  scene.add(base)
  const lime = grain(0xfff5d2, 8, 4)
  const wood = grain(0x543829, 2, 0.78)
  const dark = matte(0x213642, 0.56)
  const roof = masonry(0xb9532c, 4, 1, 8)
  const glass = pane()
  column(base, lime, 2.36, 3.83, 10.24, [0, 5.12, 0], 48)
  column(base, wood, 3.56, 3.871, 1.46, [0, 0.731, 0], 48)
  column(base, wood, 2.61, 2.49, 0.26, [0, 10.195, 0], 48)
  oval(base, dark, [2.799, 1.74, 2.799], [0, 10.31, 0], 36)
  column(base, wood, 4.017, 4.017, 0.237, [0, 3.569, 0], 48)
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24,
      c = Math.cos(a),
      s = Math.sin(a)
    column(base, lime, 0.048, 0.048, 1.034, [3.95 * s, 4.17, 3.95 * c], 6)
    rod(
      base,
      lime,
      [3.95 * s, 4.652, 3.95 * c],
      [3.95 * Math.sin(a + tau / 24), 4.652, 3.95 * Math.cos(a + tau / 24)],
      0.059,
    )
    if (i % 3 === 0)
      rod(base, wood, [3.5 * s, 2.047, 3.5 * c], [3.964 * s, 3.443, 3.964 * c], 0.089)
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6
    for (const y of [2.019, 5.234, 7.95]) {
      const r = 3.87 - y * 0.143
      box(base, glass, [0.748, 1.068, 0.263], [r * Math.sin(a), y, r * Math.cos(a)]).rotation.y = a
      box(
        base,
        wood,
        [0.881, 0.114, 0.35],
        [r * Math.sin(a), y - 0.564, r * Math.cos(a)],
      ).rotation.y = a
      box(
        base,
        wood,
        [0.881, 0.116, 0.35],
        [r * Math.sin(a), y + 0.564, r * Math.cos(a)],
      ).rotation.y = a
      box(base, lime, [0.076, 1.052, 0.29], [r * Math.sin(a), y, r * Math.cos(a)]).rotation.y = a
      box(base, lime, [0.751, 0.078, 0.311], [r * Math.sin(a), y, r * Math.cos(a)]).rotation.y = a
    }
  }
  column(base, dark, 0.493, 0.54, 2.164, [0, 9.36, 3.22], 28).rotation.x = Math.PI / 2
  column(base, roof, 0.342, 0.342, 0.13, [0, 9.36, 4.34], 28).rotation.x = Math.PI / 2
  box(base, lime, [7.64, 3.37, 4.33], [7.15, 1.699, -0.94])
  gable(base, lime, [7.64, 1.208, 4.33], [7.15, 3.97, -0.94])
  box(base, wood, [8.207, 0.143, 0.188], [7.15, 4.711, -0.94])
  box(base, wood, [8.193, 0.143, 0.127], [7.15, 3.221, 1.552])
  box(base, wood, [7.71, 0.239, 4.381], [7.15, 0.178, -0.94])
  const shutters = grain(0x256366, 0.3, 0.7)
  for (const s of [-1, 1]) {
    box(base, roof, [8.19, 0.297, 2.97], [7.15, 3.939, -0.94 + s * 1.178]).rotation.x = 0.484 * s
    for (const side of [-1, 1]) {
      const dx = 7.15 + 2.132 * s + side * 0.72
      box(base, shutters, [0.438, 1.46, 0.094], [dx, 1.575, 1.28])
      for (const y of [0.962, 2.174]) box(base, wood, [0.409, 0.054, 0.071], [dx, y, 1.35])
    }
    box(base, glass, [0.925, 1.523, 0.201], [7.15 + 2.132 * s, 1.558, 1.288])
    box(base, wood, [0.087, 3.171, 0.157], [7.15 + 3.66 * s, 1.65, 1.338])
    box(base, lime, [1.08, 0.149, 0.305], [7.15 + 2.132 * s, 0.796, 1.328])
    box(base, lime, [0.067, 1.49, 0.275], [7.15 + 2.132 * s, 1.558, 1.312])
    box(base, lime, [0.936, 0.071, 0.279], [7.15 + 2.132 * s, 1.678, 1.313])
  }
  box(base, wood, [1.136, 2.372, 0.244], [7.15, 1.19, 1.328])
  for (let j = -2; j <= 2; j++) box(base, dark, [0.038, 2.31, 0.071], [7.15 + j * 0.21, 1.19, 1.45])
  for (const y of [0.63, 1.887]) box(base, wood, [1.16, 0.118, 0.13], [7.15, y, 1.486])
  box(base, roof, [0.844, 0.74, 0.974], [9.24, 4.517, -1.616])
  box(base, wood, [0.96, 0.105, 1.12], [9.24, 4.916, -1.616])
  finish(base)
}

// The focus point is the stationary axle. Repeat the actual blade geometry
// across each shutter sub-interval to preserve its curved path at slow speeds.
function sails(scene: T.Scene, x: number, z: number) {
  const blade = new T.Group()
  const ash = matte(0x503428)
  const linen = grain(0xffdeb0, 1, 1.3)
  box(blade, ash, [0.183, 8.59, 0.189], [0, 4.23, 0])
  box(blade, linen, [0.763, 6.24, 0.04], [-0.465, 5.24, -0.036])
  for (const offset of [-0.89, -0.436, 0.543]) {
    box(blade, ash, [0.047, 6.63, 0.071], [offset, 5.19, 0.037])
  }
  for (let j = 0; j < 16; j++)
    box(blade, ash, [1.526, 0.054, 0.071], [-0.173, 1.999 + j * 0.425, 0.069])
  finish(blade)
  const axle = new T.Group()
  axle.position.set(x, 9.36, z + 4.123)
  scene.add(axle)
  const rig = (blade.children as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[]).map((part) => {
    const arms = new T.InstancedMesh(part.geometry, part.material, 4 * 17)
    arms.frustumCulled = false
    // Keep the alpha-enabled program for both live view and a still, so that
    // turning the shutter dial never reuses an opaque compiled shader.
    arms.material.transparent = true
    axle.add(arms)
    return arms
  })
  const turn = new T.Matrix4()
  function setExposure(seconds: number, samples: number) {
    const sweep = (0.714 * seconds) / samples
    const count = Math.min(17, 1 + 2 * Math.floor(sweep * 86))
    for (const arms of rig) {
      arms.count = count * 4
      arms.material.opacity = 1 / count
      arms.material.depthWrite = count === 1
      for (let j = 0; j < count; j++)
        for (let i = 0; i < 4; i++) {
          const delta = sweep * ((j + 0.5) / count - 0.5)
          arms.setMatrixAt(j * 4 + i, turn.makeRotationZ((i * tau) / 4 + delta))
        }
      arms.instanceMatrix.needsUpdate = true
    }
  }
  setExposure(0, 1)
  return {
    setExposure,
    setTime(seconds: number) {
      axle.rotation.z = -0.624 - 0.714 * seconds
    },
  }
}

function tulips(scene: T.Scene) {
  const random = randomSequence(7137)
  const bed = new T.Group()
  scene.add(bed)
  box(bed, grain(0x687d34, 41, 54), [231, 0.24, 214], [0, -0.125, -53])
  const colors = [0xb21f3e, 0xe9ba2a, 0xd64c18, 0xc64181, 0xf6dd91]
  const rows = 19
  const earth = grain(0x495432, 2.1, 23)
  for (let i = 0; i < rows; i++) box(bed, earth, [1.56, 0.297, 49], [(i - 9) * 1.72, 0.166, -28.36])
  finish(bed)
  const bloom = new T.SphereGeometry(1, 8, 2, 0, tau, 0.623, Math.PI - 0.623)
  const vertices = bloom.getAttribute('position')
  const tones = []
  for (let i = 0; i < vertices.count; i++) {
    const y = vertices.getY(i)
    const value = 0.57 + 0.42 * y
    tones.push(value, value, value)
    vertices.setY(i, y > 0.67 ? y + ((i % 9) % 2) * 0.215 : y)
  }
  bloom.setAttribute('color', new T.Float32BufferAttribute(tones, 3))
  bloom.computeVertexNormals()
  const tint = new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true })
  const flowers = instances(scene, bloom, tint, rows * 816, (o, c, i) => {
    const row = i % rows
    o.position.set(
      (row - 9) * 1.72 + (random() - 0.5) * 1.56,
      0.417 + random() * 0.078,
      -4 - random() ** 1.76 * 48,
    )
    o.rotation.set((random() - 0.5) * 0.56, random() * tau, (random() - 0.5) * 0.63)
    o.scale.set(0.049, 0.076, 0.049).multiplyScalar(0.75 + random() * 0.51)
    c.setHex(colors[row % 5]!).multiplyScalar(0.76 + random() * 0.97)
  })
  flowers.receiveShadow = true
  const leaves = instances(
    scene,
    leafShape(1, 3),
    new T.MeshStandardMaterial({ side: T.DoubleSide }),
    rows * 1697,
    (o, c, i) => {
      o.position.set(
        ((i % rows) - 9) * 1.72 + (random() - 0.5) * 1.59,
        0.301,
        -4 - random() ** 1.58 * 48,
      )
      o.rotation.set(random() - 0.5, random() * tau, (random() - 0.5) * 1.3)
      o.scale.set(0.052, 0.188 * random() + 0.072, 0.09)
      c.setHSL(0.21 + random() * 0.05, 0.57, 0.13 + random() * 0.22)
    },
  )
  leaves.receiveShadow = true
}

export async function windmill() {
  const scene = new T.Scene()
  await sky(scene, 'alps', 3.14, 0.214, 0.96)
  tulips(scene)
  hedge(scene, -81, 98, 3.4, 0.146)
  const x = -4.437,
    z = -61.854
  mill(scene, x, z)
  const movement = sails(scene, x, z)
  movement.setTime(0)
  daylight(scene, [0, 5, -58], 35, -0.965, 0.68, 0xffebc9, 3.19, 1.14)
  return { scene, subject: new T.Vector3(x, 9.36, z + 4.405), ...movement }
}
