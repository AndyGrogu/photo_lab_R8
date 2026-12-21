import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { GroundedSkybox } from 'three/addons/objects/GroundedSkybox.js'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export type XYZ = [number, number, number]
export const tau = 2 * Math.PI

/** The same arrangement of small details must survive a retry or a reference shot. */
export function randomSequence(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

export function paint(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const tile = document.createElement('canvas')
  tile.width = width
  tile.height = height
  draw(tile.getContext('2d')!)
  const texture = new T.CanvasTexture(tile)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

export async function surface(name: string, horizontal: number, vertical: number) {
  const map = await new T.TextureLoader().loadAsync('./sets/' + name + '.jpg')
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(horizontal, vertical)
  map.anisotropy = 4
  return map
}

/** The supplied GLBs each have one indexed, textured mesh. */
export function modelMesh(object: T.Object3D) {
  return object.getObjectByProperty('isMesh', true) as T.Mesh<
    T.BufferGeometry,
    T.MeshStandardMaterial
  >
}

/** Normalize the real-world scale of the source mesh at its footprint. */
export async function model(name: string, metres: number, axis: 'x' | 'y' | 'z' = 'y') {
  const { scene } = await new GLTFLoader().loadAsync('./sets/' + name + '.glb')
  const bounds = new T.Box3().setFromObject(scene)
  const centre = bounds.getCenter(new T.Vector3())
  const scale = metres / bounds.getSize(new T.Vector3())[axis]
  scene.scale.setScalar(scale)
  scene.position.set(-centre.x, -bounds.min.y, -centre.z).multiplyScalar(scale)
  const subject = modelMesh(scene)
  subject.castShadow = subject.receiveShadow = true
  const root = new T.Group()
  root.name = name
  root.add(scene)
  return root
}

/**
 * Ground projection gives the distant environment a floor at y = 0.
 * Keep the lighting input small: filtering a full panoramic map into the PBR
 * environment would use far more GPU memory than the foreground meshes.
 */
export async function environment(
  scene: T.Scene,
  name: string,
  rotation: number,
  radius: number,
  exposure = 1,
) {
  const source = new Image()
  source.src = './sets/' + name + '.jpg'
  await source.decode()
  const lights = paint(512, 256, (ctx) => ctx.drawImage(source, 0, 0, 512, 256))
  lights.mapping = T.EquirectangularReflectionMapping
  scene.environment = lights
  scene.environmentRotation.y = rotation
  const bitmap = await createImageBitmap(source, {
    resizeWidth: 4096,
    resizeHeight: 2048,
    imageOrientation: 'flipY',
  })
  const projection = new T.Texture(bitmap)
  projection.colorSpace = T.SRGBColorSpace
  projection.flipY = false
  projection.needsUpdate = true
  const dome = new GroundedSkybox(projection, 1.65, radius, 72)
  dome.position.y = 1.647
  dome.rotation.y = rotation
  dome.name = 'Environment'
  dome.material.depthWrite = true
  dome.material.color.setScalar(exposure)
  scene.add(dome)
}

export function sun(
  scene: T.Scene,
  centre: XYZ,
  offset: XYZ,
  radius: number,
  tint: number,
  intensity: number,
) {
  const light = new T.DirectionalLight(tint, intensity)
  light.target.position.set(...centre)
  light.position.set(...offset).add(light.target.position)
  light.castShadow = true
  const shadow = light.shadow
  shadow.mapSize.set(1024, 1024)
  shadow.camera.left = shadow.camera.bottom = -radius
  shadow.camera.right = shadow.camera.top = radius
  shadow.camera.near = 0.1
  shadow.camera.far = light.position.distanceTo(light.target.position) + radius * 2
  shadow.normalBias = radius * 0.0015
  shadow.bias = -0.00007
  shadow.radius = 2
  shadow.camera.updateProjectionMatrix()
  scene.add(light, light.target)
}

export function mesh(
  parent: T.Object3D,
  geometry: T.BufferGeometry,
  material: T.Material,
  position: XYZ,
) {
  const result = new T.Mesh(geometry, material)
  result.position.set(...position)
  result.castShadow = result.receiveShadow = material instanceof T.MeshStandardMaterial
  parent.add(result)
  return result
}

export function branch(
  parent: T.Object3D,
  points: XYZ[],
  radius: number,
  material: T.Material,
  segments = 16,
) {
  const path = new T.CatmullRomCurve3(points.map((point) => new T.Vector3(...point)))
  mesh(parent, new T.TubeGeometry(path, segments, radius, 8, false), material, [0, 0, 0])
  return path
}

/** Batch static parts drawn again in the water reflection. Their geometries
 * are unique, so we can bake transforms without cloning source buffers. */
export function batchParts(parent: T.Object3D, material: T.Material) {
  const parts = parent.children.filter(
    (node): node is T.Mesh =>
      node instanceof T.Mesh && !(node instanceof T.InstancedMesh) && node.material === material,
  )
  const shapes = parts.map((part) => {
    part.updateMatrix()
    return part.geometry.applyMatrix4(part.matrix)
  })
  parent.remove(...parts)
  mesh(parent, mergeGeometries(shapes), material, [0, 0, 0])
  for (const shape of shapes) shape.dispose()
}

export function leafShape(across = 2, length = 5) {
  return new ParametricGeometry(
    (u, v, p) => {
      // Keep the tip narrow and finite. Degenerate triangles can propagate
      // invalid radiance across an entire blur disk in the half-float target.
      const w = 0.01 + Math.sin(v * Math.PI)
      p.set((u - 0.5) * w ** 0.75, v, 0.2 * w * Math.abs(u - 0.5) + 0.17 * v * v)
    },
    across,
    length,
  )
}

// Local y runs along a curved stem. The paired leaflets can be seen from
// above as well as at eye level without billboards turning with the camera.
export function fern() {
  const positions: number[] = []
  const indices: number[] = []
  let previous = 0
  for (let i = 0; i < 10; i++) {
    const t = i / 10
    const centre = positions.length / 3
    positions.push(-0.006, t, t * t * 0.61, 0.006, t, t * t * 0.61)
    if (i > 0) indices.push(previous, previous + 1, centre, previous + 1, centre + 1, centre)
    previous = centre
    if (i === 0) continue
    for (const side of [-1, 1]) {
      const length = side * (0.11 + 0.14 * Math.sin(Math.PI * t)) * (1 - t * 0.68)
      const base = positions.length / 3
      positions.push(
        0,
        t - 0.02,
        t * t * 0.61,
        length * 0.65,
        t - 0.015,
        t * t * 0.61 + 0.04,
        length,
        t + 0.07,
        t * t * 0.61 + 0.074,
        length * 0.46,
        t + 0.057,
        t * t * 0.61 + 0.035,
      )
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3)
    }
  }
  const blade = new T.BufferGeometry()
  blade.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  blade.setIndex(indices)
  blade.computeVertexNormals()
  return blade
}

export function leafMaterial() {
  const map = paint(128, 256, (ctx) => {
    const tint = ctx.createLinearGradient(0, 0, 128, 0)
    tint.addColorStop(0, '#b9b9a4')
    tint.addColorStop(0.49, '#e9e9dc')
    tint.addColorStop(0.5, '#ffffd9')
    tint.addColorStop(0.51, '#c6d2c5')
    tint.addColorStop(1, '#a6b39b')
    ctx.fillStyle = tint
    ctx.fillRect(0, 0, 128, 256)
    for (const edge of [0, 128])
      for (let y = 24; y < 256; y += 25) {
        ctx.strokeStyle = '#ffffdf62'
        ctx.beginPath()
        ctx.moveTo(64, y)
        ctx.quadraticCurveTo(edge, y - 16, edge, y - 52)
        ctx.stroke()
      }
  })
  return new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.71, map })
}

export function shadowSpot(
  parent: T.Object3D,
  position: XYZ,
  w: number,
  d: number,
  opacity: number,
) {
  const map = paint(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, '#000')
    g.addColorStop(0.45, '#000d')
    g.addColorStop(1, '#0000')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 64, 64)
  })
  const material = new T.MeshBasicMaterial({ map, opacity, transparent: true, depthWrite: false })
  const spot = mesh(parent, new T.PlaneGeometry(w, d), material, position)
  spot.rotation.x = -Math.PI / 2
  spot.raycast = () => {}
  return spot
}

export function instances(
  parent: T.Object3D,
  geometry: T.BufferGeometry,
  material: T.Material,
  count: number,
  place: (piece: T.Object3D, color: T.Color, i: number) => void,
) {
  const group = new T.InstancedMesh(geometry, material, count)
  const piece = new T.Object3D()
  const color = new T.Color()
  for (let i = 0; i < count; i++) {
    place(piece, color, i)
    piece.updateMatrix()
    group.setMatrixAt(i, piece.matrix)
    group.setColorAt(i, color)
  }
  parent.add(group)
  return group
}
