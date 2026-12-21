import { describe, expect, it, vi } from 'vitest'
import {
  DEFAULT_CAMERA,
  DEFAULT_MOVIE,
  cameraOptions,
  movieOptions,
  movieSettingOptions,
  resolveMovie,
  updateCamera,
  updateMovieCamera,
  updateMovieSettings,
} from '../../src/camera'
import type { Studio } from '../../src/studio/Studio'
import type { BodyKey } from '../../src/camera/controls'
import {
  isoInput,
  isoValue,
  startIso,
  saveIso,
  thresholdLabel,
  type IsoDraft,
} from '../../src/ui/camera/isoDraft'
import { menuPages, menuRoute, submenus } from '../../src/ui/body/menuMap'

function fixture(movie = false) {
  const state = updateCamera(DEFAULT_CAMERA, { mode: movie ? 'M' : 'Av', iso: 0, minShutter: 0 })
  const set = vi.fn(),
    setMovie = vi.fn()
  const studio = {
    state,
    movie: movie ? DEFAULT_MOVIE : null,
    options: movie ? movieOptions(state, DEFAULT_MOVIE) : cameraOptions(state),
    set,
    setMovie,
  } as unknown as Studio
  return { studio, set, setMovie }
}
function move(d: IsoDraft, ...keys: BodyKey[]) {
  for (const key of keys) {
    const next = isoInput(d, key)
    if (typeof next === 'string') throw Error('Unexpected exit while moving the cursor')
    d = next
  }
  return d
}

describe('Shoot 2 ISO menus', () => {
  it('guides both limits to the same row and keeps still and movie entries apart', () => {
    const photo = menuPages(fixture().studio),
      video = menuPages(fixture(true).studio)
    expect(submenus.isoSetup).toEqual(['iso', 'isoRange', 'autoRange', 'minShutter'])
    expect(submenus.movieIsoSetup.slice(0, 3)).toEqual(['movieSpeed', 'movieRange', 'movieAuto'])
    for (const id of [
      'manualIsoMin',
      'manualIsoMax',
      'autoIsoMin',
      'autoIsoMax',
      'minShutterBias',
    ] as const) {
      expect(menuRoute(photo, id, null)).toEqual({ page: 1, item: 'isoSetup' })
      expect(menuRoute(photo, id, 'isoSetup')?.item).toBe(
        id.startsWith('manual') ? 'isoRange' : id.startsWith('auto') ? 'autoRange' : 'minShutter',
      )
    }
    expect(menuRoute(photo, 'movieAuto', null)).toEqual({ page: 9, item: 'movieIsoSetup' })
    expect(menuRoute(photo, 'autoIsoMax', 'movieIsoSetup')).toEqual({ page: 1, item: null })
    expect(menuRoute(video, 'autoIsoMax', null)).toEqual({ page: 1, item: 'movieIsoSetup' })
    expect(menuRoute(video, 'autoIsoMax', 'movieIsoSetup')?.item).toBe('movieAuto')
    expect(menuRoute(video, 'manualIsoMin', 'movieIsoSetup')?.item).toBe('movieRange')
    expect(menuRoute(video, 'extendedIso', 'movieIsoSetup')?.item).toBe('movieRange')
    expect(menuRoute(video, 'autoIsoMin', null)).toBeUndefined()
    expect(menuRoute(video, 'minShutter', null)).toBeUndefined()
  })
  it('holds both changed endpoints until the final OK', () => {
    const { studio, set } = fixture()
    const first = startIso(studio, 'isoRange')
    const min = move(first, 'set', 'left', 'set')
    expect(min).toMatchObject({ min: 50, max: 102400, editing: null })
    const max = move(min, 'right', 'set', 'main', 'set')
    expect(max).toMatchObject({ min: 50, max: 204800, editing: null })
    expect(set).not.toHaveBeenCalled()
    const confirm = move(max, 'quick')
    expect(isoInput(confirm, 'set')).toBe('apply')
    saveIso(studio, confirm)
    expect(set).toHaveBeenCalledExactlyOnceWith({ manualIsoMin: 50, manualIsoMax: 204800 })
  })
  it('cancels an individual edit before closing the panel and keeps grading prompts on the relevant endpoint', () => {
    const { studio, set } = fixture()
    const d = startIso(studio, 'autoRange', 'autoIsoMax')
    expect(d).toMatchObject({ cursor: 'max' })
    const draft = move(d, 'set', 'left', 'left')
    expect(draft).toMatchObject({ editing: 6400, max: 25600 })
    const restored = move(draft, 'menu')
    expect(restored).toEqual(d)
    expect(isoInput(restored, 'menu')).toBe('cancel')
    expect(set).not.toHaveBeenCalled()
    const changed = move(d, 'set', 'left', 'left', 'left', 'left', 'left', 'set')
    saveIso(studio, changed)
    expect(set).toHaveBeenCalledWith({ autoIsoMin: 100, autoIsoMax: 800 })
  })
  it('turns Main for the speed or bias, switches with Quick Control and leaves the two choices independent', () => {
    const { studio, set } = fixture()
    const auto = move(startIso(studio, 'minShutter'), 'main', 'main')
    expect(auto).toMatchObject({ auto: true, bias: 2 })
    const manual = move(auto, 'quick', 'main')
    expect(manual).toMatchObject({ auto: false, seconds: 1 / 250, bias: 2 })
    saveIso(studio, manual)
    expect(set).toHaveBeenCalledWith({ minShutter: 1 / 250, minShutterBias: 2 })
    const restored = move(manual, 'quick', 'main', 'main')
    saveIso(studio, restored)
    expect(set).toHaveBeenLastCalledWith({ minShutter: 0, minShutterBias: 3 })
    expect(thresholdLabel(0.5)).toBe('0"5')
    expect(thresholdLabel(1)).toBe('1"')
  })
  it('selects Auto with INFO in the ISO speed screen', () => {
    const { studio, set } = fixture()
    const manual = move(startIso(studio, 'iso'), 'main', 'main')
    expect(manual).toMatchObject({ value: 125 })
    saveIso(studio, move(manual, 'info'))
    expect(set).toHaveBeenCalledWith({ iso: 0 })
    expect(isoValue(204800, false, 'zh')).toBe('H')
    expect(isoValue(102400, true, 'en')).toBe('H(102400)')
  })
  it('writes movie endpoints without altering the still settings', () => {
    const { studio, set, setMovie } = fixture(true)
    const d = move(startIso(studio, 'movieRange'), 'set', 'up', 'set', 'right', 'set', 'up', 'set')
    saveIso(studio, d)
    expect(setMovie).toHaveBeenCalledWith({ movieIsoMin: 200, movieIsoMax: 51200 })
    expect(set).not.toHaveBeenCalled()
  })
})

describe('Movie manual ISO range', () => {
  const body = updateCamera(DEFAULT_CAMERA, {
    mode: 'M',
    manualIsoMin: 50,
    manualIsoMax: 204800,
    iso: 0,
  })
  it('uses full stops for the two bounds and intermediate thirds for the actual setting', () => {
    const m = updateMovieSettings(body, DEFAULT_MOVIE, { movieIsoMin: 200, movieIsoMax: 400 })
    expect(movieSettingOptions(body, m).movieIsoMin).toEqual([
      100, 200, 400, 800, 1600, 3200, 6400, 12800, 25600, 51200,
    ])
    expect(movieSettingOptions(body, m).movieIsoMax).toEqual([
      200, 400, 800, 1600, 3200, 6400, 12800, 25600, 51200, 102400,
    ])
    expect(movieOptions(body, m).iso).toEqual([0, 200, 250, 320, 400])
    expect(updateMovieCamera(body, { iso: 125 }, m).iso).toBe(200)
    expect(updateMovieCamera(body, { iso: 500 }, m).iso).toBe(400)
    expect(resolveMovie(body, -8, 5200, m).iso).toBe(25600)
    expect(resolveMovie(body, 24, 5200, m).iso).toBe(100)
  })
  it('keeps H(102400) in the menu but limits 4K 50p to H(51200) even for the highest minimum', () => {
    const fast = updateMovieSettings(body, DEFAULT_MOVIE, { movieIsoMin: 51200, fps: 50 })
    expect(fast).toMatchObject({ movieIsoMin: 51200, movieIsoMax: 102400 })
    expect(movieOptions(body, fast).iso).toEqual([0, 51200])
    expect(updateMovieCamera(body, { iso: 100 }, fast).iso).toBe(51200)
    expect(updateMovieCamera(body, { iso: 102400 }, fast).iso).toBe(51200)
    const slow = updateMovieSettings(body, fast, { fps: 25 })
    expect(movieOptions(body, slow).iso).toEqual([0, 51200, 64000, 80000, 102400])
  })
  it('removes expansion from the available range with movie filters or digital zoom', () => {
    const expanded = updateMovieSettings(body, DEFAULT_MOVIE, {
      resolution: 'FHD',
      movieIsoMax: 102400,
    })
    for (const patch of [{ digitalZoom: 2 }, { shootMovieFilter: 'dream' }] as const) {
      const restricted = updateMovieSettings(body, expanded, patch)
      expect(movieSettingOptions(body, restricted).movieIsoMax?.at(-1)).toBe(25600)
      expect(movieSettingOptions(body, restricted).movieIsoMin?.at(-1)).toBe(12800)
      expect(movieOptions(body, restricted).iso?.at(-1)).toBe(25600)
    }
    const av = movieSettingOptions({ ...body, mode: 'Av' }, expanded)
    expect(av.movieIsoMin).toBeUndefined()
    expect(av.movieIsoMax).toBeUndefined()
    expect(av.autoIsoMax).toContain(102400)
  })
})
