import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CAMERA,
  DEFAULT_MOVIE,
  aebOffsets,
  apertures,
  cameraLabel,
  cameraOptions,
  displayPreview,
  fieldLabel,
  movieOptions,
  resolveCamera,
  resolveMovie,
  shutterValues,
  updateCamera,
  updateMovieCamera,
  type CameraState,
} from '../../src/camera'

const setup = (patch: Partial<CameraState>) => updateCamera(DEFAULT_CAMERA, patch)

describe('Scene and filter controls', () => {
  it.each([
    ['grainy', 'Contrast'],
    ['soft', 'Blur'],
    ['fisheye', 'Fish-eye strength'],
    ['watercolor', 'Color density'],
  ] as const)('offers the correct three-level adjustment for %s', (filter, label) => {
    const s = setup({ mode: 'Filter', filter, drive: 'high' })
    const o = cameraOptions(s)
    expect(o.filterLevel).toEqual([-1, 0, 1])
    expect(fieldLabel('filterLevel', 'en', s)).toBe(label)
    expect(o.toyTone).toBeUndefined()
    expect(o.miniaturePosition).toBeUndefined()
    expect(s.drive).toBe('single')
  })

  it('separates toy color, miniature frame, and fixed HDR styles', () => {
    const toy = setup({ mode: 'Filter', filter: 'toy', toyTone: 'cool' })
    expect(cameraOptions(toy).toyTone).toEqual(['cool', 'standard', 'warm'])
    expect(cameraOptions(toy).filterLevel).toBeUndefined()
    const tiny = updateCamera(toy, {
      filter: 'miniature',
      miniaturePosition: 0.78,
      miniatureAxis: 'vertical',
    })
    expect(cameraOptions(tiny).miniatureAxis).toEqual(['horizontal', 'vertical'])
    expect(cameraOptions(tiny).miniaturePosition).toContain(0.5)
    expect(resolveCamera(tiny, 10)).toMatchObject({
      miniaturePosition: 0.8,
      miniatureAxis: 'vertical',
      afArea: 'point',
    })
    expect(updateCamera(tiny, { miniaturePosition: -0.4 }).miniaturePosition).toBe(0.1)
    expect(updateCamera(tiny, { miniaturePosition: 1.4 }).miniaturePosition).toBe(0.9)
    for (const filter of ['hdrStandard', 'hdrVivid', 'hdrBold', 'hdrEmbossed'] as const) {
      const o = cameraOptions(updateCamera(tiny, { filter }))
      expect(o.filterLevel).toBeUndefined()
      expect(o.toyTone).toBeUndefined()
      expect(o.miniaturePosition).toBeUndefined()
      expect(o.aeb).toBeUndefined()
    }
  })

  it('slows the panning shutter for stronger background streaks', () => {
    const s = setup({ mode: 'SCN', scn: 'panning', drive: 'highPlus', afArea: 'whole' })
    const o = cameraOptions(s)
    expect(o.panEffect).toEqual(['min', 'med', 'max'])
    expect(o.foodTone).toBeUndefined()
    expect(s).toMatchObject({ drive: 'low', afArea: 'zone1' })
    expect(o.drive).not.toContain('high')
    const times = o.panEffect!.map(
      (panEffect) => resolveCamera({ ...s, panEffect }, 12).shutterSeconds,
    )
    expect(times).toEqual([1 / 60, 1 / 30, 1 / 15])
  })

  it('warms or cools white-priority food WB without affecting other modes', () => {
    const s = setup({ mode: 'SCN', scn: 'food' })
    const o = cameraOptions(s)
    expect(o.panEffect).toBeUndefined()
    const tones = o.foodTone!.map((foodTone) => resolveCamera({ ...s, foodTone }, 8, 3200).wbKelvin)
    expect(tones).toEqual([...tones].sort((a, b) => a - b))
    expect(tones[0]).toBeLessThan(3200)
    expect(tones.at(-1)).toBeGreaterThan(3200)
    expect(resolveCamera(s, 8, 3200)).toMatchObject({ wb: 'white', wbKelvin: 3200 })
    const m = updateCamera(s, { mode: 'M', wb: 'white', foodTone: 2 })
    expect(resolveCamera(m, 8, 3200).wbKelvin).toBe(3200)
    expect(cameraOptions(m).foodTone).toBeUndefined()
  })
})

describe('Display simulation', () => {
  it.each([
    ['exposureDof', true, true, true],
    ['exposure', true, false, true],
    ['dofOnly', false, false, true],
    ['off', false, false, false],
  ] as const)('%s only changes the live view', (displaySimulation, exposure, dof, heldExposure) => {
    const s = setup({ mode: 'M', aperture: 11, iso: 100, displaySimulation })
    expect(displayPreview(s)).toEqual({ exposure, dof })
    expect(displayPreview(s, true)).toEqual({ exposure: heldExposure, dof: true })
    const capture = resolveCamera(s, 7)
    expect(capture.aperture).toBe(11)
    expect(capture.verdict).toBe('under')
  })
})

describe('C.Fn1 increments', () => {
  it.each([-1.5, -0.5, 0.5, 1.5])(
    'fine-tunes M Auto ISO timing without changing the marked shutter at %f EV',
    (compensation) => {
      const s = setup({
        mode: 'M',
        iso: 0,
        aperture: 4,
        shutterSeconds: 1 / 250,
        exposureStep: 'half',
        compensation,
      })
      const r = resolveCamera(s, Math.log2(1000))
      expect(r.shutterSeconds).toBe(1 / 250)
      expect(r.effectiveShutterSeconds).not.toBe(r.shutterSeconds)
      expect(Math.abs(Math.log2(r.effectiveShutterSeconds / r.shutterSeconds))).toBeLessThan(0.2)
      expect(r.deviationStops).toBeCloseTo(compensation, 8)
      expect(r.settingEv).toBeCloseTo(Math.log2(r.aperture ** 2 / r.effectiveShutterSeconds), 8)
    },
  )

  it('does not bypass ISO or shutter limits to refine a half stop', () => {
    const s = setup({
      mode: 'M',
      aperture: 4,
      shutterSeconds: 1 / 250,
      exposureStep: 'half',
      compensation: 0.5,
    })
    const capped = resolveCamera({ ...s, autoIsoMax: 200 }, Math.log2(1000))
    expect(capped.effectiveShutterSeconds).toBe(s.shutterSeconds)
    expect(capped.iso).toBe(200)
    const fast = resolveCamera({ ...s, shutterSeconds: 1 / 4000 }, Math.log2(11000))
    expect(fast.effectiveShutterSeconds).toBeGreaterThanOrEqual(1 / 4000)
    const third = resolveCamera(updateCamera(s, { exposureStep: 'third' }), Math.log2(1000))
    expect(third.effectiveShutterSeconds).toBe(third.shutterSeconds)
    const fixed = resolveCamera(updateCamera(s, { iso: 400 }), Math.log2(1000))
    expect(fixed.effectiveShutterSeconds).toBe(fixed.shutterSeconds)
  })

  it('uses Canon half-stop labels and the single additional electronic Tv/M stop', () => {
    const s = setup({ mode: 'Tv', exposureStep: 'half', shutterMode: 'electronic' })
    expect(shutterValues(s)).toHaveLength(38)
    expect(shutterValues(s)).toContain(0.7)
    expect(shutterValues(s)).toContain(1 / 350)
    expect(shutterValues(s)).not.toContain(1 / 320)
    expect(shutterValues(s).slice(-4)).toEqual([1 / 4000, 1 / 6000, 1 / 8000, 1 / 16000])
    expect(shutterValues({ ...s, drive: 'highPlus' }).at(-1)).toBe(1 / 8000)
    expect(shutterValues({ ...s, shutterMode: 'efcs' }).at(-1)).toBe(1 / 4000)
    const fv = updateCamera(s, { mode: 'Fv' })
    expect(cameraOptions(fv).shutterSeconds!.at(-1)).toBe(1 / 8000)
    expect(fv).toMatchObject({ iso: 0, shutterSeconds: 0, aperture: 0 })
    expect(cameraOptions(fv).aperture).toEqual([
      0, 2.8, 3.5, 4, 4.5, 5.6, 6.7, 8, 9.5, 11, 13, 16, 19, 22,
    ])
    expect(cameraOptions(fv).compensation).toHaveLength(13)
    expect(updateCamera(fv, { compensation: -0.7 }).compensation).toBe(-0.5)
    expect(updateCamera(fv, { exposureStep: 'third', compensation: -0.7 }).compensation).toBe(
      -2 / 3,
    )
  })

  it('retains the lens boundaries across the whole RF100–400 zoom range', () => {
    for (let mm = 100; mm <= 400; mm++) {
      const a = apertures('tele', mm, 'third')
      const b = apertures('tele', mm, 'half')
      expect([b[0], b.at(-1)]).toEqual([a[0], a.at(-1)])
    }
    const av = setup({
      mode: 'Av',
      lens: 'tele',
      focalLengthMm: 400,
      aperture: 36,
      exposureStep: 'half',
    })
    expect(av.aperture).toBe(38)
    expect(resolveCamera(av, 13).aperture).toBe(38)
  })

  it('keeps Auto ISO at thirds with independent full-stop manual ISO', () => {
    const m = setup({
      mode: 'M',
      iso: 0,
      aperture: 4,
      shutterSeconds: 1 / 250,
      isoStep: 'full',
      exposureStep: 'half',
    })
    expect(cameraOptions(m).iso).toEqual([
      0, 100, 200, 400, 800, 1600, 3200, 6400, 12800, 25600, 51200, 102400,
    ])
    expect(updateCamera(m, { iso: 250 }).iso).toBe(200)
    expect(resolveCamera(m, Math.log2(1600)).iso).toBe(250)
    expect(updateCamera(m, { iso: 204800, manualIsoMax: 204800 }).iso).toBe(204800)
    expect(updateCamera(m, { iso: 50, manualIsoMin: 50 }).iso).toBe(50)
  })
})

describe('Automatic exposure bracketing', () => {
  it('reproduces the C.Fn1 sequences and both two-shot directions', () => {
    const s = setup({ mode: 'Av', aeb: 1 })
    expect(aebOffsets(DEFAULT_CAMERA)).toEqual([0])
    expect(aebOffsets(s)).toEqual([0, -1, 1])
    expect(aebOffsets({ ...s, aebCount: 5 })).toEqual([0, -2, -1, 1, 2])
    expect(aebOffsets({ ...s, aebCount: 7 })).toEqual([0, -3, -2, -1, 1, 2, 3])
    expect(aebOffsets({ ...s, aebOrder: '-0+' })).toEqual([-1, 0, 1])
    expect(aebOffsets({ ...s, aebOrder: '+0-' })).toEqual([1, 0, -1])
    const two = updateCamera(s, { aebCount: 2, aeb: -2 })
    expect(aebOffsets(two)).toEqual([0, -2])
    expect(aebOffsets({ ...two, aebOrder: '-0+' })).toEqual([-2, 0])
    expect(aebOffsets({ ...two, aebOrder: '+0-', aeb: 2 })).toEqual([2, 0])
    expect(cameraLabel('aeb', 2, 'en', two)).toBe('+2 EV')
    expect(cameraLabel('aeb', 2, 'en', s)).toBe('±2 EV')
  })

  it('applies exposure increments and suppresses incompatible modes', () => {
    const s = setup({ mode: 'P', exposureStep: 'half', aeb: 0.6 })
    expect(aebOffsets(s)).toEqual([0, -0.5, 0.5])
    expect(cameraOptions(s).aeb).toEqual([0, 0.5, 1, 1.5, 2, 2.5, 3])
    expect(updateCamera(s, { aebCount: 7, aeb: 3 }).aeb).toBe(1)
    for (const mode of ['A+', 'SCN', 'Filter', 'Hybrid', 'B'] as const) {
      const disabled = updateCamera(s, { mode })
      expect(cameraOptions(disabled).aeb).toBeUndefined()
      expect(aebOffsets(disabled)).toEqual([0])
    }
  })

  it('combines Av compensation with AEB without changing the base pair', () => {
    const av = setup({ mode: 'Av', aeb: 1, compensation: 1, aperture: 8, iso: 100 })
    const frames = aebOffsets(av).map((offset) => resolveCamera(av, 14, 5200, offset))
    expect(frames.map((f) => f.shutterSeconds)).toEqual([1 / 125, 1 / 250, 1 / 60])
    expect(frames.map((f) => f.compensation)).toEqual([1, 1, 1])
    expect(frames.map((f) => Math.round(f.deviationStops))).toEqual([1, 0, 2])
    expect(resolveCamera(av, 14)).toEqual(frames[0])
    const tv = setup({ mode: 'Tv', aeb: 1, shutterSeconds: 1 / 250, iso: 100 })
    expect(aebOffsets(tv).map((offset) => resolveCamera(tv, 14, 5200, offset).aperture)).toEqual([
      8, 11, 5.6,
    ])
  })

  it.each(['M', 'Fv'] as const)(
    '%s brackets shutter at fixed ISO and ISO when automatic',
    (mode) => {
      const m = setup({ mode, aperture: 4, iso: 400, shutterSeconds: 1 / 250, aeb: 1 })
      const manual = aebOffsets(m).map((offset) => resolveCamera(m, 10, 5200, offset))
      expect(manual.map((f) => f.shutterSeconds)).toEqual([1 / 250, 1 / 500, 1 / 125])
      expect(manual.map((f) => f.iso)).toEqual([400, 400, 400])
      const auto = aebOffsets(m).map((offset) => resolveCamera({ ...m, iso: 0 }, 10, 5200, offset))
      expect(auto.map((f) => f.iso)).toEqual([400, 200, 800])
      expect(auto.map((f) => f.shutterSeconds)).toEqual([1 / 250, 1 / 250, 1 / 250])
    },
  )
})

describe('Movie control separation', () => {
  it('excludes AEB and display simulation while retaining physical dial increments', () => {
    const m = updateMovieCamera(
      DEFAULT_CAMERA,
      { mode: 'M', isoStep: 'full', exposureStep: 'half', aeb: 1, compensation: 1 / 3 },
      DEFAULT_MOVIE,
    )
    const o = movieOptions(m, DEFAULT_MOVIE)
    expect(m.aeb).toBe(0)
    expect(o.aeb).toBeUndefined()
    expect(o.displaySimulation).toBeUndefined()
    expect(o.shutterSeconds).toContain(1 / 750)
    expect(o.aperture).toContain(6.7)
    expect(o.iso).not.toContain(125)
    expect(o.compensation).toContain(1 / 3)
    expect(m.compensation).toBe(1 / 3)
    const fast = { ...DEFAULT_MOVIE, resolution: 'FHD', fps: 150 } as const
    const slowest = updateMovieCamera(m, { shutterSeconds: 1 / 160 }, fast)
    expect(resolveMovie(slowest, 10, 5200, fast).shutterSeconds).toBe(1 / 160)
  })
  it('only exposes miniature frame controls for the miniature movie', () => {
    const s = setup({ mode: 'Filter', filter: 'miniature' })
    expect(movieOptions(s, DEFAULT_MOVIE).miniaturePosition).toBeUndefined()
    expect(movieOptions(s, { ...DEFAULT_MOVIE, movieFilter: 'miniature' }).miniatureAxis).toEqual([
      'horizontal',
      'vertical',
    ])
  })
})
