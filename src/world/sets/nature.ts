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
  sun,
  surface,
  tau,
  type XYZ,
} from './common'

function petals() {
  const random = randomSequence(1884)
  const map = paint(192, 384, (ctx) => {
    const tint = ctx.createLinearGradient(0, 384, 0, 0)
    tint.addColorStop(0, '#863536')
    tint.addColorStop(0.23, '#ffc99f')
    tint.addColorStop(0.83, '#fff0ee')
    tint.addColorStop(1, '#ffe5db')
    ctx.fillStyle = tint
    ctx.fillRect(0, 0, 192, 384)
    for (let i = 0; i < 430; i++) {
      const x = random() * 192
      ctx.beginPath()
      ctx.moveTo(x * 0.52 + 46, 384)
      ctx.bezierCurveTo(x * 0.86 + 16, 240, x + random() * 19 - 9, 130, x, random() * 70)
      ctx.strokeStyle = random() < 0.5 ? '#ffefec48' : '#99222412'
      ctx.lineWidth = 0.3 + random() * 0.88
      ctx.stroke()
    }
  })
  return new T.MeshStandardMaterial({
    map,
    side: T.DoubleSide,
    roughness: 0.69,
    bumpMap: map,
    bumpScale: 0.00021,
  })
}

function petal(detailed: boolean) {
  // One curved petal in the local XY plane. The ridges and raised sides throw
  // real shadows as the subject turns away from the camera.
  return new ParametricGeometry(
    (u, v, p) => {
      const edge = 2 * u - 1
      const width = 0.0125 * (0.008 + Math.sin(Math.PI * v ** 1.24)) ** 0.62
      p.set(
        width * edge,
        0.004 + v * (0.054 - 0.0009 * Math.cos(6 * u * Math.PI)),
        v * (0.013 - 0.015 * v) +
          edge ** 2 * width * 0.32 +
          v * (0.00047 * Math.cos(7 * Math.PI * u) + 0.0017 * Math.sin(4 * u + 9 * v)),
      )
    },
    detailed ? 12 : 5,
    detailed ? 18 : 7,
  )
}

function garden(scene: T.Scene): T.Vector3 {
  const random = randomSequence(71503)
  const petalMaterial = petals()
  const stemMaterial = new T.MeshStandardMaterial({ color: 0x42622c, roughness: 0.79 })
  const pollenMaterial = new T.MeshStandardMaterial({ roughness: 0.77 })
  const outer = petal(false)
  const core = new T.IcosahedronGeometry(1, 0)
  const stems: T.CatmullRomCurve3[] = []
  function bloom(
    at: XYZ,
    size: number,
    tint: number,
    azimuth: number,
    elevation: number,
    hero = false,
  ) {
    const flower = new T.Group()
    scene.add(flower)
    flower.position.set(...at)
    flower.rotation.set(elevation, azimuth, random() * tau, 'YXZ')
    flower.scale.setScalar(size)
    const count = hero ? 35 : 17
    const blades = instances(
      flower,
      hero ? petal(true) : outer,
      petalMaterial,
      count,
      (o, color, i) => {
        const radial = i / count
        o.rotation.set(
          radial ** 2 * 0.5 + 0.09 * random() - 0.13,
          random() * 0.32 - 0.16,
          i * 2.39996 + random() * 0.062,
          'ZXY',
        )
        o.scale.set(0.89 + random() * 0.34, 1.1 - radial * 0.53 + random() * 0.105, 1)
        o.position.z = radial * 0.004
        color
          .setHex(tint)
          .lerp(new T.Color(0xfff8de), random() * 0.2)
          .multiplyScalar(0.81 + 0.27 * random())
      },
    )
    blades.receiveShadow = blades.castShadow = hero
    const total = hero ? 430 : 51
    const centre = instances(flower, core, pollenMaterial, total, (o, color, i) => {
      const a = i * 2.39996323
      const r = Math.sqrt(i / total)
      const z = 0.015 - r * r * 0.005
      o.position.set(0.014 * r * Math.cos(a), 0.014 * r * Math.sin(a), z)
      o.scale.set(0.00092, 0.00091, 0.00172 + random() * 0.00137)
      if (!hero) o.scale.multiplyScalar(3)
      o.rotation.set(-0.58 * r * Math.sin(a), 0.58 * r * Math.cos(a), a)
      color.setHex(r > 0.64 ? 0xffba2a : 0xbc670e).multiplyScalar(0.5 + 0.92 * random())
    })
    centre.castShadow = centre.receiveShadow = hero
    mesh(flower, new T.SphereGeometry(0.0135, 24, 10), stemMaterial, [0, 0, 0.001])
    const [x, y, z] = at
    stems.push(
      branch(
        scene,
        [
          [x, y, z],
          [x + 0.015, y - 0.04, z - 0.031],
          [x - 0.05, y - 0.53, z - 0.05],
          [x - 0.04, 0, z - 0.2],
        ],
        size * 0.0035,
        stemMaterial,
      ),
    )
  }
  bloom([-0.014, 0.996, -0.477], 1, 0xff485a, 0.26, -0.19, true)
  bloom([0.094, 1.049, -0.636], 0.89, 0xffce59, -0.83, -0.55)
  bloom([-0.145, 1.023, -0.711], 1.15, 0xff9f82, 0.47, -0.32)
  bloom([-0.105, 0.927, -0.457], 0.68, 0xffe6a5, 1.02, -0.28)
  bloom([0.037, 0.975, -0.856], 0.78, 0xff5ba5, -0.35, -0.61)
  for (let i = 0; i < 10; i++) {
    bloom(
      [random() * 1.04 - 0.52, 0.83 + random() * 0.42, -1.07 - random() * 0.74],
      0.81 + random() * 0.43,
      i % 2 ? 0xf3c979 : 0xe16284,
      random() * 2 - 1,
      -0.28 - random(),
    )
  }
  const leaf = leafMaterial()
  const blade = leafShape()
  instances(scene, blade, leaf, stems.length * 10, (o, color, i) => {
    stems[Math.floor(i / 10)]!.getPoint(0.39 + 0.056 * (i % 10), o.position)
    o.rotation.set(1.05 + random() * 0.52, i * 2.4 + 1.8, 0.04, 'YXZ')
    o.scale.set(0.045 + random() * 0.034, 0.106 + random() * 0.06, 0.084)
    color.setHSL(0.21 + random() * 0.12, 0.49 + random() * 0.39, 0.055 + random() * 0.17)
  })
  // A second bed gives the wide end of the zoom real intermediate distances.
  const bed = Array.from(
    { length: 112 },
    () => new T.Vector3(random() * 1.5 - 0.75, 0.81 + random() * 0.39, -0.86 - random() * 1.1),
  )
  instances(
    scene,
    new T.CylinderGeometry(0.0019, 0.003, 1, 5),
    stemMaterial,
    bed.length,
    (o, _, i) => {
      const stem = bed[i]!
      o.position.set(stem.x, stem.y / 2, stem.z)
      o.scale.y = stem.y
    },
  )
  instances(scene, blade, leaf, bed.length * 10, (o, color, i) => {
    o.position.copy(bed[Math.floor(i / 10)]!)
    o.position.y *= 1 - 0.055 * (i % 10)
    o.rotation.set(0.48 + random() * 0.88, i * 2.4, 0.04, 'YXZ')
    o.scale.set(0.046 + random() * 0.037, 0.1 + random() * 0.092, 0.084)
    color.setHSL(0.21 + random() * 0.12, 0.46 + random() * 0.39, 0.048 + random() * 0.21)
  })
  return new T.Vector3(-0.009, 0.999, -0.46)
}

/** Fit fine contour feathers to the actual kingfisher surface, following the
 * grain of its plumage. Each takes its colour from the original GLB's UVs. */
function plumage(bird: T.Group) {
  const surface = modelMesh(bird)
  const random = randomSequence(2203)
  const points = surface.geometry.getAttribute('position')
  const normals = surface.geometry.getAttribute('normal')
  const uv = surface.geometry.getAttribute('uv')
  bird.updateMatrixWorld()
  const pixels = document.createElement('canvas')
  pixels.width = pixels.height = 512
  const context = pixels.getContext('2d')!
  context.drawImage(surface.material.map!.image as CanvasImageSource, 0, 0, 512, 512)
  const colors = context.getImageData(0, 0, 512, 512).data
  const locations: number[] = []
  const sample = new T.Vector3()
  for (let i = 0; i < points.count; i += 2) {
    sample.fromBufferAttribute(points, i).applyMatrix4(surface.matrixWorld)
    if (
      sample.y > 0.047 &&
      sample.z < 0.056 &&
      !(sample.y > 0.16 && sample.y < 0.198 && sample.z > 0.007)
    ) {
      locations.push(i)
    }
  }
  const feather = new ParametricGeometry(
    (u, v, p) => {
      p.set((u - 0.5) * (0.042 + Math.sin(v * Math.PI)), v, 0.15 * Math.sin(v * Math.PI))
    },
    1,
    3,
  )
  const wing = new T.MeshStandardMaterial({ roughness: 0.73 })
  const rotation = new T.Matrix4()
  const x = new T.Vector3(),
    down = new T.Vector3(),
    n = new T.Vector3()
  instances(bird, feather, wing, locations.length, (o, color, j) => {
    const i = locations[j]!
    o.position.fromBufferAttribute(points, i).applyMatrix4(surface.matrixWorld)
    n.fromBufferAttribute(normals, i).normalize()
    down
      .set(0.37 * (random() - 0.5), -0.8, -1)
      .projectOnPlane(n)
      .normalize()
    x.crossVectors(down, n)
    o.quaternion.setFromRotationMatrix(rotation.makeBasis(x, down, n))
    o.scale.set(0.0012 + random() * 0.0019, 0.0038 + random() * 0.004, 0.002)
    const u = Math.min(511, Math.floor(uv.getX(i) * 512))
    const v = Math.min(511, Math.floor(uv.getY(i) * 512))
    const index = (v * 512 + u) * 4
    color
      .setRGB(
        colors[index]! / 255,
        colors[index + 1]! / 255,
        colors[index + 2]! / 255,
        T.SRGBColorSpace,
      )
      .multiplyScalar(0.73 + 0.63 * random())
  })
}

function waterside(scene: T.Scene, bird: T.Group, bark: T.Texture) {
  const random = randomSequence(509)
  const wood = new T.MeshStandardMaterial({
    map: bark,
    bumpMap: bark,
    bumpScale: 0.0017,
    roughness: 0.84,
  })
  bark.center.set(0.5, 0.5)
  bark.rotation = Math.PI / 2
  plumage(bird)
  bird.position.set(-0.044, 1.358, -8.025)
  bird.rotation.y = 1.3
  scene.add(bird)
  mesh(
    scene,
    new T.SphereGeometry(0.0055, 24, 16),
    new T.MeshStandardMaterial({ color: 0x100a05, roughness: 0.17 }),
    [-0.0192, 1.541, -8.0055],
  )
  mesh(
    scene,
    new T.SphereGeometry(0.00086, 12, 8),
    new T.MeshBasicMaterial({ color: 0xf8fbff }),
    [-0.0181, 1.543, -8.0006],
  )
  branch(
    scene,
    [
      [-1, -0.1, -8.21],
      [-0.65, 1.24, -8.12],
      [-0.26, 1.34, -8.065],
      [-0.067, 1.38, -8.037],
      [0.21, 1.4, -8.169],
      [0.57, 1.61, -8.26],
    ],
    0.0157,
    wood,
    45,
  )
  branch(
    scene,
    [
      [0.155, 1.39, -8.13],
      [0.18, 1.43, -8.122],
      [0.223, 1.558, -8.117],
      [0.312, 1.601, -8.122],
    ],
    0.005,
    wood,
  )
  branch(
    scene,
    [
      [-0.193, 1.351, -8.055],
      [-0.284, 1.29, -8.064],
      [-0.45, 1.275, -8.044],
    ],
    0.007,
    wood,
  )
  const leaf = leafMaterial()
  instances(scene, leafShape(), leaf, 12, (o, color, i) => {
    const t = i / 12
    o.position.set(0.224 + 0.084 * t, 1.557 + 0.045 * t, -8.12)
    o.rotation.set(random() * 1.27, random() * tau, (i % 2 ? 0.36 : -2.92) + random() * 0.87)
    o.scale.set(0.011 + random() * 0.018, 0.038 + random() * 0.051, 0.036)
    color.setHSL(0.18 + 0.08 * random(), 0.67, 0.11 + 0.26 * random())
  })
  const reed = new ParametricGeometry(
    (u, v, p) => p.set((u - 0.5) * (1 - v * 0.99), v, 0.17 * v * v),
    1,
    6,
  )
  instances(scene, reed, leaf, 860, (o, color) => {
    o.position.set(random() * 5.4 - 2.7, -0.06, -12 - random() * 5)
    o.rotation.set(random() * 0.33, random() * tau, (random() - 0.5) * 0.85)
    o.scale.set(0.016 + random() * 0.052, 1.08 + random() * 1.4, 0.43)
    color.setHSL(0.108 + 0.19 * random(), 0.46 + 0.42 * random(), 0.015 + 0.173 * random())
  })
  const rushes = Array.from(
    { length: 32 },
    () => new T.Vector3(random() * 5.8 - 2.9, 1.22 + random() * 0.93, -12.4 - random() * 2.3),
  )
  instances(
    scene,
    new T.CylinderGeometry(0.003, 0.006, 1, 5),
    new T.MeshStandardMaterial({ color: 0x897142 }),
    rushes.length,
    (o, _, i) => {
      o.position.copy(rushes[i]!)
      o.scale.y = o.position.y
      o.position.y *= 0.5
    },
  )
  instances(
    scene,
    new T.CapsuleGeometry(0.015, 0.14, 3, 6),
    new T.MeshStandardMaterial({ color: 0x73462b }),
    rushes.length,
    (o, _, i) => {
      o.position.copy(rushes[i]!)
    },
  )
  return new T.Vector3(-0.0192, 1.541, -8)
}

export async function nature(id: 'bird' | 'flower'): Promise<World> {
  const scene = new T.Scene()
  const macro = id === 'flower'
  const sky = environment(
    scene,
    macro ? 'eilenriede_park' : 'lakeside',
    macro ? 0.25 : 2.24,
    48,
    0.77,
  )
  const subject = macro
    ? garden(scene)
    : waterside(
        scene,
        ...(await Promise.all([model('common-kingfisher', 0.21), surface('bark_brown_01', 1, 14)])),
      )
  scene.add(new T.HemisphereLight(0xe5f4ff, 0xffe4ab, 1.13))
  sun(scene, subject.toArray(), [-1.5, 1.65, 1.1], macro ? 0.22 : 0.48, 0xfff2cb, 2.59)
  await sky
  return { scene, subject }
}
