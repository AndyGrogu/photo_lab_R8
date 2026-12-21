import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_CONTROLS as factory, readControls } from '../../src/camera/controlMaps'
import { lessons } from '../../src/courses'
import { Studio, setup } from '../../src/studio/Studio'
import type { Frame } from '../../src/studio/frame'

// Exercise the real exposure, subject projection, AF and button logic without a GPU.
vi.mock('../../src/studio/sensor', async () => {
  const { PerspectiveCamera, Vector3 } = await import('three')
  return {
    Sensor: class {
      camera = new PerspectiveCamera(40, 1.5, 0.018, 1400)
      load() {
        return true
      }
      subject() {
        return new Vector3(0, 1.35, -3)
      }
      depthAt() {
        return 6
      }
      capture(frame: Frame) {
        return { frame }
      }
      dispose() {}
    },
  }
})

describe('C.Fn3 in the studio', () => {
  let s: Studio
  beforeEach(async () => {
    vi.useFakeTimers()
    const storage = new Map<string, string>()
    vi.stubGlobal('window', {
      setTimeout,
      clearTimeout,
      localStorage: {
        getItem: (key: string) => storage.get(key),
        setItem: (key: string, data: string) => storage.set(key, data),
      },
    })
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
    s.set({ mode: 'Av', aperture: 4, iso: 100, af: 'oneShot', afArea: 'point', metering: 'spot' })
  })
  afterEach(() => {
    s.dispose()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })
  it('moves a manual guide independently of the focus distance, even after metering', () => {
    s.setLensMode('MF')
    s.set({ focusDistanceM: 4 })
    s.setAids({ guide: true, peaking: true })
    expect(s.guideVisible && s.peakVisible).toBe(true)
    s.chooseAF({ x: 0.25, y: 0.75 })
    expect(s.frame.afPoint).toEqual({ x: 0.25, y: 0.75 })
    expect(s.frame.settings.focusDistanceM).toBeCloseTo(4)
    s.moveAF(1, 0)
    expect(s.frame.afPoint.x).toBeGreaterThan(0.25)
    s.startHalf()
    expect(s.frame.settings.focusDistanceM).toBeCloseTo(4)
    s.endHalf()
    s.moveAF(0, 0)
    expect(s.frame.afPoint).toEqual({ x: 0.5, y: 0.5 })
    for (const mag of [5, 10] as const) {
      s.cycleZoom()
      expect(s.magnification).toBe(mag)
      expect(s.guideVisible).toBe(false)
      expect(s.peakVisible).toBe(false)
      expect(s.aeLocked).toBe(true)
    }
    s.cycleZoom()
    expect(s.magnification).toBe(1)
    expect(s.aeLocked).toBe(false)
    expect(s.guideVisible && s.peakVisible).toBe(true)
    s.setLensMode('AF')
    expect(s.guideVisible || s.peakVisible).toBe(false)
  })
  it('restores the saved focus aids after a demonstration and a lesson', async () => {
    s.setAids({ guide: true, high: false, color: 'blue', peaking: true })
    const personal = s.aids
    const lesson = lessons[55]!
    const demo = setup(lesson.scene, lesson, true)
    await s.load(lesson.scene, setup(lesson.scene, lesson))
    expect(s.aids).toEqual({ peaking: false, guide: false, high: true, color: 'red' })
    s.setAids({ color: 'yellow', peaking: true })
    await s.reference(demo)
    expect(s.aids.color).toBe('yellow')
    s.leaveTraining()
    expect(s.aids).toEqual(personal)
    expect(JSON.parse(window.localStorage.getItem('r8.focus-aids')!)).toEqual(personal)
  })
  it('does not move focus on a metering half-press or a full release', () => {
    s.setControls({ still: { ...factory.still, half: 'meter' } })
    const original = s.frame.settings.focusDistanceM
    s.nudge(0, 0, 0.65)
    s.holdHalf()
    expect(s.frame.operations).not.toContain('halfMeter')
    expect(s.frame.settings.focusDistanceM).toBeCloseTo(original)
    s.endHalf()
    s.startHalf(true)
    expect(s.frame.operations).toContain('halfMeter')
    expect(s.frame.prefocused).toBe(false)
    expect(s.frame.settings.focusDistanceM).toBeCloseTo(original)
    s.startAF()
    expect(s.frame.operations).toContain('backFocus')
    expect(s.frame.prefocused).toBe(true)
    expect(s.frame.settings.focusDistanceM).toBeCloseTo(original - 0.65)
    vi.advanceTimersByTime(2000)
    s.nudge(0, 0, -0.65)
    s.holdHalf()
    expect(s.frame.settings.focusDistanceM).toBeCloseTo(original - 0.65)
    s.endHalf()
    s.resetControls()
    s.startHalf()
    expect(s.frame.settings.focusDistanceM).toBeCloseTo(original)
  })
  it('does not grant the AF-ON exercise for touch focus or MF', () => {
    s.setControls({ still: { ...factory.still, half: 'meter' } })
    s.chooseAF({ x: 0.6, y: 0.5 })
    s.startAF(true, false)
    expect(s.frame.operations).not.toContain('backFocus')
    expect(s.frame.operations).not.toContain('halfMeter')
    s.setLensMode('MF')
    s.startAF()
    expect(s.frame.operations).not.toContain('backFocus')
  })
  it('tracks while AF-ON is held and keeps the last servo plane after release', () => {
    s.set({ af: 'servo' })
    s.setControls({ still: { ...factory.still, half: 'meter' } })
    const initial = s.frame.settings.focusDistanceM
    s.startAF(false)
    vi.advanceTimersByTime(6000)
    expect(s.half).toBe(true)
    s.nudge(0, 0, 0.8)
    expect(s.frame.settings.focusDistanceM).toBeCloseTo(initial - 0.8)
    s.endHalf()
    s.nudge(0, 0, -0.8)
    s.holdHalf()
    expect(s.frame.settings.focusDistanceM).toBeCloseTo(initial - 0.8)
    expect(s.frame.operations).toContain('backFocus')
  })
  it('locks AE only while held for the AE-only shutter, leaving movie and Basic Zone half-press intact', () => {
    s.setControls({ still: { ...factory.still, half: 'aeHalf' } })
    const original = s.frame.meter
    s.startHalf()
    expect(s.aeLocked).toBe(true)
    s.rotate(0.45, 0)
    expect(s.frame.meter).toBe(original)
    s.endHalf()
    expect(s.aeLocked).toBe(false)
    expect(s.frame.meter).not.toBeCloseTo(original)
    s.switchMovie()
    s.startHalf()
    expect(s.frame.prefocused).toBe(true)
    s.switchMovie()
    s.set({ mode: 'A+' })
    s.startHalf()
    expect(s.frame.prefocused).toBe(true)
  })
  it('requires the CONTROL switch on the shared RF ring and a real ISO change for credit', () => {
    s.setControls({ dials: { ...factory.dials, ring: 'iso' } })
    s.controlStep(1)
    expect(s.state.iso).toBe(100)
    expect(s.frame.operations).not.toContain('ringIso')
    s.setLensMode('CONTROL')
    s.controlStep(1)
    expect(s.state.iso).toBeGreaterThan(100)
    expect(s.frame.operations).toContain('ringIso')
    s.setControls({ dials: { ...factory.dials, ring: 'off' } })
    expect(s.canTurnRing).toBe(false)
  })
  it('links the expanded-ISO shortcut to movie limits without replacing still ISO limits', () => {
    s.set({ mode: 'M', manualIsoMin: 200, manualIsoMax: 6400, autoIsoMax: 1600 })
    s.switchMovie()
    s.set({ extendedIso: true })
    expect(s.movie?.movieIsoMax).toBe(102400)
    expect(s.options.iso?.at(-1)).toBe(102400)
    s.setMovie({ movieIsoMin: 51200, movieIsoMax: 102400, fps: 50 })
    expect(s.options.iso).toEqual([0, 51200])
    s.set({ extendedIso: false })
    expect(s.options.iso?.at(-1)).toBe(25600)
    s.setMovie({ movieIsoMin: 100, movieIsoMax: 51200, autoIsoMax: 102400 })
    expect(s.state.extendedIso).toBe(true)
    s.switchMovie()
    expect(s.state).toMatchObject({ manualIsoMin: 200, manualIsoMax: 6400, autoIsoMax: 1600 })
    s.switchMovie()
    expect(s.movie).toMatchObject({ movieIsoMin: 100, movieIsoMax: 51200, autoIsoMax: 102400 })
    expect(s.options.iso?.at(-1)).toBe(51200)
    s.setMovie({ movieIsoMax: 25600 })
    expect(s.state.extendedIso).toBe(false)
    expect(s.options.iso?.at(-1)).toBe(25600)
  })
  it('respects the metering-button requirement on the independent telephoto ring', () => {
    s.set({ lens: 'tele', focalLengthMm: 100 })
    expect(s.controlRing).toBe(true)
    expect(s.canTurnRing).toBe(false)
    s.startHalf()
    expect(s.canTurnRing).toBe(true)
    s.controlStep(1)
    expect(s.state.compensation).toBeGreaterThan(0)
    s.setControls({ dials: { ...factory.dials, ring: 'meter:iso' } })
    s.controlStep(1)
    expect(s.state.iso).toBeGreaterThan(100)
    expect(s.frame.operations).not.toContain('ringIso')
    s.endHalf()
    expect(s.canTurnRing).toBe(false)
    s.setControls({ dials: { ...factory.dials, ring: 'iso' } })
    s.controlStep(1)
    expect(s.frame.operations).toContain('ringIso')
  })
  it('allows successive AF-area ring detents during a single metering press', () => {
    s.setLensMode('CONTROL')
    s.setControls({ dials: { ...factory.dials, ring: 'meter:afArea' } })
    const areas = s.options.afArea!
    s.set({ afArea: areas[0]! })
    s.startHalf(true)
    s.controlStep(1)
    s.controlStep(1)
    expect(s.state.afArea).toBe(areas[2])
    expect(s.half).toBe(true)
    vi.advanceTimersByTime(1800)
    expect(s.half).toBe(false)
  })
  it('isolates lessons, resets, reference previews, demos and free practice', async () => {
    s.setControls({ reverseRing: true, still: { ...factory.still, mfn: 'dof' } })
    const personal = s.controls
    expect(readControls()).toEqual(personal)
    const lesson = lessons[0]!
    const practice = setup('backlit-portrait', lesson)
    const demo = setup('backlit-portrait', lesson, true)
    await s.load('backlit-portrait', practice)
    expect(s.trainingControls).toBe(true)
    expect(s.controls).toEqual(factory)
    s.setControls({ swapDials: true, dials: { ...factory.dials, ring: 'iso' } })
    const exercise = s.controls
    await s.reference(demo)
    expect(s.controls).toEqual(exercise)
    expect(readControls()).toEqual(personal)
    s.apply(practice)
    expect(s.controls).toEqual(factory)
    s.setControls({ swapDials: true })
    s.resetControls()
    expect(s.frame.operations).not.toContain('resetControls')
    expect(s.controls.swapDials).toBe(true)
    s.setControls({ movie: { ...factory.movie, mfn: 'wb' } })
    s.resetControls()
    expect(s.frame.operations).toContain('resetControls')
    expect(s.controls.movie).toEqual(factory.movie)
    s.apply(demo)
    expect(s.controls).toEqual(factory)
    s.leaveTraining()
    expect(s.trainingControls).toBe(false)
    expect(s.controls).toEqual(personal)
    expect(readControls()).toEqual(personal)
  })
  it('re-meters on each star press and restarts the selected timer', () => {
    expect(s.meterTimer).toBe(8)
    const first = s.frame.meter
    s.toggleAE()
    s.rotate(0.47, 0)
    vi.advanceTimersByTime(7000)
    expect(s.lockedExposure).toBe(first)
    s.toggleAE()
    expect(s.lockedExposure).not.toBeCloseTo(first)
    vi.advanceTimersByTime(7999)
    expect(s.aeLocked).toBe(true)
    vi.advanceTimersByTime(1)
    expect(s.aeLocked).toBe(false)
    s.setMeterTimer(4)
    s.toggleAE()
    vi.advanceTimersByTime(4000)
    expect(s.aeLocked).toBe(false)
  })
  it('does not apply AE lock in Bulb, even with a reassigned shutter button', () => {
    s.set({ mode: 'B', metering: 'evaluative' })
    s.toggleAE()
    expect(s.aeLocked).toBe(false)
    s.startHalf()
    expect(s.aeLocked).toBe(false)
    s.setControls({ still: { ...factory.still, half: 'aeHalf' } })
    s.startHalf()
    expect(s.aeLocked).toBe(false)
  })
  it('preserves the lock through a long burst and clears it on release after timer expiry', () => {
    s.toggleAE()
    s.holdHalf()
    vi.advanceTimersByTime(30000)
    expect(s.aeLocked).toBe(true)
    s.endHalf()
    expect(s.aeLocked).toBe(false)
  })
  it('uses hold semantics in movies and does not expire a lesson demonstration lock', () => {
    s.switchMovie()
    s.toggleAE()
    vi.advanceTimersByTime(12000)
    expect(s.aeLocked).toBe(true)
    s.toggleAE()
    expect(s.aeLocked).toBe(false)
    s.apply({ ...setup('backlit-portrait'), demoLock: true })
    vi.advanceTimersByTime(12000)
    expect(s.aeLocked).toBe(true)
  })
  it('preserves remaining star timing through a temporary reference render', async () => {
    s.toggleAE()
    vi.advanceTimersByTime(5000)
    await s.reference({ ...setup('backlit-portrait'), demoLock: true })
    vi.advanceTimersByTime(2999)
    expect(s.aeLocked).toBe(true)
    vi.advanceTimersByTime(1)
    expect(s.aeLocked).toBe(false)
  })
})
