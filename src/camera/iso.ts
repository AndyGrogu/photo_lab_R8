import { ISO_STEPS, nearestStep } from './increments'
import type { CameraOptions, CameraState } from './types'

const WHOLE = ISO_STEPS.filter((_, index) => index % 3 === 0)
const EXPANDED = [50, ...WHOLE, 204800]
const MANUAL = { third: [50, ...ISO_STEPS, 204800], full: EXPANDED }
const SPEEDS = [4000, 2000, 1000, 500, 250, 125, 60, 30, 15, 8, 4, 2, 1].map((n) => 1 / n)
const MIN_SHUTTER = [0, ...SPEEDS]
const AUTO_BIAS = [-3, -2, -1, 0, 1, 2, 3]

export interface IsoLimits {
  min: readonly number[]
  max: readonly number[]
}
function endpoints(steps: readonly number[], maxFloor: number): IsoLimits {
  return { min: steps.slice(0, -1), max: steps.filter((value) => value >= maxFloor) }
}

const NORMAL = endpoints(WHOLE, 200)
const MOVIE_STANDARD = endpoints(
  WHOLE.filter((value) => value <= 25600),
  200,
)
const WIDE = endpoints(EXPANDED, 100)
const MOVING = endpoints(WHOLE, 800)

export function movieManualLimits(expanded: boolean) {
  return expanded ? NORMAL : MOVIE_STANDARD
}

function manualLimits(s: CameraState) {
  return s.hdr === 'off' ? WIDE : autoLimits(s)
}

function autoLimits(s: CameraState) {
  return s.hdr === 'moving' ? MOVING : NORMAL
}

/** The moving-subject HDR floor takes precedence over either stored minimum. */
export function isoFloor(s: CameraState, minimum: number): number {
  return s.hdr === 'moving' ? Math.max(800, minimum) : minimum
}

export function manualIsoOptions(s: CameraState) {
  const min = isoFloor(s, s.manualIsoMin)
  return [0, ...MANUAL[s.isoStep].filter((value) => value >= min && value <= s.manualIsoMax)]
}

export function stillIsoOptions(s: CameraState, useMinimum: boolean): CameraOptions {
  const manual = manualLimits(s)
  const auto = autoLimits(s)
  const choices: CameraOptions = {
    manualIsoMin: manual.min,
    manualIsoMax: manual.max,
    autoIsoMin: auto.min,
    autoIsoMax: auto.max,
  }
  if (useMinimum) {
    choices.minShutter = MIN_SHUTTER
    if (!s.minShutter) choices.minShutterBias = AUTO_BIAS
  }
  return choices
}

// Each menu endpoint moves in whole stops, independently of the ISO dial.
// Keep the edited endpoint and move the opposite one if the two cross.
export function isoRange(min: number, max: number, choices: IsoLimits, changedMin: boolean) {
  min = nearestStep(choices.min, min)
  max = nearestStep(choices.max, max)
  if (min >= max) {
    if (changedMin) max = min * 2
    else min = max / 2
  }
  return { min, max }
}

export function isoSettings(s: CameraState, patch: Partial<CameraState>) {
  const manual = isoRange(
    s.manualIsoMin,
    s.manualIsoMax,
    manualLimits(s),
    patch.manualIsoMin !== undefined,
  )
  const auto = isoRange(s.autoIsoMin, s.autoIsoMax, autoLimits(s), patch.autoIsoMin !== undefined)
  const floor = isoFloor(s, manual.min)
  return {
    manualIsoMin: manual.min,
    manualIsoMax: manual.max,
    autoIsoMin: auto.min,
    autoIsoMax: auto.max,
    iso: s.iso ? Math.max(floor, Math.min(manual.max, nearestStep(MANUAL[s.isoStep], s.iso))) : 0,
    minShutter: s.minShutter ? nearestStep(SPEEDS, s.minShutter) : 0,
    minShutterBias: Math.max(-3, Math.min(3, Math.round(s.minShutterBias))),
  }
}
