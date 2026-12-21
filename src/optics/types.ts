/**
 * Shared shapes for the simulation core.
 *
 * Nothing in `src/optics` may import three.js. Every quantity here is a plain number in a
 * documented unit, computed analytically, so grading is deterministic, identical on every GPU,
 * and testable without a renderer.
 */

export type LensId = 'standard' | 'tele' | 'rf85'

/** Distances are metres, focal lengths millimetres, times seconds, speeds metres per second. */
export interface CameraSettings {
  /** Exposure time in seconds. 1/250s is 0.004. */
  readonly shutterSeconds: number
  /** f-number. Smaller means a wider opening and more light. */
  readonly aperture: number
  /** Sensor sensitivity, ISO arithmetic scale. */
  readonly iso: number
  /** Optional for ideal thin-lens experiments. Mounted cameras always supply a lens. */
  readonly lens?: LensId
  readonly focalLengthMm: number
  /** Distance the lens is focused at, in metres. */
  readonly focusDistanceM: number
}

export interface SensorFormat {
  readonly name: string
  readonly widthMm: number
  readonly heightMm: number
  /**
   * The largest blur circle still accepted as "sharp" for this format, in millimetres. The
   * conventional full-frame figure, from a 0.2mm tolerance at 25cm viewing distance on an 8×10.
   */
  readonly circleOfConfusionMm: number
}

/**
 * Full-frame 35mm: the format photography texts are written against, so "50mm is normal" holds
 * and no crop-factor arithmetic intrudes on a beginner lesson.
 */
export const FULL_FRAME: SensorFormat = {
  name: 'Full-frame 35mm',
  widthMm: 36,
  heightMm: 24,
  circleOfConfusionMm: 0.029,
}
