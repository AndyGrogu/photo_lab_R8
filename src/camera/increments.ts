// At 1/3-stop precision Canon labels the slow exposures in decimal seconds.
const THIRD_EFCS = [
  30,
  25,
  20,
  15,
  13,
  10,
  8,
  6,
  5,
  4,
  3.2,
  2.5,
  2,
  1.6,
  1.3,
  1,
  0.8,
  0.6,
  0.5,
  0.4,
  0.3,
  ...[
    4, 5, 6, 8, 10, 13, 15, 20, 25, 30, 40, 50, 60, 80, 100, 125, 160, 200, 250, 320, 400, 500, 640,
    800, 1000, 1250, 1600, 2000, 2500, 3200, 4000,
  ].map((n) => 1 / n),
]
const HALF_EFCS = [
  30,
  20,
  15,
  10,
  8,
  6,
  4,
  3,
  2,
  1.5,
  1,
  0.7,
  0.5,
  0.3,
  ...[
    4, 6, 8, 10, 15, 20, 30, 45, 60, 90, 125, 180, 250, 350, 500, 750, 1000, 1500, 2000, 3000, 4000,
  ].map((n) => 1 / n),
]
export const EFCS = { third: THIRD_EFCS, half: HALF_EFCS }
export const ELECTRONIC = {
  third: [...THIRD_EFCS, 1 / 5000, 1 / 6400, 1 / 8000],
  half: [...HALF_EFCS, 1 / 6000, 1 / 8000],
}
// The last step is one complete stop, even at 1/2 or 1/3 EV.
export const FAST_ELECTRONIC = {
  third: [...ELECTRONIC.third, 1 / 16000],
  half: [...ELECTRONIC.half, 1 / 16000],
}
export const ISO_STEPS = [
  100, 125, 160, 200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600, 2000, 2500, 3200, 4000, 5000,
  6400, 8000, 10000, 12800, 16000, 20000, 25600, 32000, 40000, 51200, 64000, 80000, 102400,
]

/** Find the closest physical stop, comparing the geometric (not arithmetic) midpoint. */
export function nearestStep(values: readonly number[], target: number): number {
  let lo = 0
  let hi = values.length - 1
  const ascending = values[lo]! < values[hi]!
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    const below = target * target < values[mid]! * values[mid + 1]!
    if (below === ascending) hi = mid
    else lo = mid + 1
  }
  return values[lo]!
}
