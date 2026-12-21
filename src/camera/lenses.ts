import type { CameraState, ExposureStep, LensId } from './types'

// RF lens manuals, reference distances measured from the sensor plane.
// Internal zoom positions are interpolated only between the published points.
export const LENSES = {
  standard: {
    name: 'RF28-70mm F2.8 IS STM',
    mountMm: 50,
    minMm: 28,
    maxMm: 70,
    isStops: 5.5,
    maxMagnification: 0.24,
    blades: 9,
    weightG: 495,
    focus: [
      { mm: 28, af: 0.27, mf: 0.24 },
      { mm: 35, af: 0.32, mf: 0.26 },
      { mm: 50, af: 0.35, mf: 0.33 },
      { mm: 70, af: 0.35, mf: 0.35 },
    ],
  },
  tele: {
    name: 'RF100-400mm F5.6-8 IS USM',
    mountMm: 100,
    minMm: 100,
    maxMm: 400,
    isStops: 5.5,
    maxMagnification: 0.41,
    blades: 9,
    weightG: 635,
    focus: [
      { mm: 100, af: 1.2, mf: 1.2 },
      { mm: 200, af: 0.88, mf: 0.88 },
      { mm: 300, af: 0.95, mf: 0.95 },
      { mm: 400, af: 1.05, mf: 1.05 },
    ],
  },
  rf85: {
    name: 'RF85mm F2 MACRO IS STM',
    mountMm: 85,
    minMm: 85,
    maxMm: 85,
    isStops: 5,
    maxMagnification: 0.5,
    blades: 9,
    weightG: 500,
    focus: [{ mm: 85, af: 0.35, mf: 0.35 }],
  },
} as const

export const LENS_IDS = Object.keys(LENSES) as LensId[]

/** Scene and portrait plans specify the marked focal length in millimetres. */
export function lensForFocalLength(mm: number): LensId {
  return mm === 85 ? 'rf85' : mm >= 100 ? 'tele' : 'standard'
}

// Canon's displayed f-numbers at 1/3 EV. For the telezoom the intermediate
// transitions come from measured focal lengths, see docs/camera.md.
const F_NUMBERS = [
  2, 2.2, 2.5, 2.8, 3.2, 3.5, 4, 4.5, 5, 5.6, 6.3, 7.1, 8, 9, 10, 11, 13, 14, 16, 18, 20, 22, 25,
  29, 32, 36, 40, 45,
]
const HALF_STOPS = [2, 2.4, 2.8, 3.5, 4, 4.5, 5.6, 6.7, 8, 9.5, 11, 13, 16, 19, 22, 27, 32, 38, 45]

// Preserve the actual end stops when zooming through a non-half-stop maximum.
function apertureRange(min: number, max: number, halfMax = max) {
  return {
    third: F_NUMBERS.filter((f) => f >= min && f <= max),
    half: [min, ...HALF_STOPS.filter((f) => f > min && f < halfMax), halfMax],
  }
}

// RF85 manual, Specifications: f/29 in third stops, f/27 in half stops.
const RF85 = apertureRange(2, 29, 27)
const STANDARD = apertureRange(2.8, 22)
const TELE_56 = apertureRange(5.6, 32)
const TELE_63 = apertureRange(6.3, 36)
const TELE_71 = apertureRange(7.1, 40)
const TELE_8 = apertureRange(8, 45)

export function apertures(
  lens: LensId,
  mm: number,
  step: ExposureStep = 'third',
): readonly number[] {
  if (lens === 'rf85') return RF85[step]
  if (lens === 'standard') return STANDARD[step]
  if (mm < 123) return TELE_56[step]
  if (mm < 156) return TELE_63[step]
  return mm < 259 ? TELE_71[step] : TELE_8[step]
}

type LensSettings = Pick<CameraState, 'lens' | 'focalLengthMm' | 'af'>

export function minFocusDistance({ lens, focalLengthMm, af }: LensSettings): number {
  const key = af === 'mf' ? 'mf' : 'af'
  if (lens === 'rf85') return LENSES.rf85.focus[0][key]
  const points = LENSES[lens].focus
  const i = focalLengthMm <= points[1].mm ? 0 : focalLengthMm <= points[2].mm ? 1 : 2
  const low = points[i]
  const high = points[i + 1]!
  const ratio = (focalLengthMm - low.mm) / (high.mm - low.mm)
  return low[key] + ratio * (high[key] - low[key])
}

export function lensLimits(state: LensSettings & { exposureStep?: ExposureStep }) {
  const values = apertures(state.lens, state.focalLengthMm, state.exposureStep)
  return {
    minAperture: values[0]!,
    maxAperture: values[values.length - 1]!,
    minFocusM: minFocusDistance(state),
  }
}
