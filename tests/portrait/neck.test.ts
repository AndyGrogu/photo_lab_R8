import { Vector3 } from 'three'
import { expect, test, vi } from 'vitest'
import { waiting, type Pose } from '../../src/portrait/types'
import { portraitRig } from './portraitRig'

test.each([
  ['atelier', 'easy'],
  ['hutong-cafe', 'chair'],
  ['beidaihe', 'sand'],
  ['beidaihe', 'recline'],
] as const)('%s/%s keeps the skull on the neck throughout a large turn', (site, stance) => {
  const actor = portraitRig(site)
  const { head, neck } = actor.bones
  const mm = (x: number, y: number, z: number) => new Vector3(x, y, z).divideScalar(1680)
  const start: Pose = { ...waiting, stance, body: -55, face: 15, chin: 20, tilt: 8 }
  const end: Pose = { ...waiting, stance, body: 55, face: -15, chin: -19, tilt: -9 }
  actor.setPose(start)
  const clock = vi.spyOn(performance, 'now').mockReturnValue(1000)
  try {
    actor.setPose(end, true)
    const anchor = neck!.localToWorld(mm(0, 98, 21))
    const chin = actor.landmarks().chin
    const radius = chin.distanceTo(anchor)
    for (let i = 0; i <= 22; i++) {
      actor.advance(1000 + i * 25)
      const joint = neck!.localToWorld(mm(0, 98, 21))
      const skull = head!.localToWorld(mm(0, -29, -19))
      expect(joint.distanceTo(skull)).toBeLessThan(1e-7)
      expect(actor.landmarks().chin.distanceTo(joint)).toBeCloseTo(radius, 6)
    }
    expect(actor.landmarks().chin.distanceTo(chin)).toBeGreaterThan(0.04)
    expect(actor.moving).toBe(false)
  } finally {
    clock.mockRestore()
  }
})
