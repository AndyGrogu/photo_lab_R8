import { describe, it, expect } from 'vitest'
import {
  DEFAULT_CAMERA,
  DEFAULT_MOVIE,
  updateCamera,
  updateMovieSettings,
  movieMode,
  cameraOptions,
  type CameraState,
} from '../../src/camera'
import { canRegister, emptyBank, registerSettings, selectProfile } from '../../src/camera/custom'
import {
  photoLayout,
  movieLayout,
  quickFields,
  quickSplit,
  quickLocation,
} from '../../src/ui/quick/items'
import type { Studio } from '../../src/studio/Studio'

const body = (state: CameraState) =>
  ({ state, options: cameraOptions(state), mode: state.mode, movie: null }) as Studio

describe('C013 custom shooting mode registers', () => {
  it('keeps the physical lens, focal length, switches and tripod at recall', () => {
    const av = updateCamera(DEFAULT_CAMERA, {
      mode: 'Av',
      aperture: 2.8,
      subject: 'people',
      af: 'oneShot',
    })
    const current = updateCamera(DEFAULT_CAMERA, {
      mode: 'M',
      lens: 'tele',
      focalLengthMm: 400,
      af: 'mf',
      isOn: false,
      tripod: true,
      focusDistanceM: 19,
    })
    const bank = { automatic: false, slots: { C1: registerSettings(av, null) } }
    const { camera } = selectProfile('C1', bank, current)
    expect(updateCamera(current, camera)).toMatchObject({
      mode: 'C1',
      customMode: 'Av',
      subject: 'people',
      lens: 'tele',
      focalLengthMm: 400,
      af: 'mf',
      tripod: true,
      isOn: false,
      aperture: 8,
      focusDistanceM: 19,
    })
    expect(bank.slots.C1).toMatchObject({ mode: 'Av', lens: 'standard', aperture: 2.8 })
    expect(selectProfile('C2', emptyBank, current).camera.customMode).toBe('P')
  })
  it('retains the underlying program when a register is re-saved and stores movie settings separately', () => {
    const active = updateCamera(DEFAULT_CAMERA, { mode: 'C1', customMode: 'M', iso: 400 })
    const movie = updateMovieSettings(active, DEFAULT_MOVIE, {
      system: 'PAL',
      resolution: 'FHD',
      fps: 100,
    })
    const bank = { automatic: false, slots: { C2: registerSettings(active, movie) } }
    const { camera, recording } = selectProfile('C2', bank, DEFAULT_CAMERA)
    expect(camera).toMatchObject({ mode: 'C2', customMode: 'M', iso: 400 })
    expect(movieMode(camera)).toBe('M')
    expect(recording?.fps).toBe(100)
    expect(registerSettings(active, null)).not.toHaveProperty('recording')
    expect(camera).not.toHaveProperty('recording')
    expect(canRegister(active)).toBe(true)
    expect(canRegister(DEFAULT_CAMERA)).toBe(false)
  })
})

describe('C013 Basic Zone and Quick Control position guidance', () => {
  it('includes the return button in right column row counts and reflects a reordered layout', () => {
    const s = body(updateCamera(DEFAULT_CAMERA, { mode: 'P' }))
    expect(quickLocation(s, photoLayout, 'subject', 'zh')).toBe('左列第 3 格')
    expect(quickLocation(s, photoLayout, 'antiFlicker', 'en')).toBe('Right, row 2')
    expect(quickLocation(s, photoLayout, 'area', 'zh')).toBe('右列第 6 格')
    expect(quickLocation(s, ['drive', 'af', 'iso'], 'iso', 'en')).toBe('Left, row 3')
  })
  it('displays the appropriate effect control directly below the selected filter', () => {
    for (const filter of [
      'grainy',
      'soft',
      'fisheye',
      'watercolor',
      'toy',
      'miniature',
      'hdrVivid',
    ] as const) {
      const s = body(updateCamera(DEFAULT_CAMERA, { mode: 'Filter', filter }))
      const keys = quickFields(s, photoLayout)
      expect(keys[0]).toBe('filter')
      expect(keys[1]).toBe(
        filter === 'toy'
          ? 'toyTone'
          : filter === 'miniature' || filter === 'hdrVivid'
            ? 'afArea'
            : 'filterLevel',
      )
      expect(quickSplit(s, keys)).toBeLessThanOrEqual(6)
      expect(quickLocation(s, keys, 'area', 'en')).toBe('Right, row 2')
    }
  })
  it('places the miniature movie speed selector where other movies adjust filter strength', () => {
    const s = body(updateCamera(DEFAULT_CAMERA, { mode: 'Filter' }))
    s.movie = { ...DEFAULT_MOVIE, movieFilter: 'miniature' }
    expect(quickFields(s, movieLayout).slice(0, 2)).toEqual(['movieFilter', 'miniatureSpeed'])
    s.movie = { ...DEFAULT_MOVIE, movieFilter: 'dream' }
    expect(quickFields(s, movieLayout).slice(0, 2)).toEqual(['movieFilter', 'movieFilterLevel'])
  })
})
