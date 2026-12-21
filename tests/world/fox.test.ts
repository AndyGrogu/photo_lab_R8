import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'
import { Group, Texture } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { SCENES } from '../../src/world/catalog'
import { runningFox } from '../../src/world/sets/wildlife/fox'
import {
  foxApproach,
  foxPeriod,
  foxPosition,
  foxSpeed,
} from '../../src/world/sets/wildlife/fox-motion'

describe('Wildlife AF exercise', () => {
  it('crosses the same focus plane in opposite directions at the two straight passes', () => {
    const info = SCENES.wildlife
    for (const t of [0, foxPeriod / 2]) {
      const { x, z } = foxPosition(t)
      expect(x).toBe(0)
      expect(-z).toBe(info.subjectDistanceM)
      expect(foxSpeed(t)).toBeCloseTo(0.65)
    }
    expect(foxApproach(0)).toBeGreaterThan(2.9)
    expect(foxApproach(foxPeriod / 2)).toBeCloseTo(-foxApproach(0))
    expect(foxApproach(foxPeriod / 4)).toBeCloseTo(0)
    expect(foxSpeed(foxPeriod / 4)).toBeCloseTo(-info.speed)
  })

  it('keeps velocity continuous through turns and the loop boundary', () => {
    const dt = 0.0001
    let max = 0
    for (let i = -200; i <= 200; i++) {
      const t = (i * foxPeriod) / 200
      const before = foxPosition(t - dt)
      const after = foxPosition(t + dt)
      max = Math.max(
        max,
        Math.abs((after.x - before.x) / (2 * dt) - foxSpeed(t)),
        Math.abs((after.z - before.z) / (2 * dt) - foxApproach(t)),
        Math.abs(Math.hypot(foxSpeed(t), foxApproach(t)) - SCENES.wildlife.speed),
      )
    }
    expect(max).toBeLessThan(0.001)
  })

  it('matches the bundled skeleton throughout the stride and when seeking backward', async () => {
    // The renderer replaces the original atlas with a 3D coat. Skip only the
    // image decode, so the real skin weights, joint transforms and clip run in Node.
    const bytes = await readFile(new URL('../../public/sets/fox.glb', import.meta.url))
    const loader = new GLTFLoader().register(() => ({
      name: 'geometry-only',
      loadTexture: async () => new Texture(),
    }))
    const asset = await loader.parseAsync(Uint8Array.from(bytes).buffer, '')
    const group = new Group()
    const { setTime, subject, dispose } = runningFox(group, asset)
    const start = subject.clone()
    let maxY = 0,
      maxXZ = 0
    for (let i = 240; i >= -240; i--) {
      const t = (i * foxPeriod) / 240
      setTime(t)
      const target = foxPosition(t)
      maxY = Math.max(maxY, Math.abs(subject.y - target.y))
      maxXZ = Math.max(maxXZ, Math.hypot(subject.x - target.x, subject.z - target.z))
    }
    expect(maxXZ).toBeLessThan(0.0001)
    expect(maxY).toBeLessThan(0.005)
    expect(start.distanceTo(subject)).toBeLessThan(0.0001)
    const boundary = -foxPeriod / 48
    setTime(boundary - Number.EPSILON / 8)
    const before = subject.clone()
    setTime(boundary)
    expect(before.distanceTo(subject)).toBeLessThan(0.0001)
    dispose()
  })
})
