import { Group, Mesh, MeshBasicMaterial, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import {
  computeFrame,
  frameCamera,
  freshFocus,
  preset,
  project,
  viewpoint,
} from '../../src/studio/frame'
import { movingTarget } from '../../src/studio/panning'
import { SCENES } from '../../src/world/catalog'
import {
  hoopMotion,
  kiteMotion,
  rimHeight,
  rimTime,
  rimX,
  tennisMotion,
} from '../../src/world/sets/motion/action-motion'
import { arch } from '../../src/world/sets/urban/arcade'
import { crossing } from '../../src/world/sets/field'
import { gable } from '../../src/world/sets/surfaces'

describe('Travel and wildlife exercises', () => {
  it.each(['tram', 'gondola', 'reef', 'regatta', 'viaduct'] as const)(
    'keeps the %s reference point on its moving subject across repeated exposures',
    (id) => {
      const body = new Group()
      body.position.set(-0.61, 0.7, -10.3)
      const anchor = new Vector3(0.07, 1.1, -10)
      const offset = anchor.clone().sub(body.position)
      const travel = 32
      const motion = crossing(id, body, anchor.toArray(), travel)
      const speed = SCENES[id].speed
      expect(speed).toBeGreaterThan(0)
      for (const t of [0.04, -0.018, 0.009, -0.04, 0]) {
        motion.setTime(t)
        expect(motion.subject.x).toBeCloseTo(anchor.x + speed * t, 7)
        expect(motion.subject.clone().sub(body.position).distanceTo(offset)).toBeCloseTo(0, 7)
      }
      motion.setTime(travel / speed)
      expect(motion.subject.distanceTo(anchor)).toBeCloseTo(0, 7)
    },
  )
  it('keeps the tennis feeds continuous as focus advances to the next ball', () => {
    const step = 1e-7
    const leaving = tennisMotion(0.18 - step)
    const next = tennisMotion(0.18 + step, 1)
    expect(next.x).toBeCloseTo(leaving.x, 4)
    expect(next.y).toBeCloseTo(leaving.y, 4)
    for (let n = -180; n < 180; n++) {
      for (const neighbour of [-1, 0, 1])
        expect(tennisMotion(n / 1000, neighbour).y).toBeGreaterThanOrEqual(0.0335)
    }
  })
  it('catches the basketball in the centre and lets the net arrest the sideward movement', () => {
    const hit = hoopMotion(rimTime)
    expect(hit.x).toBeCloseTo(rimX, 6)
    expect(hit.y).toBeCloseTo(rimHeight, 6)
    expect(hit.vx).toBeCloseTo(4.5)
    expect(hit.vy).toBeCloseTo(-4.41)
    expect(hoopMotion(rimTime + 0.07).vx).toBeLessThan(0.04)
    expect(hoopMotion(rimTime + 0.07).x - rimX).toBeLessThan(0.064)
  })
  it.each(['tennis', 'hoop'] as const)(
    'agrees with the %s projection during a pan and retains vertical blur',
    (id) => {
      const info = SCENES[id]
      const camera = new PerspectiveCamera()
      const ball = (t: number) => {
        if (id === 'tennis') {
          const { x, y } = tennisMotion(t)
          return new Vector3(x, y, -9)
        }
        const { x, y } = hoopMotion(t)
        return new Vector3(x, y - 0.018, -9.882)
      }
      const time = id === 'tennis' ? 0.014 : rimTime + 0.016
      const pose = { ...viewpoint(info), roll: -0.09, yaw: -0.008 }
      const aspect = 16 / 9
      frameCamera(camera, pose, info.focalLengthMm, aspect)
      const current = project(camera, ball(time))
      const sx = ((current.x - 0.5) * 36) / info.focalLengthMm
      const sy = ((0.5 - current.y) * 36) / info.focalLengthMm / aspect
      const speed = movingTarget(info, camera.quaternion, time, 1 / 2000, current.distance, sx, sy)
      const dt = 1e-6
      function sample(t: number) {
        frameCamera(camera, pose, info.focalLengthMm, aspect)
        camera.rotateY(-speed.rate * t)
        camera.updateMatrixWorld()
        return project(camera, ball(time + t))
      }
      const a = sample(-dt),
        b = sample(dt)
      const scale = (current.distance * 36) / info.focalLengthMm / (2 * dt)
      expect((b.x - a.x) * scale).toBeCloseTo(0, 5)
      expect(((a.y - b.y) * scale) / aspect).toBeCloseTo(
        speed.vertical - speed.verticalRadius * speed.rate,
        5,
      )
      const frame = computeFrame(
        camera,
        preset(info, { mode: 'SCN', scn: 'panning' }),
        info,
        pose,
        ball(time),
        time,
        freshFocus(),
        null,
      )
      expect(frame.motionPx).toBeGreaterThan(1)
    },
  )
  it('returns the kite through the viewfinder with the matching panning direction', () => {
    const info = SCENES.kites
    const camera = new PerspectiveCamera()
    const limit = (info.subjectDistanceM * 18) / info.focalLengthMm
    for (let t = 0; t < 16; t += 0.25) {
      const speed = movingTarget(info, camera.quaternion, t, 1 / 500, info.subjectDistanceM, 0)
      expect(Math.abs(kiteMotion(t).x - 0.376)).toBeLessThan(limit)
      expect((kiteMotion(t + 0.001).x - kiteMotion(t - 0.001).x) / 0.002).toBeCloseTo(
        speed.lateral,
        5,
      )
    }
  })
  it('allows the camera to see through both sides of an arch and pick the masonry', () => {
    const wall = new Mesh(arch(1, 0.3, 0.44), new MeshBasicMaterial())
    for (const side of [-1, 1]) {
      const ray = new Raycaster(new Vector3(0, 0.83, side * 3), new Vector3(0, 0, -side))
      expect(ray.intersectObject(wall)).toHaveLength(0)
      ray.ray.origin.y = 1.18
      expect(ray.intersectObject(wall)[0]!.distance).toBeCloseTo(2.78)
    }
  })
  it('closes the pitched roof at the sides while keeping the corners open above the slope', () => {
    const building = new Group()
    gable(building, new MeshBasicMaterial(), [6, 2, 4], [0, 4, 0])
    building.updateMatrixWorld(true)
    for (const side of [-1, 1]) {
      const ray = new Raycaster(new Vector3(5 * side, 4.62, 0), new Vector3(-side, 0, 0))
      expect(ray.intersectObject(building, true)[0]!.distance).toBeCloseTo(2)
      ray.ray.origin.z = 1.4
      expect(ray.intersectObject(building, true)).toHaveLength(0)
    }
  })
})
