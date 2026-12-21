import { describe, expect, it } from 'vitest'
import { Raycaster, Scene, Vector3 } from 'three'
import { SCENES } from '../../src/world/catalog'
import { disposeWorld } from '../../src/world/dispose'
import { bridge } from '../../src/world/sets/landscapes/bridge'
import { cascade } from '../../src/world/sets/landscapes/cascade'
import { reflectingWater } from '../../src/world/sets/water'

describe('Long exposures', () => {
  it.each(['waterfall', 'skyline'] as const)(
    'retains the %s focus plane during a multi-sample exposure',
    (id) => {
      const scene = new Scene()
      const info = SCENES[id]
      const { clock, ...surface } = reflectingWater(scene, id === 'skyline' ? 'river' : 'pool')
      const move = id === 'skyline' ? bridge(scene, clock) : cascade(scene, clock)
      const eye = new Vector3(0, info.height, 0)
      const ray = new Raycaster(eye, new Vector3(0, 0, -1))
      const subject = eye.clone().addScaledVector(ray.ray.direction, info.subjectDistanceM)
      surface.setExposure(4, 15)
      for (const t of [1.8, -1.8, 0]) {
        surface.setTime(t)
        move?.(t)
        scene.updateMatrixWorld(true)
        const hit = ray.intersectObjects(scene.children, true)[0]!
        expect(hit.point.distanceTo(subject)).toBeLessThan(0.001)
        expect(clock.time.value).toBe(t)
        expect(clock.interval.value).toBeCloseTo(4 / 15)
      }
      surface.setExposure(0, 1)
      expect(clock.interval.value).toBe(0)
      disposeWorld({ scene, subject, ...surface })
    },
  )
})
