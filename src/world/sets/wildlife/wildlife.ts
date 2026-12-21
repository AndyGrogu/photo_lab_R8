import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { World } from '../../types'
import {
  environment,
  fern,
  instances,
  leafMaterial,
  leafShape,
  mesh,
  randomSequence,
  shadowSpot,
  sun,
  surface,
  tau,
} from '../common'
import { runningFox } from './fox'

// The whole running circuit is level. The banks rise towards the trees and
// gradually hide the transition from 3D ground to the distant panorama.
function soil(x: number, z: number) {
  const bank = Math.max(0, Math.abs(x) - 2.25, -z - 20, z - 6)
  return (
    Math.min(bank * 0.17, 1) *
    (0.82 + 0.29 * Math.sin(1.83 * x + z) + 0.28 * Math.cos(x - 0.75 * z))
  )
}

function trail(scene: T.Scene, earth: T.Texture, bark: T.Texture) {
  const random = randomSequence(73241)
  const floor = new T.PlaneGeometry(64, 64, 96, 96)
  floor.rotateX(-Math.PI / 2).translate(0, 0, -12)
  const positions = floor.getAttribute('position')
  const color = new T.Color()
  const mossGreen = new T.Color(0x607131)
  const colors: number[] = []
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const z = positions.getZ(i)
    const y = soil(x, z)
    positions.setY(i, y)
    const edge = T.MathUtils.smoothstep(Math.abs(x) + y * 4, 0.4, 3.5)
    color.setHex(0xefd6b5).lerp(mossGreen, edge)
    const shade = Math.sin(2.7 * x + z) + Math.cos(1.5 * z - x)
    color.multiplyScalar(0.62 + 0.14 * shade + random() * 0.19)
    colors.push(color.r, color.g, color.b)
  }
  floor.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  floor.computeVertexNormals()
  earth.anisotropy = 8
  const ground = mesh(
    scene,
    floor,
    new T.MeshStandardMaterial({ map: earth, vertexColors: true, roughness: 1 }),
    [0, 0, 0],
  )
  ground.castShadow = false
  const trunks = instances(
    scene,
    new T.CylinderGeometry(0.55, 1, 15, 12),
    new T.MeshStandardMaterial({ map: bark, roughness: 0.9 }),
    96,
    (o, tint, i) => {
      const x = i < 30 ? random() * 20 - 10 : (i % 2 ? 1 : -1) * (2.84 + random() * 14)
      const z = i < 30 ? -23.75 - random() * 12 : 8 - random() * 31
      const radius = 0.097 + random() * 0.34
      o.position.set(x, 7, z)
      o.scale.set(radius, 1, radius)
      o.rotation.set(0.12 * random() - 0.06, random() * tau, random() * 0.16 - 0.08)
      tint.setHex(0xacaa92).multiplyScalar(0.37 + random())
    },
  )
  trunks.receiveShadow = trunks.castShadow = true
  const moss = new T.MeshStandardMaterial({ roughness: 1, map: earth })
  const rocks = instances(scene, new T.IcosahedronGeometry(1, 1), moss, 189, (o, tint, i) => {
    const x = i < 62 ? random() * 15 - 7.5 : (i % 2 ? 1 : -1) * (2.48 + random() * 7)
    const z = i < 62 ? -22 - random() * 9 : -random() * 23
    const size = 0.11 + random() * 0.52
    o.position.set(x, soil(x, z), z)
    o.scale.set(size, size * (0.34 + random() * 0.45), size * 0.85)
    o.rotation.y = random() * tau
    tint.setHex(i % 3 ? 0x616d38 : 0xb5a993)
  })
  rocks.castShadow = rocks.receiveShadow = true
}

function margin(z: number) {
  return 0.55 + Math.min(1, Math.abs(z + 12) / 4.6) * 1.4
}

function brush(scene: T.Scene) {
  const random = randomSequence(393)
  const greenery = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.85 })
  // Give the 100 mm view a succession of distinct distance cues, keeping the
  // turns clear even when the camera is raised above the animal.
  const roots = Array.from({ length: 306 }, (_, i) => {
    const background = i < 96
    const z = background ? -20.6 - random() * 9 : -1.2 - random() * 19.4
    const x = background ? random() * 13 - 6.5 : (i % 2 ? 1 : -1) * (margin(z) + random() ** 2 * 5)
    return new T.Vector3(x, soil(x, z) - 0.042, z)
  })
  const shrubs = instances(scene, fern(), greenery, roots.length * 4, (o, c, i) => {
    o.position.copy(roots[Math.floor(i / 4)]!)
    const height = Math.abs(o.position.x) < 2 && o.position.z > -20 ? 0.29 : 0.68
    o.rotation.set(-0.5 + 1.02 * random(), i * 2.4, random() * 0.56 - 0.28, 'YXZ')
    o.scale.setScalar(height * (0.55 + random() * 0.76))
    c.setHSL(0.15 + 0.166 * random(), 0.5 + 0.32 * random(), 0.024 + random() ** 2 * 0.185)
  })
  shrubs.receiveShadow = true
  const canopy = instances(scene, leafShape(), leafMaterial(), 990, (o, c) => {
    o.position.set(random() * 30 - 15, 3.6 + random() * 7, 4 - random() * 36)
    if (Math.abs(o.position.x) < 5.3) o.position.y += 8
    o.rotation.set(1 + random(), random() * tau, random(), 'YXZ')
    o.scale.set(0.34 + random() * 0.6, 0.58 + random() * 1.4, 1.2)
    c.setHSL(0.12 + random() * 0.18, 0.68, 0.02 + random() * 0.16)
  })
  canopy.castShadow = true

  const blade = new T.PlaneGeometry(1, 1, 1, 2)
  const pos = blade.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) + 0.5
    pos.setXYZ(i, pos.getX(i) * (1 - 0.99 * t), t, t * t * 0.28)
  }
  blade.computeVertexNormals()
  const grass = instances(scene, blade, greenery, 5600, (o, c, i) => {
    const z = i < 1200 ? -20.4 - random() * 4 : -3.8 - random() * 17
    const x =
      i < 1200 ? random() * 7 - 3.5 : (i % 2 ? 1 : -1) * (margin(z) - 0.18 + random() ** 2 * 1.68)
    const height = (0.049 + random() ** 2 * 0.224) * (i < 1200 ? 1.85 : 1)
    o.position.set(x, soil(x, z) - 0.013, z)
    o.scale.set(0.008 + random() * 0.024, height, height)
    o.rotation.set(random() * 0.8 - 0.24, random() * tau, random() - 0.5, 'YXZ')
    c.setHSL(0.13 + random() * 0.156, 0.67, 0.015 + random() ** 2 * 0.255)
  })
  grass.receiveShadow = true

  const leaves = instances(scene, leafShape(), leafMaterial(), 380, (o, c, i) => {
    const x = (i % 2 ? 1 : -1) * random() * 2.55
    const z = -4 - random() * 16
    o.position.set(x, soil(x, z) + 0.009, z)
    o.rotation.set(1.32 + random() * 0.12, random() * tau, random() * 0.19, 'YXZ')
    o.scale.set(0.018 + random() * 0.045, 0.042 + random() * 0.087, 0.06)
    c.setHSL(0.038 + random() * 0.123, 0.64 + random() * 0.35, 0.052 + random() ** 2 * 0.39)
  })
  leaves.receiveShadow = true

  // Small highlights between the trees create real out-of-focus light disks.
  instances(scene, new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial(), 175, (o, c, i) => {
    o.position.set(random() * 9 - 4.5, 0.49 + random() ** 2 * 2.1, -22 - random() * 8)
    o.scale.setScalar(random() ** 3 * 0.022 + 0.003)
    c.setHex(i % 2 ? 0xffd688 : 0xfaed95).multiplyScalar(0.92 + random() * 3)
  })
}

export async function wildlife(): Promise<World> {
  const scene = new T.Scene()
  const [asset, earth, bark] = await Promise.all([
    new GLTFLoader().loadAsync('./sets/fox.glb'),
    surface('forest_floor', 25, 25),
    surface('bark_brown_01', 1, 8),
    environment(scene, 'eilenriede_park', 0.9, 75, 0.76),
  ])
  trail(scene, earth, bark)
  brush(scene)
  scene.environmentIntensity = 0.56
  scene.fog = new T.FogExp2(0x9dae89, 0.0125)
  scene.add(new T.HemisphereLight(0xd7eeff, 0xffddbf, 0.83))
  sun(scene, [0, 0, -12], [-16, 13, -16], 14, 0xffdd95, 4.68)
  const fill = new T.DirectionalLight(0xfffaf1, 1.82)
  fill.position.set(4, 4, 8)
  scene.add(fill)
  const fox = new T.Group()
  scene.add(fox)
  shadowSpot(fox, [0, 0.38, -3], 62, 153, 0.65)
  shadowSpot(fox, [0, 0.41, 9], 38, 84, 0.35)
  return { scene, ...runningFox(fox, asset) }
}
