import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mesh, paint, randomSequence, type XYZ } from '../sets/common'
import type { StudioLighting } from '../lighting'
import type { World } from '../types'
import type { STILLS } from './catalog'

export { branch, mesh, paint, randomSequence, tau, type XYZ } from '../sets/common'
export const pi = Math.PI
export function mat(
  color: T.ColorRepresentation,
  roughness = 0.65,
  metalness = 0,
  options: T.MeshStandardMaterialParameters = {},
) {
  return new T.MeshStandardMaterial({ color, roughness, metalness, ...options })
}
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}
export function box(parent: T.Object3D, m: T.Material, position: XYZ, dimensions: XYZ, r = 0) {
  const g = r ? new RoundedBoxGeometry(...dimensions, 2, r) : new T.BoxGeometry(...dimensions)
  return mesh(parent, g, m, position)
}
export function globe(parent: T.Object3D, m: T.Material, position: XYZ, r: XYZ) {
  const shape = mesh(parent, new T.SphereGeometry(1, 36, 18), m, position)
  shape.scale.set(...r)
  return shape
}
export function disc(
  parent: T.Object3D,
  m: T.Material,
  position: XYZ,
  r: number,
  h: number,
  sides = 64,
  base = r,
) {
  return mesh(parent, new T.CylinderGeometry(r, base, h, sides), m, position)
}
export function ring(
  parent: T.Object3D,
  m: T.Material,
  position: XYZ,
  r: number,
  w: number,
  flat = true,
) {
  const shape = mesh(parent, new T.TorusGeometry(r, w, 8, 80), m, position)
  if (flat) shape.rotation.x = -pi / 2
  return shape
}
export function turn(
  parent: T.Object3D,
  m: T.Material,
  position: XYZ,
  profile: number[][],
  segments = 72,
) {
  const points = profile.map(([r, y]) => new T.Vector2(r, y))
  return mesh(parent, new T.LatheGeometry(points, segments), m, position)
}
export function repeat(
  parent: T.Object3D,
  geometry: T.BufferGeometry,
  material: T.Material,
  n: number,
  setup: (object: T.Object3D, i: number) => T.ColorRepresentation | void,
) {
  const instances = new T.InstancedMesh(geometry, material, n)
  const item = new T.Object3D()
  for (let i = 0; i < n; i++) {
    item.rotation.set(0, 0, 0)
    item.scale.setScalar(1)
    item.position.set(0, 0, 0)
    const color = setup(item, i)
    item.updateMatrix()
    instances.setMatrixAt(i, item.matrix)
    if (color !== undefined) instances.setColorAt(i, new T.Color(color))
  }
  instances.castShadow = instances.receiveShadow = material instanceof T.MeshStandardMaterial
  instances.computeBoundingSphere()
  parent.add(instances)
  return instances
}
export function face(
  parent: T.Object3D,
  map: T.Texture,
  position: XYZ,
  w: number,
  h: number,
  flat = false,
  alpha = false,
) {
  map.anisotropy = 8
  const art = mesh(
    parent,
    new T.PlaneGeometry(w, h),
    mat(0xffffff, 0.65, 0, { map, alphaTest: alpha ? 0.28 : 0, side: T.DoubleSide }),
    position,
  )
  art.rotation.x = flat ? -pi / 2 : 0
  art.castShadow = false
  return art
}
export function glow(color: number, strength: number) {
  return new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(strength) })
}
export function texture(base: string, speckle: number, n = 22000) {
  const rand = randomSequence(984)
  return paint(512, 512, (ctx) => {
    ctx.fillStyle = base
    ctx.fillRect(0, 0, 512, 512)
    for (let i = 0; i < n; i++) {
      const size = 0.25 + rand() * 1.55
      ctx.fillStyle = rand() > 0.5 ? '#fff' : '#000'
      ctx.globalAlpha = rand() * speckle
      ctx.fillRect(rand() * 512, rand() * 512, size, size)
    }
  })
}
export function cloth(color: string, r = 3) {
  const map = texture(color, 0.17)
  const ctx = map.image.getContext('2d') as CanvasRenderingContext2D
  ctx.globalAlpha = 0.065
  for (let i = 0; i < 512; i += 3) {
    ctx.fillStyle = '#fff'
    ctx.fillRect(i, 0, 1, 512)
    ctx.fillStyle = '#000'
    ctx.fillRect(0, i + 1, 512, 1)
  }
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(r, r)
  return mat(0xffffff, 0.96, 0, { map, bumpMap: map, bumpScale: 0.002 })
}

export function wood(color: string, warm: number) {
  const r = randomSequence(warm)
  const map = paint(1024, 512, (c) => {
    const gr = c.createLinearGradient(0, 0, 0, 512)
    gr.addColorStop(0, color)
    gr.addColorStop(0.42, '#e6c294')
    gr.addColorStop(0.65, color)
    gr.addColorStop(1, '#cf9957')
    c.fillStyle = gr
    c.fillRect(0, 0, 1024, 512)
    for (let i = 0; i < 1700; i++) {
      const y = r() * 512
      c.lineWidth = 0.25 + r() ** 3 * 3.4
      c.strokeStyle = r() > 0.38 ? '#582e0e' : '#ffe4bd'
      c.globalAlpha = 0.02 + r() * 0.14
      const a = r() * 18
      c.beginPath()
      for (let x = 0; x <= 1024; x += 6)
        c.lineTo(x, y + Math.sin(x / 190 + a) * 1.4 + Math.sin(x / 35 + y) * 0.5 + r() * 0.65)
      c.stroke()
    }
  })
  return mat(0xffffff, 0.52, 0, { map, bumpMap: map, bumpScale: 0.006 })
}

function softboxes() {
  const map = paint(512, 256, (c) => {
    const gr = c.createLinearGradient(0, 0, 0, 256)
    gr.addColorStop(0, '#969da5')
    gr.addColorStop(0.42, '#525357')
    gr.addColorStop(0.53, '#212329')
    gr.addColorStop(1, '#725442')
    c.fillStyle = gr
    c.fillRect(0, 0, 512, 256)
    c.fillStyle = 'white'
    c.fillRect(80, 48, 88, 82)
    c.fillRect(255, 43, 22, 116)
    c.fillRect(397, 35, 80, 29)
    c.fillStyle = '#eef7ff'
    c.fillRect(323, 79, 62, 55)
    c.fillStyle = '#333'
    c.fillRect(130, 47, 2, 88)
    c.fillRect(79, 89, 90, 2)
    c.fillStyle = '#ecc493'
    c.fillRect(430, 76, 29, 50)
  })
  map.mapping = T.EquirectangularReflectionMapping
  return map
}

/** Objects are modelled in centimetres, with the selected surface directly on
 * the optical axis. Only the common parent converts to the world's metre scale. */
export function tabletop(
  sceneInfo: (typeof STILLS)[keyof typeof STILLS],
  table: T.Material,
  wall: string,
  radius: number,
  build: (set: T.Group) => void,
): World {
  const scene = new T.Scene()
  const info = sceneInfo
  scene.background = new T.Color(wall)
  scene.environment = softboxes()
  scene.environmentIntensity = 0.49
  const depth = -Math.cos((info.pitch * pi) / 180) * info.subjectDistanceM
  const root = group(scene, 0, 0.72, depth)
  root.scale.setScalar(0.01)
  const subject = new T.Vector3(0, 0.72 + info.targetCm * 0.01, depth)
  box(root, table, [0, -1.3, -12], [320, 2.6, 238], 0.65)
  const map = texture(wall, 0.14)
  const ctx = map.image.getContext('2d') as CanvasRenderingContext2D
  const grad = ctx.createRadialGradient(320, 314, 5, 320, 314, 253)
  grad.addColorStop(0, 'rgba(244,239,231,.18)')
  grad.addColorStop(0.5, 'rgba(0,0,0,0)')
  grad.addColorStop(1, 'rgba(0,0,0,.34)')
  ctx.globalAlpha = 1
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 512)
  face(root, map, [0, 65, -128], 460, 270)
  build(root)
  const target = new T.Object3D()
  target.position.copy(subject)
  const key = new T.DirectionalLight(0xfff7ec, 2.25)
  key.target = target
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.camera.left = key.shadow.camera.bottom = -radius
  key.shadow.camera.right = key.shadow.camera.top = radius
  key.shadow.camera.near = 0.1
  key.shadow.camera.far = 6
  key.shadow.normalBias = radius * 0.001
  key.shadow.bias = -0.000033
  key.shadow.radius = 2.5
  key.shadow.camera.updateProjectionMatrix()
  const fill = new T.DirectionalLight(0xeaf3ff)
  fill.target = target
  fill.position.set(-0.55, 0.45, 1.35).add(subject)
  const rim = new T.DirectionalLight(0xffe4b1)
  rim.target = target
  rim.position.set(-1, 0.38, -1.4).add(subject)
  const sky = new T.HemisphereLight(0xf7f7ff, 0xc79f80, 0.42)
  scene.add(target, key, fill, rim, sky)
  function setLighting({ azimuth, elevation, fillStops, rim: edge }: StudioLighting) {
    const h = T.MathUtils.degToRad(azimuth)
    const v = T.MathUtils.degToRad(elevation)
    key.position.setFromSphericalCoords(3, pi / 2 - v, h).add(subject)
    fill.intensity = key.intensity * 2 ** -fillStops
    rim.intensity = edge ? 2.25 : 0
    scene.environmentRotation.y = -h * 0.6
  }
  setLighting(info.lighting!)
  return { scene, subject, setLighting }
}

export function lights(g: T.Group, height: number, seed: number, colors: number[]) {
  const r = randomSequence(seed)
  const bead = new T.SphereGeometry(1, 12, 8)
  repeat(g, bead, glow(0xffffff, 3.8), 36, (d, i) => {
    d.position.set((r() - 0.5) * 155, height + r() * 42, -45 - r() * 65)
    d.scale.setScalar(0.24 + r() * 0.83)
    return colors[i % colors.length]!
  }).castShadow = false
}
