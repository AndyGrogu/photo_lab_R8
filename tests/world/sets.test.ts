import { describe, expect, it } from 'vitest'
import { Group, Scene, Vector3 } from 'three'
import { SCENES } from '../../src/world/catalog'
import { DEFAULT_LIGHTING } from '../../src/world/lighting'
import { leafShape } from '../../src/world/sets/common'
import { lightingRig } from '../../src/world/sets/studio-portrait'
import { procession } from '../../src/world/sets/motion/traffic'

describe('Field scene geometry', () => {
  it('aims the studio key and calibrated fill at the midpoint between the eyes', () => {
    const left = new Vector3(0.05, 1.56, -2.5)
    const right = new Vector3(-0.02, 1.55, -2.51)
    const centre = left.clone().lerp(right, 0.5)
    const { key, fill, rim, setLighting } = lightingRig(new Scene(), left, right)
    expect(SCENES['studio-portrait'].lighting).toEqual(DEFAULT_LIGHTING)
    expect(rim.intensity).toBe(0)
    for (const light of [key, fill, rim]) expect(light.target.position).toEqual(centre)
    expect(fill.position.distanceTo(centre)).toBeCloseTo(1.8)
    expect(fill.position.x).toBeLessThan(centre.x)
    expect(rim.position.z).toBeLessThan(centre.z)
    const base = key.intensity
    for (const azimuth of [-135, 0, 45, 90, 135]) {
      for (const fillStops of [0, 1, 2, 3, 4, 5]) {
        setLighting({
          ...DEFAULT_LIGHTING,
          azimuth,
          elevation: 0,
          fillStops,
          rim: true,
          ev100: 8,
          kelvin: 3200,
        })
        const direction = key.position.clone().sub(centre)
        expect(direction.length()).toBeCloseTo(1.8)
        expect(direction.y).toBeCloseTo(0)
        expect(Math.atan2(direction.x, direction.z)).toBeCloseTo((azimuth * Math.PI) / 180)
        expect(key.intensity).toBe(base)
        expect(key.color.getHex()).toBe(0xffffff)
        expect(key.intensity / fill.intensity).toBe(2 ** fillStops)
        expect(rim.intensity).toBeGreaterThan(0)
      }
    }
    setLighting(DEFAULT_LIGHTING)
    expect(key.position.y - centre.y).toBeCloseTo(0.9)
    expect(rim.intensity).toBe(0)
  })

  it('keeps a finite normal even at either leaf tip for the depth-of-field pass', () => {
    const normals = leafShape().getAttribute('normal')
    const normal = new Vector3()
    for (let i = 0; i < normals.count; i++) {
      expect(normal.fromBufferAttribute(normals, i).length()).toBeCloseTo(1)
    }
  })

  it.each(['race', 'neon'] as const)(
    'keeps the %s AF point locked to the same surface during an exposure',
    (id) => {
      const car = new Group()
      const { scene, subject, setTime } = procession(new Scene(), car, id, null)
      const info = SCENES[id]
      const offset = new Vector3()
      const origin = subject.clone().sub(car.getWorldPosition(offset))
      expect(subject.x).toBe(0)
      expect(subject.z).toBe(-info.subjectDistanceM)
      if (id === 'race') expect(subject.y).toBe(info.height)

      // The renderer integrates the centre sample last, after several samples
      // on either side of the moment the shutter was pressed.
      for (const t of [0.05, -0.05, 0.015, -0.015, 0]) {
        setTime(t)
        scene.updateMatrixWorld()
        expect(subject.x).toBeCloseTo(t * info.speed)
        expect(subject.clone().sub(car.getWorldPosition(offset)).distanceTo(origin)).toBeCloseTo(0)
      }
    },
  )
})
