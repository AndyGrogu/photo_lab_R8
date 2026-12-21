import { apertures } from './lenses'
import type { CameraOptions, CameraState } from './types'

export const NEUTRAL_ASSIST = {
  assistBlur: 0,
  assistBrightness: 0,
  assistContrast: 0,
  assistSaturation: 0,
  assistAB: 0,
  assistGM: 0,
  assistMono: 'off',
} as const

const TONE_LEVELS = [-4, -3, -2, -1, 0, 1, 2, 3, 4]
const BRIGHTNESS = Array.from({ length: 13 }, (_, i) => (i - 6) / 3)
const BLUR_RF85 = [0, 1, 2, 3, 4, 5, 6, 7, 8]
const BLUR_STANDARD = [0, 1, 2, 3, 4, 5, 6, 7]
const BLUR_TELE_WIDE = [0, 3, 4, 5, 6, 7, 8]
const BLUR_TELE_LONG = [0, 4, 5, 6, 7, 8, 9]

// The camera hides unavailable blur positions for a slower lens. In training
// each available position is one full stop, starting at the actual maximum.
export function blurPositions(s: CameraState) {
  if (s.lens === 'rf85') return BLUR_RF85
  if (s.lens === 'standard') return BLUR_STANDARD
  const widest = apertures(s.lens, s.focalLengthMm)[0]!
  return widest <= 6.3 ? BLUR_TELE_WIDE : BLUR_TELE_LONG
}

export function assistAperture(s: CameraState) {
  const levels = blurPositions(s)
  return apertures(s.lens, s.focalLengthMm)[(s.assistBlur - levels[1]!) * 3]!
}

export function assistOptions(s: CameraState): CameraOptions {
  const options: CameraOptions = {
    assistBlur: blurPositions(s),
    assistBrightness: BRIGHTNESS,
    assistContrast: TONE_LEVELS,
    assistMono: ['off', 'bw', 'sepia', 'blue', 'purple', 'green'],
    assistKeep: [false, true],
  }
  if (s.assistMono === 'off') {
    options.assistSaturation = TONE_LEVELS
    options.assistAB = TONE_LEVELS
    options.assistGM = TONE_LEVELS
  }
  return options
}

export function adjustAssist(s: CameraState) {
  if (s.assistBlur) {
    const levels = blurPositions(s)
    s.assistBlur = Math.max(levels[1]!, Math.min(levels.at(-1)!, Math.round(s.assistBlur)))
  }
  s.assistBrightness = Math.max(-6, Math.min(6, Math.round(s.assistBrightness * 3))) / 3
  for (const k of ['assistContrast', 'assistSaturation', 'assistAB', 'assistGM'] as const) {
    s[k] = Math.max(-4, Math.min(4, Math.round(s[k])))
  }
}

/** The AE lock key in the Creative Assist screen resets effects but keeps the preference. */
export function resetAssist(s: CameraState): CameraState {
  return { ...s, ...NEUTRAL_ASSIST }
}

export function powerOffCamera(s: CameraState): CameraState {
  const retained = s.assistKeep ? s : resetAssist(s)
  return {
    ...retained,
    focusBracket: false,
    aeb: s.aebAutoCancel ? 0 : s.aeb,
    wbBracket: s.aebAutoCancel ? 0 : s.wbBracket,
  }
}

/** Call after a complete still has been saved, never on a preview or individual HDR source. */
export function afterStill(s: CameraState): CameraState {
  return s.hdr === 'range' && !s.hdrEach ? { ...s, hdr: 'off' } : s
}

/** Dynamic Range merges a standard, dark and bright frame. Moving Subjects uses one capture.
 * Estimate Auto from the scene's total brightness span, not its metered EV100.
 */
export function hdrOffsets(s: CameraState, sceneRangeEV = 12): number[] {
  if (s.hdr !== 'range') return [0]
  const n = s.hdrRange || (sceneRangeEV <= 10 ? 1 : sceneRangeEV >= 14 ? 3 : 2)
  return [0, -n, n]
}
