import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CAMERA,
  DEFAULT_MOVIE,
  autoIsoMinShutter,
  cameraLabel,
  cameraOptions,
  movieOptions,
  movieSettingOptions,
  resolveCamera,
  resolveMovie,
  updateCamera,
  updateMovieCamera,
  updateMovieSettings,
  type CameraState,
} from '../../src/camera'

const av = (patch: Partial<CameraState> = {}) =>
  updateCamera(DEFAULT_CAMERA, { mode: 'Av', aperture: 4, focalLengthMm: 50, ...patch })

describe('EOS R8 still ISO ranges', () => {
  it('offers the C013 whole-stop endpoints irrespective of either dial increment', () => {
    const full = [100, 200, 400, 800, 1600, 3200, 6400, 12800, 25600, 51200, 102400]
    for (const isoStep of ['full', 'third'] as const) {
      const s = av({ isoStep, exposureStep: 'half' })
      expect(s).toMatchObject({
        manualIsoMin: 100,
        manualIsoMax: 102400,
        autoIsoMin: 100,
        autoIsoMax: 25600,
      })
      const o = cameraOptions(s)
      expect(o.autoIsoMin).toEqual(full.slice(0, -1))
      expect(o.autoIsoMax).toEqual(full.slice(1))
      expect(o.manualIsoMin).toEqual([50, ...full])
      expect(o.manualIsoMax).toEqual([...full, 204800])
      expect(o.extendedIso).toBeUndefined()
    }
  })

  it('enables either expanded manual end separately, never with Auto ISO', () => {
    const l = av({ manualIsoMin: 50, iso: 50 })
    expect(l.iso).toBe(50)
    expect(cameraOptions(l).iso!.at(-1)).toBe(102400)
    const h = av({ manualIsoMax: 204800, iso: 204800 })
    expect(h.iso).toBe(204800)
    expect(cameraOptions(h).iso![1]).toBe(100)
    const auto = updateCamera(h, { mode: 'M', manualIsoMin: 50, iso: 0, autoIsoMax: 102400 })
    expect(resolveCamera(auto, -10).iso).toBe(102400)
    expect(resolveCamera(auto, 24).iso).toBe(100)
  })

  it('retains separate manual and automatic ranges even when they do not overlap', () => {
    const s = av({
      mode: 'M',
      iso: 1600,
      manualIsoMin: 200,
      manualIsoMax: 400,
      autoIsoMin: 800,
      autoIsoMax: 3200,
    })
    expect(s.iso).toBe(400)
    expect(cameraOptions(s).iso).toEqual([0, 200, 250, 320, 400])
    expect(cameraOptions(updateCamera(s, { isoStep: 'full' })).iso).toEqual([0, 200, 400])
    expect(updateCamera(s, { iso: 100 }).iso).toBe(200)
    const auto = updateCamera(s, { iso: 0, isoStep: 'full' })
    expect(resolveCamera(auto, 21).iso).toBe(800)
    expect(resolveCamera(auto, -9).iso).toBe(3200)
    expect(resolveCamera(auto, Math.log2(400)).iso).toBe(1000)
  })

  it('keeps the edited limit and moves the other when the two cross', () => {
    const high = av({ autoIsoMin: 51200, manualIsoMin: 102400 })
    expect(high).toMatchObject({
      autoIsoMin: 51200,
      autoIsoMax: 102400,
      manualIsoMin: 102400,
      manualIsoMax: 204800,
    })
    const low = updateCamera(high, { autoIsoMax: 200, manualIsoMax: 100 })
    expect(low).toMatchObject({
      autoIsoMin: 100,
      autoIsoMax: 200,
      manualIsoMin: 50,
      manualIsoMax: 100,
    })
    expect(cameraOptions(low).iso).toEqual([0, 50, 100])
  })

  it('keeps Basic Zone Auto ISO independent and clips bulb Auto to the nearest permitted ISO', () => {
    const high = av({ autoIsoMin: 3200, autoIsoMax: 6400 })
    for (const mode of ['A+', 'Hybrid'] as const) {
      const basic = updateCamera(high, { mode })
      expect(cameraOptions(basic).autoIsoMin).toBeUndefined()
      expect(resolveCamera(basic, 16).iso).toBe(100)
      expect(resolveCamera(basic, -10).iso).toBe(25600)
    }
    expect(resolveCamera(updateCamera(high, { mode: 'B' }), 12).iso).toBe(3200)
    expect(resolveCamera(av({ mode: 'C1', customMode: 'B', autoIsoMax: 200 }), 12).iso).toBe(200)
    expect(resolveCamera(av({ mode: 'B', iso: 0, manualIsoMin: 6400 }), 12).iso).toBe(400)
    expect(resolveCamera(av({ mode: 'B', iso: 125, autoIsoMin: 3200 }), 12).iso).toBe(125)
  })

  it('respects the higher of the moving HDR floor and the configured Auto minimum', () => {
    const minimum = av({ mode: 'Tv', shutterSeconds: 1 / 250, hdr: 'moving' })
    expect(resolveCamera(minimum, 11)).toMatchObject({ aperture: 8, iso: 800 })
    const custom = updateCamera(minimum, { autoIsoMin: 3200 })
    expect(resolveCamera(custom, 9)).toMatchObject({ aperture: 8, iso: 3200 })
    const fixed = updateCamera(custom, { manualIsoMin: 50, manualIsoMax: 204800, iso: 50 })
    expect(fixed).toMatchObject({ manualIsoMin: 100, manualIsoMax: 102400, iso: 800 })
    const range = av({ mode: 'M', hdr: 'range', autoIsoMin: 800, shutterSeconds: 1 / 4000 })
    expect(resolveCamera(range, 18, 5200, -3).iso).toBe(800)
  })
})

describe('Auto ISO minimum shutter speed', () => {
  const dim = Math.log2(100)

  it('reproduces the three night portrait examples in the field guide', () => {
    const standard = av()
    const faster = updateCamera(standard, { minShutterBias: 2 })
    const limited = updateCamera(faster, { autoIsoMax: 800 })
    expect(resolveCamera(standard, 5)).toMatchObject({ shutterSeconds: 1 / 50, iso: 2500 })
    expect(resolveCamera(faster, 5)).toMatchObject({ shutterSeconds: 1 / 200, iso: 10000 })
    expect(resolveCamera(limited, 5)).toMatchObject({ shutterSeconds: 1 / 15, iso: 800 })
  })

  it('matches the C013 manual page and localizes the Auto speed marks', () => {
    const s = av({ shutterMode: 'electronic', exposureStep: 'half' })
    expect(cameraOptions(s).minShutter).toEqual([
      0,
      1 / 4000,
      1 / 2000,
      1 / 1000,
      1 / 500,
      1 / 250,
      1 / 125,
      1 / 60,
      1 / 30,
      1 / 15,
      1 / 8,
      1 / 4,
      0.5,
      1,
    ])
    expect(cameraOptions(s).minShutterBias).toEqual([-3, -2, -1, 0, 1, 2, 3])
    expect(cameraLabel('minShutter', 1 / 125, 'zh')).toBe('1/125')
    expect(cameraLabel('minShutterBias', -3, 'zh')).toBe('更慢 3 级')
    expect(cameraLabel('minShutterBias', 1, 'en')).toBe('1 stop faster')
    expect(updateCamera(s, { minShutter: 1 / 8000 }).minShutter).toBe(1 / 4000)
    expect(updateCamera(s, { minShutter: 30 }).minShutter).toBe(1)
    expect(updateCamera(s, { minShutterBias: -8 }).minShutterBias).toBe(-3)
    expect(updateCamera(s, { minShutterBias: 8 }).minShutterBias).toBe(3)
  })

  it.each([
    [-1, 25, 400],
    [0, 50, 800],
    [1, 100, 1600],
    [2, 200, 3200],
    [3, 400, 6400],
  ])('changes reciprocal Auto by %i stops', (minShutterBias, speed, iso) => {
    const s = av({ minShutterBias })
    expect(autoIsoMinShutter(s)).toBe(1 / speed)
    expect(resolveCamera(s, dim)).toMatchObject({ iso, shutterSeconds: 1 / speed })
  })

  it('tracks the zoom in Auto while manual speed stays absolute', () => {
    const standard = av()
    expect(autoIsoMinShutter(standard)).toBe(1 / 50)
    const tele = updateCamera(standard, { lens: 'tele', focalLengthMm: 400 })
    expect(autoIsoMinShutter(tele)).toBe(1 / 400)
    expect(autoIsoMinShutter({ ...tele, minShutterBias: -3 })).toBe(1 / 50)
    const manual = updateCamera(tele, { minShutter: 1 / 125, minShutterBias: 3 })
    expect(cameraOptions(manual).minShutterBias).toBeUndefined()
    expect(autoIsoMinShutter(manual)).toBe(1 / 125)
    expect(autoIsoMinShutter(updateCamera(manual, { lens: 'standard', focalLengthMm: 35 }))).toBe(
      1 / 125,
    )
  })

  it.each(['P', 'Av'] as const)(
    'raises ISO before dropping below the preferred shutter in %s',
    (mode) => {
      const s = av({ mode, minShutter: 1 / 250 })
      const preferred = resolveCamera(s, dim)
      expect(preferred.shutterSeconds).toBe(1 / 250)
      expect(preferred.iso).toBe(mode === 'Av' ? 4000 : 2000)
      const capped = resolveCamera(updateCamera(s, { autoIsoMax: 800 }), dim)
      expect(capped.iso).toBe(800)
      expect(capped.shutterSeconds).toBeGreaterThan(1 / 250)
      expect(capped.verdict).toBe('correct')
      const sun = resolveCamera(s, 17)
      expect(sun.shutterSeconds).toBeLessThan(1 / 250)
      expect(sun.iso).toBe(100)
    },
  )

  it('uses the registered shooting mode and ignores minimum-shutter preferences outside P and Av Auto ISO', () => {
    for (const customMode of ['Av', 'P'] as const) {
      const s = av({ mode: 'C2', customMode, minShutter: 1 / 500 })
      expect(autoIsoMinShutter(s)).toBe(1 / 500)
      expect(resolveCamera(s, dim).shutterSeconds).toBe(1 / 500)
    }
    for (const mode of ['Tv', 'M', 'B', 'Fv', 'SCN', 'A+', 'Hybrid', 'Filter'] as const) {
      const s = av({ mode, minShutter: 1 / 4000, minShutterBias: 3 })
      expect(autoIsoMinShutter(s)).toBe(0)
      expect(cameraOptions(s).minShutter).toBeUndefined()
      const neutral = resolveCamera({ ...s, minShutter: 0, minShutterBias: 0 }, dim)
      expect(resolveCamera(s, dim)).toMatchObject({
        shutterSeconds: neutral.shutterSeconds,
        iso: neutral.iso,
        aperture: neutral.aperture,
      })
    }
    const fixed = av({ iso: 100, minShutter: 1 / 4000 })
    expect(autoIsoMinShutter(fixed)).toBe(0)
    expect(resolveCamera(fixed, dim).shutterSeconds).toBeGreaterThan(1 / 4000)
  })
})

describe('Separate movie and still ISO settings', () => {
  it('uses movie limits without copying any still range or speed preferences', () => {
    const s = av({
      mode: 'M',
      manualIsoMin: 6400,
      manualIsoMax: 12800,
      autoIsoMin: 3200,
      autoIsoMax: 6400,
      minShutter: 1 / 4000,
      minShutterBias: 3,
    })
    const options = movieOptions(s, DEFAULT_MOVIE)
    expect(options.iso?.[1]).toBe(100)
    expect(options.iso?.at(-1)).toBe(25600)
    expect(options.autoIsoMin).toBeUndefined()
    expect(options.autoIsoMax).toBeUndefined()
    expect(options.minShutter).toBeUndefined()
    expect(options.manualIsoMin).toBeUndefined()
    expect(updateMovieCamera(s, { iso: 200 }, DEFAULT_MOVIE).iso).toBe(200)
    expect(resolveMovie(s, -8, 5200, DEFAULT_MOVIE).iso).toBe(25600)
    expect(resolveMovie(s, 22, 5200, DEFAULT_MOVIE).iso).toBe(100)
  })

  it('preserves H(102400) as a preference, clipping actual 4K 50p ISO to 51200', () => {
    const s = av({ mode: 'M' })
    const fast = updateMovieSettings(s, DEFAULT_MOVIE, { autoIsoMax: 102400, fps: 50 })
    expect(movieSettingOptions(s, fast).autoIsoMax).toEqual([6400, 12800, 25600, 51200, 102400])
    expect(fast.autoIsoMax).toBe(102400)
    expect(resolveMovie(s, -8, 5200, fast).iso).toBe(51200)
    const hd = updateMovieSettings(s, fast, { resolution: 'FHD' })
    expect(resolveMovie(s, -8, 5200, hd).iso).toBe(102400)
    expect(resolveMovie(s, -8, 5200, { ...hd, autoIsoMax: 51200 }).iso).toBe(51200)
  })
})
