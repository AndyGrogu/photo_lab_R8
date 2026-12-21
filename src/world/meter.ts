import { effectiveMetering, meterWeight, type CameraState } from '../camera'
import { projectionMm } from '../optics/rf85'
import type { SceneInfo } from './types'

export interface Reading {
  evaluative: number
  partial: number
  spot: number
  center: number
  span: number
}

// Sixteen linear scene samples per cell. The GPU returns a logarithmic
// encoding so deep shadows can be read without clipping bright highlights.
const weights = (aspect: number) =>
  Array.from({ length: 24 * 16 }, (_, index) => {
    const u = ((index % 24) + 0.5) / 24
    const v = (Math.floor(index / 24) + 0.5) / 16
    return {
      spot: meterWeight('spot', u, v, false, aspect),
      partial: meterWeight('partial', u, v, false, aspect),
      center: meterWeight('center', u, v, false, aspect),
    }
  })

let gridAspect = 1.5
let grid = weights(gridAspect)
export function decodeReading(pixels: Uint8Array, aspect = 1.5): Reading {
  if (gridAspect !== aspect) {
    gridAspect = aspect
    grid = weights(aspect)
  }
  let low = 255,
    high = 0,
    sum = 0,
    spots = 0,
    partial = 0,
    center = 0,
    sw = 0,
    pw = 0,
    cw = 0
  for (const [i, w] of grid.entries()) {
    const luminance = 2 ** ((pixels[i * 4]! * 20) / 255 - 14)
    low = Math.min(low, pixels[i * 4 + 1]!)
    high = Math.max(high, pixels[i * 4 + 2]!)
    sum += luminance
    spots += w.spot * luminance
    sw += w.spot
    partial += w.partial * luminance
    pw += w.partial
    center += w.center * luminance
    cw += w.center
  }
  const ev = (light: number) => Math.log2(light / 0.18)
  return {
    evaluative: ev(sum / grid.length),
    spot: ev(spots / sw),
    partial: ev(partial / pw),
    center: ev(center / cw),
    span: ((high - low) * 20) / 255,
  }
}

/** 24 × 16 reflected-light samples. The two calibrated metering exercises
 * retain the upstream scene contrast. A white field is two stops above grey.
 * For the backlit study, project the size of the shaded head and shoulders at the
 * current focal length. The spot stays centred even when the AF point moves.
 */
export function sceneMeter(
  state: CameraState,
  scene: SceneInfo,
  x = 0.5,
  y = 0.5,
  distance = scene.subjectDistanceM,
  reading?: Reading,
  aspect = 1.5,
  crop = 1,
): number {
  if (scene.id === 'snow-field') return scene.ev100 + 2
  const mode = effectiveMetering(state)
  if (scene.id !== 'backlit-portrait') {
    if (!reading) return scene.ev100
    // Evaluative AE uses the calibrated key light on the recognised subject.
    // As the subject leaves the frame, transition to a broad area reading.
    const outside = Math.max(0, -x, -y, x - 1, y - 1)
    const delta =
      mode === 'evaluative' ? reading.evaluative * Math.min(1, 4 * outside) : reading[mode]
    return scene.ev100 + delta
  }
  const scale = (projectionMm(state) * crop) / ((70 * Math.max(0.05, distance)) / 3)
  const verticalScale = (scale * aspect) / 1.5
  let luminance = 0
  let weight = 0
  for (let j = 0; j < 16; j++) {
    for (let i = 0; i < 24; i++) {
      const u = (i + 0.5) / 24
      const v = (j + 0.5) / 16
      const atSubject =
        ((u - x) / (0.145 * scale)) ** 2 + ((v - y) / (0.22 * verticalScale)) ** 2 <= 1 ||
        (Math.abs(u - x) < 0.24 * scale && v - y >= 0.16 * verticalScale)
      const w = meterWeight(mode, u, v, atSubject, aspect)
      weight += w
      luminance += (atSubject ? 1 : 16) * w
    }
  }
  return scene.ev100 + Math.log2(luminance / weight)
}
