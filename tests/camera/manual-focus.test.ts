import { describe, it, expect } from 'vitest'
import { DEFAULT_AIDS, readFocusAids, readGuide } from '../../src/camera/manualFocus'
import { distanceTiming, initialView, savedDisplay } from '../../src/ui/view'

const lens = { focusDistanceM: 3, focalLengthMm: 70, aperture: 2.8, minFocusM: 0.27 }
describe('C013 manual focus aids', () => {
  it('points a lens set to 3 m in the correct direction', () => {
    expect(readGuide(lens, 7).direction).toBe('far')
    expect(readGuide(lens, 3).direction).toBe('focused')
    expect(readGuide(lens, 2).direction).toBe('near')
    expect(readGuide(lens, 0.19).direction).toBe('unknown')
    expect(readGuide(lens, null).direction).toBe('unknown')
  })
  it('brings the markers closer with the optical error and more depth of field', () => {
    expect(readGuide(lens, 7).angle).toBeGreaterThan(readGuide(lens, 3.15).angle)
    expect(readGuide(lens, 2).angle).toBeGreaterThan(readGuide(lens, 2.86).angle)
    expect(readGuide({ ...lens, aperture: 16 }, 3.15).angle).toBe(0)
    expect(readGuide({ ...lens, focalLengthMm: 400, aperture: 8 }, 3.15).angle).toBeGreaterThan(
      readGuide(lens, 3.15).angle,
    )
  })
  it('accepts color, level and direction aid switches only as specified', () => {
    for (const color of ['red', 'yellow', 'blue']) {
      const profile = { peaking: true, color, high: false, guide: true }
      expect(readFocusAids(JSON.stringify(profile))).toEqual(profile)
    }
    for (const raw of [
      null,
      '[]',
      '{',
      JSON.stringify({ ...DEFAULT_AIDS, color: 'green' }),
      JSON.stringify({ ...DEFAULT_AIDS, guide: 'false' }),
    ]) {
      expect(readFocusAids(raw)).toBe(DEFAULT_AIDS)
    }
  })
  it.each(distanceTiming)(
    'round-trips focus distance timing %s, units and focal length',
    (distance) => {
      const initial = { ...initialView, distance, feet: true, focal: false }
      expect(savedDisplay(JSON.stringify(initial), false)).toMatchObject({
        distance,
        feet: true,
        focal: false,
      })
    },
  )
})
