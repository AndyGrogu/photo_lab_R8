import { MathUtils } from 'three'
import type { Point } from '../courses/types'

// C013: 1-point AF with the cross keys. Count selectable centres on each
// axis, including both end stops. Manual coverage is about 90% x 100%.
// The point is expressed on the displayed frame, even with a rotated body.
export function steppedPoint(
  point: Point,
  dx: number,
  dy: number,
  movie: boolean,
  portrait: boolean,
): Point {
  const across = 83,
    down = movie ? 49 : 59
  function advance(at: number, step: number, count: number, span: number) {
    const limit = (count - 1) / 2
    const index = Math.round(((at - 0.5) * count) / span)
    return 0.5 + (MathUtils.clamp(index + step, -limit, limit) * span) / count
  }
  return portrait
    ? { x: advance(point.x, dx, down, 1), y: advance(point.y, dy, across, 0.9) }
    : { x: advance(point.x, dx, across, 0.9), y: advance(point.y, dy, down, 1) }
}
