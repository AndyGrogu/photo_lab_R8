import * as T from 'three'
import { SCENES } from '../catalog'
import type { SetId } from '../types'
import { batchParts, mesh, paint, randomSequence, sun, tau, type XYZ } from './common'

export const matte = (color: number, roughness = 0.76) =>
  new T.MeshStandardMaterial({ color, roughness })

export function box(parent: T.Object3D, material: T.Material, dimensions: XYZ, position: XYZ) {
  return mesh(parent, new T.BoxGeometry(...dimensions), material, position)
}

export function column(
  parent: T.Object3D,
  material: T.Material,
  top: number,
  foot: number,
  height: number,
  position: XYZ,
  segments = 20,
) {
  return mesh(parent, new T.CylinderGeometry(top, foot, height, segments), material, position)
}

export function rod(
  parent: T.Object3D,
  material: T.Material,
  from: XYZ,
  to: XYZ,
  radius: number,
  segments = 8,
) {
  const vector = new T.Vector3(...to).sub(new T.Vector3(...from))
  const mid = new T.Vector3(...from).addScaledVector(vector, 0.5)
  const result = column(parent, material, radius, radius, vector.length(), mid.toArray(), segments)
  result.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vector.normalize())
  return result
}

export function oval(
  parent: T.Object3D,
  material: T.Material,
  scale: XYZ,
  position: XYZ,
  segments = 16,
) {
  const result = mesh(
    parent,
    new T.SphereGeometry(1, segments, Math.round(segments * 0.62)),
    material,
    position,
  )
  result.scale.set(...scale)
  return result
}

// Each prop has a small palette of static, indexed primitives. Combine the
// pieces before cloning a complete structure or putting it on a moving rig.
export function finish(parent: T.Group) {
  const palette = new Set<T.Material>()
  for (const node of parent.children)
    if (node instanceof T.Mesh && !(node instanceof T.InstancedMesh)) palette.add(node.material)
  for (const material of palette) batchParts(parent, material)
}

export function daylight(
  scene: T.Scene,
  target: XYZ,
  radius: number,
  angle = -0.85,
  elevation = 0.82,
  tint = 0xffeed3,
  power = 2.66,
  fill = 1.44,
) {
  const d = radius * 2.5
  sun(scene, target, [d * Math.sin(angle), d * elevation, d * Math.cos(angle)], radius, tint, power)
  scene.add(new T.HemisphereLight(0xd5edff, 0xfadfbd, fill))
}

// A few low-frequency coats stay legible at a distance. Wrap the edges before
// interpolation so adjacent wall panels never reveal the edge of the tile.
export function grain(color: number, xRepeat: number, yRepeat: number, seed = 1263) {
  const random = randomSequence(seed)
  const map = paint(384, 384, (ctx) => {
    const pixels = ctx.createImageData(384, 384)
    for (let i = 0; i < pixels.data.length; i += 4) {
      const tone = 213 + random() * 42
      pixels.data.set([tone, tone, tone, 255], i)
    }
    ctx.putImageData(pixels, 0, 0)
    const noise = document.createElement('canvas')
    for (const cells of [6, 17, 47]) {
      noise.width = noise.height = cells + 2
      const layer = noise.getContext('2d')!
      const tones = Array.from({ length: cells * cells }, () => Math.round(137 + random() * 118))
      const field = layer.createImageData(cells + 2, cells + 2)
      for (let x = 0; x < cells + 2; x++)
        for (let y = 0; y < cells + 2; y++) {
          const grey = tones[((x + cells - 1) % cells) + cells * ((y + cells - 1) % cells)]!
          field.data.set([grey, grey, grey, 255], (x + (cells + 2) * y) * 4)
        }
      layer.putImageData(field, 0, 0)
      ctx.globalAlpha = 0.21
      const pad = 384 / cells
      ctx.drawImage(noise, -pad, -pad, 384 + pad * 2, 384 + pad * 2)
    }
    ctx.globalAlpha = 1
    for (let i = 0; i < 580; i++) {
      ctx.fillStyle = i % 2 ? '#32240e14' : '#fffce61c'
      ctx.fillRect(random() * 384, random() * 384, random() * 13, random() * 3)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(xRepeat, yRepeat)
  map.anisotropy = 4
  const material = new T.MeshStandardMaterial({ map, color, roughness: 0.8 })
  material.color.multiplyScalar(1.17)
  return material
}

export function glow(scene: T.Object3D, position: XYZ, width: number, tint: number) {
  const map = paint(128, 128, (ctx) => {
    const falloff = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    falloff.addColorStop(0, '#ffffffb0')
    falloff.addColorStop(0.18, '#ffffff45')
    falloff.addColorStop(0.46, '#ffffff16')
    falloff.addColorStop(1, '#ffffff00')
    ctx.fillStyle = falloff
    ctx.fillRect(0, 0, 128, 128)
  })
  const sprite = new T.Sprite(
    new T.SpriteMaterial({ color: tint, map, depthWrite: false, blending: T.AdditiveBlending }),
  )
  sprite.position.set(...position)
  sprite.scale.setScalar(width)
  sprite.raycast = () => {}
  scene.add(sprite)
  return sprite
}

/** Mountain and cloud panoramas share the lake set's offline textures.
 * Keep far terrain independent from the foreground centre of projection. */
export async function sky(
  scene: T.Scene,
  source: 'alps' | 'evening',
  yaw: number,
  tilt = 0,
  gain = 1,
) {
  const map = await new T.TextureLoader().loadAsync('./lake/' + source + '.webp')
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = T.RepeatWrapping
  const geometry = new T.SphereGeometry(1160, 96, 64)
  const uv = geometry.getAttribute('uv')
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, 1 - uv.getX(i) + yaw / tau, T.MathUtils.clamp(uv.getY(i) + tilt / Math.PI, 0, 1))
  }
  const material = new T.MeshBasicMaterial({ map, side: T.BackSide, depthWrite: false, fog: false })
  material.color.setScalar(gain)
  const dome = mesh(scene, geometry, material, [0, 0, 0])
  dome.renderOrder = -100
  dome.raycast = () => {}
  return material
}

/** The centre of each pass uses the same time coordinate in live view,
 * recorded exposures and replay. A negative time is a valid shutter sample. */
export function crossing(id: SetId, body: T.Group, anchor: XYZ, span: number, lead = span / 2) {
  const speed = SCENES[id].speed
  const subject = new T.Vector3(...anchor)
  const origin = body.position.x
  body.traverse((child) => {
    child.castShadow = false
  })
  return {
    subject,
    setTime(seconds: number) {
      const x = T.MathUtils.euclideanModulo(speed * seconds + lead, span) - lead
      body.position.x = origin + x
      subject.x = anchor[0] + x
    },
  }
}
