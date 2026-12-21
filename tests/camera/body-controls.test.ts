import { describe, expect, it } from 'vitest'
import {
  BACK_KEYS,
  BODY_LABELS,
  DIAL_MODES,
  TOP_KEYS,
  dragStep,
  powerAt,
} from '../../src/camera/controls'
import { MODES } from '../../src/camera'

describe('EOS R8 body drawing and gestures', () => {
  it('covers each physical control once and keeps touch Q in the upper-right LCD corner', () => {
    const controls = [...TOP_KEYS, ...BACK_KEYS].map(([key]) => key)
    expect(new Set(controls).size).toBe(controls.length)
    expect(new Set(controls)).toEqual(
      new Set(Object.keys(BODY_LABELS).filter((key) => key !== 'half' && key !== 'eraseAll')),
    )
    const [, x, y, width, height] = BACK_KEYS.find(([key]) => key === 'q')!
    expect(x).toBeGreaterThan(52.5 + 165 * 0.86)
    expect(y).toBeLessThan(105 + 110 * 0.2)
    expect(width).toBeLessThan(165 * 0.2)
    expect(height).toBeLessThan(110 * 0.25)
    for (const key of controls) {
      expect(BODY_LABELS[key].zh).toBeTruthy()
      expect(BODY_LABELS[key].en).toBeTruthy()
    }
  })

  it('follows all twelve engraved positions and the three power detents', () => {
    expect(new Set(DIAL_MODES)).toEqual(new Set(MODES))
    expect(DIAL_MODES).toHaveLength(12)
    expect(DIAL_MODES.slice(0, 7)).toEqual(['A+', 'Fv', 'P', 'Tv', 'Av', 'M', 'B'])
    for (const radius of [28, 40, 44])
      for (const [index, degrees] of [11, 35, 59].entries()) {
        const angle = (degrees * Math.PI) / 180
        expect(powerAt(319 + radius * Math.sin(angle), 178 - radius * Math.cos(angle))).toBe(
          index - 1,
        )
      }
  })

  it('retains a click dead zone, gives Shift finer control and maps cross keys to the drag direction', () => {
    expect(dragStep('main', 8, -2, false)).toBeUndefined()
    expect(dragStep('main', 15, 0, true)).toBeUndefined()
    expect(dragStep('main', 15, 0, false)).toMatchObject({ target: 'main', x: 11, direction: 1 })
    expect(dragStep('quick', 1, 30, true)).toMatchObject({ target: 'quick', y: 28, direction: -1 })
    expect(dragStep('mode', -21, 10, false)).toMatchObject({ target: 'mode', direction: -1 })
    expect(dragStep('mfn', 3, -18, false)).toMatchObject({ target: 'mfn', direction: 1 })
    expect(dragStep('set', 5, -20, false)?.target).toBe('up')
    expect(dragStep('up', -15, 1, false)?.target).toBe('left')
    expect(dragStep('down', 14, -2, false)?.target).toBe('right')
    expect(dragStep('left', 3, 15, false)?.target).toBe('down')
  })
})
