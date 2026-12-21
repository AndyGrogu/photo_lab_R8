import * as T from 'three'
import { describe, it, expect } from 'vitest'
import piexif from 'piexifjs'
import {
  DEFAULT_CAMERA,
  DEFAULT_MOVIE,
  LENSES,
  apertures,
  cameraOptions,
  focusExposureEV,
  focusLabel,
  focusPlanes,
  lensForFocalLength,
  lensLimits,
  macroLabel,
  resolveCamera,
  resolveMovie,
  updateCamera,
  updateMovieCamera,
  type CameraState,
} from '../../src/camera'
import { readGuide } from '../../src/camera/manualFocus'
import { lessons, scoreLesson } from '../../src/courses'
import { subjectBlurPx } from '../../src/optics/motion'
import { backgroundBlurPx, circleOfConfusionMm, isAcceptablySharp } from '../../src/optics/optics'
import { projectionMm, rf85Optics } from '../../src/optics/rf85'
import { FULL_FRAME } from '../../src/optics/types'
import { cameraExif } from '../../src/studio/exif'
import { crossover } from '../../src/studio/focusSeries'
import { computeFrame, freshFocus, preset, project } from '../../src/studio/frame'
import { SCENES } from '../../src/world/catalog'

const fixed = (patch: Partial<CameraState> = {}) =>
  updateCamera(DEFAULT_CAMERA, {
    lens: 'rf85',
    mode: 'M',
    aperture: 2,
    shutterSeconds: 1 / 250,
    iso: 100,
    focusDistanceM: 3,
    ...patch,
  })

function at(distance: number, patch: Partial<CameraState> = {}) {
  const camera = new T.PerspectiveCamera()
  const frame = computeFrame(
    camera,
    fixed(patch),
    SCENES.lake,
    { x: 0, y: 0, z: 0, pitch: 0, yaw: 0, roll: 0 },
    new T.Vector3(0, 0, -distance),
    0,
    freshFocus(),
    null,
  )
  return { camera, frame }
}

describe('RF85mm F2 MACRO IS STM in the R8 controls', () => {
  it('uses a third lens without expanding the neighbouring zoom ranges', () => {
    expect([28, 70, 85, 100, 400].map(lensForFocalLength)).toEqual([
      'standard',
      'standard',
      'rf85',
      'tele',
      'tele',
    ])
    expect(cameraOptions(DEFAULT_CAMERA).lens).toContain('rf85')
    expect(LENSES.rf85).toMatchObject({
      minMm: 85,
      maxMm: 85,
      isStops: 5,
      blades: 9,
      maxMagnification: 0.5,
      weightG: 500,
    })
    expect(preset({ ...SCENES.lake, focalLengthMm: 85 }).lens).toBe('rf85')
    expect(preset(SCENES.lake, { focalLengthMm: 85 })).toMatchObject({
      lens: 'rf85',
      focalLengthMm: 85,
    })
    for (const focalLengthMm of [28, 70, 100, 400]) {
      expect(fixed({ focalLengthMm }).focalLengthMm).toBe(85)
      expect(updateMovieCamera(fixed(), { focalLengthMm }, DEFAULT_MOVIE).focalLengthMm).toBe(85)
    }
    expect(updateCamera(fixed(), { lens: 'standard' })).toMatchObject({
      focalLengthMm: 70,
      aperture: 2.8,
    })
    expect(updateCamera(fixed(), { lens: 'tele' })).toMatchObject({
      focalLengthMm: 100,
      aperture: 5.6,
    })
  })

  it('uses the manual’s two end stops and preserves Fv Auto', () => {
    expect(apertures('rf85', 85)).toEqual([
      2, 2.2, 2.5, 2.8, 3.2, 3.5, 4, 4.5, 5, 5.6, 6.3, 7.1, 8, 9, 10, 11, 13, 14, 16, 18, 20, 22,
      25, 29,
    ])
    const half = fixed({ exposureStep: 'half', aperture: 45 })
    expect(cameraOptions(half).aperture).toEqual([
      2, 2.4, 2.8, 3.5, 4, 4.5, 5.6, 6.7, 8, 9.5, 11, 13, 16, 19, 22, 27,
    ])
    expect(lensLimits(half)).toEqual({ minAperture: 2, maxAperture: 27, minFocusM: 0.35 })
    expect(half.aperture).toBe(27)
    expect(fixed({ aperture: 42 }).aperture).toBe(29)
    expect(fixed({ mode: 'Fv', aperture: 0 }).aperture).toBe(0)
    expect(resolveMovie(fixed(), 10, 5200, DEFAULT_MOVIE)).toMatchObject({
      lens: 'rf85',
      aperture: 2,
      focalLengthMm: 85,
    })
    expect(resolveCamera(fixed({ mode: 'A+', assistBlur: 1 }), 8).aperture).toBe(2)
  })

  it('stops AF at 35 cm and never lets MF pass the near stop', () => {
    expect(at(0.349).frame).toMatchObject({ tooClose: true, settings: { focusDistanceM: 0.35 } })
    expect(at(0.35).frame.tooClose).toBe(false)
    expect(fixed({ af: 'mf', focusDistanceM: 0.2 }).focusDistanceM).toBe(0.35)
    const mf = at(0.44, { af: 'mf', focusDistanceM: 0.35 }).frame
    expect(mf.settings.focusDistanceM).toBe(0.35)
    expect(readGuide(mf.settings, 0.349).direction).toBe('unknown')
    expect(readGuide(mf.settings, 0.35).direction).toBe('focused')
    expect(readGuide(mf.settings, 0.351).direction).toBe('far')
  })
})

describe('Close focus, view, metering and recorded photograph', () => {
  it.each([
    [0.35, 0.5, 3.3],
    [0.44, 0.3, 2.8],
    [0.58, 0.2, 2.6],
  ] as const)('matches Canon’s reference at %s m after focusing from 3 m', (d, m, n) => {
    const { camera, frame } = at(d)
    const s = frame.settings
    expect(s.focusDistanceM).toBeCloseTo(d, 10)
    expect(s.focalLengthMm).toBe(85)
    // A rectangle exactly 36/m by 24/m mm must reach all four frame edges.
    const corner = project(camera, new T.Vector3(0.018 / m, 0.012 / m, -d))
    expect(corner.x).toBeCloseTo(1, 8)
    expect(corner.y).toBeCloseTo(0, 8)
    expect(projectionMm(s) / (1000 * d)).toBeCloseTo(m, 9)
    expect(s.deviationStops).toBeCloseTo(13 - Math.log2(250 * n ** 2), 8)
    expect(subjectBlurPx(s, 1, d, FULL_FRAME, 3600)).toBeCloseTo(4 * m * 100, 8)
    const expectedDepth = (2 * n * FULL_FRAME.circleOfConfusionMm) / m ** 2
    expect((s.dof.farM - s.dof.nearM) * 1000).toBeCloseTo(expectedDepth, 3)
    for (const z of [s.dof.nearM, s.dof.farM]) {
      expect(circleOfConfusionMm(85, 2, d, z, 'rf85')).toBeCloseTo(
        FULL_FRAME.circleOfConfusionMm,
        8,
      )
    }
    expect(focusLabel(s, s.dof.nearM)).not.toBe(focusLabel(s, s.dof.farM))
    expect(macroLabel(s, 'en')).toContain(m.toFixed(2) + '×')
    const tags = piexif.load(cameraExif(s, new Date(), 2400, 1600)).Exif!
    const e = piexif.ExifIFD
    expect(tags[e.LensModel]).toBe(LENSES.rf85.name)
    expect(tags[e.FocalLength]).toEqual([85, 1])
    expect(tags[e.FNumber]).toEqual([20, 10])
    expect(tags[e.SubjectDistance]).toEqual([Math.round(d * 10000), 10000])
  })

  it('keeps the nearer eye sharp in the same 85 mm vertical portrait', () => {
    const eyes = [{ left: new T.Vector3(0.03, 0.1, -2.04), right: new T.Vector3(-0.03, 0.1, -2) }]
    const camera = new T.PerspectiveCamera()
    const frame = computeFrame(
      camera,
      fixed({ subject: 'people' }),
      SCENES['backlit-portrait'],
      { x: 0, y: 0, z: 0, pitch: 0, yaw: 0, roll: 0 },
      new T.Vector3(0, 0, -2.02),
      0,
      freshFocus(),
      null,
      { eyes, portrait: true },
    )
    expect(frame.eyeTarget).toBe('right')
    expect(frame.settings.focusDistanceM).toBeCloseTo(2, 8)
    expect(project(camera, eyes[0]!.right)).toMatchObject(frame.afPoint)
    expect(frame.afPoint.x).toBeCloseTo(0.5 - (85 * 0.03) / (24 * 2), 8)
    expect(frame.afPoint.y).toBeCloseTo(0.5 - (85 * 0.1) / (36 * 2), 8)
    expect(isAcceptablySharp(frame.settings, 2.04, FULL_FRAME)).toBe(false)
    expect(isAcceptablySharp({ ...frame.settings, aperture: 4 }, 2.04, FULL_FRAME)).toBe(true)
  })

  it('blends continuously to a conventional 85 mm portrait view', () => {
    for (const d of [0.35, 0.44, 0.58, 1]) {
      for (const k of ['projection', 'blurRatio', 'apertureRatio'] as const) {
        expect(rf85Optics(d - 1e-9)[k]).toBeCloseTo(rf85Optics(d + 1e-9)[k], 4)
      }
    }
    const { camera, frame } = at(3, { focusDistanceM: 0.35 })
    expect(camera.getFocalLength()).toBeCloseTo(85, 9)
    expect(camera.fov).toBeCloseTo(16.07, 1)
    const s = frame.settings
    expect(s.safeShutterSeconds).toBeCloseTo(32 / 85, 9)
    expect(s.dof.nearM).toBeCloseTo(2.93, 2)
    expect(s.dof.farM).toBeCloseTo(3.07, 2)
    expect(at(0.35).frame.settings.safeShutterSeconds).toBeLessThan(s.safeShutterSeconds)
  })

  it('preserves relative brightness with Av and distinguishes hand shake from movement', () => {
    const av = fixed({ mode: 'Av', focusDistanceM: 0.35 })
    const open = resolveCamera(av, 10)
    const stopped = resolveCamera({ ...av, aperture: 8 }, 10)
    expect(Math.abs(open.deviationStops)).toBeLessThan(0.2)
    expect(Math.abs(stopped.deviationStops)).toBeLessThan(0.2)
    expect(Math.log2(stopped.shutterSeconds / open.shutterSeconds)).toBeCloseTo(4, 0)
    expect(isAcceptablySharp(open, 0.351, FULL_FRAME)).toBe(false)
    expect(isAcceptablySharp(stopped, 0.351, FULL_FRAME)).toBe(true)
    const blur = (s: CameraState) => backgroundBlurPx(s, 0.4, FULL_FRAME, 1500)
    expect(blur(open) / blur(stopped)).toBeCloseTo(4, 8)
    expect(
      resolveCamera(fixed({ isOn: false, shutterSeconds: 1 / 10 }), 10).shakePx,
    ).toBeGreaterThan(0)
    expect(resolveCamera(fixed({ isOn: true, shutterSeconds: 1 / 10 }), 10).shakePx).toBe(0)
  })

  it('grades a 0.7 mm close-up miss with the same precision as the finder', () => {
    const shot = at(0.3507, { af: 'mf', focusDistanceM: 0.35 }).frame
    // On a nominal thin lens this plane is still sharp. At 0.5× it is outside the limits.
    expect(circleOfConfusionMm(85, 2, 0.35, 0.3507)).toBeLessThan(FULL_FRAME.circleOfConfusionMm)
    const lesson = lessons[0]!
    const grade = scoreLesson({ ...lesson, goals: [{ type: 'sharp' }] }, shot)
    expect(grade.passed).toBe(false)
    expect(grade.grades[0]!.hint.zh).toContain('0.3507 m')
    const actual = scoreLesson(
      { ...lesson, goals: [{ type: 'range', metric: 'focusError', min: 0, max: 0 }] },
      shot,
    )
    expect(actual.grades[0]!.actual.en).toBe('0.0007 m')
    const stopped = at(0.3507, { af: 'mf', focusDistanceM: 0.35, aperture: 8 }).frame
    expect(scoreLesson({ ...lesson, goals: [{ type: 'sharp' }] }, stopped).passed).toBe(true)
  })

  it('uses the calibrated defocus curve for stacking and exposure smoothing', () => {
    const first = resolveCamera(
      fixed({ focusDistanceM: 0.35, focusBracket: true, focusSmooth: false, focusCount: 8 }),
      10,
    )
    const planes = focusPlanes(first)
    expect(planes).toHaveLength(8)
    expect(planes[1]).toBeCloseTo(first.dof.farM, 9)
    const next = planes[1]!
    const join = crossover(0.35, next, 85, 'rf85')
    expect(circleOfConfusionMm(85, 2, 0.35, join, 'rf85')).toBeCloseTo(
      circleOfConfusionMm(85, 2, next, join, 'rf85'),
      9,
    )
    expect(focusExposureEV(first, 0.58)).toBeCloseTo(2 * Math.log2(3.3 / 2.6), 9)
    expect(focusExposureEV({ ...first, focusSmooth: true }, 0.58)).toBe(0)
  })
})
