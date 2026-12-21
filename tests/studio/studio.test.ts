import { describe, it, expect } from 'vitest'
import { PerspectiveCamera, Vector3 } from 'three'
import { DEFAULT_CAMERA, updateCamera } from '../../src/camera'
import {
  computeFrame,
  preset,
  freshFocus,
  viewpoint,
  project,
  exposureDisplay,
} from '../../src/studio/frame'
import { SCENES } from '../../src/world/catalog'
import { sceneMeter, decodeReading } from '../../src/world/meter'
import { exposureStack } from '../../src/studio/render/sequence'
import { processSettings } from '../../src/studio/render/develop'

function rawCells() {
  const pixels = new Uint8Array(24 * 16 * 4)
  for (let i = 0; i < 24 * 16; i++) {
    const x = ((i % 24) + 0.5) / 24,
      y = (Math.floor(i / 24) + 0.5) / 16
    const radius = Math.hypot((x - 0.5) * 1.5, y - 0.5)
    const ev = radius < 0.13 ? 2 : radius < 0.25 ? 1 : 0
    pixels.set([Math.round(((Math.log2(0.18) + ev + 14) * 255) / 20), 48, 210, 255], 4 * i)
  }
  return pixels
}

describe('Viewfinder measurements', () => {
  it('reads the centre of the linear image independently of exposure compensation', () => {
    const reading = decodeReading(rawCells())
    expect(reading.spot).toBeCloseTo(2, 1)
    expect(reading.partial).toBeLessThan(reading.spot)
    expect(reading.center).toBeLessThan(reading.partial)
    expect(reading.span).toBeCloseTo(12.71, 2)
    const s = updateCamera(DEFAULT_CAMERA, { mode: 'Av', metering: 'spot', compensation: 1 })
    expect(sceneMeter(s, SCENES.lake, 0.2, 0.5, 18, reading)).toBeCloseTo(15, 1)
    expect(sceneMeter({ ...s, metering: 'evaluative' }, SCENES.lake, 0.2, 0.5, 18, reading)).toBe(
      13,
    )
  })

  const group = SCENES.group
  const camera = new PerspectiveCamera()
  const subject = new Vector3(0, 1.5, -4.5)
  const eyes = [
    { left: new Vector3(0.04, 1.5, -4.52), right: new Vector3(-0.04, 1.5, -4.5) },
    { left: new Vector3(1, 1.55, -3.7), right: new Vector3(0.92, 1.55, -3.68) },
  ]
  const state = preset(group, { mode: 'Av', subject: 'people', af: 'servo' })
  const test = (s = state, focus = freshFocus()) =>
    computeFrame(camera, s, group, viewpoint(group), subject, 0, focus, null, { eyes })

  it('resolves the nearer eye, the chosen anatomical side and a second face', () => {
    expect(test().eyeTarget).toBe('right')
    const left = test({ ...state, eye: 'left' })
    expect(left.eyeTarget).toBe('left')
    expect(left.afPoint.x).toBeGreaterThan(0.5)
    expect(left.settings.focusDistanceM).toBeCloseTo(4.52)
    const point = project(camera, eyes[1]!.left)
    const result = test(state, { ...freshFocus(), point })
    expect(result.targetIndex).toBe(1)
    expect(result.settings.focusDistanceM).toBeCloseTo(3.7)
    const tracking = {
      ...freshFocus(),
      point,
      tracking: result.targetIndex,
      trackingEye: result.eyeTarget,
    }
    expect(test(state, tracking).eyeTarget).toBe('left')
    expect(test({ ...state, eye: 'right' }, tracking).eyeTarget).toBe('right')
    expect(test({ ...state, eye: 'off' }).eyeTarget).toBe(null)
    expect(test({ ...state, subject: 'none' }).eyeTarget).toBe(null)
  })

  it('retains focus under a One-Shot lock and tracks a selected person outside a starting spot', () => {
    const focus = { ...freshFocus(), tracking: 1 }
    const s = { ...state, afArea: 'spot' as const }
    expect(test(s, focus).targetIndex).toBe(1)
    expect(test(s, { ...focus, lock: 4.5 }).settings.focusDistanceM).toBe(4.5)
    expect(test(s).targetIndex).toBe(null)
  })
})

describe('Colour and exposure stacking', () => {
  const camera = new PerspectiveCamera(),
    info = SCENES.lake,
    subject = new Vector3(0, 1.5, -18)
  const frame = (s = DEFAULT_CAMERA) =>
    computeFrame(camera, s, info, viewpoint(info), subject, 0, freshFocus(), null)
  it('displays AE limits on the affected controls and keeps intentional compensation out of warnings', () => {
    const display = (patch: Partial<typeof DEFAULT_CAMERA>) =>
      exposureDisplay(frame(updateCamera(DEFAULT_CAMERA, patch)))
    expect(display({ mode: 'Av', aperture: 5.6, iso: 100 })).toMatchObject({ stops: 0, error: 0 })
    expect(display({ mode: 'Av', iso: 102400, aperture: 2.8 })).toMatchObject({
      shutterSeconds: true,
      aperture: false,
      iso: false,
    })
    expect(display({ mode: 'Tv', iso: 100, shutterSeconds: 1 / 4000 })).toMatchObject({
      aperture: true,
      shutterSeconds: false,
    })
    expect(display({ mode: 'M', iso: 100, shutterSeconds: 1 / 4000, aperture: 22 })).toMatchObject({
      error: 0,
    })
    expect(
      display({ mode: 'M', iso: 0, shutterSeconds: 1 / 4000, aperture: 22, autoIsoMax: 6400 }),
    ).toMatchObject({ iso: true })
    expect(display({ mode: 'Av', compensation: 1.5, exposureStep: 'half' })).toMatchObject({
      step: 2,
      stops: 1.5,
      error: 0,
    })
    expect(display({ mode: 'A+', assistBrightness: 2 })).toMatchObject({ stops: 2, error: 0 })
    const bracket = computeFrame(
      camera,
      preset(info, { mode: 'Av', aeb: 1 }),
      info,
      viewpoint(info),
      subject,
      0,
      freshFocus(),
      null,
      { bracketEV: 1 },
    )
    expect(exposureDisplay(bracket)).toMatchObject({ stops: 1, error: 0 })
  })
  it('scales shake to the same output width for a cropped photo', () => {
    const cameraState = preset(info, { mode: 'M', isOn: false, shutterSeconds: 1 / 5 })
    const cropped = computeFrame(
      camera,
      cameraState,
      info,
      viewpoint(info),
      subject,
      0,
      freshFocus(),
      null,
      { area: '1.6×' },
    )
    expect(cropped.shakePx).toBeGreaterThan(0)
    expect(cropped.shakePx).toBeCloseTo(1.6 * frame(cameraState).shakePx)
  })
  it('uses the actual shutter and protects the base depth in HDR', () => {
    const s = updateCamera(DEFAULT_CAMERA, {
      mode: 'M',
      hdr: 'range',
      hdrRange: 2,
      shutterSeconds: 1 / 250,
      iso: 100,
    })
    const stack = exposureStack(frame(s))!
    expect(stack.hdr).toBe(true)
    expect(stack.samples.map((x) => x.duration)).toEqual([1 / 1000, 1 / 60, 1 / 250])
    expect(stack.samples.at(-1)!.time).toBe(0)
    expect(exposureStack(frame({ ...s, hdr: 'moving' }))).toBeUndefined()
  })
  it('combines four aligned instants for hand-held night and three for HDR filters', () => {
    expect(
      exposureStack(frame({ ...DEFAULT_CAMERA, mode: 'SCN', scn: 'handheldNight' }))!.samples,
    ).toHaveLength(4)
    expect(
      exposureStack(
        frame({ ...DEFAULT_CAMERA, mode: 'Filter', filter: 'hdrStandard' }),
      )!.samples.map((s) => s.ev),
    ).toEqual([-2, 2, 0])
    expect(exposureStack(frame())).toBeUndefined()
  })
  it('preview and still share Creative Assist tone and contrast', () => {
    const s = frame({ ...DEFAULT_CAMERA, assistAB: 2, assistGM: 4, assistContrast: 4 }).settings
    const colour = processSettings(s, info.kelvin)
    expect(colour.red).toBeGreaterThan(colour.blue)
    expect(colour.green).toBeGreaterThan(1)
    expect(colour.contrast).toBeGreaterThan(1)
    const mono = processSettings(
      frame({ ...DEFAULT_CAMERA, assistMono: 'sepia' }).settings,
      info.kelvin,
    )
    expect(mono.tint[0]).toBeGreaterThan(mono.tint[2])
    expect(mono.saturation).toBe(0)
  })
})
