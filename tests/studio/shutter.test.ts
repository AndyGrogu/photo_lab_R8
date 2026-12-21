import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Studio, setup } from '../../src/studio/Studio'
import { Release } from '../../src/studio/release'
import { longExposure } from '../../src/camera/longExposure'
import { courseOrder, lessons } from '../../src/courses'
import type { Frame } from '../../src/studio/frame'

vi.mock('../../src/studio/sensor', async () => {
  const { PerspectiveCamera, Vector3 } = await import('three')
  return {
    Sensor: class {
      camera = new PerspectiveCamera()
      load() {
        return true
      }
      subject() {
        return new Vector3(0, 1, -0.46)
      }
      capture(frame: Frame) {
        return { frame }
      }
      dispose() {}
    },
  }
})

describe('Shutter and processing time', () => {
  let s: Studio
  let r: Release
  let saved: Frame[]
  beforeEach(async () => {
    vi.useFakeTimers()
    vi.stubGlobal('window', globalThis)
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    )
    vi.stubGlobal('cancelAnimationFrame', vi.fn())
    s = new Studio({} as HTMLCanvasElement)
    s.active = false
    await s.load('flower', setup('flower', lessons[264]))
    saved = []
    r = new Release(s, {
      save: async (file) => ({ id: saved.push(file.frame), video: file.video }),
      display: () => {},
      review: () => {},
      failed: (error) => {
        throw error
      },
    })
  })
  afterEach(() => {
    s.dispose()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })
  it('blocks a missed One-Shot, even with Release selected when touching the screen', async () => {
    r.down()
    expect(s.rejected).toBe(true)
    expect(saved).toHaveLength(0)
    await vi.advanceTimersByTimeAsync(1800)
    expect(s.half).toBe(false)
    s.set({ releasePriority: 'release' })
    r.down('touch')
    expect(s.rejected).toBe(true)
    expect(saved).toHaveLength(0)
    r.down()
    r.up()
    await vi.advanceTimersByTimeAsync(20)
    expect(saved).toHaveLength(1)
    expect(saved[0]!.tooClose).toBe(true)
  })
  it('never rejects a shot solely because exposure is wrong', async () => {
    s.set({ mode: 'M', af: 'mf', shutterSeconds: 1 / 4000, aperture: 16, iso: 100 })
    r.down()
    r.up()
    await vi.advanceTimersByTimeAsync(20)
    expect(saved[0]!.exposureStops).toBeLessThan(-4)
  })
  it('separates exposure and processing, and can discard the pending image', async () => {
    s.set({ mode: 'M', af: 'mf', shutterSeconds: 2, longExposureNR: 'on' })
    r.down()
    r.up()
    await vi.advanceTimersByTimeAsync(999)
    expect(s.exposure?.phase).toBe('open')
    await vi.advanceTimersByTimeAsync(1)
    expect(s.exposure?.phase).toBe('nr')
    r.down()
    await vi.advanceTimersByTimeAsync(999)
    expect(saved).toHaveLength(0)
    r.cancel()
    await vi.advanceTimersByTimeAsync(1)
    expect(s.ready).toBe(true)
    expect(r.active).toBe(false)
    expect(saved).toHaveLength(0)
  })
  it('runs a two second self-timer in one second without changing the shutter', async () => {
    s.set({ mode: 'M', af: 'mf', drive: 'timer2', shutterSeconds: 1 / 250 })
    r.down()
    r.up()
    await vi.advanceTimersByTimeAsync(500)
    expect(r.delay).toBe(1)
    expect(saved).toHaveLength(0)
    await vi.advanceTimersByTimeAsync(500)
    expect(saved[0]!.settings.shutterSeconds).toBe(1 / 250)
  })
  it('integrates a full eight seconds in four real seconds and retains the exposure time', async () => {
    s.set({ mode: 'M', af: 'mf', shutterSeconds: 8, iso: 800, longExposureNR: 'off' })
    r.down()
    r.up()
    expect(s.exposure?.remaining).toBe(8)
    await vi.advanceTimersByTimeAsync(2000)
    expect(s.exposure?.remaining).toBe(4)
    await vi.advanceTimersByTimeAsync(1999)
    expect(saved).toHaveLength(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(saved[0]!.settings.effectiveShutterSeconds).toBe(8)
  })
  it('manual Bulb counts the held interval just once', async () => {
    s.set({ mode: 'B', af: 'mf' })
    r.down()
    await vi.advanceTimersByTimeAsync(1250)
    r.up()
    await vi.advanceTimersByTimeAsync(1)
    expect(saved[0]!.settings.shutterSeconds).toBeCloseTo(1.25)
    expect(s.ready).toBe(true)
  })
  it('a second press saves a shorter Bulb exposure without changing the timer', async () => {
    s.set({ mode: 'B', af: 'mf', shutterSeconds: 64 })
    r.bulbTimer = true
    r.down()
    r.up()
    await vi.advanceTimersByTimeAsync(1600)
    r.down()
    r.up()
    await vi.advanceTimersByTimeAsync(1)
    expect(saved[0]!.settings.shutterSeconds).toBeCloseTo(3.2)
    expect(s.state.shutterSeconds).toBe(64)
  })
})

it('Auto NR depends on accumulated noise, with a one second floor', () => {
  const nr = (shutterSeconds: number, iso: number) =>
    longExposure({ shutterSeconds, iso, longExposureNR: 'auto' })
  expect(nr(0.8, 25600).processing).toBe(0)
  expect(nr(1, 100).hotPixels).toBeGreaterThan(0)
  expect(nr(1, 1600)).toEqual({ processing: 1, hotPixels: 0 })
  expect(nr(8, 100).processing).toBe(8)
})

it('keeps chapter order distinct from permanent lesson numbers', () => {
  expect(courseOrder.slice(215, 224).map((l) => l.id)).toEqual([
    216, 265, 266, 267, 268, 281, 282, 283, 217,
  ])
  expect(courseOrder.slice(-13).map((l) => l.id)).toEqual([
    264, 269, 270, 271, 272, 273, 274, 275, 276, 277, 278, 279, 280,
  ])
})
