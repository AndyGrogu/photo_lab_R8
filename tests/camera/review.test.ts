import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_MOVIE } from '../../src/camera'
import { Studio } from '../../src/studio/Studio'
import { indexTiles, movieFrameRate } from '../../src/studio/playback'
import { steppedPoint } from '../../src/studio/afPoint'
import { afIndicator } from '../../src/ui/finder/afIndicator'

vi.mock('../../src/studio/sensor', async () => {
  const { PerspectiveCamera, Vector3 } = await import('three')
  return {
    Sensor: class {
      camera = new PerspectiveCamera()
      load() {
        return true
      }
      subject() {
        return new Vector3(0, 1.35, -3)
      }
      depthAt() {
        return 3
      }
      dispose() {}
    },
  }
})

describe('R8 rear-screen playback', () => {
  it('uses the same chronological position for touch and Q/SET in a four-image index', () => {
    const album = ['newest', 'third', 'second', 'oldest']
    const tiles = indexTiles(album, 3, 2)
    expect(tiles[0]).toEqual({ position: 0, item: 'oldest' })
    expect(tiles[3]).toEqual({ position: 3, item: 'newest' })
    for (const { position, item } of tiles) expect(album[album.length - 1 - position]).toBe(item)
  })
  it.each([2, 3, 6, 10])('keeps a partial final %i-column index in order', (columns) => {
    const count = columns * columns
    const album = Array.from({ length: count + 2 }, (_, i) => count + 1 - i)
    expect(indexTiles(album, count, columns)).toEqual([
      { position: count, item: count },
      { position: count + 1, item: count + 1 },
    ])
  })
  it.each([
    ['PAL', 25, 25],
    ['PAL', 50, 50],
    ['PAL', 100, 25],
    ['PAL', 150, 25],
    ['NTSC', 23.98, 23.98],
    ['NTSC', 59.94, 59.94],
    ['NTSC', 119.88, 29.97],
    ['NTSC', 179.82, 29.97],
  ] as const)('uses encoded cadence for a %s %ip frame step', (system, fps, expected) => {
    expect(movieFrameRate({ ...DEFAULT_MOVIE, system, fps })).toBe(expected)
  })
})

describe('AF feedback on the finder and mini LCD', () => {
  let s: Studio
  beforeEach(async () => {
    vi.stubGlobal('window', { setTimeout, clearTimeout })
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
    await s.load('backlit-portrait')
    s.set({ mode: 'Av', af: 'oneShot' })
  })
  afterEach(() => {
    s.dispose()
    vi.unstubAllGlobals()
  })
  it.each(['meter', 'aeHalf'] as const)(
    'keeps the %s half-press neutral after an earlier AF-ON acquisition',
    (half) => {
      s.setControls({ still: { ...s.controls.still, half } })
      s.startAF(false)
      expect(afIndicator(s)).toEqual({ label: 'ONE SHOT', box: 'locked' })
      s.endHalf()
      s.nudge(0, 0, 0.65)
      s.startHalf()
      expect(s.half).toBe(true)
      expect(s.afActive).toBe(false)
      expect(afIndicator(s).box).toBe('')
      s.set({ af: 'servo' })
      s.startHalf()
      expect(afIndicator(s).box).toBe('')
      s.startAF(false)
      expect(afIndicator(s)).toEqual({ label: 'SERVO', box: 'tracking' })
      s.endHalf()
      expect(s.afActive).toBe(false)
      expect(afIndicator(s).box).toBe('')
    },
  )

  it('moves a 1-point frame without taking a touch shot or relighting an AF confirmation', () => {
    s.set({ afArea: 'point', af: 'oneShot' })
    const before = s.frame.settings.focusDistanceM
    s.moveAF(1, 0)
    expect(s.frame.afPoint.x).toBeCloseTo(0.5 + 0.9 / 83, 8)
    expect(s.frame.afPoint.y).toBe(0.5)
    expect(s.half).toBe(false)
    expect(s.frame.prefocused).toBe(false)
    expect(afIndicator(s).box).toBe('')
    for (let i = 0; i < 18; i++) s.moveAF(1, 0)
    expect(s.frame.settings.focusDistanceM).toBe(before)
    s.startHalf()
    expect(s.frame.prefocused).toBe(true)
    expect(afIndicator(s).box).toBe('locked')
    s.moveAF(0, 0)
    expect(s.frame.afPoint).toEqual({ x: 0.5, y: 0.5 })
    expect(s.half).toBe(false)
  })
  it('touches for a single acquisition and returns to Servo on a half press', () => {
    s.set({ afArea: 'point', af: 'servo' })
    s.chooseAF({ x: 0.5, y: 0.5 })
    expect(afIndicator(s)).toEqual({ label: 'SERVO', box: 'locked' })
    s.startHalf()
    expect(afIndicator(s)).toEqual({ label: 'SERVO', box: 'tracking' })
  })
  it.each(['servo', 'aiFocus', 'oneShot', 'mf'] as const)(
    'handles live-view magnification on half-press with %s',
    (af) => {
      s.set({ af })
      s.cycleZoom()
      expect(s.magnification).toBe(5)
      s.startHalf()
      expect(s.magnification).toBe(af === 'oneShot' || af === 'mf' ? 5 : 1)
    },
  )
  it.each([
    [false, false, 83, 59],
    [true, false, 83, 49],
    [false, true, 59, 83],
  ] as const)('counts AF centres in movie=%s portrait=%s', (movie, portrait, width, height) => {
    for (const axis of ['x', 'y'] as const) {
      let p = { x: 0.5, y: 0.5 }
      const distinct = new Set<number>()
      const step = (d: number) =>
        steppedPoint(p, axis === 'x' ? d : 0, axis === 'y' ? d : 0, movie, portrait)
      for (let i = 0; i < 100; i++) p = step(-1)
      const initial = p[axis]
      for (let i = 0; i < 100; i++) {
        distinct.add(p[axis])
        p = step(1)
      }
      expect(distinct.size).toBe(axis === 'x' ? width : height)
      expect(p[axis] + initial).toBeCloseTo(1)
      for (let i = 0; i < Math.floor(distinct.size / 2); i++) p = step(-1)
      expect(p[axis]).toEqual(0.5)
    }
  })
  it('shows AI Focus as the selected operation and never signals AF in manual focus', () => {
    s.set({ mode: 'A+' })
    expect(afIndicator(s)).toEqual({ label: 'AI FOCUS', box: '' })
    s.startHalf()
    expect(afIndicator(s)).toEqual({ label: 'AI FOCUS', box: 'locked' })
    s.set({ mode: 'Av', af: 'mf' })
    s.startHalf()
    expect(s.half).toBe(true)
    expect(afIndicator(s)).toEqual({ label: 'MF', box: '' })
    s.startAF(false)
    expect(s.afActive).toBe(false)
  })
})
