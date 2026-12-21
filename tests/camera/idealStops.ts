// Exact powers of two for the upstream optical reciprocity tests.
// Displayed Canon settings are independently enumerated in src/camera.
export const APERTURES = Array.from({ length: 9 }, (_, i) => Math.SQRT2 ** (i + 1))
export const SHUTTER_SPEEDS = Array.from({ length: 13 }, (_, i) => 2 ** (i - 12))
