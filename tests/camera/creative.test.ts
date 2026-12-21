import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CAMERA,
  DEFAULT_MOVIE,
  aebOffsets,
  afterStill,
  cameraLabel,
  cameraOptions,
  displayPreview,
  driveFps,
  hdrOffsets,
  modeHint,
  movieOptions,
  powerOffCamera,
  resetAssist,
  resolveCamera,
  resolveMovie,
  updateCamera,
  updateMovieCamera,
  type CameraState,
} from '../../src/camera'

const setup = (patch: Partial<CameraState>) => updateCamera(DEFAULT_CAMERA, patch)

describe('A+ Creative Assist', () => {
  it('offers lens-limited controls in still A+ only', () => {
    expect(cameraOptions(DEFAULT_CAMERA).assistBlur).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
    const tele = setup({ lens: 'tele', focalLengthMm: 100, assistBlur: 1 })
    expect(cameraOptions(tele).assistBlur).toEqual([0, 3, 4, 5, 6, 7, 8])
    expect(tele.assistBlur).toBe(3)
    const distant = updateCamera(tele, { focalLengthMm: 400 })
    expect(distant.assistBlur).toBe(4)
    expect(resolveCamera(distant, 14).aperture).toBe(8)
    expect(cameraOptions({ ...tele, mode: 'Hybrid' }).assistBlur).toBeUndefined()
    expect(cameraOptions({ ...tele, mode: 'Av' }).assistBrightness).toBeUndefined()
    expect(movieOptions(tele, DEFAULT_MOVIE).assistBlur).toBeUndefined()
  })

  it.each([28, 70, 100, 123, 155, 156, 258, 259, 400])(
    'each position at %i mm closes the taking aperture',
    (focalLengthMm) => {
      const s = setup({ focalLengthMm, lens: focalLengthMm <= 70 ? 'standard' : 'tele' })
      const levels = cameraOptions(s).assistBlur!.slice(1)
      const shots = levels.map((assistBlur) => resolveCamera(updateCamera(s, { assistBlur }), 12))
      for (let i = 1; i < shots.length; i++) {
        expect(shots[i]!.aperture).toBeGreaterThan(shots[i - 1]!.aperture)
        expect(shots[i]!.dof.nearM).toBeLessThan(shots[i - 1]!.dof.nearM)
        expect(Math.abs(shots[i]!.deviationStops)).toBeLessThan(0.25)
      }
    },
  )

  it('brightness adjusts exposure without exposing Creative Zone controls', () => {
    const s = setup({ assistBlur: 2, assistBrightness: 1 })
    expect(cameraOptions(s).compensation).toBeUndefined()
    const bright = resolveCamera(s, 14)
    const dark = resolveCamera(updateCamera(s, { assistBrightness: -1 }), 14)
    expect(bright.compensation).toBe(0)
    expect(bright.aperture).toBe(dark.aperture)
    expect(bright.deviationStops - dark.deviationStops).toBeCloseTo(2, 1)
    expect(bright.shutterSeconds).toBeGreaterThan(dark.shutterSeconds)
    expect(updateCamera(s, { assistBrightness: 5 }).assistBrightness).toBe(2)
  })

  it('suppresses color controls in monochrome and retains color choices for later', () => {
    const s = setup({
      assistSaturation: 1,
      assistAB: -3,
      assistGM: 2,
      assistContrast: -1,
      assistMono: 'sepia',
    })
    expect(cameraOptions(s).assistAB).toBeUndefined()
    expect(cameraOptions(s).assistGM).toBeUndefined()
    expect(cameraOptions(s).assistSaturation).toBeUndefined()
    expect(resolveCamera(s, 10)).toMatchObject({
      style: 'monochrome',
      assistMono: 'sepia',
      assistContrast: -1,
      assistAB: 0,
      assistGM: 0,
      assistSaturation: 0,
    })
    expect(resolveCamera(updateCamera(s, { assistMono: 'off' }), 10)).toMatchObject({
      assistAB: -3,
      assistGM: 2,
      assistSaturation: 1,
    })
    expect(cameraLabel('assistAB', -3, 'en')).toBe('B3')
    expect(cameraLabel('assistGM', 2, 'zh')).toBe('G2')
  })

  it('separates reset, power off, mode switch, retention and actual output', () => {
    const s = setup({ assistBlur: 3, assistBrightness: 1, assistContrast: -4, assistAB: 2 })
    expect(updateCamera(s, { mode: 'Tv' }).assistBrightness).toBe(0)
    expect(powerOffCamera(s)).toEqual(DEFAULT_CAMERA)
    const saved = updateCamera(s, { assistKeep: true })
    expect(powerOffCamera(saved)).toEqual(saved)
    const av = updateCamera(saved, { mode: 'Av' })
    expect(av.assistBrightness).toBe(1)
    expect(resolveCamera(av, 14)).toMatchObject({ assistBrightness: 0, assistAB: 0 })
    const back = updateCamera(av, { mode: 'A+' })
    expect(resolveCamera(back, 14)).toMatchObject({ assistBrightness: 1, assistAB: 2 })
    expect(resetAssist(saved)).toEqual({ ...DEFAULT_CAMERA, assistKeep: true })
    expect(updateMovieCamera(s, {}, DEFAULT_MOVIE).assistBrightness).toBe(0)
    expect(resolveMovie(saved, 12, 5200, DEFAULT_MOVIE).assistBrightness).toBe(0)
  })
})

describe('Creative Zone HDR', () => {
  it('enforces exclusive capture modes and leaves HDR backlight and art filters independent', () => {
    const av = setup({ mode: 'Av', aeb: 1 })
    expect(cameraOptions(av).hdr).toEqual(['off', 'moving', 'range'])
    const hdr = updateCamera(av, { hdr: 'range' })
    expect(aebOffsets(hdr)).toEqual([0])
    expect(cameraOptions(hdr).aeb).toBeUndefined()
    expect(updateCamera(hdr, { aeb: 2 }).aeb).toBe(0)
    expect(movieOptions(hdr, DEFAULT_MOVIE).hdr).toBeUndefined()
    expect(updateMovieCamera(hdr, {}, DEFAULT_MOVIE).hdr).toBe('off')
    for (const mode of ['A+', 'SCN', 'Filter', 'Hybrid', 'B'] as const) {
      const disabled = updateCamera(hdr, { mode, scn: 'hdrBacklight', filter: 'hdrBold' })
      expect(disabled.hdr).toBe('off')
      expect(cameraOptions(disabled).hdr).toBeUndefined()
    }
    const c1 = setup({ mode: 'C1', customMode: 'B', hdr: 'moving' })
    expect(c1.hdr).toBe('off')
  })

  it.each(['range', 'moving'] as const)(
    'limits %s to normal ISO, 1/8000, two styles, and normal preview brightness',
    (hdr) => {
      const m = setup({
        mode: 'M',
        hdr,
        shutterMode: 'electronic',
        shutterSeconds: 1 / 16000,
        iso: 204800,
        manualIsoMin: 50,
        manualIsoMax: 204800,
        style: 'neutral',
      })
      expect(m.shutterSeconds).toBe(1 / 8000)
      expect(m.manualIsoMin).toBe(100)
      expect(m.manualIsoMax).toBe(102400)
      expect(m.iso).toBe(102400)
      expect(m.style).toBe('standard')
      const o = cameraOptions(m)
      expect(o.extendedIso).toBeUndefined()
      expect(o.style).toEqual(['standard', 'monochrome'])
      expect(displayPreview(m).exposure).toBe(false)
      expect(displayPreview(m, true).exposure).toBe(false)
      expect(displayPreview(updateCamera(m, { hdr: 'off' })).exposure).toBe(true)
    },
  )

  it('captures moving subjects in one frame from ISO 800 with reduced peak drive speed', () => {
    const s = setup({
      mode: 'Tv',
      hdr: 'moving',
      iso: 100,
      autoIsoMax: 200,
      shutterMode: 'electronic',
      drive: 'highPlus',
    })
    expect(s).toMatchObject({ iso: 800, autoIsoMax: 800 })
    const options = cameraOptions(s)
    expect(options.hdrEach).toBeUndefined()
    expect(options.hdrRange).toBeUndefined()
    expect(options.hdrAlign).toBeUndefined()
    expect(options.iso!.slice(0, 2)).toEqual([0, 800])
    expect(hdrOffsets(s)).toEqual([0])
    expect(resolveCamera({ ...s, iso: 0 }, 18).iso).toBe(800)
    expect(driveFps(s)).toBeGreaterThan(0)
    expect(driveFps(s)).toBeLessThan(driveFps({ ...s, hdr: 'off' }))
    expect(afterStill(s).hdr).toBe('moving')
  })

  it('meters Tv at the moving-subject ISO floor before selecting the aperture', () => {
    const s = setup({ mode: 'Tv', shutterSeconds: 1 / 250, iso: 0, hdr: 'moving' })
    const r = resolveCamera(s, 11)
    expect(r).toMatchObject({ iso: 800, aperture: 8, shutterSeconds: 1 / 250 })
    expect(Math.abs(r.deviationStops)).toBeLessThan(0.1)
  })

  it('merges a fixed-aperture set, enforces single-shot processing and resets only after capture', () => {
    const s = setup({
      mode: 'Tv',
      iso: 100,
      shutterSeconds: 1 / 250,
      drive: 'high',
      hdr: 'range',
      hdrRange: 2,
    })
    expect(s.drive).toBe('single')
    expect(hdrOffsets(s)).toEqual([0, -2, 2])
    const frames = hdrOffsets(s).map((offset) => resolveCamera(s, 14, 5200, offset))
    expect(frames.map((f) => f.aperture)).toEqual([8, 8, 8])
    expect(frames.map((f) => f.shutterSeconds)).toEqual([1 / 250, 1 / 1000, 1 / 60])
    expect(frames.map((f) => Math.round(f.deviationStops))).toEqual([0, -2, 2])
    expect(s.hdr).toBe('range')
    expect(afterStill(s).hdr).toBe('off')
    expect(afterStill({ ...s, hdrEach: true }).hdr).toBe('range')
    expect(cameraLabel('hdrEach', false, 'en')).toBe('1 shot only')
    expect(cameraLabel('hdrEach', true, 'zh')).toBe('每张')
  })

  it('uses ISO at a physical shutter limit and chooses a range from scene contrast', () => {
    const s = setup({ mode: 'M', shutterSeconds: 1 / 4000, iso: 1600, hdr: 'range' })
    expect(hdrOffsets(s, 8)).toEqual([0, -1, 1])
    expect(hdrOffsets(s, 12)).toEqual([0, -2, 2])
    expect(hdrOffsets(s, 16)).toEqual([0, -3, 3])
    expect(resolveCamera(s, 13, 5200, -2)).toMatchObject({ shutterSeconds: 1 / 4000, iso: 400 })
  })

  it('respects the AEB power-off preference independently of Creative Assist retention', () => {
    const m = setup({ mode: 'M', aeb: 1 })
    expect(powerOffCamera(m).aeb).toBe(0)
    expect(powerOffCamera({ ...m, aebAutoCancel: false }).aeb).toBe(1)
  })
})

describe('Whole area tracking and digest', () => {
  it('only shows whole-area Servo tracking for effective still Servo AF', () => {
    const s = setup({ mode: 'Av', af: 'servo' })
    expect(s.servoWhole).toBe(true)
    expect(cameraOptions(s).servoWhole).toEqual([true, false])
    expect(movieOptions(s, DEFAULT_MOVIE).servoWhole).toBeUndefined()
    for (const af of ['oneShot', 'aiFocus', 'mf'] as const)
      expect(cameraOptions({ ...s, af }).servoWhole).toBeUndefined()
    const sports = setup({ mode: 'SCN', scn: 'sports', af: 'oneShot' })
    expect(cameraOptions(sports).servoWhole).toEqual([true, false])
    expect(cameraOptions({ ...sports, af: 'mf' }).servoWhole).toBeUndefined()
    expect(cameraOptions(DEFAULT_CAMERA).servoWhole).toBeUndefined()
  })

  it('explains the simulated silent clip in both languages', () => {
    const s = setup({ mode: 'Hybrid' })
    expect(modeHint(s, 'zh')).toContain('无声摘要')
    expect(modeHint(s, 'en')).toContain('silent digest')
  })
})
