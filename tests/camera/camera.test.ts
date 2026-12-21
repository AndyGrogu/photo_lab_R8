import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CAMERA,
  MODES,
  apertures,
  cameraLabel,
  cameraOptions,
  driveFps,
  fieldLabel,
  lensLimits,
  meterWeight,
  modeHint,
  resolveCamera,
  shutterValues,
  updateCamera,
  type CameraField,
  type CameraState,
  type LensId,
  type Mode,
} from '../../src/camera'

const setup = (patch: Partial<CameraState>) => updateCamera(DEFAULT_CAMERA, patch)

describe('RF lens limits', () => {
  it.each([
    [28, 0.27, 0.24],
    [35, 0.32, 0.26],
    [50, 0.35, 0.33],
    [70, 0.35, 0.35],
  ])('standard at %i mm follows distinct AF and MF limits', (focalLengthMm, af, mf) => {
    const s = setup({ focalLengthMm, focusDistanceM: 0.1, af: 'mf' })
    expect(s.focusDistanceM).toBeCloseTo(mf)
    expect(updateCamera(s, { af: 'oneShot' }).focusDistanceM).toBeCloseTo(af)
    expect(lensLimits(s)).toMatchObject({ minAperture: 2.8, maxAperture: 22 })
  })

  it.each([
    [100, 5.6, 32, 1.2],
    [200, 7.1, 40, 0.88],
    [300, 8, 45, 0.95],
    [400, 8, 45, 1.05],
  ])('tele at %i mm enforces aperture and closest focus', (focalLengthMm, min, max, distance) => {
    const s = setup({
      mode: 'Av',
      lens: 'tele',
      focalLengthMm,
      aperture: 2.8,
      focusDistanceM: 0.01,
    })
    expect(s.focusDistanceM).toBeCloseTo(distance)
    expect(s.aperture).toBe(min)
    expect(updateCamera(s, { aperture: 64 }).aperture).toBe(max)
  })

  it('changes aperture only at zoom thresholds and clamps swapped lenses', () => {
    expect([122, 123, 155, 156, 258, 259].map((mm) => apertures('tele', mm)[0])).toEqual([
      5.6, 6.3, 6.3, 7.1, 7.1, 8,
    ])
    const tele = setup({ lens: 'tele', focalLengthMm: 900, aperture: 45 })
    expect(tele.focalLengthMm).toBe(400)
    expect(updateCamera(tele, { lens: 'standard' })).toMatchObject({
      focalLengthMm: 70,
      aperture: 22,
    })
  })
})

describe('EOS R8 still shooting', () => {
  it('limits electronic 1/16000 to Tv/M outside high-speed continuous +', () => {
    for (const mode of MODES) {
      const s = setup({ mode, shutterMode: 'electronic', shutterSeconds: 1 / 16000 })
      const fastest = mode === 'M' || mode === 'Tv' ? 1 / 16000 : 1 / 8000
      expect(shutterValues(s).at(-1)).toBe(fastest)
      expect(shutterValues(s)).not.toContain(1 / 10000)
      expect(shutterValues(s)).not.toContain(1 / 12500)
      expect(shutterValues(updateCamera(s, { shutterMode: 'efcs' })).at(-1)).toBe(1 / 4000)
    }
    const m = setup({ mode: 'M', shutterMode: 'electronic', shutterSeconds: 1 / 16000 })
    expect(updateCamera(m, { drive: 'highPlus' }).shutterSeconds).toBe(1 / 8000)
    expect(updateCamera(m, { shutterMode: 'efcs' }).shutterSeconds).toBe(1 / 4000)
    expect(updateCamera(m, { shutterSeconds: 60 }).shutterSeconds).toBe(30)
  })

  it('keeps extended ISO manual, independent of the automatic range', () => {
    const m = setup({ mode: 'M', iso: 50 })
    expect(m.iso).toBe(100)
    expect(cameraOptions(m).iso).toHaveLength(32)
    expect(updateCamera(m, { manualIsoMin: 50, iso: 50 }).iso).toBe(50)
    expect(updateCamera(m, { manualIsoMax: 204800, iso: 204800 }).iso).toBe(204800)
    const dark = resolveCamera(
      updateCamera(m, { manualIsoMax: 204800, autoIsoMax: 102400, iso: 0 }),
      -8,
    )
    expect(dark.iso).toBe(102400)
    expect(dark.verdict).toBe('under')
    expect(resolveCamera(setup({ mode: 'A+', autoIsoMax: 102400 }), -9).iso).toBe(25600)
  })

  it('uses full manual metering unless ISO is automatic', () => {
    const fixed = setup({
      mode: 'M',
      iso: 100,
      aperture: 4,
      shutterSeconds: 1 / 250,
      compensation: 2,
    })
    expect(fixed.compensation).toBe(0)
    expect(cameraOptions(fixed).compensation).toBeUndefined()
    expect(resolveCamera(fixed, 10).deviationStops).toBeCloseTo(-1.97)
    const auto = updateCamera(fixed, { iso: 0, compensation: 1 })
    expect(resolveCamera(auto, 10)).toMatchObject({
      aperture: 4,
      shutterSeconds: 1 / 250,
      iso: 800,
    })
    expect(updateCamera(auto, { compensation: 5 }).compensation).toBe(3)
    expect(updateCamera(auto, { compensation: -0.7 }).compensation).toBe(-2 / 3)
  })

  it('keeps Av, Tv, and P user controls separate', () => {
    const av = setup({ mode: 'Av', aperture: 8, iso: 100 })
    const tv = setup({ mode: 'Tv', shutterSeconds: 1 / 250, iso: 100 })
    expect(cameraOptions(av).shutterSeconds).toBeUndefined()
    expect(cameraOptions(tv).aperture).toBeUndefined()
    expect(resolveCamera(av, 14).shutterSeconds).toBe(1 / 250)
    expect(resolveCamera(tv, 14).aperture).toBe(8)
    const p = setup({ mode: 'P', iso: 100 })
    const before = resolveCamera(p, 14)
    const shifted = resolveCamera(updateCamera(p, { programShift: 3 }), 14)
    expect(shifted.aperture).toBeLessThan(before.aperture)
    expect(shifted.shutterSeconds).toBeLessThan(before.shutterSeconds)
    expect(Math.abs(shifted.deviationStops - before.deviationStops)).toBeLessThan(0.25)
  })

  it('handles all eight combinations in Fv', () => {
    const fv = setup({ mode: 'Fv' })
    expect(fv).toMatchObject({ aperture: 0, shutterSeconds: 0, iso: 0 })
    for (const aperture of [0, 4])
      for (const shutterSeconds of [0, 1 / 250])
        for (const iso of [0, 400]) {
          const s = updateCamera(fv, { aperture, shutterSeconds, iso, compensation: 1 })
          const r = resolveCamera(s, 10)
          expect(r.autoAperture).toBe(!aperture)
          expect(r.autoShutter).toBe(!shutterSeconds)
          expect(r.autoIso).toBe(!iso)
          expect(r.compensation).toBe(aperture && shutterSeconds && iso ? 0 : 1)
          if (aperture) expect(r.aperture).toBe(aperture)
          if (shutterSeconds) expect(r.shutterSeconds).toBe(shutterSeconds)
          if (iso) expect(r.iso).toBe(iso)
        }
  })

  it('uses the stored creative mode on C1/C2, keeps elapsed bulb time and defaults to ISO 400', () => {
    const c1 = setup({ mode: 'C1', customMode: 'B', aperture: 11, shutterSeconds: 73.4 })
    const c2 = setup({ mode: 'C2', customMode: 'Av', aperture: 8 })
    expect(resolveCamera(c1, 3)).toMatchObject({
      actualMode: 'B',
      aperture: 11,
      shutterSeconds: 73.4,
      iso: 400,
    })
    expect(resolveCamera(c2, 12)).toMatchObject({
      actualMode: 'Av',
      aperture: 8,
      autoShutter: true,
    })
    expect(cameraOptions(c1).shutterSeconds).toBeUndefined()
  })

  it('applies Basic Zone policies to the final exposure', () => {
    const auto = setup({ iso: 6400, wb: 'shade', metering: 'spot', aperture: 22 })
    expect(resolveCamera(auto, 14)).toMatchObject({
      af: 'aiFocus',
      wb: 'auto',
      metering: 'evaluative',
      autoIso: true,
    })
    expect(cameraOptions(auto).iso).toBeUndefined()
    const scn = setup({ mode: 'SCN', scn: 'sports' })
    expect(resolveCamera(scn, 14)).toMatchObject({ af: 'servo', drive: 'high' })
    const pan = updateCamera(scn, { scn: 'panning', isOn: false })
    expect(resolveCamera(pan, 12)).toMatchObject({ afArea: 'zone1', isOn: true, drive: 'low' })
    expect(cameraOptions(pan).afArea).toEqual(['point', 'zone1', 'zone2', 'zone3'])
    const silent = updateCamera(scn, { scn: 'silent', drive: 'highPlus' })
    expect(resolveCamera(silent, 14)).toMatchObject({ shutterMode: 'electronic', fps: 0 })
    const fish = setup({ mode: 'Filter', filter: 'fisheye' })
    expect(resolveCamera(fish, 12)).toMatchObject({ afArea: 'point', metering: 'center' })
  })

  it('keeps plausible exposures through a full EV sweep', () => {
    for (const lens of ['standard', 'tele'] as LensId[]) {
      for (const mode of ['Fv', 'P', 'Av', 'A+'] as Mode[]) {
        const s = setup({ mode, lens, focalLengthMm: lens === 'tele' ? 400 : 35, compensation: 1 })
        for (let ev = -3; ev <= 15; ev += 0.25) {
          const r = resolveCamera(s, ev)
          expect(Math.abs(r.deviationStops - r.compensation)).toBeLessThan(0.29)
          expect(r.dof.nearM).toBeLessThan(r.focusDistanceM)
          expect(r.dof.farM).toBeGreaterThan(r.focusDistanceM)
        }
      }
    }
  })
})

describe('Meter, color and drive', () => {
  it('uses central circles covering 3.0% and 5.9% of the 3:2 frame', () => {
    let spot = 0
    let partial = 0
    for (let x = 0; x < 300; x++)
      for (let y = 0; y < 200; y++) {
        spot += meterWeight('spot', x / 300, y / 200)
        partial += meterWeight('partial', x / 300, y / 200)
      }
    expect(spot / 60000).toBeCloseTo(0.03, 3)
    expect(partial / 60000).toBeCloseTo(0.059, 3)
    expect(meterWeight('spot', 0, 0, true)).toBe(0)
    expect(meterWeight('evaluative', 0, 0, true)).toBeGreaterThan(meterWeight('evaluative', 0, 0))
  })

  it('uses 100 K clicks, manual bounds and warmer ambience priority', () => {
    const s = setup({ mode: 'M', wb: 'kelvin', kelvin: 10001 })
    expect(resolveCamera(s, 9).wbKelvin).toBe(10000)
    expect(updateCamera(s, { kelvin: 800 }).kelvin).toBe(2500)
    expect(updateCamera(s, { kelvin: 4164 }).kelvin).toBe(4200)
    const auto = resolveCamera(updateCamera(s, { wb: 'auto' }), 9, 3200)
    const white = resolveCamera(updateCamera(s, { wb: 'white' }), 9, 3200)
    expect(auto.wbKelvin).toBeGreaterThan(white.wbKelvin)
  })

  it('applies IS to hand shake only and honors physical shutter limits on cadence', () => {
    const s = setup({
      mode: 'M',
      lens: 'tele',
      focalLengthMm: 400,
      isOn: false,
      shutterSeconds: 1 / 10,
    })
    expect(resolveCamera(s, 12).shakePx).toBeGreaterThan(0)
    expect(resolveCamera(updateCamera(s, { isOn: true }), 12).shakePx).toBe(0)
    expect(resolveCamera(updateCamera(s, { tripod: true }), 12).shakePx).toBe(0)
    const drives = ['highPlus', 'high', 'low'] as const
    expect(drives.map((drive) => driveFps({ ...s, drive }))).toEqual([6, 6, 3])
    expect(drives.map((drive) => driveFps({ ...s, drive, shutterMode: 'electronic' }))).toEqual([
      40, 20, 5,
    ])
    expect(
      resolveCamera(updateCamera(s, { drive: 'highPlus', shutterMode: 'electronic' }), 12).fps,
    ).toBe(10)
  })

  it('labels every dial position and every available control in both languages', () => {
    expect(MODES).toHaveLength(12)
    const scn = cameraOptions(setup({ mode: 'SCN' })).scn!
    const filters = cameraOptions(setup({ mode: 'Filter' })).filter!
    expect(scn).toHaveLength(13)
    expect(filters).toHaveLength(10)
    const states = [
      ...MODES.map((mode) => setup({ mode })),
      ...scn.map((scene) => setup({ mode: 'SCN', scn: scene })),
      ...filters.map((filter) => setup({ mode: 'Filter', filter })),
    ]
    for (const lang of ['zh', 'en'] as const)
      for (const s of states) {
        expect(modeHint(s, lang)).toBeTruthy()
        const options = cameraOptions(s)
        for (const field of Object.keys(s) as CameraField[]) {
          expect(fieldLabel(field, lang)).toBeTruthy()
          const values = options[field] ?? [s[field]]
          for (const value of values) expect(cameraLabel(field, value, lang)).toBeTruthy()
        }
      }
  })
})
