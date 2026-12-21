import { readdirSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { DirectionalLight, HemisphereLight, SpotLight, Scene, Vector3 } from 'three'
import { lessons, scoreLesson } from '../../src/courses'
import { lessonNumber } from '../../src/courses/chapters/direction'
import { alternatives } from '../../src/portrait/direction/alternatives'
import { cuePose } from '../../src/portrait/direction/coaching'
import { pairHorizontal, planPosition, STAGE_Z } from '../../src/portrait/scene/framing'
import { portraitLights } from '../../src/portrait/scene/lighting'
import {
  adjustPose,
  expressionCue,
  fromBehind,
  offsetAngle,
  propNames,
  supportsHands,
  supportsStance,
} from '../../src/portrait/session'
import { stories } from '../../src/portrait/stories'
import { phrases } from '../../src/portrait/direction/phrases'
import { locations, waiting, type Stance, type Hands, type Pose } from '../../src/portrait/types'
import { locationRadius } from '../../src/world/locations/radius'
import { shoot } from '../courses/lessonFrame'
import { portraitRig } from './portraitRig'

describe('Portrait coaching and physical staging', () => {
  test.each(locations)(
    '%s offers a complete prop, reachable positions and supported gestures',
    (site) => {
      const story = stories[site]
      expect(story.looks.some((l) => l.pose.hands === 'hold')).toBe(true)
      for (const [i, look] of story.looks.entries()) {
        const { view, pose } = look
        const lesson = lessons[lessonNumber(site, i) - 1]!
        const plan = planPosition(site, view, pose.stance)
        expect(plan.radius).toBeLessThanOrEqual(locationRadius(site, plan.bearing))
        expect(plan.height).toBeGreaterThanOrEqual(0.28)
        for (const model of [0, 1, 2, 3]
          .map((s) => cuePose(pose, s))
          .concat({ ...pose, ...alternatives[site][i]!.pose })) {
          expect(supportsStance(site, model.stance), String(lesson.id)).toBe(true)
          expect(supportsHands(model.stance, model.hands), String(lesson.id)).toBe(true)
          expect(Math.abs(offsetAngle(model.body, model.face))).toBeLessThanOrEqual(70)
        }
        expect(pairHorizontal(site, look, 4)).toBe(!view.vertical)
        const f = shoot(lesson)
        const d = f.direction!
        if (view.light) {
          expect(
            scoreLesson(lesson, {
              ...f,
              direction: { ...d, light: view.light === 'back' ? 'reflector' : 'back' },
            }).passed,
          ).toBe(false)
        }
        if (pose.hands === 'hold') {
          const result = scoreLesson(lesson, { ...f, direction: { ...d, propMargin: -0.002 } })
          expect(result.passed).toBe(false)
          expect(result.grades.find((g) => !g.passed)?.actual.zh).toContain(propNames[site].zh)
        }
      }
    },
  )

  test.each(locations)('%s has a photo for each available wheel choice', (site) => {
    const stances = (Object.keys(phrases.stance) as Stance[]).filter((stance) =>
      supportsStance(site, stance),
    )
    const hands = (Object.keys(phrases.hands) as Hands[]).filter((hand) =>
      stances.some((stance) => supportsHands(stance, hand)),
    )
    const photos = [
      ...stances,
      ...hands,
      ...Object.keys(phrases.expression),
      ...Object.keys(phrases.gaze),
    ]
    expect(readdirSync('public/posing/' + site).sort()).toEqual(
      photos.map((value) => value + '.webp').sort(),
    )
  })

  test('pairing is optional and leaves the supporting hand on the sand', () => {
    const pose: Pose = {
      ...waiting,
      stance: 'chair',
      hands: 'hold',
      chin: 2,
      tilt: -8,
      gaze: 'left',
    }
    expect(expressionCue(pose, 'puff', false)).toEqual({ expression: 'puff' })
    const right: Pose = { ...pose, hands: 'heartR' }
    expect(expressionCue(right, 'puff', true)).toMatchObject({ hands: 'pointR', tilt: -5 })
    expect(expressionCue(right, 'cool', true)).toMatchObject({ hands: 'chinR', tilt: 4 })
    expect(adjustPose(pose, expressionCue(pose, 'glance', false))).toEqual({
      ...pose,
      expression: 'glance',
      gaze: 'right',
    })
    expect(adjustPose(pose, expressionCue(pose, 'glance', true))).toMatchObject({
      stance: 'chair',
      hands: 'nest',
      gaze: 'right',
    })
    for (const [expression, hands] of [
      ['spark', 'doubleV'],
      ['puff', 'pointL'],
      ['cool', 'chinL'],
    ] as const) {
      const result = adjustPose(pose, expressionCue(pose, expression, true))
      expect(result).toMatchObject({ expression, hands, stance: 'chair', gaze: 'lens' })
    }
    for (const stance of ['sand', 'recline'] as const) {
      const seated: Pose = { ...pose, stance, hands: 'rest' }
      expect(expressionCue(seated, 'spark', true)).toEqual({ expression: 'spark' })
      expect(expressionCue(seated, 'glance', true)).toEqual({ expression: 'glance', gaze: 'right' })
      expect(supportsHands(stance, 'heartL')).toBe(true)
      expect(supportsHands(stance, 'heartR')).toBe(false)
      expect(expressionCue(seated, 'puff', true).hands).toBe('pointL')
      expect(expressionCue(seated, 'cool', true).hands).toBe('chinL')
    }
  })

  test('a pole crossing the head must be cleared before the lesson passes', () => {
    const task = lessons[234]!
    const frame = shoot(task)
    const score = scoreLesson(task, {
      ...frame,
      direction: { ...frame.direction!, obstructed: true },
    })
    expect(score.passed).toBe(false)
    expect(score.grades.find((g) => !g.passed)?.actual.zh).toContain('伞杆')
  })
  test('a back view uses a point on the visible side, including crossing 180 degrees', () => {
    const rig = portraitRig('ditan')
    for (const [face, bearing] of [
      [-179, 179],
      [179, -179],
      [165, 10],
      [-150, 30],
      [90, 0],
      [0, 180],
    ] as const) {
      rig.setPose({ ...waiting, body: face, face })
      const a = (bearing * Math.PI) / 180
      const camera = new Vector3(3 * Math.sin(a), 1.45, STAGE_Z + 3 * Math.cos(a))
      rig.watch(camera)
      expect(rig.headFocus).toBe(fromBehind(face, bearing))
      if (rig.headFocus)
        expect(camera.distanceTo(rig.subject)).toBeLessThan(camera.distanceTo(rig.eyes.right))
    }
    expect(
      lessons.filter((l) => l.chapter === 27 && shoot(l).direction?.headFocus).map((l) => l.id),
    ).toEqual([225, 229, 237])
  })
  test('a profile hides the far eye and returns it after turning back', () => {
    const actor = portraitRig('atelier')
    actor.setPose(waiting)
    for (const [x, hidden] of [
      [1, 'right'],
      [-1, 'left'],
      [0, null],
    ] as const) {
      actor.watch(new Vector3(x, 1.54, STAGE_Z + (x === 0 ? 1 : 0.23)))
      expect(actor.eyes.hidden).toBe(hidden)
    }
  })
  test('new physical supports and new grips start a new take', () => {
    const actor = portraitRig('beidaihe')
    const { looks } = stories.beidaihe
    actor.setPose(waiting)
    for (const model of [looks[0].pose, looks[1].pose, looks[2].pose, looks[3].pose]) {
      actor.setPose(model, true)
      expect(actor.moving).toBe(false)
    }
    actor.setPose({ ...looks[3].pose, chin: 1 }, true)
    expect(actor.moving).toBe(true)
    actor.setPose(waiting)
  })
  test('a turn retains face direction relative to the shoulders and respects neck limits', () => {
    const model = { ...waiting, face: 15 }
    expect(adjustPose(model, { body: 175 }).face).toBe(190)
    expect(adjustPose({ ...model, body: 175 }, { face: -173 }).face).toBe(187)
    expect(adjustPose(model, { face: 120 }).face).toBe(70)
    expect(adjustPose({ ...model, hands: 'hold' }, { stance: 'sand' }).hands).toBe('rest')
    expect(adjustPose({ ...model, stance: 'sand', hands: 'rest' }, { stance: 'easy' }).hands).toBe(
      'loose',
    )
  })

  test('the key stays on the set and fill follows the camera without accumulating', () => {
    const scene = new Scene()
    const key = new DirectionalLight(0xffffff, 3)
    key.name = 'portrait-key'
    key.target.position.set(0, 1, STAGE_Z)
    key.position.set(4, 5, 3)
    const sky = new HemisphereLight(0xffffff, 0xffeeee, 2)
    sky.name = 'portrait-sky'
    const accent = new DirectionalLight(0xffffff, 0.8)
    accent.name = 'portrait-bounce'
    accent.position.z = 3
    scene.add(key, sky, accent)
    const change = portraitLights(scene, 'hutong-cafe')
    const board = scene.getObjectByName('portrait-reflector') as SpotLight
    const camera = new Vector3(0, 1.28, 0)
    const head = new Vector3(0, 1.53, STAGE_Z)
    const initial = key.position.clone()
    change('back', camera, head)
    const level = sky.intensity
    const source = key.position.clone()
    expect(source.z).toBeLessThan(STAGE_Z)
    expect(board.intensity).toBe(0)
    for (let i = 0; i < 4; i++) {
      change('reflector', camera, head)
      expect(board.intensity).toBeGreaterThan(0)
      expect(board.target.position.y).toBeCloseTo(head.y - 0.19)
      expect(board.target.position.z).toBeCloseTo(head.z)
      expect(board.position.z).toBeGreaterThan(STAGE_Z)
      change('reflector', new Vector3(0, 1.28, -7), head)
      expect(board.position.z).toBeLessThan(STAGE_Z)
      expect(key.position).toEqual(source)
      change('back', camera, head)
      expect(sky.intensity).toBe(level)
    }
    change('ambient', camera, head)
    expect(key.position).toEqual(initial)
    expect(sky.intensity).toBe(2)
    expect(accent.intensity).toBe(0.8)
  })
})
