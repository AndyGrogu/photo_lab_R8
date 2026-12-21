import { describe, expect, it, vi } from 'vitest'
import { bulbDraft, bulbGuide, bulbInput, bulbTime } from '../../src/ui/camera/BulbTimer'

// The clock uses only the locale and number formatter from the shared UI.
vi.mock('../../src/studio/album', () => ({ readMedia: vi.fn() }))

type Draft = ReturnType<typeof bulbDraft>
type Key = Parameters<typeof bulbInput>[1]
function steps(initial: Draft, ...keys: (Key | [Key, number])[]) {
  let draft = initial
  for (const k of keys) {
    const next = typeof k === 'string' ? bulbInput(draft, k) : bulbInput(draft, k[0], k[1])
    if (typeof next === 'string') throw Error('Unexpected editor exit after ' + k)
    draft = next
  }
  return draft
}

describe('C013 Bulb timer', () => {
  it('requires Enable before INFO and supports confirming Disable without entering the clock', () => {
    const initial = bulbDraft(false, 1)
    expect(bulbInput(initial, 'info')).toEqual(initial)
    expect(bulbInput(initial, 'set')).toBe('save')
    expect(bulbInput(initial, 'menu')).toBe('exit')
    expect(steps(initial, 'right', 'info')).toMatchObject({ enabled: true, cursor: 'hours' })
    expect(steps(initial, 'quick', 'left')).toEqual(initial)
  })
  it('sets the 64-second ISO 100 lakeside exposure by field and dial for lesson 69', () => {
    const initial = bulbDraft(false, 1)
    const minutes = steps(initial, 'right', 'info', 'right', 'set', 'main', 'set')
    expect(minutes).toMatchObject({ cursor: 'minutes', beforeEdit: null, total: 61 })
    const result = steps(minutes, 'right', 'set', ['quick', 3], 'set', 'down')
    expect(bulbTime(result.total)).toBe('00:01:04')
    expect(result.cursor).toBe('ok')
    expect(bulbInput(result, 'set')).toBe('save')
    expect(initial).toEqual(bulbDraft(false, 1))
  })
  it('zeros minutes without carrying and sets the 16-second Auto ISO exposure for lesson 70', () => {
    const initial = bulbDraft(true, 64)
    const minutes = steps(initial, 'info', 'quick', 'q', ['main', -1], 'q')
    expect(bulbTime(minutes.total)).toBe('00:00:04')
    const result = steps(minutes, 'main', 'q', ['quick', 12], 'q', 'quick')
    expect(result.cursor).toBe('ok')
    expect(bulbTime(result.total)).toBe('00:00:16')
    expect(bulbInput(result, 'q')).toBe('save')
  })
  it('accepts tap, arrow and direct field changes on the same draft', () => {
    const initial = bulbDraft(true, 1)
    const result = steps(
      initial,
      'info',
      'hours',
      'up',
      'hours',
      'minutes',
      'up',
      'minutes',
      'seconds',
      'up',
      'up',
      'seconds',
    )
    expect(bulbTime(result.total)).toBe('01:01:03')
    expect(bulbInput(result, 'ok')).toBe('save')
    expect(bulbInput(result, 'cancel')).toEqual(initial)
  })
  it('cancels the active edit, the clock and the on/off change in separate steps', () => {
    const initial = bulbDraft(false, 64)
    const accepted = steps(initial, 'right', 'info', 'right', 'set', 'down', 'set')
    const editing = steps(accepted, 'set', 'up', 'up')
    expect(editing.total).toBe(124)
    expect(bulbInput(editing, 'menu')).toEqual(accepted)
    expect(bulbInput(accepted, 'menu')).toEqual(bulbDraft(true, 64))
    expect(bulbInput(bulbDraft(true, 64), 'menu')).toBe('exit')
  })
  it('blocks zero seconds until adjusted and enforces 99 hours, 59 minutes and 59 seconds', () => {
    expect(bulbTime(bulbDraft(true, 0.1).total)).toBe('00:00:01')
    const zero = steps(bulbDraft(true, 1), 'info', 'seconds', 'down', 'set', 'down')
    expect(zero.total).toBe(0)
    const repaired = steps(zero, 'set', 'up', 'set', 'down')
    expect(repaired.total).toBe(1)
    expect(bulbInput(repaired, 'set')).toBe('save')
    const max = steps(
      bulbDraft(true, 1),
      'info',
      'hours',
      ['main', 110],
      'minutes',
      ['quick', 70],
      'seconds',
      ['main', 80],
    )
    expect(bulbTime(max.total)).toBe('99:59:59')
    expect(max.total).toBe(359999)
  })
  it.each([
    [1, 64, 1, 3],
    [64, 16, -1, 12],
  ])(
    'guides every field from %i to %i seconds without applying a target',
    (initial, target, minutes, seconds) => {
      let current = bulbDraft(false, initial)
      const hint = () => bulbGuide(current, (zh) => zh, target)
      const follow = (key: Key, step = 1) => {
        expect(hint().highlight).toBe(key)
        current = steps(current, [key, step])
      }
      follow('right')
      expect(hint().hint).toContain(bulbTime(target))
      follow('info')
      for (const count of [minutes, seconds]) {
        follow('right')
        follow('set')
        for (let remaining = count; remaining !== 0; remaining -= Math.sign(remaining)) {
          expect(hint().hint).toContain(String(remaining))
          follow('main', Math.sign(remaining))
        }
        follow('set')
      }
      expect(current.total).toBe(target)
      follow('down')
      expect(hint().highlight).toBe('set')
      expect(bulbInput(current, 'set')).toBe('save')
    },
  )
  it('lets a learner save a different non-zero time and gives editable guidance in either language', () => {
    const en = (_: string, value: string) => value
    const other = steps(bulbDraft(true, 1), 'info', 'seconds', 'up', 'set', 'down')
    expect(bulbGuide(other, en, 64)).toMatchObject({
      highlight: 'up',
      hint: expect.stringContaining('00:01:04'),
    })
    expect(bulbInput(other, 'set')).toBe('save')
    expect(other.total).toBe(2)
    expect(bulbGuide(other, en).highlight).toBe('set')
    const seconds = steps(other, 'up')
    expect(bulbGuide(seconds, en, 64).highlight).toBe('left')
    const zero = steps(seconds, 'set', 'down', 'down', 'set', 'down')
    expect(bulbGuide(zero, en).hint).toContain('at least one second')
  })
})
