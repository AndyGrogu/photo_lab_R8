import { describe, expect, it } from 'vitest'
import {
  actionLabel,
  assignDial,
  buttonAction,
  buttonChoices,
  CONTROL_BUTTONS,
  CONTROL_DIALS,
  DEFAULT_CONTROLS as factory,
  DIAL_ACTIONS,
  dialDirection,
  dialField,
  dialLabel,
  readControls,
  ringDirection,
  ringField,
  shootDial,
  writeControls,
  type ControlMaps,
} from '../../src/camera/controlMaps'

describe('C013 C.Fn3 assignments', () => {
  it('shows the two media in separate columns with valid factory functions and labels', () => {
    for (const m of ['still', 'movie'] as const)
      for (const key of CONTROL_BUTTONS) {
        const choices = buttonChoices(key, m)
        if (m === 'movie' && (key === 'half' || key === 'record')) {
          expect(choices).toHaveLength(0)
          continue
        }
        expect(choices).toContain(factory[m][key])
        expect(new Set(choices).size).toBe(choices.length)
        for (const lang of ['zh', 'en'] as const)
          expect(new Set(choices.map((id) => actionLabel(id, m, lang))).size).toBe(choices.length)
      }
    expect(buttonChoices('half', 'still')).toEqual(['afOn', 'meter', 'aeHalf'])
    expect(buttonChoices('afPoint', 'still')).not.toContain('dof')
    expect(buttonChoices('afOn', 'still')).toContain('dof')
    expect(buttonChoices('right', 'still')).toContain('directAF')
    expect(buttonChoices('set', 'still')).not.toContain('directAF')
    expect(buttonChoices('mfn', 'still')).not.toContain('movieTimer')
    expect(buttonChoices('mfn', 'movie')).toContain('movieTimer')
    expect(buttonChoices('mfn', 'movie')).not.toContain('drive')
    expect(buttonChoices('afOn', 'movie')).not.toContain('subject')
    expect(buttonChoices('set', 'movie')).not.toContain('record')
  })
  it('maps shooting controls without remapping the shutter engine or the touchscreen', () => {
    const controls: ControlMaps = {
      ...factory,
      still: { ...factory.still, half: 'meter', mfn: 'dof', set: 'iso', left: 'directAF' },
      movie: { ...factory.movie, mfn: 'movieTimer' },
    }
    expect(buttonAction(controls, 'half', false)).toBe('half')
    expect(buttonAction(controls, 'left', false)).toBe('left')
    expect(buttonAction(controls, 'set', false)).toBe('iso')
    expect(buttonAction(controls, 'q', false)).toBe('q')
    expect(buttonAction(controls, 'mfn', false)).toBe('dof')
    expect(buttonAction(controls, 'mfn', true)).toBe('movieTimer')
    expect(buttonAction(controls, 'up', true)).toBe('digitalZoom')
    expect(buttonAction(controls, 'right', true)).toBe('off')
    expect(buttonAction(controls, 'right', false)).toBe('eraseAll')
  })
  it('pairs the M exposure axes while keeping the shooting-dial swap separate', () => {
    const dials = assignDial(factory.dials, 'main', 'aperture')
    expect(dials).toMatchObject({ main: 'aperture', quick: 'shutterSeconds' })
    expect(assignDial(dials, 'quick', 'aperture')).toEqual(factory.dials)
    const map = { ...factory, dials, swapDials: true, reverseDials: true }
    expect(shootDial(map, 'main')).toBe('quick')
    expect(shootDial(map, 'quick')).toBe('main')
    expect(dialField(map, 'quick', 'M', 'aperture')).toBe('shutterSeconds')
    expect(dialField(map, 'quick', 'Av', 'compensation')).toBe('compensation')
    expect(dialDirection(map, 'quick', 'Av', 1)).toBe(1)
    expect(dialDirection(map, 'quick', 'M', 1)).toBe(-1)
    expect(dialDirection(map, 'main', 'Av', 1)).toBe(-1)
    expect(
      dialField(
        { ...map, dials: assignDial(dials, 'quick', 'iso') },
        'quick',
        'Av',
        'compensation',
      ),
    ).toBe('iso')
    expect(
      dialField({ ...map, dials: assignDial(dials, 'main', 'off') }, 'main', 'M', 'shutterSeconds'),
    ).toBeUndefined()
  })
  it('reverses the RF ring only for aperture and shutter speed', () => {
    for (const key of CONTROL_DIALS) {
      const choices = DIAL_ACTIONS[key]
      expect(choices).toContain(factory.dials[key])
      for (const lang of ['zh', 'en'] as const)
        expect(new Set(choices.map((id) => dialLabel(id, key, lang))).size).toBe(choices.length)
    }
    expect(DIAL_ACTIONS.main).toEqual(['shutterSeconds', 'aperture', 'off'])
    expect(DIAL_ACTIONS.quick).not.toContain('meter:compensation')
    for (const ring of DIAL_ACTIONS.ring) {
      const map = { ...factory, reverseRing: true, dials: { ...factory.dials, ring } }
      const field = ringField(ring)
      expect(ringDirection(map, 2)).toBe(
        field === 'shutterSeconds' || field === 'aperture' ? -2 : 2,
      )
    }
    expect(ringField('meter:afArea')).toBe('afArea')
    expect(ringField('off')).toBeUndefined()
  })
  it('round-trips free-practice assignments, rejecting corrupt or impossible mappings', () => {
    let data = ''
    const storage = {
      getItem: () => data,
      setItem: (_key: string, v: string) => {
        data = v
      },
    }
    expect(readControls(storage)).toEqual(factory)
    const map: ControlMaps = {
      ...factory,
      reverseRing: true,
      movie: { ...factory.movie, mfn: 'wb' },
    }
    writeControls(map, storage)
    expect(readControls(storage)).toEqual(map)
    data = '{broken'
    expect(readControls(storage)).toEqual(factory)
    data = JSON.stringify({ ...map, movie: { ...map.movie, mfn: 'dof' } })
    expect(readControls(storage)).toEqual(factory)
    data = JSON.stringify({ ...map, dials: { ...map.dials, main: 'iso' } })
    expect(readControls(storage)).toEqual(factory)
  })
})
