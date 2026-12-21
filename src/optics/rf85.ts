import type { CameraSettings } from './types'

// Canon RF85mm F2 MACRO IS STM, Instructions §§6–7. Distances are measured
// from the image plane. Projecting from that same origin needs a scale of
// m × distance in mm. This changes field of view while focusing, never EXIF.
function calibration(distance: number, m: number, effectiveF2: number) {
  const d = distance * 1000
  // Near the focus plane, macro defocus in mm is approximately m² × Δz / N_eff.
  // Store its ratio to the conventional thin-lens slope so the two models join.
  const thinSlope = 85 ** 2 / (2 * d * (d - 85))
  return {
    distance,
    projection: m * d,
    apertureRatio: effectiveF2 / 2,
    blurRatio: m ** 2 / (effectiveF2 * thinSlope),
  }
}

const points = [
  calibration(0.35, 0.5, 3.3),
  calibration(0.44, 0.3, 2.8),
  calibration(0.58, 0.2, 2.6),
  // No published breathing curve. Blend back to the simulator's nominal
  // 85 mm portrait model at 1 m. Only the first three points are calibrated.
  { distance: 1, projection: 85, apertureRatio: 1, blurRatio: 1 },
] as const

export function rf85Optics(distance: number) {
  if (distance >= 1) return points[3]
  if (distance <= 0.35) return points[0]
  const i = distance <= 0.44 ? 0 : distance <= 0.58 ? 1 : 2
  const a = points[i]
  const b = points[i + 1]!
  const t = (1 / distance - 1 / a.distance) / (1 / b.distance - 1 / a.distance)
  return {
    projection: a.projection + (b.projection - a.projection) * t,
    apertureRatio: a.apertureRatio + (b.apertureRatio - a.apertureRatio) * t,
    blurRatio: a.blurRatio + (b.blurRatio - a.blurRatio) * t,
  }
}

/** Scale for perspective projection from the simulated sensor plane. */
export function projectionMm(s: Pick<CameraSettings, 'lens' | 'focalLengthMm' | 'focusDistanceM'>) {
  return s.lens === 'rf85' ? rf85Optics(s.focusDistanceM).projection : s.focalLengthMm
}
