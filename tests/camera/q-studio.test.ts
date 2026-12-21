import { afterEach, describe, expect, it, vi } from 'vitest'
import { PerspectiveCamera, Vector3 } from 'three'
import {
  DEFAULT_MOVIE,
  activeMovieFilter,
  updateMovieSettings,
  type CameraState,
} from '../../src/camera'
import { processSettings } from '../../src/studio/render/develop'
import { zoomReadout } from '../../src/studio/render/samples'
import { computeFrame, freshFocus, preset, viewpoint } from '../../src/studio/frame'
import { Release } from '../../src/studio/release'
import type { Studio } from '../../src/studio/Studio'
import { MovieTake } from '../../src/studio/take'
import { SCENES } from '../../src/world/catalog'

describe('Quick Control through the finder and capture pipeline', () => {
  const camera = new PerspectiveCamera()
  const info = SCENES.lake
  const subject = new Vector3(0, info.height, -info.subjectDistanceM)
  const state = (overrides: Partial<CameraState> = {}) =>
    preset(info, { mode: 'M', iso: 800, shutterSeconds: 1 / 1000, ...overrides })

  it('uses 5 mired per WB step, a separate tint axis and increasing ALO correction', () => {
    const color = (values: Partial<CameraState>) => {
      const s = state({ mode: 'Av', wb: 'daylight', ...values })
      const f = computeFrame(camera, s, info, viewpoint(info), subject, 0, freshFocus(), null)
      return processSettings(f.settings, 5200)
    }
    const neutral = color({}),
      amber = color({ wbAB: 2 }),
      green = color({ wbGM: 1 })
    expect(neutral.red).toBeCloseTo(1)
    expect(amber.red).toBeCloseTo(2 ** (0.77 * 4200 * 10e-6))
    expect(amber.blue).toBeLessThan(neutral.blue)
    expect(green.green).toBeGreaterThan(neutral.green)
    expect(green.red).toEqual(neutral.red)
    const levels = (['off', 'low', 'standard', 'high'] as const).map((alo) => color({ alo }).alo)
    expect(levels[0]).toBe(0)
    expect(levels).toEqual([...levels].sort((a, b) => a - b))
    expect(color({ mode: 'M' }).alo).toBe(0)
  })

  it('uses the oil menu effect independently of the dial HDR art bold effect', () => {
    const render = (filterLevel: -1 | 1) => {
      const s = state({ shootFilter: 'oil', filterLevel })
      const f = computeFrame(camera, s, info, viewpoint(info), subject, 0, freshFocus(), null)
      return processSettings(f.settings, info.kelvin)
    }
    expect(render(1).effect).toBe(15)
    expect(render(1).saturation).toBeGreaterThan(render(-1).saturation)
    expect(render(1).contrast).toBeGreaterThan(render(-1).contrast)
  })

  it('sends movie effect strength and digital zoom to the renderer independently of the still filter', () => {
    const s = state({ shootFilter: 'fisheye', filterLevel: -1 })
    const m = updateMovieSettings(s, DEFAULT_MOVIE, {
      shootMovieFilter: 'dramatic',
      movieFilterLevel: 1,
    })
    const f = computeFrame(camera, s, info, viewpoint(info), subject, 0, freshFocus(), m)
    expect(activeMovieFilter(s, m)).toBe('dramatic')
    expect(processSettings(f.settings, info.kelvin, m)).toMatchObject({
      level: 1,
      effect: 14,
      saturation: 0,
    })
    const z = updateMovieSettings(s, m, { shootMovieFilter: 'off', digitalZoom: 4 })
    const zoom = computeFrame(
      camera,
      s,
      info,
      viewpoint(info),
      subject,
      0,
      { ...freshFocus(), point: { x: 0.7, y: 0.3 }, tracking: 0 },
      z,
    )
    expect(zoom.afPoint).toEqual({ x: 0.5, y: 0.5 })
    expect(zoom.crop).toBe(4)
    expect(processSettings(zoom.settings, info.kelvin, z).effect).toBe(0)
  })

  it('enlarges a limited sensor region beyond FHD pixel density without changing framing', () => {
    expect(zoomReadout(1920, 1080, 1.6)).toEqual({ width: 1920, height: 1080, noiseGain: 1 })
    const zoom = zoomReadout(1920, 1080, 10)
    expect(zoom).toMatchObject({ width: 600, height: 338 })
    expect(zoom.noiseGain).toBeGreaterThan(1)
    const preview = zoomReadout(480, 270, 10)
    expect(preview).toMatchObject({ width: 480, height: 270, noiseGain: zoom.noiseGain })
    expect(zoomReadout(1280, 720, 10 * 1.4).width).toBe(429)
  })

  it.each(['race', 'neon', 'tram', 'viaduct'] as const)(
    'switches between fine detail and vehicle body in %s',
    (id) => {
      const scene = SCENES[id]
      const point = new Vector3(0, scene.height, -scene.subjectDistanceM)
      const frame = (vehicleSpot: boolean) =>
        computeFrame(
          camera,
          preset(scene, { mode: 'Av', subject: 'vehicles', vehicleSpot }),
          scene,
          viewpoint(scene),
          point,
          0,
          freshFocus(),
          null,
        )
      const detail = frame(true),
        body = frame(false)
      expect(detail.afPoint).toEqual({ x: 0.5, y: 0.5 })
      expect(body.afPoint).not.toEqual(detail.afPoint)
      expect(body.settings.focusDistanceM).not.toEqual(detail.settings.focusDistanceM)
      expect(body.subjectDistanceM).toEqual(detail.subjectDistanceM)
    },
  )

  it.each([
    ['keyboard', 100],
    ['workbench', 120],
  ] as const)('reuses the same lamp phase for finder and JPEG in %s', (id, hz) => {
    const scene = { ...info, id }
    const frame = (time: number, antiFlicker: boolean) =>
      computeFrame(
        camera,
        state({ antiFlicker }),
        scene,
        viewpoint(info),
        subject,
        time,
        freshFocus(),
        null,
      )
    const a = frame(0, false),
      b = frame(0.5 / hz, false)
    expect(a.flicker).toMatchObject({ hz, detected: true })
    expect(a.exposureStops - b.exposureStops).toBeCloseTo(a.flicker.offsetEV - b.flicker.offsetEV)
    expect(a.exposureStops).toBeGreaterThan(b.exposureStops)
    expect(frame(0, true).exposureStops).toBeCloseTo(frame(0.5 / hz, true).exposureStops)
    expect(frame(0, true).flicker.bands).toEqual(frame(0.5 / hz, true).flicker.bands)
  })

  it('resamples light at video cadence even while playback of a static world is paused', () => {
    const scene = { ...info, id: 'workbench' as const }
    const frame = computeFrame(
      camera,
      state(),
      scene,
      viewpoint(scene),
      subject,
      0,
      freshFocus(),
      DEFAULT_MOVIE,
    )
    const take = new MovieTake(frame, 1280, 25, 0)
    take.stop(frame, 1000)
    const recorded = [...take.frames()]
    expect(recorded[1]!.time).toBe(0)
    expect(recorded[1]!.cameraTime).toBeCloseTo(1 / 25)
    expect(recorded[1]!.flicker.bands).not.toEqual(frame.flicker.bands)
    expect(recorded[5]!.exposureStops).toBeCloseTo(frame.exposureStops)
  })
})

describe('Movie countdown', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })
  function fixture(seconds: 0 | 2 | 10) {
    vi.useFakeTimers()
    vi.stubGlobal('window', globalThis)
    const start = vi.fn()
    const rig = {
      movie: { ...DEFAULT_MOVIE, movieTimer: seconds },
      playing: false,
      ready: true,
      recording: false,
      beginRecording: start,
      endHalf: vi.fn(),
    }
    const shutter = new Release(rig as unknown as Studio, {
      display: vi.fn(),
      save: vi.fn(),
      failed: vi.fn(),
      review: vi.fn(),
    })
    return { shutter, start }
  }
  it.each([2, 10] as const)(
    'starts once after %s simulated seconds at 2× and excludes the delay from elapsed time',
    (seconds) => {
      const { shutter, start } = fixture(seconds)
      shutter.video()
      expect(shutter.delay).toBe(seconds)
      vi.advanceTimersByTime(seconds * 500 - 1)
      expect(shutter.delay).toBe(1)
      expect(start).not.toHaveBeenCalled()
      vi.advanceTimersByTime(1)
      expect(start).toHaveBeenCalledOnce()
      expect(shutter.delay).toBe(0)
      expect(shutter.elapsed).toBe(0)
      vi.advanceTimersByTime(1000)
      expect(shutter.elapsed).toBe(1)
      expect(start).toHaveBeenCalledOnce()
    },
  )
  it.each(['cancel', 'video', 'down'] as const)(
    'cancels without opening a take using %s',
    (action) => {
      const { shutter, start } = fixture(2)
      shutter.video()
      vi.advanceTimersByTime(500)
      shutter[action]()
      expect(shutter.delay).toBe(0)
      vi.advanceTimersByTime(3000)
      expect(start).not.toHaveBeenCalled()
    },
  )
  it('records immediately with no timer selected', () => {
    const { shutter, start } = fixture(0)
    shutter.video()
    expect(start).toHaveBeenCalledOnce()
  })
})
