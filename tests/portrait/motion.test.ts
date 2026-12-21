import { afterEach, describe, expect, test, vi } from 'vitest'
import { Euler, Group, MathUtils, PerspectiveCamera, Vector3 } from 'three'
import { alternatives } from '../../src/portrait/direction/alternatives'
import { cuePose } from '../../src/portrait/direction/coaching'
import { attachGrip } from '../../src/portrait/rig/grasp'
import { duration, smileAt } from '../../src/portrait/rig/reaction'
import { stories } from '../../src/portrait/stories'
import { locations, waiting, type Pose } from '../../src/portrait/types'
import { Studio } from '../../src/studio/Studio'
import { portraitRig } from './portraitRig'

// Substitute the GPU only. Studio still measures the moving eye and stores
// a real frame, and the rig uses the production skeleton read from each GLB.
vi.mock('../../src/studio/sensor', () => ({
  Sensor: class {
    camera = new PerspectiveCamera()
    actor = portraitRig('beidaihe')
    eyes = [this.actor.eyes]
    stagePortrait() {
      return 0
    }
    load() {
      return true
    }
    subject() {
      return this.actor.subject
    }
    poseActor(pose: Pose, animate = false) {
      this.actor.setPose(pose, animate)
    }
    advancePose(now: number) {
      return this.actor.advance(now)
    }
    capture(frame: Studio['frame'], width: number, height: number) {
      return { frame, width, height }
    }
    dispose() {}
  },
}))

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('Portrait movement', () => {
  test.each(locations)('the supporting hip rises and the unloaded knee bends in %s', (site) => {
    const actor = portraitRig(site)
    const at = (name: string) => actor.bones[name]!.getWorldPosition(new Vector3())
    for (const side of ['L', 'R'] as const) {
      const other = side === 'L' ? 'R' : 'L'
      actor.setPose({ ...waiting, stance: side === 'L' ? 'weightL' : 'weightR' })
      expect(at('thigh' + side).y).toBeGreaterThan(at('thigh' + other).y)
      expect(at('upper' + side).y).toBeLessThan(at('upper' + other).y)
      const bend = (s: string) =>
        at('shin' + s)
          .sub(at('thigh' + s))
          .angleTo(at('foot' + s).sub(at('shin' + s)))
      expect(bend(other) - bend(side)).toBeGreaterThan(MathUtils.degToRad(10))
    }
  })

  test.each(locations)(
    'the palm follows the forearm and a loaded foot stays planted in %s',
    (site) => {
      const actor = portraitRig(site)
      const at = (name: string) => actor.bones[name]!.getWorldPosition(new Vector3())
      for (const [i, { pose }] of stories[site].looks.entries()) {
        for (const sample of [pose, { ...pose, ...alternatives[site][i]!.pose }]) {
          actor.setPose(sample)
          for (const s of ['L', 'R']) {
            const wrist = at('hand' + s)
            const incoming = wrist.clone().sub(at('forearm' + s))
            const palm = at('digit31' + s).sub(wrist)
            const beachSeat = sample.stance === 'sand' || sample.stance === 'recline'
            const angle = MathUtils.radToDeg(incoming.angleTo(palm))
            if (beachSeat && s === 'R') {
              expect(angle).toBeGreaterThan(50)
              expect(angle).toBeLessThan(73)
              expect(wrist.y).toBeCloseTo(0.025, 3)
              expect(Math.abs(palm.y)).toBeLessThan(0.005)
            } else if (beachSeat && sample.hands === 'rest') {
              // A hand can lie flat on the knee while kinking sideways.
              const across = at('digit21L').sub(at('digit51L')).projectOnPlane(palm).normalize()
              expect(Math.abs(incoming.normalize().dot(across))).toBeLessThan(
                Math.sin(MathUtils.degToRad(13)),
              )
              expect(angle).toBeLessThan(30)
            } else expect(angle).toBeLessThan(42)
            if (beachSeat) {
              // Measure relative to the shin, not to the camera. Turnout
              // should come from the whole leg, not a twisted ankle.
              const ankle = new Euler().setFromQuaternion(
                actor.bones['foot' + s]!.quaternion,
                'YXZ',
              )
              expect(Math.abs(ankle.x)).toBeLessThan(MathUtils.degToRad(35))
              expect(Math.hypot(ankle.y, ankle.z)).toBeLessThan(MathUtils.degToRad(16))
            }
          }
          const sole = Math.min(...actor.landmarks().feet.map((p) => p.y))
          expect(Math.abs(sole)).toBeLessThan(0.0015)
        }
      }
    },
  )

  test('giving the next cue keeps the supporting shoe down and the knees apart', () => {
    vi.spyOn(performance, 'now').mockReturnValue(0)
    for (const site of locations) {
      const actor = portraitRig(site)
      const at = (name: string) => actor.bones[name]!.getWorldPosition(new Vector3())
      for (const { pose } of stories[site].looks) {
        actor.setPose(cuePose(pose, 0))
        actor.setPose(cuePose(pose, 1), true)
        for (let ms = 0; ms <= 550; ms += 25) {
          actor.advance(ms)
          const { feet } = actor.landmarks()
          expect(Math.abs(Math.min(...feet.map((f) => f.y)))).toBeLessThan(0.0015)
          expect(feet[0]!.distanceTo(feet[1]!)).toBeGreaterThan(0.1)
          expect(at('shinL').distanceTo(at('shinR'))).toBeGreaterThan(0.1)
        }
      }
    }
  })

  test('a raised hand traces the turning temple', () => {
    vi.spyOn(performance, 'now').mockReturnValue(0)
    for (const site of locations) {
      const actor = portraitRig(site)
      for (const { pose } of stories[site].looks) {
        const tea = site === 'beidaihe' && pose.hands === 'hold'
        if (!tea && pose.hands !== 'hairL' && pose.hands !== 'hairR') continue
        const side = tea || pose.hands === 'hairL' ? 'L' : 'R'
        actor.setPose(cuePose(pose, 2))
        actor.setPose(cuePose(pose, 3), true)
        const tip = actor.bones['digit33' + side]!
        for (let ms = 0; ms <= 550; ms += 20) {
          actor.advance(ms)
          const point = actor.bones.head!.worldToLocal(tip.getWorldPosition(new Vector3()))
          // Distances in metres in the one-metre bind skeleton.
          if (tea) {
            expect(Math.abs(point.y)).toBeLessThan(0.015)
            expect(point.z).toBeGreaterThan(0.03)
            expect(point.z).toBeLessThan(0.05)
          }
          const gap = point.x * (side === 'L' ? 1 : -1)
          expect(gap).toBeGreaterThan(0.056)
          expect(gap).toBeLessThan(0.086)
        }
      }
    }
  })

  test('the two V signs frame the eyes as the head tilts and turns', () => {
    const actor = portraitRig('yuyuantan')
    const at = (name: string) =>
      actor.bones.head!.worldToLocal(actor.bones[name]!.getWorldPosition(new Vector3()))
    for (const face of [-15, 0, 15]) {
      actor.setPose({ ...waiting, hands: 'doubleV', expression: 'spark', face, tilt: -7, chin: -3 })
      for (const side of ['L', 'R']) {
        const wrist = at('hand' + side)
        const index = at('digit23' + side)
        const middle = at('digit33' + side)
        const folded = at('digit43' + side)
        const eye = at('eye' + side)
        const outward = side === 'L' ? 1 : -1
        for (const tip of [index, middle]) {
          expect((tip.x - eye.x) * outward).toBeGreaterThan(0)
          expect(tip.distanceTo(wrist)).toBeGreaterThan(folded.distanceTo(wrist))
        }
        expect(index.distanceTo(middle)).toBeGreaterThan(0.018)
      }
    }
  })

  test('the upper hand clears the other fingers as the hands meet and separate', () => {
    vi.spyOn(performance, 'now').mockReturnValue(0)
    for (const site of locations) {
      const actor = portraitRig(site)
      const points = (side: string) =>
        Object.values(actor.bones)
          .filter((b) => b.name.startsWith('digit') && b.name.endsWith(side))
          .map((b) => b.getWorldPosition(new Vector3()))
      for (const { pose } of stories[site].looks) {
        if (pose.hands !== 'loose' && pose.hands !== 'fold') continue
        actor.setPose(cuePose(pose, 1))
        actor.setPose(cuePose(pose, 2), true)
        for (let ms = 0; ms <= 550; ms += 10) {
          actor.advance(ms)
          const left = points('L')
          const right = points('R')
          // Two fingertip radii. Mesh intersections are checked by scripts/cast/check.py.
          const closest = Math.min(...left.flatMap((l) => right.map((r) => l.distanceTo(r))))
          expect(closest, site + ' ' + pose.hands + ' ' + ms).toBeGreaterThan(0.016)
        }
      }
    }
  })

  test('the planted palm carries the torso through a nod and an interrupted gesture', () => {
    const actor = portraitRig('beidaihe')
    const now = vi.spyOn(performance, 'now')
    for (const { pose: start } of stories.beidaihe.looks.slice(0, 2)) {
      now.mockReturnValue(0)
      actor.setPose(start)
      const at = (name: string) => actor.bones[name]!.getWorldPosition(new Vector3())
      const wrist = at('handR'),
        knuckle = at('digit31R')
      const planted = () => {
        expect(at('handR').distanceTo(wrist)).toBeLessThan(0.0001)
        expect(at('digit31R').distanceTo(knuckle)).toBeLessThan(0.0001)
        expect(Math.max(...actor.landmarks().feet.map((f) => Math.abs(f.y)))).toBeLessThan(0.0015)
      }
      for (const step of [0, 1, 2, 3]) {
        actor.setPose(cuePose(start, step))
        planted()
      }
      for (const turn of [-70, 0, 70]) {
        const face = start.body + turn
        for (const moment of [0, 1.19, 1.85, 2.25, 2.9]) {
          actor.setPose({ ...start, face, moment })
          planted()
        }
      }
      actor.setPose({ ...start, hands: 'hairL', face: start.body + 45 }, true)
      for (let t = 0; t <= 225; t += 25) {
        actor.advance(t)
        planted()
      }
      now.mockReturnValue(225)
      actor.setPose(
        { ...start, hands: 'palmL', face: start.body - 35, expression: 'curious' },
        true,
      )
      for (let t = 225; t <= 775; t += 25) {
        actor.advance(t)
        planted()
      }
    }
  })

  test('a seated turn unloads each shoe separately without moving the hips off the chair', () => {
    const time = vi.spyOn(performance, 'now')
    for (const site of ['hutong-cafe', 'book-aisle', 'atelier'] as const) {
      time.mockReturnValue(0)
      const actor = portraitRig(site)
      const start: Pose = { ...waiting, stance: 'chair', hands: 'rest' }
      actor.setPose(waiting)
      actor.setPose(start, true)
      expect(actor.moving).toBe(false)
      const y = actor.landmarks().hips.y
      expect(y).toBeCloseTo(0.538, 3)
      actor.setPose({ ...start, body: -39, face: -28 }, true)
      const highest = [0, 0]
      for (let t = 0; t <= 550; t += 25) {
        actor.advance(t)
        const { hips, feet } = actor.landmarks()
        expect(hips.y).toBeCloseTo(y, 5)
        expect(Math.abs(Math.min(...feet.map((f) => f.y)))).toBeLessThan(0.0015)
        feet.forEach((f, i) => (highest[i] = Math.max(highest[i]!, f.y)))
      }
      expect(Math.min(...highest)).toBeGreaterThan(0.003)
      expect(Math.max(...highest)).toBeLessThan(0.01)
      // Reversing halfway through a step settles the raised shoe first.
      actor.setPose(start, true)
      actor.advance(125)
      const before = actor.landmarks().feet
      time.mockReturnValue(125)
      actor.setPose({ ...start, body: -52, face: -25 }, true)
      actor
        .landmarks()
        .feet.forEach((f, i) => expect(f.distanceTo(before[i]!)).toBeLessThan(0.0001))
      for (let t = 125; t <= 675; t += 25) {
        actor.advance(t)
        const { feet } = actor.landmarks()
        expect(Math.abs(Math.min(...feet.map((f) => f.y)))).toBeLessThan(0.0015)
      }
      actor.setPose(waiting, true)
      expect(actor.moving).toBe(false)
    }
  })

  test.each(locations)('a prop stays in the same fingers across a stance change in %s', (site) => {
    vi.spyOn(performance, 'now').mockReturnValue(0)
    const actor = portraitRig(site),
      prop = new Group()
    attachGrip(prop, actor.bones, site)
    try {
      actor.setPose(waiting)
      actor.setPose({ ...waiting, hands: 'hold' }, true)
      expect(actor.moving).toBe(false)
      expect(prop.getWorldScale(new Vector3()).distanceTo(new Vector3(1, 1, 1))).toBeLessThan(1e-6)
      const tip = (digit: string) =>
        prop.worldToLocal(actor.bones[digit]!.getWorldPosition(new Vector3()))
      const thumb = tip('digit13R'),
        index = tip('digit23R')
      actor.setPose({ ...waiting, hands: 'hold', stance: 'stepR', body: 42, face: 17 }, true)
      expect(actor.moving).toBe(true)
      for (let t = 0; t <= 550; t += 25) {
        actor.advance(t)
        expect(tip('digit13R').distanceTo(thumb)).toBeLessThan(1e-6)
        expect(tip('digit23R').distanceTo(index)).toBeLessThan(1e-6)
      }
      actor.setPose(waiting, true)
      expect(actor.moving).toBe(false)
    } finally {
      prop.removeFromParent()
    }
  })

  test('a change of hands leaves crossed ankles alone', () => {
    const actor = portraitRig('gallery-798')
    const pose = stories['gallery-798'].looks[0].pose
    vi.spyOn(performance, 'now').mockReturnValue(0)
    actor.setPose({ ...pose, stance: 'cross', hands: 'loose' })
    const start = actor.landmarks().feet
    actor.setPose({ ...pose, stance: 'cross', hands: 'elbow' }, true)
    for (let ms = 0; ms <= 550; ms += 25) {
      actor.advance(ms)
      actor.landmarks().feet.forEach((p, i) => expect(p.distanceTo(start[i]!)).toBeLessThan(1e-6))
    }
  })

  test('the hand cups the elbow across the four outfits during a laugh', () => {
    for (const site of ['gallery-798', 'atelier', 'hutong-cafe', 'summer-palace'] as const) {
      const actor = portraitRig(site)
      const pose = stories[site].looks.find((look) => look.pose.hands === 'elbow')?.pose ?? {
        ...waiting,
        hands: 'elbow' as const,
      }
      for (const moment of [0, 1.2, 1.85, 2.25, 2.9, duration]) {
        actor.setPose({ ...pose, moment })
        const palm = actor.bones.digit32L!.getWorldPosition(new Vector3())
        const elbow = actor.bones.forearmR!.getWorldPosition(new Vector3())
        expect(palm.y).toBeLessThan(elbow.y)
        // The joint centres should be one clothed forearm radius apart.
        expect(palm.distanceTo(elbow)).toBeGreaterThan(0.035)
        expect(palm.distanceTo(elbow)).toBeLessThan(0.06)
      }
    }
  })

  test('skipping preview frames does not change a turn or the landing', () => {
    const actor = portraitRig('sunset-court')
    vi.spyOn(performance, 'now').mockReturnValue(0)
    const sample = (times: number[]) => {
      actor.setPose(stories['sunset-court'].looks[0].pose)
      actor.setPose(stories['sunset-court'].looks[2].pose, true)
      for (const ms of times) actor.advance(ms)
      const { feet, hips, hands, chin } = actor.landmarks()
      return [hips, chin, ...feet, ...hands]
    }
    const sparse = sample([310])
    const smooth = sample(Array.from({ length: 32 }, (_, i) => i * 10))
    smooth.forEach((point, i) => expect(point.distanceTo(sparse[i]!)).toBeLessThan(1e-6))
    actor.advance(550)
    const { feet } = actor.landmarks()
    expect(feet[0]!.y).toBeGreaterThan(0.03)
    expect(Math.abs(feet[1]!.y)).toBeLessThan(0.0001)
  })

  test('a turn keeps one shoe grounded, including when interrupted', () => {
    const actor = portraitRig('ditan')
    const time = vi.spyOn(performance, 'now').mockReturnValue(0)
    actor.setPose(stories.ditan.looks[0].pose)
    actor.setPose(stories.ditan.looks[3].pose, true)
    const feet = () => actor.landmarks().feet
    const ankles = () =>
      ['L', 'R'].map((s) => actor.bones['foot' + s]!.getWorldPosition(new Vector3()))
    const start = ankles()
    actor.advance(170)
    const before = feet()
    const travel = ankles().map((f, i) => f.distanceTo(start[i]!))
    expect(Math.min(...travel)).toBeLessThan(1e-6)
    expect(Math.max(...travel)).toBeGreaterThan(0.03)
    time.mockReturnValue(170)
    actor.setPose(stories.ditan.looks[1].pose, true)
    feet().forEach((f, i) => expect(f.distanceTo(before[i]!)).toBeLessThan(1e-6))
    for (let ms = 170; ms <= 720; ms += 10) {
      actor.advance(ms)
      expect(Math.abs(Math.min(...feet().map((f) => f.y)))).toBeLessThan(0.0001)
      expect(feet()[0]!.distanceTo(feet()[1]!)).toBeGreaterThan(0.108)
    }
  })

  test('a half-turn steps around the support shoe and crosses the yaw seam by the short arc', () => {
    vi.spyOn(performance, 'now').mockReturnValue(0)
    const actor = portraitRig('ditan')
    for (const stance of ['easy', 'weightL', 'weightR', 'stepL', 'stepR', 'cross'] as const) {
      for (const [start, end] of [
        [0, 180],
        [0, -179],
        [174, -176],
      ] as const) {
        actor.setPose({ ...waiting, stance, body: start, face: start })
        actor.setPose({ ...waiting, stance, body: end, face: end }, true)
        let prior = actor.landmarks().feet
        for (let ms = 0; ms <= 550; ms += 10) {
          actor.advance(ms)
          const { feet } = actor.landmarks()
          expect(Math.abs(Math.min(...feet.map((f) => f.y)))).toBeLessThan(0.0015)
          expect(feet[0]!.distanceTo(feet[1]!)).toBeGreaterThan(0.108)
          for (const [i, f] of feet.entries()) expect(f.distanceTo(prior[i]!)).toBeLessThan(0.065)
          if (start === 174) expect(Math.cos(actor.bearing)).toBeLessThan(-0.99)
          prior = feet
        }
      }
    }
  })

  test('unclasping behind the back clears the waist before joining hands in front', () => {
    const actor = portraitRig('gallery-798')
    vi.spyOn(performance, 'now').mockReturnValue(0)
    actor.setPose({ ...waiting, hands: 'back' })
    actor.setPose({ ...waiting, hands: 'fold' }, true)
    for (let ms = 0; ms <= 550; ms += 10) {
      actor.advance(ms)
      const { hips, wrists } = actor.landmarks()
      for (const wrist of [...wrists, ...actor.landmarks().hands]) {
        expect(Math.hypot(wrist.x - hips.x, wrist.z - hips.z)).toBeGreaterThan(0.135)
      }
    }
  })

  async function beachStudio() {
    vi.stubGlobal('window', { setTimeout, clearTimeout })
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    )
    vi.stubGlobal('cancelAnimationFrame', vi.fn())
    const time = vi.spyOn(performance, 'now').mockReturnValue(1000)
    const studio = new Studio({} as HTMLCanvasElement)
    studio.active = false
    await studio.load('beidaihe')
    return { studio, actor: portraitRig('beidaihe'), time }
  }

  test('turning a wheel previews the rig and seat framing until applied or cancelled', async () => {
    const { studio, actor } = await beachStudio()
    try {
      studio.chooseLook(2, { ...waiting, expression: 'wink', hands: 'hold' })
      const original = studio.direction!
      const view = studio.pose
      const seated: Pose = { ...waiting, stance: 'sand', hands: 'rest' }
      const next = { ...original, look: 0, model: seated }
      const preview = studio.previewPoses()
      preview.show(next)
      expect(studio.direction).toBe(original)
      expect(studio.pose).toBe(view)
      expect(actor.pose).toBe(seated)
      expect(studio.frame.direction?.model).toEqual(seated)
      expect(studio.frame.pose.pitch).not.toBe(view.pitch)
      preview.show({ ...original, model: { ...waiting, expression: 'glance', hands: 'nest' } })
      expect(studio.frame.pose).toEqual(view)
      preview.finish(false)
      expect(actor.pose).toBe(original.model)
      expect(studio.frame.direction?.model).toEqual(original.model)
      expect(studio.pose).toBe(view)

      const confirm = studio.previewPoses()
      confirm.show(next)
      const framed = studio.frame.pose
      confirm.finish(true)
      expect(studio.direction).toBe(next)
      expect(studio.pose).toEqual(framed)
      expect(actor.pose).toBe(seated)
    } finally {
      studio.dispose()
    }
  })

  test('breathing and hand contact are sampled at release and repeat on recall', async () => {
    const { studio, actor, time } = await beachStudio()
    try {
      const pose = stories.beidaihe.looks[2].pose
      studio.chooseLook(2, pose)
      studio.startSmile()
      const atRest = actor.landmarks().chin
      studio.setMoment(0.4)
      time.mockReturnValue(2821)
      const [photo] = await studio.photograph()
      const frame = photo!.frame.direction!
      expect(frame.model.moment).toBeCloseTo(1.821, 6)
      expect(frame.model.expression).toBe(smileAt(1.821).expression)
      const instant = actor.landmarks()
      expect(instant.chin.distanceTo(atRest)).toBeGreaterThan(0.005)
      const eye = actor.eyes.left.clone()
      studio.setMoment(duration)
      expect(actor.landmarks().chin.distanceTo(atRest)).toBeLessThan(1e-6)
      await studio.recall(photo!)
      const replay = actor.landmarks()
      expect(actor.eyes.left.distanceTo(eye)).toBeLessThan(1e-6)
      expect(replay.chin.distanceTo(instant.chin)).toBeLessThan(1e-6)
      replay.hands.forEach((p, i) => expect(p.distanceTo(instant.hands[i]!)).toBeLessThan(1e-6))
    } finally {
      studio.dispose()
    }
  })
})
