import { focusExposureEV } from '../camera'
import { defocusFactor, depthOfField } from '../optics/optics'
import type { LensId } from '../optics/types'
import { FULL_FRAME } from '../optics/types'
import type { Frame } from './frame'

export interface FocusSeries {
  first: Frame
  planes: number[]
}

export interface FocusLayer {
  index: number
  count: number
  startM: number
  endM: number
  crossoverM: number
  merged: boolean
}

/** The depth where two adjacent exposures produce equal circles of confusion.
 * A pixel beyond this depth is sharper in the later frame of the sequence. */
export function crossover(a: number, b: number, focalLengthMm: number, lens?: LensId) {
  // The selected aperture divides both factors, so it cancels.
  const left = defocusFactor(focalLengthMm, 1, a, lens)
  const right = defocusFactor(focalLengthMm, 1, b, lens)
  return (left * a + right * b) / (left + right)
}

export function focusLayer(series: FocusSeries, index: number, moment: Frame): Frame {
  const { first, planes } = series
  const d = planes[index]!
  const settings = { ...first.settings, focusDistanceM: d }
  settings.dof = depthOfField(settings, FULL_FRAME)
  const ev = focusExposureEV(first.settings, d)
  const layer: FocusLayer = {
    index,
    count: planes.length,
    startM: planes[0]!,
    endM: planes.at(-1)!,
    merged: false,
    crossoverM:
      index === 0 ? 0 : crossover(planes[index - 1]!, d, settings.focalLengthMm, settings.lens),
  }
  return {
    ...moment,
    settings,
    state: { ...first.state, focusDistanceM: d },
    layer,
    meter: first.meter,
    exposureStops: first.exposureStops + ev,
  }
}

export function compositeFrame(series: FocusSeries): Frame {
  const frame = focusLayer(series, 0, series.first)
  frame.layer!.merged = true
  const last = depthOfField(
    { ...frame.settings, focusDistanceM: series.planes.at(-1)! },
    FULL_FRAME,
  )
  frame.settings.dof = { ...frame.settings.dof, farM: last.farM }
  return frame
}
