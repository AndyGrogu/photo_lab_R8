import { magnification } from '../optics/motion'
import { depthOfField } from '../optics/optics'
import { FULL_FRAME } from '../optics/types'
import { rf85Optics } from '../optics/rf85'
import { LENSES } from './lenses'
import type { ResolvedCamera } from './types'

// Matches the far end of the studio focusing control. A finite value keeps
// defocus calculations, EXIF subject distance and depth buffers well-defined.
const FAR_LIMIT_M = 1000

/**
 * Use the first exposure throughout the bracket. The center setting (5)
 * places each next plane at the far DOF limit of the preceding image. Canon
 * does not publish its lens motor positions for each of the ten increments.
 */
export function focusPlanes(first: ResolvedCamera): number[] {
  const planes = [first.focusDistanceM]
  if (!first.focusBracket) return planes
  const lens = { ...first }
  const format = {
    ...FULL_FRAME,
    circleOfConfusionMm: (FULL_FRAME.circleOfConfusionMm * first.focusIncrement) / 5,
  }
  while (planes.length < first.focusCount && lens.focusDistanceM < FAR_LIMIT_M) {
    lens.focusDistanceM = Math.min(FAR_LIMIT_M, depthOfField(lens, format).farM)
    planes.push(lens.focusDistanceM)
  }
  return planes
}

/**
 * Brightness change in stops relative to the first frame. Estimate effective
 * f-number as N(1+m), with a principal-plane offset that respects the lens's
 * published maximum magnification. Smoothing compensates for this change.
 */
export function focusExposureEV(first: ResolvedCamera, distanceM: number): number {
  if (!first.focusBracket || first.focusSmooth) return 0
  if (first.lens === 'rf85') {
    const start = rf85Optics(first.focusDistanceM).apertureRatio
    return 2 * Math.log2(start / rf85Optics(distanceM).apertureRatio)
  }
  const f = first.focalLengthMm
  const maximum = LENSES[first.lens].maxMagnification
  const offset = Math.max(0, (f / 1000) * (1 + 1 / maximum) - first.minFocusM)
  const start = 1 + magnification(f, first.focusDistanceM + offset)
  const current = 1 + magnification(f, distanceM + offset)
  return 2 * Math.log2(start / current)
}
