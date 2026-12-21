import * as T from 'three'
import { instances, paint, randomSequence, type XYZ } from './common'
import { box, grain } from './field'

// Seams, lipped edges and subtle colour variation share the same repeating
// albedo and relief map. Each scene owns the textures it creates.
export function masonry(color: number, x: number, y: number, courses = 12) {
  const material = grain(color, x, y, 241)
  const tile = material.map as T.CanvasTexture<HTMLCanvasElement>
  const ctx = tile.image.getContext('2d')!
  const rnd = randomSequence(86)
  const h = 384 / courses,
    w = 64
  for (let j = 0; j < courses; j++) {
    const dy = h * j
    const tones = Array.from({ length: 6 }, () => 0.15 * rnd())
    for (let i = -1; i < 6; i++) {
      const dx = i * w + ((j % 2) * w) / 2
      ctx.fillStyle = 'rgba(42,24,8,' + tones[(i + 6) % 6] + ')'
      ctx.fillRect(dx, dy, w, h)
      ctx.fillStyle = '#4737288e'
      ctx.fillRect(dx, dy, 1.5, h)
      ctx.fillRect(dx, dy, w, 1.8)
      ctx.fillStyle = '#fffce99f'
      ctx.fillRect(dx + 1.5, dy + 1.8, w - 2, 1.5)
      ctx.fillStyle = '#47382a33'
      ctx.fillRect(dx, dy + h - 3.7, w, 3.7)
    }
  }
  material.bumpMap = tile
  material.bumpScale = 0.009
  return material
}

export function gable(parent: T.Group, wall: T.Material, size: XYZ, position: XYZ) {
  const roof = box(parent, wall, size, position)
  const p = roof.geometry.getAttribute('position')
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setZ(i, p.getZ(i) * 0.005)
  roof.geometry.computeVertexNormals()
}

// Bake local occlusion into the geometry once. Instanced meshes can still
// multiply these colours by their individual tints.
export function shade(
  geometry: T.BufferGeometry,
  value: (x: number, y: number, z: number) => number,
) {
  const p = geometry.getAttribute('position')
  const c = new T.BufferAttribute(new Float32Array(p.count * 3), 3)
  for (let i = 0; i < p.count; i++) {
    const tone = value(p.getX(i), p.getY(i), p.getZ(i))
    c.setXYZ(i, tone, tone, tone)
  }
  geometry.setAttribute('color', c)
}

export function contacts(
  parent: T.Object3D,
  spots: XYZ[],
  width: number,
  depth: number,
  density: number,
) {
  const map = paint(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#101628')
    g.addColorStop(0.32, '#0e1520c7')
    g.addColorStop(0.69, '#0609112e')
    g.addColorStop(1, '#0c111900')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
  })
  const dark = new T.MeshBasicMaterial({
    map,
    transparent: true,
    opacity: density,
    depthWrite: false,
  })
  const shadows = instances(
    parent,
    new T.PlaneGeometry(width, depth),
    dark,
    spots.length,
    (obj, _, i) => {
      obj.position.set(...spots[i]!)
      obj.rotation.x = -Math.PI / 2
    },
  )
  shadows.raycast = () => {}
}

// Reflected sky above, darker street below, with slight variation between
// the two halves of the old glazing. Scene lighting supplies live reflections.
export function pane() {
  const map = paint(256, 384, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 25, 384)
    g.addColorStop(0, '#273742')
    g.addColorStop(0.2, '#678694')
    g.addColorStop(0.47, '#405761')
    g.addColorStop(1, '#12232d')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 256, 384)
    for (let i = 0; i < 2; i++) {
      const x = i * 128
      ctx.fillStyle = i ? '#4238363c' : '#a89d7626'
      ctx.fillRect(x, 0, 128, 384)
      for (let j = 0; j < 5; j++) {
        ctx.fillStyle = '#c4b99827'
        ctx.fillRect(x + j * 28, 92 + j * 13, 20, 340)
        ctx.fillStyle = '#15242c52'
        for (let y = 0; y < 4; y++) ctx.fillRect(x + j * 28 + 3, 94 + j * 13 + 63 * y, 13, 33)
      }
    }
    const shade = ctx.createLinearGradient(0, 0, 256, 0)
    shade.addColorStop(0, '#02122199')
    shade.addColorStop(0.12, '#01131a10')
    shade.addColorStop(0.87, '#01131a01')
    shade.addColorStop(1, '#031220a0')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, 256, 384)
  })
  return new T.MeshStandardMaterial({ map, roughness: 0.19, metalness: 0.52 })
}

// Foliage clumps overlap at different depths. Their orientations are fixed in
// space so walking through the scene cannot pivot the leaves towards the eye.
export function hedge(scene: T.Scene, depth: number, span: number, height: number, hue: number) {
  const rng = randomSequence(7302)
  const map = paint(256, 256, (ctx) => {
    for (let i = 0; i < 950; i++) {
      const theta = rng() * Math.PI * 2
      const d = 108 * Math.sqrt(rng())
      const x = 128 + d * Math.cos(theta),
        y = 128 + d * Math.sin(theta)
      const tone = Math.round(83 + (1 - y / 256) * 92 + 79 * rng())
      ctx.fillStyle = 'rgb(' + tone + ',' + tone + ',' + tone + ')'
      ctx.beginPath()
      ctx.ellipse(x, y, 2 + 5 * rng(), 4 + 12 * rng(), rng() * Math.PI, 0, Math.PI * 2)
      ctx.fill()
    }
  })
  const leaves = new T.MeshStandardMaterial({
    map,
    side: T.DoubleSide,
    alphaTest: 0.42,
    roughness: 1,
  })
  const count = Math.ceil(span / height) * 86
  const bushes = instances(scene, new T.PlaneGeometry(1, 1), leaves, count, (o, c) => {
    const x = (rng() - 0.5) * span
    const y = height * (0.67 + 0.16 * Math.sin(x * 0.65) + 0.23 * Math.cos(x * 0.122)) * rng()
    o.position.set(x, y, depth + height * (rng() - 0.5))
    o.scale.setScalar(height * (0.27 + 0.51 * rng()))
    o.rotation.set(rng() * 0.59 - 0.25, rng() * Math.PI - 0.5 * Math.PI, rng() - 0.5)
    c.setHSL(hue + 0.065 * rng(), 0.44 + 0.32 * rng(), 0.12 + (0.111 * y) / height + 0.11 * rng())
  })
  bushes.receiveShadow = true
}
