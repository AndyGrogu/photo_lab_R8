import { describe, it, expect } from 'vitest'
import {
  DEFAULT_CAMERA,
  balanceGrid,
  balanceSeries,
  cameraOptions,
  updateCamera,
  resolveCamera,
  DEFAULT_MOVIE,
  updateMovieCamera,
  movieOptions,
  powerOffCamera,
  type CameraState,
} from '../../src/camera'
import { referenceTemperature } from '../../src/studio/render/neutral'
import { processSettings } from '../../src/studio/render/develop'

const still = (patch: Partial<CameraState>) =>
  updateCamera(DEFAULT_CAMERA, { mode: 'Av', ...patch })
describe('C013 white balance correction and bracketing', () => {
  it('uses a single standard colour or a set of BA or MG shifts', () => {
    expect(balanceSeries(still({ wbAB: 1, wbGM: -2 }))).toEqual([{ wbAB: 1, wbGM: -2 }])
    const ba = still({ wbAB: 1, wbBracket: 3 })
    expect(balanceSeries(ba).map((v) => v.wbAB)).toEqual([1, -2, 4])
    const mg = still({ wbGM: 2, wbBracket: -2 })
    expect(balanceSeries(mg).map((v) => v.wbGM)).toEqual([2, 0, 4])
    expect(balanceSeries(still({ wbBracket: -3, aebCount: 2 })).map((v) => v.wbGM)).toEqual([0, -3])
    expect(balanceSeries(still({ wbBracket: 1, aebCount: 5 })).map((v) => v.wbAB)).toEqual([
      0, -2, -1, 1, 2,
    ])
    expect(
      balanceSeries(still({ wbBracket: 1, aebCount: 7, aebOrder: '+0-' })).map((v) => v.wbAB),
    ).toEqual([3, 2, 1, 0, -1, -2, -3])
  })
  it.each([2, 3, 5, 7] as const)(
    'keeps all %i points inside the WB grid after changing count',
    (aebCount) => {
      for (const wbBracket of [-3, -1, 1, 3]) {
        const s = still({ wbBracket, aebCount, wbGM: -9, wbAB: 9, aebOrder: '-0+' })
        const points = balanceSeries(s)
        expect(points).toHaveLength(aebCount)
        expect(s).toMatchObject(balanceGrid(s))
        expect(points.every((p) => Math.abs(p.wbAB) <= 9 && Math.abs(p.wbGM) <= 9)).toBe(true)
        const offsets = points.map((p) => (wbBracket < 0 ? p.wbGM : p.wbAB))
        expect(offsets).toEqual([...offsets].sort((a, b) => a - b))
        expect(new Set(offsets).size).toBe(aebCount)
      }
    },
  )
  it('honours C.Fn bracket cancel on power down and keeps WB correction', () => {
    const s = still({ wbAB: 3, wbBracket: 2, aeb: 1, aebAutoCancel: true })
    expect(powerOffCamera(s)).toMatchObject({ wbAB: 3, wbBracket: 0, aeb: 0 })
    expect(powerOffCamera({ ...s, aebAutoCancel: false })).toMatchObject({
      wbAB: 3,
      wbBracket: 2,
      aeb: 1,
    })
  })
  it('restricts bracketing to supported stills and keeps the WB shift in movies', () => {
    const s = still({ wbBracket: 3, wbGM: 1 })
    expect(cameraOptions(s).wbBracket).toEqual([-3, -2, -1, 0, 1, 2, 3])
    expect(movieOptions(s, DEFAULT_MOVIE).wbBracket).toBeUndefined()
    expect(updateMovieCamera(s, {}, DEFAULT_MOVIE)).toMatchObject({ wbGM: 1, wbBracket: 0 })
    for (const state of [
      still({ mode: 'A+' }),
      still({ hdr: 'range' }),
      still({ focusBracket: true }),
      still({ shootFilter: 'oil' }),
    ]) {
      expect(cameraOptions(state).wbBracket).toBeUndefined()
      expect(updateCamera(state, { wbBracket: -2 }).wbBracket).toBe(0)
    }
  })
  it('changes channel gains in opposite directions at one exposure', () => {
    const s = resolveCamera(still({ wbBracket: 3 }), 10, 5400)
    const gains = balanceSeries(s).map((v) => processSettings({ ...s, ...v }, 5400))
    expect(gains[1]!.blue).toBeGreaterThan(gains[0]!.blue)
    expect(gains[2]!.red).toBeGreaterThan(gains[0]!.red)
    expect(new Set(gains.map((g) => g.green)).size).toBe(1)
    expect(s.wbAB).toBe(0)
  })
})

describe('Measuring a photographed neutral surface', () => {
  const image = (rgb: number[]) => ({
    data: Uint8ClampedArray.from([...rgb, 255]),
    width: 1,
    height: 1,
  })
  it.each([2850, 3500, 5000, 6500, 7800])(
    'recovers %i K from neutral pixels after white balance and picture style',
    (temperature) => {
      const s = resolveCamera(
        still({ style: 'neutral', wb: 'daylight', wbAB: 2, wbGM: -1 }),
        9,
        temperature,
      )
      const g = processSettings(s, temperature)
      const white = [0.18 * g.red, 0.18 * g.green, 0.18 * g.blue]
      const l = 0.2126 * white[0]! + 0.7152 * white[1]! + 0.0722 * white[2]!
      const rgb = white.map((v) => {
        const c = (l + (v - l) * g.saturation - 0.18) * g.contrast + 0.18
        return 255 * (1.055 * c ** (1 / 2.4) - 0.055)
      })
      expect(Math.abs(referenceTemperature(s, image(rgb))! - temperature)).toBeLessThan(
        0.02 * temperature,
      )
    },
  )
  it('does not invent a white balance reference from dark, clipped or monochrome data', () => {
    const s = resolveCamera(still({}), 8, 3500)
    expect(referenceTemperature(s, image([1, 0, 0]))).toBeNull()
    expect(referenceTemperature(s, image([255, 219, 174]))).toBeNull()
    expect(referenceTemperature({ ...s, style: 'monochrome' }, image([116, 116, 116]))).toBeNull()
  })
  it('a non-neutral reference casts the next shot in the opposite direction', () => {
    const s = resolveCamera(still({ wb: 'daylight' }), 9, 5200)
    const warm = referenceTemperature(s, image([160, 110, 90]))!
    const cool = referenceTemperature(s, image([90, 110, 160]))!
    expect(warm).toBeGreaterThanOrEqual(2000)
    expect(warm).toBeLessThan(s.wbKelvin)
    expect(cool).toBeGreaterThan(s.wbKelvin)
    expect(cool).toBeLessThanOrEqual(10000)
  })
})
