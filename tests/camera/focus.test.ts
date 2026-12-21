import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CAMERA,
  DEFAULT_MOVIE,
  aebOffsets,
  afterStill,
  cameraLabel,
  cameraOptions,
  focusExposureEV,
  focusPlanes,
  movieOptions,
  powerOffCamera,
  resolveCamera,
  shutterValues,
  updateCamera,
  updateMovieCamera,
  type CameraState,
} from '../../src/camera'
import { circleOfConfusionMm } from '../../src/optics/optics'
import { FULL_FRAME } from '../../src/optics/types'

function macro(patch: Partial<CameraState> = {}) {
  return updateCamera(DEFAULT_CAMERA, {
    mode: 'Av',
    af: 'oneShot',
    focalLengthMm: 70,
    focusDistanceM: 0.35,
    aperture: 8,
    focusBracket: true,
    ...patch,
  })
}

describe('EOS R8 focus bracketing controls', () => {
  it('sets the C013 initial values and bounds shot count and increment', () => {
    const s = macro()
    expect(s).toMatchObject({
      focusCount: 100,
      focusIncrement: 5,
      focusSmooth: true,
      focusComposite: false,
      focusCrop: true,
    })
    const o = cameraOptions(s)
    expect(o.focusCount).toHaveLength(998)
    expect(o.focusCount![0]).toBe(2)
    expect(o.focusCount!.at(-1)).toBe(999)
    expect(o.focusIncrement).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(o.focusCrop).toBeUndefined()
    expect(cameraOptions({ ...s, focusComposite: true }).focusCrop).toEqual([true, false])
    expect(updateCamera(s, { focusCount: 1, focusIncrement: 0 })).toMatchObject({
      focusCount: 2,
      focusIncrement: 1,
    })
    expect(updateCamera(s, { focusCount: 1200, focusIncrement: 15 })).toMatchObject({
      focusCount: 999,
      focusIncrement: 10,
    })
  })

  it('locks electronic shutter at 1/8000 or slower and uses Standard for Auto style', () => {
    const s = macro({
      mode: 'M',
      shutterMode: 'efcs',
      shutterSeconds: 1 / 16000,
      style: 'auto',
      drive: 'highPlus',
    })
    expect(s).toMatchObject({
      shutterMode: 'electronic',
      shutterSeconds: 1 / 8000,
      drive: 'single',
    })
    expect(cameraOptions(s).shutterMode).toBeUndefined()
    expect(cameraOptions(s).af).not.toContain('mf')
    expect(shutterValues({ ...s, exposureStep: 'half' }).at(-1)).toBe(1 / 8000)
    expect(resolveCamera(s, 12)).toMatchObject({ style: 'standard', fps: 0 })
    expect(resolveCamera({ ...s, style: 'faithful' }, 12).style).toBe('faithful')
  })

  it('keeps HDR, AEB, basic modes, bulb, MF and movie recording separate', () => {
    const s = macro({ aeb: 1, hdr: 'range' })
    expect(s).toMatchObject({ focusBracket: true, hdr: 'off', aeb: 0 })
    expect(cameraOptions(s).aeb).toBeUndefined()
    expect(cameraOptions(s).hdr).toBeUndefined()
    expect(aebOffsets(s)).toEqual([0])
    for (const mode of ['B', 'A+', 'SCN', 'Filter', 'Hybrid'] as const) {
      const changed = updateCamera(s, { mode })
      expect(changed.focusBracket).toBe(false)
      expect(cameraOptions(changed).focusBracket).toBeUndefined()
    }
    const manual = updateCamera(s, { af: 'mf' })
    expect(manual.focusBracket).toBe(false)
    expect(cameraOptions(manual).focusBracket).toBeUndefined()
    expect(movieOptions(s, DEFAULT_MOVIE).focusBracket).toBeUndefined()
    expect(updateMovieCamera(s, {}, DEFAULT_MOVIE).focusBracket).toBe(false)
    expect(macro({ mode: 'C2', customMode: 'B' }).focusBracket).toBe(false)
    expect(macro({ mode: 'C1', customMode: 'Av' }).focusBracket).toBe(true)
  })

  it('stays enabled after capture and always resets on power off', () => {
    const s = macro({ aebAutoCancel: false, assistKeep: true })
    expect(afterStill(s).focusBracket).toBe(true)
    expect(powerOffCamera(s).focusBracket).toBe(false)
    expect(focusPlanes(resolveCamera(powerOffCamera(s), 12))).toEqual([s.focusDistanceM])
  })
})

describe('Focus plane sampling and effective aperture', () => {
  it.each([28, 35, 50, 70, 100, 123, 156, 200, 300, 400])(
    'starts at the nearest supported AF distance and advances at %i mm',
    (focalLengthMm) => {
      const s = macro({
        lens: focalLengthMm < 100 ? 'standard' : 'tele',
        focalLengthMm,
        focusDistanceM: 0.01,
        focusCount: 9,
      })
      expect(cameraOptions(s).focusBracket).toEqual([false, true])
      const first = resolveCamera(s, 12)
      const planes = focusPlanes(first)
      expect(planes[0]).toBe(first.minFocusM)
      expect(planes[1]).toBeCloseTo(first.dof.farM, 10)
      expect(planes).toHaveLength(9)
      for (let i = 1; i < planes.length; i++) {
        expect(planes[i]).toBeGreaterThan(planes[i - 1]!)
        expect(
          circleOfConfusionMm(focalLengthMm, first.aperture, planes[i - 1]!, planes[i]!),
        ).toBeCloseTo(FULL_FRAME.circleOfConfusionMm, 8)
      }
    },
  )

  it('increases coverage at higher f-numbers and wider increments', () => {
    const coverage = (aperture: number, focusIncrement: number) =>
      focusPlanes(resolveCamera(macro({ focusCount: 10, aperture, focusIncrement }), 12)).at(-1)!
    expect(coverage(11, 5)).toBeGreaterThan(coverage(5.6, 5))
    expect(coverage(8, 10)).toBeGreaterThan(coverage(8, 5))
    expect(coverage(8, 5)).toBeGreaterThan(coverage(8, 1))
  })

  it('terminates at the studio infinity position or the selected count', () => {
    const wide = resolveCamera(macro({ focalLengthMm: 28, focusDistanceM: 2, focusCount: 999 }), 12)
    const planes = focusPlanes(wide)
    expect(planes.at(-1)).toBe(1000)
    expect(planes.length).toBeLessThan(999)
    expect(new Set(planes).size).toBe(planes.length)
    expect(focusPlanes({ ...wide, focusDistanceM: 1000 })).toEqual([1000])
    const tele = resolveCamera(
      macro({
        lens: 'tele',
        focalLengthMm: 400,
        focusDistanceM: 1.05,
        focusIncrement: 1,
        focusCount: 999,
      }),
      12,
    )
    expect(focusPlanes(tele)).toHaveLength(999)
  })

  it('uses the first exposure as the reference when smoothing is disabled', () => {
    const first = resolveCamera(
      macro({ lens: 'tele', focalLengthMm: 400, focusDistanceM: 1.05, focusSmooth: false }),
      12,
    )
    expect(focusExposureEV(first, first.focusDistanceM)).toBe(0)
    expect(focusExposureEV(first, 1.5)).toBeGreaterThan(0)
    expect(focusExposureEV(first, 1000)).toBeGreaterThan(focusExposureEV(first, 1.5))
    expect(focusExposureEV(first, 1000)).toBeLessThan(2 * Math.log2(1.41))
    expect(focusExposureEV({ ...first, focusSmooth: true }, 1000)).toBe(0)
    expect(focusExposureEV({ ...first, focusBracket: false }, 1000)).toBe(0)
  })
})

describe('SCN panorama direction', () => {
  it('provides four bilingual sweep directions for panorama shots only', () => {
    const s = macro({ mode: 'SCN', scn: 'panorama' })
    const directions = cameraOptions(s).panoDirection!
    expect(s.panoDirection).toBe('right')
    expect(directions).toEqual(['right', 'left', 'up', 'down'])
    for (const panoDirection of directions) {
      expect(cameraLabel('panoDirection', panoDirection, 'en')).not.toBe(
        cameraLabel('panoDirection', panoDirection, 'zh'),
      )
      expect(resolveCamera({ ...s, panoDirection }, 11)).toMatchObject({
        panoDirection,
        shutterMode: 'electronic',
      })
    }
    expect(cameraOptions({ ...s, scn: 'panning' }).panoDirection).toBeUndefined()
    expect(movieOptions(s, DEFAULT_MOVIE).panoDirection).toBeUndefined()
  })
})
