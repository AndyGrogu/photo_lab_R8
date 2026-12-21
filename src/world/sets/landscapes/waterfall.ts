import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { World } from '../../types'
import {
  batchParts,
  branch,
  environment,
  fern,
  instances,
  leafMaterial,
  leafShape,
  randomSequence,
  shadowSpot,
  sun,
  surface,
  tau,
  type XYZ,
} from '../common'
import { cascade } from './cascade'
import { reflectingWater } from '../water'

function strata() {
  const g = new T.SphereGeometry(1, 24, 13)
  const pos = g.getAttribute('position')
  const c: number[] = []
  const ridge = (n: number) => Math.sign(n) * Math.abs(n) ** 0.63
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    const r = 1 + 0.1 * Math.sin(x * 6 + z * 8 + y * 5) + 0.078 * Math.cos(y * 15 + z * 4)
    pos.setXYZ(i, r * ridge(x), ridge(y) + 0.1 * Math.sin(x * 5 - z * 4), r * ridge(z))
    const light = 0.22 + 0.62 * T.MathUtils.smoothstep(y, -0.73, 1)
    c.push(light * 0.82, light, light * 0.85)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  g.computeVertexNormals()
  return g
}

// Terraced rock faces match the different spill heights. Larger scans are
// reserved for the rocks immediately beside the pool and closest to the lens.
function gorge(scene: T.Scene, stone: T.Texture, normal: T.Texture, scans: T.Group) {
  const random = randomSequence(93661)
  normal.colorSpace = T.NoColorSpace
  const ledges: [XYZ, XYZ][] = [
    [
      [-0.48, 1.16, -10.12],
      [2.36, 1.74, 1.21],
    ],
    [
      [-0.39, 2.81, -9.83],
      [1.84, 0.35, 0.99],
    ],
    [
      [1.99, 0.81, -9.57],
      [1.39, 1.16, 1.19],
    ],
    [
      [1.89, 1.72, -9.03],
      [1.19, 0.37, 0.78],
    ],
    [
      [-2.87, 0.54, -8.59],
      [1.21, 0.91, 0.83],
    ],
    [
      [-2.68, 2.19, -10.1],
      [1.44, 1.41, 1.09],
    ],
    [
      [3.59, 1.14, -8.69],
      [1.13, 1.64, 1.26],
    ],
    [
      [-0.77, 3.14, -11.8],
      [3.3, 0.33, 1.95],
    ],
    [
      [1.94, 2.32, -10.57],
      [1.68, 0.96, 1.36],
    ],
    [
      [4.24, 0.19, -6.89],
      [1.31, 0.67, 1.18],
    ],
    [
      [-4.18, 0.17, -6.36],
      [1.29, 0.91, 1.3],
    ],
  ]
  for (let i = 0; i < 68; i++) {
    const depth = random() * 16.8 - 6.8
    const width = 1.16 + random() * 1.71
    const height = 0.8 + random() * 2.93
    // Open out the near bank to leave room for a lateral viewpoint change.
    const x = (i % 2 ? 1 : -1) * (3.84 + width + random() * 2.38 + Math.max(0, 6 - depth) * 0.88)
    ledges.push([
      [x, 0.16 * height, -depth],
      [width, height, 1.46 + random() * 1.82],
    ])
  }
  for (let i = 0; i < 13; i++) {
    ledges.push([
      [(i - 6) * 2.62, 1.6, -13.6 - random()],
      [1.96, 2.8 * random() + 0.39, 2.8],
    ])
  }
  const rock = new T.MeshStandardMaterial({
    map: stone,
    normalMap: normal,
    vertexColors: true,
    roughness: 0.78,
    normalScale: new T.Vector2(1.28, 1.28),
  })
  const walls = instances(scene, strata(), rock, ledges.length, (o, color, i) => {
    const [origin, size] = ledges[i]!
    o.position.set(...origin)
    o.scale.set(...size)
    o.rotation.set(0, i < 9 ? 0 : random() * 0.46, random() * 0.08 - 0.04)
    color.setHex(i % 3 ? 0xc3d6bc : 0xd1d1c8).multiplyScalar(0.48 + random() * 0.63)
  })
  walls.castShadow = walls.receiveShadow = true
  const stones: [XYZ, XYZ, number][] = [
    [[2.21, -0.14, -4.43], [0.81, 0.72, 0.81], -0.88],
    [[-2.69, 0.13, -6.14], [0.56, 0.81, 0.64], 1.36],
    [[-0.97, -0.12, -4.1], [0.49, 0.54, 0.47], 0.24],
    [[1.07, 0.06, -7.6], [0.65, 0.54, 0.68], 0.41],
    [[-1.93, 0.06, -3.41], [0.81, 0.73, 0.71], 0.47],
    [[-1.72, -0.17, -7.43], [0.69, 0.73, 0.65], -0.59],
  ]
  scans.children.forEach((child, i) => {
    const [origin, size, angle] = stones[i]!
    child.position.set(...origin)
    child.rotation.y = angle
    child.scale.set(...size)
    child.castShadow = child.receiveShadow = true
    // The rock darkens at the waterline. Bake the tint once into each scan.
    const boulder = child as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>
    const vertices = boulder.geometry.getAttribute('position')
    const tint = new T.BufferAttribute(new Float32Array(vertices.count * 3), 3)
    for (let j = 0; j < vertices.count; j++) {
      const y = origin[1] + vertices.getY(j) * size[1]
      const dry = T.MathUtils.smoothstep(y, 0, 0.12)
      tint.setXYZ(j, 0.21 + dry * 0.53, 0.33 + dry * 0.61, 0.39 + dry * 0.42)
    }
    boulder.geometry.setAttribute('color', tint)
    boulder.material.vertexColors = true
    shadowSpot(scene, [origin[0], 0.005, origin[2]], 2.7 * size[0], 3.35 * size[2], 0.88)
  })
  scene.add(scans)
  return [walls, scans]
}

function canopy(scene: T.Scene, bark: T.Texture, stones: T.Object3D[]) {
  const random = randomSequence(839)
  const timber = new T.MeshStandardMaterial({ map: bark, color: 0x715f46, roughness: 0.95 })
  const sprays: T.CatmullRomCurve3[] = []
  for (const side of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const x = side * (j === 0 ? 3.96 : 1.86 + random() * 5)
      const z = j === 0 ? -7.28 : -10.96 - random() * 3
      branch(
        scene,
        [
          [x, -0.2, z],
          [x * 1.02, 3.9, z],
          [x * 1.08, 6.4, z - 0.3],
          [x * 0.91, 11, z],
        ],
        0.096 + random() * 0.14,
        timber,
      )
      for (let k = 0; k < 2; k++) {
        const y = 3.1 + j * 0.6 + k * 0.97
        sprays.push(
          branch(
            scene,
            [
              [x, y, z],
              [x * 0.81, y + 0.12, z + 0.37],
              [x * 0.71, y + 0.51, z + 0.69],
              [x * 0.44, y + 0.44, z + 0.8],
            ],
            0.026,
            timber,
            9,
          ),
        )
      }
    }
  }
  batchParts(scene, timber)
  const foliage = leafMaterial()
  foliage.emissive.setHex(0x0d1d01)
  const leaves = instances(scene, leafShape(), foliage, 1730, (o, c, i) => {
    sprays[i % sprays.length]!.getPoint(random(), o.position)
    o.position.y += 0.12 * random()
    o.rotation.set(random() * tau, random() * tau, random() * tau)
    o.scale.set(0.044 + random() * 0.117, 0.14 + random() * 0.18, 0.18)
    c.setHSL(0.17 + 0.132 * random(), 0.76, 0.033 + random() ** 2 * 0.38)
  })
  leaves.castShadow = true
  const roots: [number, number][] = [
    [-3.57, 1.23],
    [-3.04, 0.36],
    [1.35, 0.35],
    [3.26, 0.19],
    [1.82, 0.21],
    [-1.54, 0.25],
    [1.62, 2.81],
    [-2.08, 2.91],
    [-2.15, 1.19],
    [-3.38, 1.56],
    [2.86, 1.93],
    [3.28, 1.78],
    [3.47, 0.92],
    [-3.39, 2.86],
    [0.98, 2.83],
  ]
  // Plant each fern into the front surface of the actual scanned rock.
  for (const rock of stones) rock.updateMatrixWorld(true)
  const ray = new T.Raycaster()
  const anchors = roots.map(([x, y]) => {
    ray.set(new T.Vector3(x, y, 0), new T.Vector3(0, 0, -1))
    return ray.intersectObjects(stones)[0]!.point
  })
  const undergrowth = instances(
    scene,
    fern(),
    new T.MeshStandardMaterial({ side: T.DoubleSide }),
    roots.length * 20,
    (o, c, i) => {
      o.position.copy(anchors[Math.floor(i / 20)]!)
      o.rotation.set(0.13 + random() * 1.13, i * 2.4, random() * 0.34, 'YXZ')
      o.scale.setScalar(0.19 + random() * 0.57)
      c.setHSL(0.163 + random() * 0.131, 0.68 + random() * 0.21, 0.032 + 0.267 * random() ** 2)
    },
  )
  undergrowth.receiveShadow = true
  const strands = instances(scene, leafShape(), foliage, anchors.length * 51, (o, c, i) => {
    const row = i % 17
    const stem = Math.floor(i / 17)
    o.position.copy(anchors[Math.floor(stem / 3)]!)
    o.position.x += 0.07 * Math.sin(stem * 2.43) + row * 0.004 * Math.cos(stem)
    o.position.y += 0.067 - row * 0.033
    o.position.z += 0.04 + 0.14 * Math.sin(row * 0.12)
    o.rotation.set(
      0.14 + random() * 0.39,
      random(),
      Math.PI + (row % 2 ? 1 : -1) * (0.3 + random() * 0.7),
      'YXZ',
    )
    o.scale.set(0.031 + random() * 0.057, 0.061 + random() * 0.052, 0.094)
    c.setHSL(0.172 + random() * 0.141, 0.72, 0.017 + random() ** 2 * 0.143)
  })
  strands.receiveShadow = true
}

export async function waterfall(): Promise<World> {
  const scene = new T.Scene()
  const [{ scene: scans }, rock, normal, bark] = await Promise.all([
    new GLTFLoader().loadAsync('./sets/rocks/rock_moss_set_01.gltf'),
    surface('mossy_rock', 2.6, 1.27),
    surface('mossy_rock_nor_gl', 2.6, 1.27),
    surface('bark_brown_01', 1, 4),
    environment(scene, 'xanderklinge', 1.68, 43, 0.78),
  ])
  scene.getObjectByName('Environment')!.position.y -= 0.12
  const { clock, ...water } = reflectingWater(scene, 'pool')
  cascade(scene, clock)
  const stones = gorge(scene, rock, normal, scans)
  canopy(scene, bark, stones)
  scene.add(new T.HemisphereLight(0xd7eeff, 0xb4d399, 1.42))
  sun(scene, [0, 1.5, -7], [-6.8, 10.9, 4.6], 6, 0xffefd1, 2.64)
  return { scene, subject: new T.Vector3(0, 1.35, -8), ...water }
}
