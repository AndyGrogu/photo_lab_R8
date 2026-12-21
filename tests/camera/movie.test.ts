import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CAMERA,
  DEFAULT_MOVIE,
  MODES,
  movieCrop,
  movieFieldLabel,
  movieLabel,
  movieMode,
  movieModeHint,
  movieModeLabel,
  movieOptions,
  moviePlaybackRate,
  movieSettingOptions,
  resolveMovie,
  updateMovieCamera,
  updateMovieSettings,
  type CameraState,
  type MovieField,
  type MovieRate,
  type MovieSettings,
} from '../../src/camera'

const camera = (patch: Partial<CameraState>, m = DEFAULT_MOVIE) =>
  updateMovieCamera(DEFAULT_CAMERA, patch, m)
const movie = (patch: Partial<MovieSettings>) =>
  updateMovieSettings(DEFAULT_CAMERA, DEFAULT_MOVIE, patch)

describe('EOS R8 still/movie switch', () => {
  it('maps the same dial to different movie programs depending on the top switch', () => {
    expect(MODES.map((mode) => movieMode(camera({ mode })))).toEqual([
      'A+',
      'A+',
      'SCN',
      'Filter',
      'P',
      'P',
      'Tv',
      'Av',
      'M',
      'P',
      'P',
      'P',
    ])
    for (const mode of MODES) {
      const expected = mode === 'A+' || mode === 'Hybrid' ? 'A+' : 'P'
      expect(movieMode(camera({ mode }), true)).toBe(expected)
    }
    const registered = camera({ mode: 'C2', customMode: 'M' })
    expect(resolveMovie(registered, 12, 5000, DEFAULT_MOVIE)).toMatchObject({
      mode: 'C2',
      actualMode: 'M',
    })
  })

  it('does not expose still-only controls or manual ISO outside movie M', () => {
    for (const mode of MODES) {
      const s = camera({ mode, iso: 800, af: 'aiFocus' })
      const choices = movieOptions(s, DEFAULT_MOVIE)
      expect(choices.drive).toBeUndefined()
      expect(choices.shutterMode).toBeUndefined()
      expect(choices.metering).toBeUndefined()
      expect(choices.programShift).toBeUndefined()
      expect(choices.af).not.toContain('aiFocus')
      expect(!!choices.iso).toBe(mode === 'M')
      expect(s.iso).toBe(mode === 'M' ? 800 : 0)
    }
  })

  it('changes TV standards without losing normal or high frame rate cadence', () => {
    for (const [pal, ntsc] of [
      [25, 29.97],
      [50, 59.94],
      [100, 119.88],
      [150, 179.82],
    ] as const) {
      const a = movie({ fps: pal })
      const b = updateMovieSettings(DEFAULT_CAMERA, a, { system: 'NTSC' })
      expect(b.fps).toBe(ntsc)
      expect(updateMovieSettings(DEFAULT_CAMERA, b, { system: 'PAL' }).fps).toBe(pal)
    }
    expect(movie({ system: 'NTSC', fps: 23.98 }).fps).toBe(23.98)
    expect(movie({ system: 'PAL', fps: 23.98 }).fps).toBe(25)
  })

  it('allows high frame rates only at full-width FHD', () => {
    const cropped = movie({ crop: true, resolution: 'FHD' })
    expect(movieSettingOptions(DEFAULT_CAMERA, cropped).fps).toEqual([25, 50])
    const fast = updateMovieSettings(DEFAULT_CAMERA, cropped, { fps: 150 })
    expect(fast).toMatchObject({ crop: false, resolution: 'FHD', fps: 150 })
    expect(movieSettingOptions(DEFAULT_CAMERA, fast).crop).toBeUndefined()
    expect(moviePlaybackRate(DEFAULT_CAMERA, fast)).toBe(1 / 6)
    expect(moviePlaybackRate(DEFAULT_CAMERA, movie({ fps: 100 }))).toBe(1 / 4)
    expect(updateMovieSettings(DEFAULT_CAMERA, fast, { crop: true }).fps).toBeLessThan(100)
    expect(updateMovieSettings(DEFAULT_CAMERA, fast, { resolution: '4K' }).fps).toBeLessThan(100)
  })

  it('applies a central crop and disables movie digital IS when lens IS is off', () => {
    const m = movie({ crop: true, digitalIs: 'enhanced' })
    const s = camera({ isOn: false })
    expect(movieCrop(s, m)).toBe(1.6)
    expect(movieCrop(DEFAULT_CAMERA, m)).toBeCloseTo(1.6 * 1.4)
    expect(movieSettingOptions(s, m).digitalIs).toBeUndefined()
    expect(updateMovieSettings(s, m, {}).digitalIs).toBe('off')
  })

  it('sets SCN to HDR Full HD and restricts miniature focus and playback', () => {
    const scn = camera({ mode: 'SCN' })
    const m = updateMovieSettings(scn, DEFAULT_MOVIE, { system: 'NTSC', fps: 59.94 })
    expect(m).toMatchObject({ resolution: 'FHD', fps: 29.97 })
    const filter = camera({ mode: 'Filter' })
    const f = updateMovieSettings(filter, m, { movieFilter: 'miniature', miniatureSpeed: 10 })
    expect(movieSettingOptions(filter, f).movieFilter).toHaveLength(5)
    expect(movieSettingOptions(filter, f).fps).toEqual([29.97, 23.98])
    expect(moviePlaybackRate(filter, f)).toBe(10)
    expect(resolveMovie(filter, 11, 5000, f)).toMatchObject({ af: 'oneShot', afArea: 'point' })
  })
})

describe('Movie exposure limits', () => {
  const rates: [MovieRate, number][] = [
    [23.98, 8],
    [25, 8],
    [29.97, 8],
    [50, 8],
    [59.94, 8],
    [100, 100],
    [119.88, 125],
    [150, 160],
    [179.82, 200],
  ]
  it.each(rates)('sets shutter boundaries at %f fps', (fps, slow) => {
    const m = movie({ fps, system: Number.isInteger(fps) ? 'PAL' : 'NTSC' })
    for (const mode of ['M', 'Tv'] as const) {
      const s = camera({ mode, shutterSeconds: 30 }, m)
      expect(s.shutterSeconds).toBe(1 / slow)
      expect(movieOptions(s, m).shutterSeconds?.at(-1)).toBe(1 / 8000)
      const r = resolveMovie(s, 12, 5000, m)
      expect(r.fps).toBe(fps)
      expect(r.shutterSeconds).toBe(1 / slow)
      expect(updateMovieCamera(s, { shutterSeconds: 1 / 16000 }, m).shutterSeconds).toBe(1 / 8000)
    }
  })

  it('keeps normal ISO 100–25600 and caps extended ISO at 51200 for 4K 50/59.94p', () => {
    const normal = camera({ mode: 'M', iso: 102400 })
    expect(normal.iso).toBe(25600)
    expect(camera({ mode: 'M', iso: 50, extendedIso: true }).iso).toBe(100)
    const fast = movie({ resolution: '4K', fps: 50, autoIsoMax: 102400 })
    const s = camera({ mode: 'M', iso: 102400, extendedIso: true }, fast)
    expect(s).toMatchObject({ iso: 51200, autoIsoMax: 51200 })
    const hd = movie({ resolution: 'FHD', fps: 50 })
    expect(updateMovieCamera(s, { iso: 102400 }, hd).iso).toBe(102400)
    expect(resolveMovie({ ...s, iso: 0 }, -3, 3200, fast).iso).toBe(51200)
  })

  it('extends auto slow shutter by one stop at 50p and 59.94p only in Av and P', () => {
    for (const mode of ['Av', 'P'] as const) {
      const s = camera({ mode })
      const pal = movie({ fps: 50, autoSlow: false })
      const ntsc = movie({ system: 'NTSC', fps: 59.94, autoSlow: false })
      expect(resolveMovie(s, -10, 3000, pal).shutterSeconds).toBe(1 / 50)
      expect(resolveMovie(s, -10, 3000, { ...pal, autoSlow: true }).shutterSeconds).toBe(1 / 25)
      expect(resolveMovie(s, -10, 3000, ntsc).shutterSeconds).toBe(1 / 60)
      expect(resolveMovie(s, -10, 3000, { ...ntsc, autoSlow: true }).shutterSeconds).toBe(1 / 30)
      expect(movieSettingOptions(s, DEFAULT_MOVIE).autoSlow).toBeUndefined()
    }
  })

  it('offers localized names and coaching for every recording setup', () => {
    for (const mode of MODES) {
      const s = camera({ mode })
      const m = updateMovieSettings(s, DEFAULT_MOVIE, {})
      const options = movieSettingOptions(s, m)
      for (const lang of ['zh', 'en'] as const) {
        expect(movieModeLabel(movieMode(s), lang)).toBeTruthy()
        expect(movieModeHint(s, m, lang)).toBeTruthy()
        for (const field of Object.keys(m) as MovieField[]) {
          expect(movieFieldLabel(field, lang)).toBeTruthy()
          for (const value of options[field] ?? [m[field]]) {
            expect(movieLabel(field, value, lang)).toBeTruthy()
          }
        }
      }
    }
  })
})
