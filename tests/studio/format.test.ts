import { describe, it, expect } from 'vitest'
import { PerspectiveCamera, Vector3 } from 'three'
import {
  allowedSizes,
  aspectChoices,
  photoSize,
  sensorAspect,
  sensorCrop,
} from '../../src/studio/format'
import { frameCamera, project, viewpoint, frameTarget } from '../../src/studio/frame'
import { SCENES } from '../../src/world/catalog'

describe('Still framing', () => {
  it('uses only actual JPEG sizes, including Canon’s rounded dimensions', () => {
    expect(photoSize('3:2', 'L')).toEqual({ width: 6000, height: 4000 })
    expect(photoSize('16:9', 'L')).toEqual({ width: 6000, height: 3368 })
    expect(photoSize('4:3', 'S2')).toEqual({ width: 2112, height: 1600 })
    expect(allowedSizes('1.6×')).toEqual(['L', 'S2'])
    for (const area of aspectChoices) {
      for (const key of allowedSizes(area)) {
        const { width, height } = photoSize(area, key)
        expect(Math.abs(width / height - sensorAspect(area))).toBeLessThan(0.02)
      }
    }
  })
  it('preserves image scale within a full frame for square or wide shots and tightens by 1.6× for the APS-C crop', () => {
    const cam = new PerspectiveCamera()
    for (const [i, a] of aspectChoices.entries()) {
      frameCamera(cam, viewpoint(SCENES.lake), 50, sensorAspect(a), sensorCrop(a))
      const right = project(cam, new Vector3(3.6, 1.5, -10))
      const top = project(cam, new Vector3(0, 3.9, -10))
      expect(right.x).toBeCloseTo([1, 1.3, 1.25, 1.0625, 1][i]!, 5)
      expect(top.y).toBeCloseTo([0, -0.3, 0, 0, -0.092592593][i]!, 5)
    }
  })
  it.each(aspectChoices)(
    'turning %s rotates the active sensor area without changing scene scale',
    (area) => {
      const cam = new PerspectiveCamera(),
        pose = viewpoint(SCENES.lake)
      const landscape = photoSize(area, 'L'),
        portrait = photoSize(area, 'L', true)
      expect(portrait).toEqual({ width: landscape.height, height: landscape.width })
      frameCamera(cam, pose, 50, sensorAspect(area), sensorCrop(area))
      const xLandscape = project(cam, new Vector3(1.2, 1.5, -10)).x
      const yLandscape = project(cam, new Vector3(0, 2.7, -10)).y
      frameCamera(cam, pose, 50, sensorAspect(area, null, true), sensorCrop(area, true))
      expect(project(cam, new Vector3(1.2, 1.5, -10)).x).toBeCloseTo(1 - yLandscape, 5)
      expect(project(cam, new Vector3(0, 2.7, -10)).y).toBeCloseTo(1 - xLandscape, 5)
    },
  )
  it('reframes a subject at a prescribed sensor location from a tilted rig', () => {
    const cam = new PerspectiveCamera(),
      sub = new Vector3(0.1, 1.75, -3)
    const desired = { x: 0.31, y: 0.7 }
    frameCamera(cam, frameTarget(viewpoint(SCENES.lake), sub, desired, 70), 70)
    expect(project(cam, sub).x).toBeCloseTo(desired.x, 5)
    expect(project(cam, sub).y).toBeCloseTo(desired.y, 5)
  })
})
