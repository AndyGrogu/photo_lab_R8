import { describe, expect, it } from 'vitest'
import {
  DirectionalLight,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  Raycaster,
  Scene,
  Vector3,
} from 'three'
import { bridgeGeometry, bridgeDeck } from '../../src/world/locations/kunming'
import { bridgePosition } from '../../src/world/locations/outdoors'
import { sandHeight } from '../../src/world/locations/tide'
import { fan } from '../../src/world/locations/ditan'
import { accent, light } from '../../src/world/locations/stage'

describe('Portrait locations', () => {
  it('leaves all 17 bridge openings clear while the piers and spandrels remain pickable', () => {
    const { spacing, rise } = bridgePosition
    const stone = new Mesh(bridgeGeometry(), new MeshBasicMaterial({ side: DoubleSide }))
    const ray = new Raycaster(new Vector3(), new Vector3(0, 0, -1))
    const intersects = (x: number, y: number) => {
      ray.ray.origin.set(x, y, 8)
      return ray.intersectObject(stone).length > 0
    }
    for (let i = -8; i <= 8; i++) {
      const x = i * spacing
      const top = rise - i * i * 0.072
      expect(intersects(x, top - 0.1)).toBe(false)
      expect(intersects(x, top + 0.1)).toBe(true)
      expect(intersects(x, bridgeDeck(x) + 0.1)).toBe(false)
      expect(intersects(x + spacing * 0.47, 0.2)).toBe(true)
    }
    stone.geometry.dispose()
    stone.material.dispose()
  })

  it('keeps the entire stepping area above the surf and flat at ground level', () => {
    for (const x of [-0.85, -0.43, 0, 0.43, 0.85]) {
      for (const z of [-4.4, -3.6, -2.8]) expect(sandHeight(x, z)).toBeCloseTo(0, 6)
      expect(sandHeight(x, -9)).toBeLessThan(-0.2)
    }
  })

  it('gives fan-shaped leaves usable relief and texture coordinates through a close lens', () => {
    const g = fan()
    const n = g.getAttribute('normal'),
      uv = g.getAttribute('uv')
    const v = new Vector3()
    for (let i = 0; i < n.count; i++) {
      expect(v.fromBufferAttribute(n, i).length()).toBeCloseTo(1)
      expect(uv.getX(i)).toBeGreaterThanOrEqual(0)
      expect(uv.getX(i)).toBeLessThanOrEqual(1)
      expect(uv.getY(i)).toBeGreaterThanOrEqual(0)
      expect(uv.getY(i)).toBeLessThanOrEqual(1)
    }
    g.computeBoundingBox()
    expect(g.boundingBox!.max.z - g.boundingBox!.min.z).toBeGreaterThan(0.09)
    g.dispose()
  })

  it('aims the shadow-casting key at the standing mark independently from the rim', () => {
    const scene = new Scene()
    accent(scene, [2, 1, -3], 0xff317b, 3)
    light(scene, [-3, 1.52, 2.2], 0x62ddff, 2.48, 0xa8c8ff, 0xc994af, 1.16)
    const keys = scene.children.filter(
      (node): node is DirectionalLight => node instanceof DirectionalLight && node.castShadow,
    )
    expect(keys).toHaveLength(1)
    const key = keys[0]!
    expect(key.position.x).toBeLessThan(0)
    expect(key.position.z).toBeGreaterThan(-3.6)
    expect(key.target.position).toEqual(new Vector3(0, 1, -3.6))
  })
})
