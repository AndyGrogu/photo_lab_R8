import { expect, describe, it } from 'vitest'
import { PerspectiveCamera, Vector3 } from 'three'
import { DEFAULT_MOVIE } from '../../src/camera'
import { computeFrame, freshFocus, preset, viewpoint } from '../../src/studio/frame'
import { MovieTake } from '../../src/studio/take'
import { SCENES } from '../../src/world/catalog'

const scene = SCENES.race
const start = computeFrame(
  new PerspectiveCamera(),
  preset(scene),
  scene,
  viewpoint(scene),
  new Vector3(0, 0.9, -22),
  0,
  freshFocus(),
  DEFAULT_MOVIE,
)
const end = {
  ...start,
  pose: { ...start.pose, yaw: 1 },
  time: 0.25,
  settings: { ...start.settings, focalLengthMm: 235, focusDistanceM: 12 },
}

describe('Film rendering cadence', () => {
  it.each([23.98, 25, 29.97, 50, 59.94])(
    'samples poses and scene times uniformly at %s fps',
    (fps) => {
      const take = new MovieTake(start, 3840, fps, 1200)
      take.stop(end, 2200)
      const captured = [...take.frames()]
      expect(take.count).toBe(Math.round(fps))
      expect(captured).toHaveLength(take.count)
      expect(take.duration).toBeCloseTo(1, 1)
      for (const [i, frame] of captured.entries()) {
        const time = i / fps
        expect(frame.time).toBeCloseTo(time * 0.25)
        expect(frame.pose.yaw).toBeCloseTo(time)
        expect(frame.settings.focalLengthMm).toBeCloseTo(135 + 100 * time)
        expect(frame.settings.focusDistanceM).toBeCloseTo(22 - 10 * time)
      }
    },
  )
  it.each([
    [100, 25, 4],
    [119.88, 29.97, 4],
    [150, 25, 6],
    [179.82, 29.97, 6],
  ] as const)('conforms %s fps recording to %s fps playback', (fps, playback, factor) => {
    const frame = { ...start, movie: { ...DEFAULT_MOVIE, resolution: 'FHD' as const, fps } }
    const take = new MovieTake(frame, 1920, playback, 0)
    take.stop({ ...end, time: 1 }, 1000)
    expect(take.count).toBe(Math.round(fps))
    expect(take.duration).toBeCloseTo(factor, 1)
    const frames = [...take.frames()]
    expect(frames[Math.round(fps / 2)]!.time).toBeCloseTo(0.5, 2)
    expect(frames.at(-1)!.time).toBeGreaterThan(0.98)
  })
  it.each([5, 10, 20] as const)(
    'miniature %sx shortens playback while covering the full scene',
    (miniatureSpeed) => {
      const frame = {
        ...start,
        state: { ...start.state, mode: 'Filter' as const },
        movie: { ...DEFAULT_MOVIE, movieFilter: 'miniature' as const, miniatureSpeed },
      }
      const take = new MovieTake(frame, 1280, 25, 0)
      take.stop({ ...end, time: miniatureSpeed * 2 }, miniatureSpeed * 2000)
      expect(take.duration).toBe(2)
      expect([...take.frames()][25]!.time).toBeCloseTo(miniatureSpeed)
    },
  )
  it('keeps a sudden scene reset as a cut and allows a one-frame clip', () => {
    const take = new MovieTake(end, 1920, 25, 0)
    take.sample(start, 500)
    take.stop(end, 1000)
    const frames = [...take.frames()]
    expect(frames[12]!.time).toBe(0.25)
    expect(frames[13]!.time).toBeLessThan(0.02)
    const short = new MovieTake(start, 1280, 25, 0)
    short.stop(start, 0)
    expect([...short.frames()]).toEqual([start])
  })
})
