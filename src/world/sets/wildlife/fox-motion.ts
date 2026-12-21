// Two straight runs joined by tangent circular turns. Measuring from the
// nearest crossing makes the same equations valid on both halves of the 8,
// including negative shutter samples and frames visited out of sequence.
export const foxPeriod = 9.5
const speed = 3
const lateral = 0.65
const slope = Math.asin(lateral / speed)
const straight = foxPeriod / (4 + 2 * Math.tan(slope) * (Math.PI + 2 * slope))
const radius = speed * straight * Math.tan(slope)
const centre = (speed * straight) / Math.cos(slope)

function route(seconds: number) {
  const half = Math.round((seconds * 2) / foxPeriod)
  const t = seconds - (half * foxPeriod) / 2
  const direction = half % 2 === 0 ? 1 : -1
  const turn = Math.abs(t) - straight
  if (turn <= 0) {
    const vz = direction * speed * Math.cos(slope)
    return { x: lateral * t, z: -12 + t * vz, vx: lateral, vz }
  }
  const angle = slope - (turn * speed) / radius
  const sin = Math.sin(angle)
  const cos = Math.cos(angle)
  return {
    x: Math.sign(t) * radius * cos,
    z: -12 + direction * Math.sign(t) * (centre - radius * sin),
    vx: speed * sin,
    vz: direction * speed * cos,
  }
}

/** Positive towards camera right, in metres per second at the initial pose. */
export const foxSpeed = (seconds: number) => route(seconds).vx
/** Positive towards the initial camera, negative on the receding leg. */
export const foxApproach = (seconds: number) => route(seconds).vz

// Eighteen strides close the loop. The run begins with a suspended stride.
export function foxStride(seconds: number) {
  const phase = (seconds * 18) / foxPeriod + 9 / 24
  // At the end of a negative exposure sample rounding can produce exactly
  // one. Wrap it to key zero before interpolating between adjacent keys.
  return ((phase % 1) + 1) % 1
}

// Eye height above the trail in mm. Sample each of the 24 run keys and the
// midpoint after grounding the paws. The renderer uses the actual head bone.
const heights = [
  421, 432, 438, 446, 446, 446, 440, 434, 436, 437, 434, 430, 422, 415, 405, 398, 395, 388, 382,
  373, 364, 357, 354, 360, 350, 358, 347, 355, 340, 334, 323, 332, 340, 351, 363, 379, 380, 380,
  385, 388, 391, 392, 393, 397, 401, 406, 411, 416, 421,
]

/** Focus prediction for lessons that run without loading the skinned mesh. */
export function foxPosition(seconds: number) {
  const { x, z } = route(seconds)
  const key = foxStride(seconds) * (heights.length - 1)
  const i = Math.floor(key)
  const y = (heights[i]! + (heights[i + 1]! - heights[i]!) * (key - i)) / 1000
  return { x, y, z }
}
