import * as T from 'three'
import { mesh, paint, sun, type XYZ } from '../sets/common'
import { grain } from '../sets/field'

/** Key direction is relative to the sitter. Keep the shadow frustum tight
 * enough to separate the shadow of a hand from the skin it passes. */
export function light(
  scene: T.Scene,
  key: XYZ,
  tint: number,
  power: number,
  sky: number,
  bounce: number,
  ambient: number,
) {
  const origin: XYZ = [0, 1, -3.6]
  const direction = new T.Vector3(...key).setLength(12)
  sun(scene, origin, direction.toArray(), 4.2, tint, power)
  const lamp = scene.children.findLast(
    (o): o is T.DirectionalLight => o instanceof T.DirectionalLight,
  )!
  lamp.name = 'portrait-key'
  const shadow = lamp.shadow
  // A 4.1 mm shadow texel at the sitter. A wider filter at half the
  // resolution left dark stripes across the cheeks and shoulders.
  shadow.mapSize.set(2048, 2048)
  shadow.normalBias = 0.0058
  shadow.bias = -0.00008
  shadow.radius = 1.45
  const fill = new T.HemisphereLight(sky, bounce, ambient)
  fill.name = 'portrait-sky'
  scene.add(fill)
  return { lamp, fill }
}

export function accent(scene: T.Scene, direction: XYZ, color: number, power: number) {
  const lamp = new T.DirectionalLight(color, power)
  lamp.name = 'portrait-bounce'
  lamp.position.set(...direction)
  scene.add(lamp)
  return lamp
}

/** A removable foreground piece, like a wild wall on a set. Park it when
 * the camera moves into its footprint. AF probes can precede the picture,
 * so they must use the ray origin, independently of the last rendered view. */
export function cutaway(
  scene: T.Scene,
  foreground: T.Group,
  from: number,
  to: number,
  second?: readonly [number, number],
) {
  function visible(p: T.Vector3) {
    const bearing = T.MathUtils.radToDeg(Math.atan2(p.x, p.z + 3.6))
    return (
      (bearing < from || bearing > to) && (!second || bearing < second[0] || bearing > second[1])
    )
  }
  foreground.traverse((part) => {
    if (!(part instanceof T.Mesh)) return
    const pick = part.raycast.bind(part)
    part.raycast = (ray, hits) => {
      if (visible(ray.ray.origin)) pick(ray, hits)
    }
  })
  const previous = scene.onBeforeRender.bind(scene)
  scene.onBeforeRender = (...args) => {
    previous(...args)
    const [renderer, , camera] = args
    const show = visible(camera.position)
    if (show !== foreground.visible) {
      foreground.visible = show
      renderer.shadowMap.needsUpdate = true
    }
  }
}

/** Large architectural surfaces have baked contact and window light gradients.
 * They carry the same material and a shared draw call when grouped. */
export function panel(
  parent: T.Object3D,
  material: T.Material,
  w: number,
  h: number,
  position: XYZ,
  angle = 0,
) {
  const surface = mesh(parent, new T.PlaneGeometry(w, h), material, position)
  surface.rotation.y = angle
  return surface
}

export function plane(
  parent: T.Object3D,
  material: T.Material,
  w: number,
  d: number,
  position: XYZ,
) {
  const floor = panel(parent, material, w, d, position)
  floor.rotation.x = -Math.PI / 2
  return floor
}

export function paving(tint: number, x: number, y: number, roughness = 0.68) {
  const tile = grain(tint, x, y)
  const map = tile.map as T.CanvasTexture<HTMLCanvasElement>
  const c = map.image.getContext('2d')!
  c.lineWidth = 2
  c.strokeStyle = '#43393760'
  c.strokeRect(0, 0, 384, 384)
  c.strokeStyle = '#fff6da53'
  c.strokeRect(1.8, 1.8, 380.4, 380.4)
  tile.bumpMap = map
  tile.bumpScale = 0.0013
  tile.roughness = roughness
  return tile
}

export function wallLight(tint: number, dark: number, top: number) {
  const map = paint(512, 512, (c) => {
    const gradient = c.createLinearGradient(0, 0, 0, 512)
    gradient.addColorStop(0, '#' + top.toString(16).padStart(6, '0'))
    gradient.addColorStop(0.22, '#ffffff')
    gradient.addColorStop(0.58, '#fefdf9')
    gradient.addColorStop(0.94, '#e9e5de')
    gradient.addColorStop(1, '#' + dark.toString(16).padStart(6, '0'))
    c.fillStyle = gradient
    c.fillRect(0, 0, 512, 512)
  })
  return new T.MeshStandardMaterial({ map, color: tint, roughness: 0.88 })
}
