import { describe, it, expect } from 'vitest'
import { PerspectiveCamera, Scene, Vector3 } from 'three'
import { SCENES } from '../../src/world/catalog'
import { lookouts, vistas } from '../../src/world/lookouts'
import { computeFrame, freshFocus, inside, preset, viewpoint } from '../../src/studio/frame'
import { flyBy, gust } from '../../src/world/sets/air'
import { meadowElk } from '../../src/world/sets/wildlife/elk'
import { lessons, scoreLesson } from '../../src/courses'

const locations = Object.values(SCENES).filter((s) => s.theme === 'landscape')
describe('Landscape viewpoints', () => {
  it('provides a complete, bounded set of views for every destination', () => {
    expect(Object.keys(lookouts).sort()).toEqual(locations.map((s) => s.id).sort())
    expect(vistas(SCENES.flower)).toEqual([])
    for (const info of locations) {
      const spot = lookouts[info.id]!
      const views = vistas(info)
      expect(views[0]!.mm).toBe(info.focalLengthMm)
      expect(views[0]!.elevation).toBe(info.pitch)
      expect(views.some((v) => Math.abs(v.bearing - 180) <= 20)).toBe(true)
      expect(new Set(views.map((v) => v.bearing)).size).toBe(4)
      for (const v of views) {
        expect(Math.abs(v.x ?? 0)).toBeLessThanOrEqual(spot.halfWidth)
        expect(v.z ?? 0).toBeGreaterThanOrEqual(spot.front)
        expect(v.z ?? 0).toBeLessThanOrEqual(spot.back)
        const h = info.height + (v.lift ?? 0) - spot.floor
        expect(h).toBeGreaterThanOrEqual(0.65)
        expect(h).toBeLessThanOrEqual(2.65)
      }
      if (spot.moment) expect(views[spot.moment.index]).toBeDefined()
    }
  })
  for (const info of locations) {
    it(
      info.id + ' keeps positive depth through a full turn, independently of lesson scoring',
      () => {
        const camera = new PerspectiveCamera(),
          start = viewpoint(info)
        const { x, y, z } = viewpoint(info, 0)
        const subject = new Vector3(x, y, z)
        const state = preset(info, { mode: 'Av', af: 'oneShot', afArea: 'whole', subject: 'auto' })
        const focus = freshFocus()
        for (let deg = 0; deg <= 360; deg += 15) {
          const pose = { ...start, yaw: (-deg * Math.PI) / 180 }
          const f = computeFrame(camera, state, info, pose, subject, 0, focus, null)
          expect(f.subjectDistanceM).toBeGreaterThan(0)
          expect(f.settings.focusDistanceM).toBeGreaterThan(0)
          if (deg === 180) {
            expect(inside(f)).toBe(false)
            expect(f.targetIndex).toBeNull()
            const rear = computeFrame(
              camera,
              state,
              info,
              pose,
              subject,
              0,
              { ...focus, depth: 3.77 },
              null,
            )
            expect(rear.settings.focusDistanceM).toBeCloseTo(3.77)
            expect(rear.subjectDistanceM).toBeCloseTo(3.77)
            expect(
              scoreLesson(
                lessons.find((l) => l.scene === info.id)!,
                rear,
              ).passed,
            ).toBe(false)
            const held = computeFrame(
              camera,
              state,
              info,
              pose,
              subject,
              0,
              { ...focus, depth: 3.77, lock: 10 },
              null,
            )
            expect(held.settings.focusDistanceM).toBe(10)
          }
          if (deg === 360) expect(f.settings.focusDistanceM).toBeCloseTo(info.subjectDistanceM)
        }
      },
    )
  }
})

describe('Wildlife and gusts', () => {
  const info = SCENES.tiantan
  const camera = new PerspectiveCamera(),
    pose = { ...viewpoint(info), pitch: 0 }
  const subject = new Vector3(0, info.height, -64)
  const animals = [new Vector3(0.2, info.height, -10), new Vector3(2, info.height, -12)]
  const state = preset(info, { mode: 'Av', af: 'servo', afArea: 'whole', subject: 'animals' })
  it('tracks the individual in Servo and leaves landmark framing intact', () => {
    const first = computeFrame(camera, state, info, pose, subject, 0, freshFocus(), null, {
      animals,
    })
    expect(first.targetIndex).toBe(1)
    expect(first.settings.focusDistanceM).toBeCloseTo(10)
    const next = [new Vector3(-2, info.height, -11), new Vector3(0, info.height, -8)]
    const held = computeFrame(
      camera,
      state,
      info,
      pose,
      subject,
      0.3,
      { ...freshFocus(), tracking: 1 },
      null,
      { animals: next },
    )
    expect(held.targetIndex).toBe(1)
    expect(held.settings.focusDistanceM).toBeCloseTo(11)
    expect(held.afPoint.x).toBeLessThan(0.4)
    expect(held.x).toBe(0.5)
    expect(held.subjectDistanceM).toBe(64)
    const main = computeFrame(
      camera,
      { ...state, subject: 'auto' },
      info,
      pose,
      subject,
      0.3,
      freshFocus(),
      null,
      { animals: next },
    )
    expect(main.settings.focusDistanceM).toBe(64)
  })
  it('respects an explicit point and never refocuses MF for passing wildlife', () => {
    const manual = computeFrame(
      camera,
      { ...state, af: 'mf', focusDistanceM: 3.51 },
      info,
      pose,
      subject,
      0,
      freshFocus(),
      null,
      { animals },
    )
    expect(manual.settings.focusDistanceM).toBe(3.51)
    const point = computeFrame(
      camera,
      state,
      info,
      pose,
      subject,
      0,
      { ...freshFocus(), point: { x: 0.19, y: 0.84 }, depth: 5 },
      null,
      { animals },
    )
    expect(point.settings.focusDistanceM).toBe(5)
    const behind = computeFrame(camera, state, info, pose, subject, 0, freshFocus(), null, {
      animals: [new Vector3(0, 0, 6)],
    })
    expect(behind.targetIndex).toBe(0)
  })
  it('replays a frame after either backward or forward exposure samples', () => {
    const scene = new Scene()
    const flock = flyBy(
      scene,
      'swift',
      [
        [-5, 2, -6],
        [0, 3, -5],
        [5, 4, -6],
        [1, 6, -19],
      ],
      8,
      2,
    )
    const elk = meadowElk(scene, () => 0)
    function sample(t: number) {
      flock.setTime(t)
      elk.setTime(t)
      return [...flock.animals.map((p) => p.toArray()), elk.face.toArray(), gust(t)]
    }
    const before = sample(12)
    sample(-0.27)
    sample(119)
    expect(sample(12)).toEqual(before)
    expect(sample(9)).not.toEqual(before)
    expect(gust(0)).toBe(0)
    expect(gust(5)).toBeGreaterThan(0.25)
    expect(gust(12)).toBe(0)
  })
})
