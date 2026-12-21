import { describe, expect, test } from 'vitest'
import { expressionWeights } from '../../src/portrait/rig/expression'
import { duration } from '../../src/portrait/rig/reaction'
import { phrases } from '../../src/portrait/direction/phrases'
import { locations, waiting, type Expression } from '../../src/portrait/types'

describe('Facial movement during a timed portrait', () => {
  test.each(locations)(
    '%s distinguishes each expression on the wheel and clears it for timed takes',
    (site) => {
      const expressions = Object.keys(phrases.expression) as Expression[]
      const weights = (expression: Expression) =>
        expressionWeights(site, { ...waiting, expression })
      const shapes = new Set(expressions.map((expression) => JSON.stringify(weights(expression))))
      expect(shapes.size).toBe(expressions.length)
      expect(weights('wink')).toMatchObject({ wink: 1, serene: 0 })
      expect(weights('bliss')).toMatchObject({ wink: 0, serene: 1 })
      for (const expression of expressions) {
        expect(expressionWeights(site, { ...waiting, expression, moment: 0 })).toEqual(
          expressionWeights(site, waiting),
        )
      }
    },
  )
  test.each(locations)('%s restores the neutral face and replays the same instant', (site) => {
    const neutral = expressionWeights(site, waiting)
    const smile = expressionWeights(site, { ...waiting, expression: 'smile' })
    const laugh = expressionWeights(site, { ...waiting, expression: 'laugh' })
    const pose = (t: number) =>
      expressionWeights(site, {
        ...waiting,
        expression: 'serene',
        moment: t * duration,
      })

    expect(Object.values(neutral).every((value) => value === 0)).toBe(true)
    expect(pose(0)).toEqual(neutral)
    expect(pose(0.2).smile).toBeGreaterThan(0)
    expect(pose(0.2).smile).toBeLessThan(smile.smile)
    expect(pose(0.5)).toEqual(laugh)
    expect(pose(0.8).smile).toBeGreaterThan(0)
    expect(pose(1)).toEqual(neutral)
    // The expression held before the timing prompt cannot leave the eyes
    // closed or the brows raised in the saved photograph.
    expect(pose(0.42)).toEqual(
      expressionWeights(site, { ...waiting, expression: 'curious', moment: 0.42 * duration }),
    )
    expect(expressionWeights(site, { ...waiting, expression: 'serene' }).serene).toBe(1)

    for (let frame = 0; frame <= 120; frame++) {
      const { smile: grin, laugh: open } = pose(frame / 120)
      expect(Math.min(grin, open)).toBeGreaterThanOrEqual(0)
      expect(grin / smile.smile + open / laugh.laugh).toBeLessThanOrEqual(1.000001)
    }
  })
})
