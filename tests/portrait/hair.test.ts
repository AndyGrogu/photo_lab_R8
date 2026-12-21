import { describe, expect, test } from 'vitest'
import { restingHair, trailingHair } from '../../src/portrait/rig/follow'
import { duration } from '../../src/portrait/rig/reaction'

describe('hair follows the pose rather than the display frame rate', () => {
  const idle = restingHair()
  const turn = (t: number, sign = 1) => trailingHair(idle, idle, 0.9 * sign, 0.25 * sign, t)
  test('trails the head, crosses once and settles without a jump', () => {
    expect(turn(0)).toEqual(idle)
    expect(turn(1 / 3).swing).toBeGreaterThan(0.4)
    expect(turn(2 / 3).swing).toBeLessThan(-0.35)
    expect(turn(1)).toEqual(idle)
    for (const t of [0.0001, 0.9999]) expect(Math.abs(turn(t).swing)).toBeLessThan(1e-7)
  })
  test('left and right follow the same arc and a restart uses the current deflection', () => {
    for (let i = 0; i <= 30; i++) {
      const t = i / 30,
        a = turn(t),
        b = turn(t, -1)
      expect(a.swing).toBeCloseTo(-b.swing, 10)
      expect(a.lift).toBeCloseTo(b.lift, 10)
      expect(trailingHair(a, idle, -0.6, -0.45, 0)).toEqual(a)
      expect(trailingHair(a, idle, -0.6, -0.45, 1)).toEqual(idle)
    }
  })
  test('the smile is seekable and comes to rest', () => {
    expect(restingHair(0)).toEqual(idle)
    expect(restingHair(1.65).lift).toBeGreaterThan(0.06)
    expect(restingHair(duration).lift).toBeLessThan(0.02)
    for (let i = 0; i < 100; i++) {
      const instant = (duration * i) / 100
      const m = restingHair(instant)
      expect(m).toEqual(restingHair(instant))
      expect(Math.abs(m.swing)).toBeLessThan(0.5)
      expect(m.lift).toBeLessThan(0.5)
    }
  })
})
