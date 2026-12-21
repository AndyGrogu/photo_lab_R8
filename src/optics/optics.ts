import type { CameraSettings, LensId, SensorFormat } from './types'
import { rf85Optics } from './rf85'

/**
 * Depth of field, expressed as the blur circle a background point casts on the sensor.
 *
 * The renderer and the rubric both read `backgroundBlurPx` from here, so what a challenge checks
 * and what the user sees are the same number rather than two approximations of each other.
 */

const M_TO_MM = 1000

/** Defocus at infinity, in sensor mm. The shader and DOF limits share
 * this factor, including the RF85 close-up calibration. */
export function defocusFactor(
  focalLengthMm: number,
  aperture: number,
  focusDistanceM: number,
  lens?: LensId,
) {
  const focus = focusDistanceM * M_TO_MM
  if (focus <= focalLengthMm) return 0
  const ratio = lens === 'rf85' ? rf85Optics(focusDistanceM).blurRatio : 1
  return (ratio * focalLengthMm ** 2) / (aperture * (focus - focalLengthMm))
}

/**
 * Diameter of the blur circle, in millimetres on the sensor, cast by a point at `subjectDistance`
 * when the lens is focused at `focusDistance`.
 *
 * c = (f² · |S₂ − S₁|) / (N · S₂ · (S₁ − f))
 *
 * A point at the focus distance gives zero. The further behind (or in front) it sits, the wider
 * the lens is open, and the longer the focal length, the larger the circle.
 */
export function circleOfConfusionMm(
  focalLengthMm: number,
  aperture: number,
  focusDistanceM: number,
  subjectDistanceM: number,
  lens?: LensId,
): number {
  if (subjectDistanceM <= 0) return 0
  const factor = defocusFactor(focalLengthMm, aperture, focusDistanceM, lens)
  return factor * Math.abs(1 - focusDistanceM / subjectDistanceM)
}

/** Converts a blur circle on the sensor into pixels in the rendered image. */
export function mmToPixels(mm: number, sensor: SensorFormat, imageWidthPx: number): number {
  return (mm / sensor.widthMm) * imageWidthPx
}

/**
 * Blur of the background, in pixels — the number the "blur the background" rubric goal checks and
 * the number the depth-of-field effect is driven by.
 */
export function backgroundBlurPx(
  settings: CameraSettings,
  backgroundDistanceM: number,
  sensor: SensorFormat,
  imageWidthPx: number,
): number {
  const mm = circleOfConfusionMm(
    settings.focalLengthMm,
    settings.aperture,
    settings.focusDistanceM,
    backgroundDistanceM,
    settings.lens,
  )
  return mmToPixels(mm, sensor, imageWidthPx)
}

/**
 * Whether a point is inside the depth of field — its blur circle is smaller than the format's
 * accepted circle of confusion, so it reads as sharp.
 */
export function isAcceptablySharp(
  settings: CameraSettings,
  subjectDistanceM: number,
  sensor: SensorFormat,
): boolean {
  const mm = circleOfConfusionMm(
    settings.focalLengthMm,
    settings.aperture,
    settings.focusDistanceM,
    subjectDistanceM,
    settings.lens,
  )
  return mm <= sensor.circleOfConfusionMm
}

/**
 * Hyperfocal distance in metres: focus here and everything from half this distance to infinity
 * is acceptably sharp. H = f²/(N·c) + f.
 */
export function hyperfocalDistanceM(
  focalLengthMm: number,
  aperture: number,
  sensor: SensorFormat,
): number {
  const mm = focalLengthMm ** 2 / (aperture * sensor.circleOfConfusionMm) + focalLengthMm
  return mm / M_TO_MM
}

export interface DepthOfField {
  readonly nearM: number
  /** `Infinity` when focused at or beyond the hyperfocal distance. */
  readonly farM: number
}

/** The near and far limits of acceptable sharpness around the focus distance. */
export function depthOfField(settings: CameraSettings, sensor: SensorFormat): DepthOfField {
  const { focalLengthMm, aperture, focusDistanceM, lens } = settings
  const tolerance =
    sensor.circleOfConfusionMm / defocusFactor(focalLengthMm, aperture, focusDistanceM, lens)
  return {
    nearM: focusDistanceM / (1 + tolerance),
    farM: tolerance >= 1 ? Number.POSITIVE_INFINITY : focusDistanceM / (1 - tolerance),
  }
}
