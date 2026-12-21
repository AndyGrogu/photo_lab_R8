import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CAMERA,
  DEFAULT_MOVIE,
  MODES,
  activeFilter,
  activeMovieFilter,
  aebOffsets,
  cameraLabel,
  cameraOptions,
  effectiveAlo,
  fieldLabel,
  flickerSample,
  movieCrop,
  movieLabel,
  movieOptions,
  moviePlaybackRate,
  movieSettingOptions,
  resolveCamera,
  resolveMovie,
  updateCamera,
  updateMovieCamera,
  updateMovieSettings,
  type CameraState,
} from '../../src/camera'

const still = (values: Partial<CameraState> = {}) =>
  updateCamera(DEFAULT_CAMERA, { mode: 'M', iso: 400, shutterSeconds: 1 / 1000, ...values })

describe('Still Quick Control', () => {
  it('limits WB correction to the 19 by 19 grid and clarity to nine signed stops', () => {
    const s = still({ wbAB: 23, wbGM: -40, clarity: 10 })
    expect(s).toMatchObject({ wbAB: 9, wbGM: -9, clarity: 4 })
    expect(cameraLabel('wbAB', s.wbAB, 'zh')).toBe('A9')
    expect(cameraLabel('wbGM', s.wbGM, 'zh')).toBe('M9')
    expect(cameraLabel('wbAB', -6, 'en')).toBe('B6')
    expect(cameraLabel('wbGM', 3, 'en')).toBe('G3')
    for (const options of [cameraOptions(s), movieOptions(s, DEFAULT_MOVIE)]) {
      expect(options.wbAB).toHaveLength(19)
      expect(options.wbGM).toEqual(options.wbAB)
      expect(options.clarity).toEqual([-4, -3, -2, -1, 0, 1, 2, 3, 4])
    }
    const scene = updateCamera(s, { mode: 'A+' })
    expect(cameraOptions(scene).wbAB).toBeUndefined()
    expect(cameraOptions(scene).clarity).toBeUndefined()
    expect(resolveCamera(scene, 11)).toMatchObject({ wbAB: 0, wbGM: 0, clarity: 0 })
    expect(resolveMovie(scene, 11, 5200, DEFAULT_MOVIE)).toMatchObject({
      wbAB: 0,
      wbGM: 0,
      clarity: 0,
    })
  })

  it('honors the ALO manual-mode checkbox while preserving its selected level', () => {
    expect(cameraOptions(still()).alo).toEqual(['off', 'low', 'standard', 'high'])
    expect(DEFAULT_CAMERA).toMatchObject({ alo: 'standard', aloDisableManual: true })
    for (const mode of ['M', 'B', 'C1'] as const) {
      const s = still({ mode, customMode: 'M', alo: 'high' })
      expect(effectiveAlo(s)).toBe('off')
      expect(effectiveAlo(updateCamera(s, { aloDisableManual: false }))).toBe('high')
      expect(effectiveAlo(updateCamera(s, { mode: 'Av' }))).toBe('high')
    }
    // On the movie switch, B on the physical dial means autoexposure.
    expect(effectiveAlo(resolveMovie(still({ mode: 'B' }), 11, 5200, DEFAULT_MOVIE))).toBe(
      'standard',
    )
  })

  it('keeps seven menu effects separate from the ten Basic Zone dial effects', () => {
    const menu = cameraOptions(still()).shootFilter!
    expect(menu).toEqual([
      'off',
      'grainy',
      'soft',
      'fisheye',
      'oil',
      'watercolor',
      'toy',
      'miniature',
    ])
    const dial = still({ mode: 'Filter', filter: 'hdrBold' })
    expect(cameraOptions(dial).filter).toHaveLength(10)
    expect(cameraOptions(dial).filter).not.toContain('oil')
    expect(activeFilter(dial)).toBe('hdrBold')
    for (const mode of MODES) {
      const s = still({ mode })
      const basic = ['A+', 'Hybrid', 'SCN', 'Filter'].includes(mode)
      expect(!!cameraOptions(s).shootFilter).toBe(!basic)
      expect(!!cameraOptions(s).antiFlicker).toBe(!basic)
      expect(s.antiFlicker).toBe(false)
      expect(s.shootFilter).toBe('off')
    }
    for (const shootFilter of menu) {
      const s = still({ shootFilter })
      const o = cameraOptions(s)
      expect(activeFilter(s)).toBe(shootFilter)
      expect(!!o.filterLevel).toBe(
        ['grainy', 'soft', 'fisheye', 'oil', 'watercolor'].includes(shootFilter),
      )
      expect(!!o.toyTone).toBe(shootFilter === 'toy')
      expect(!!o.miniaturePosition).toBe(shootFilter === 'miniature')
      for (const lang of ['zh', 'en'] as const)
        expect(cameraLabel('shootFilter', shootFilter, lang)).toBeTruthy()
    }
    expect(fieldLabel('filterLevel', 'en', still({ shootFilter: 'oil' }))).toBe(
      'Contrast and saturation',
    )
  })

  it('keeps the selected burst, captures one filtered exposure and clears AEB', () => {
    const initial = still({ drive: 'highPlus', aeb: 1, metering: 'partial' })
    const s = updateCamera(initial, { shootFilter: 'fisheye' })
    expect(s).toMatchObject({ mode: 'M', afArea: 'point', drive: 'highPlus', aeb: 0 })
    expect(cameraOptions(s).afArea).toBeUndefined()
    expect(cameraOptions(s).aeb).toBeUndefined()
    expect(aebOffsets(s)).toEqual([0])
    expect(resolveCamera(s, 11)).toMatchObject({
      actualMode: 'M',
      shutterSeconds: 1 / 1000,
      metering: 'partial',
      drive: 'single',
      fps: 0,
    })
    const clear = updateCamera(s, { shootFilter: 'off' })
    expect(resolveCamera(clear, 11).fps).toBe(6)
    for (const patch of [{ focusBracket: true }, { hdr: 'moving' }] as const)
      expect(cameraOptions(still(patch)).shootFilter).toBeUndefined()
  })

  it('only offers vehicle spot detection with AF and Vehicles selected', () => {
    const s = still({ subject: 'vehicles' })
    expect(cameraOptions(s).vehicleSpot).toEqual([true, false])
    expect(cameraOptions(s).subject).toEqual(['auto', 'people', 'animals', 'vehicles', 'none'])
    for (const subject of ['auto', 'people', 'animals', 'none'] as const)
      expect(cameraOptions({ ...s, subject }).vehicleSpot).toBeUndefined()
    expect(cameraOptions({ ...s, af: 'mf' }).vehicleSpot).toBeUndefined()
    expect(movieOptions(s, DEFAULT_MOVIE).vehicleSpot).toEqual([true, false])
  })
})

describe('Anti-flicker photography', () => {
  it('limits ordinary anti-flicker to Creative Zone EFCS stills', () => {
    const s = still({ antiFlicker: true })
    expect(cameraOptions(s).antiFlicker).toEqual([false, true])
    for (const patch of [
      { mode: 'A+' },
      { shutterMode: 'electronic' },
      { focusBracket: true },
    ] as const) {
      const disabled = updateCamera(s, patch)
      expect(disabled.antiFlicker).toBe(false)
      expect(cameraOptions(disabled).antiFlicker).toBeUndefined()
    }
    expect(movieOptions(s, DEFAULT_MOVIE).antiFlicker).toBeUndefined()
    expect(updateMovieCamera(s, {}, DEFAULT_MOVIE).antiFlicker).toBe(false)
  })

  it.each([100, 120])('synchronizes to %s Hz and preserves the row-integrated exposure', (hz) => {
    const free = resolveCamera(still(), 12)
    const synced = { ...free, antiFlicker: true }
    const instant = 1 / (hz * 2)
    expect(flickerSample(free, hz, 0).offsetEV).toBeGreaterThan(
      flickerSample(free, hz, instant).offsetEV,
    )
    const a = flickerSample(synced, hz, 0),
      b = flickerSample(synced, hz, instant)
    expect(a.detected).toBe(true)
    expect(a.offsetEV).toBeCloseTo(b.offsetEV)
    expect(a.delaySeconds).toBeGreaterThan(0)
    expect(a.delaySeconds).toBeLessThan(1 / hz)
    expect(flickerSample(free, hz, a.delaySeconds).offsetEV).toBeCloseTo(a.offsetEV)
    const [amplitude, phase, span, base] = a.bands
    let sum = 0
    for (let row = 0; row < 100; row++)
      sum += base + amplitude * Math.cos(phase + span * ((row + 0.5) / 100 - 0.5))
    expect(sum / 100).toBeCloseTo(1, 4)
    const full = flickerSample({ ...synced, effectiveShutterSeconds: 1 / hz }, hz, instant)
    expect(full).toMatchObject({ delaySeconds: 0, offsetEV: 0, bands: [0, 0, 0, 1] })
  })

  it('does not synchronize to unsupported frequencies or steady light', () => {
    const s = resolveCamera(still({ antiFlicker: true }), 12)
    expect(flickerSample(s, 90, 0)).toMatchObject({ detected: false, delaySeconds: 0 })
    expect(flickerSample(s, 0, 0)).toMatchObject({ detected: false, delaySeconds: 0, offsetEV: 0 })
  })
})

describe('Movie Quick Control', () => {
  const s = still({ extendedIso: true, iso: 102400, shootFilter: 'oil', antiFlicker: true })

  it('uses a separate Creative Zone filter and excludes expanded movie ISO', () => {
    const m = updateMovieSettings(
      s,
      { ...DEFAULT_MOVIE, fps: 50 },
      { shootMovieFilter: 'miniature', miniatureSpeed: 10 },
    )
    expect(m).toMatchObject({ resolution: 'FHD', fps: 25 })
    expect(activeMovieFilter(s, m)).toBe('miniature')
    expect(moviePlaybackRate(s, m)).toBe(10)
    expect(movieSettingOptions(s, m).shootMovieFilter).toHaveLength(6)
    expect(movieSettingOptions(s, m).miniatureSpeed).toEqual([5, 10, 20])
    expect(movieSettingOptions(s, m).digitalZoom).toBeUndefined()
    expect(movieOptions(s, m).extendedIso).toBeUndefined()
    expect(movieOptions(s, m).afArea).toBeUndefined()
    expect(resolveMovie(s, 11, 5400, m)).toMatchObject({
      actualMode: 'M',
      af: 'oneShot',
      afArea: 'point',
      iso: 25600,
      shootFilter: 'off',
      antiFlicker: false,
    })
    expect(s).toMatchObject({ shootFilter: 'oil', antiFlicker: true, iso: 102400 })
    for (const shootMovieFilter of ['dream', 'old', 'memory', 'dramatic'] as const) {
      const next = updateMovieSettings(s, m, { shootMovieFilter })
      expect(movieSettingOptions(s, next).movieFilterLevel).toEqual([-1, 0, 1])
      expect(movieSettingOptions(s, next).miniatureSpeed).toBeUndefined()
      expect(moviePlaybackRate(s, next)).toBe(1)
    }
  })

  it.each([
    ['PAL', 25],
    ['NTSC', 23.98],
    ['NTSC', 29.97],
  ] as const)('supports central zoom only in compatible FHD at %s %s', (system, fps) => {
    const m = updateMovieSettings(s, DEFAULT_MOVIE, {
      system,
      fps,
      resolution: 'FHD',
      digitalZoom: 3.2,
      autoIsoMax: 102400,
    })
    expect(movieCrop(s, m)).toBe(3.2)
    expect(movieOptions(s, m).extendedIso).toBeUndefined()
    expect(movieOptions(s, m).afArea).toBeUndefined()
    expect(movieSettingOptions(s, m).shootMovieFilter).toBeUndefined()
    expect(resolveMovie(s, 10, 5600, m)).toMatchObject({
      afArea: 'point',
      iso: 25600,
      autoIsoMax: 25600,
    })
    const crop = updateMovieSettings(s, m, { crop: true, digitalZoom: 1 })
    expect(movieCrop(s, crop)).toBe(1.6)
    expect(movieSettingOptions(s, crop).digitalZoom?.[1]).toBe(1.6)
    expect(movieCrop(s, updateMovieSettings(s, crop, { digitalZoom: 22 }))).toBe(10)
    for (const patch of [{ resolution: '4K' }, { fps: 50 }, { fps: 150 }] as const) {
      const next = updateMovieSettings(s, m, patch)
      expect(next.digitalZoom).toBe(0)
      expect(movieSettingOptions(s, next).digitalZoom).toBeUndefined()
    }
  })

  it('uses the original movie self-timer order and distinct level labels', () => {
    expect(movieSettingOptions(s, DEFAULT_MOVIE).movieTimer).toEqual([0, 10, 2])
    expect(movieLabel('movieTimer', 0, 'zh')).toBe('关')
    expect(movieLabel('movieTimer', 10, 'en')).toBe('10 sec')
    expect(movieLabel('movieFilterLevel', 0, 'zh')).toBe('标准')
    expect(movieLabel('digitalZoom', 1.6, 'en')).toBe('1.6×')
  })
})
