import { circleOfConfusionMm } from '../optics/optics'
import { FULL_FRAME, type CameraSettings } from '../optics/types'
import type { ResolvedCamera } from './index'

export const PEAK_COLORS = {
  red: 0xff2d17,
  yellow: 0xffee00,
  blue: 0x2678ff,
}
export interface FocusAids {
  peaking: boolean
  high: boolean
  color: keyof typeof PEAK_COLORS
  guide: boolean
}
export const DEFAULT_AIDS: FocusAids = {
  peaking: false,
  high: true,
  color: 'red',
  guide: false,
}
export type Peaking = false | Pick<FocusAids, 'high' | 'color'>

export function readFocusAids(raw: string | null): FocusAids {
  if (!raw) return DEFAULT_AIDS
  try {
    const { peaking, high, guide, color } = JSON.parse(raw)
    if (
      [peaking, high, guide].every((value) => typeof value === 'boolean') &&
      (color === 'red' || color === 'yellow' || color === 'blue')
    )
      return { peaking, high, guide, color }
  } catch {
    return DEFAULT_AIDS
  }
  return DEFAULT_AIDS
}

export type GuideState = 'near' | 'far' | 'focused' | 'unknown'

// C013 shows paired wedges above the centre mark for infinity and below
// it for near. The optical error is our teaching model, not Canon AF data.
export function readGuide(
  s: Pick<ResolvedCamera, 'focusDistanceM' | 'focalLengthMm' | 'aperture' | 'minFocusM'> &
    Pick<CameraSettings, 'lens'>,
  depthM: number | null,
): { direction: GuideState; angle: number } {
  if (depthM === null || depthM < s.minFocusM) return { direction: 'unknown', angle: 55 }
  const blur = circleOfConfusionMm(s.focalLengthMm, s.aperture, s.focusDistanceM, depthM, s.lens)
  const error = blur / (FULL_FRAME.circleOfConfusionMm / 2)
  if (error <= 1) return { direction: 'focused', angle: 0 }
  return {
    direction: s.focusDistanceM < depthM ? 'far' : 'near',
    angle: Math.min(64, 9 + Math.log2(error) * 12),
  }
}
