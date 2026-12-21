import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { expect, test, describe } from 'vitest'
import { PerspectiveCamera, Vector3 } from 'three'
import { lessons, scoreLesson } from '../../src/courses'
import { lessonNumber } from '../../src/courses/chapters/direction'
import { attempt } from '../../src/courses/progress'
import { alternatives } from '../../src/portrait/direction/alternatives'
import { smileAt, duration } from '../../src/portrait/rig/reaction'
import { CAST } from '../../src/portrait/catalog'
import { markFor, placement } from '../../src/portrait/scene/alignment'
import { cuePose } from '../../src/portrait/direction/coaching'
import {
  aimAt,
  eyePoint,
  observations,
  planPosition,
  station,
} from '../../src/portrait/scene/framing'
import { stories } from '../../src/portrait/stories'
import { locations, waiting } from '../../src/portrait/types'
import { frameCamera, project } from '../../src/studio/frame'
import { portraitRig } from './portraitRig'
import { shoot } from '../courses/lessonFrame'

const looks = locations.flatMap((site) =>
  stories[site].looks.map((look, i) => ({
    site,
    i,
    look,
    lesson: lessons[lessonNumber(site, i) - 1]!,
    id: lessonNumber(site, i),
  })),
)

describe('Directing solo portraits', () => {
  test('the first 32 lessons keep their original sites, followed by four new sets', () => {
    const sites = [
      'yuyuantan',
      'summer-palace',
      'ditan',
      'palace-snow',
      'beidaihe',
      'gallery-798',
      'sanlitun',
      'hutong-cafe',
      'orchard',
      'book-aisle',
      'sunset-court',
      'atelier',
    ]
    expect(locations).toEqual(sites)
    expect(looks).toHaveLength(48)
    for (const [position, { id, lesson }] of looks.entries()) {
      expect(id).toBe(217 + position)
      expect(lesson.scene).toBe(sites[Math.floor(position / 4)])
      expect(lesson.look).toBe(position % 4)
    }
  })

  test('twelve adult roles, places and sets of four independent directions', () => {
    expect(new Set(locations.map((site) => CAST[site].name.zh)).size).toBe(locations.length)
    expect(new Set(locations.map((site) => CAST[site].place.zh)).size).toBe(locations.length)
    for (const site of locations) {
      expect(CAST[site].age).toBeGreaterThanOrEqual(18)
      expect(new Set(stories[site].looks.map((l) => JSON.stringify(l.pose))).size).toBe(4)
    }
    for (const lang of ['zh', 'en'] as const) {
      const cues = looks.flatMap(({ look }) => look.cues.map((c) => c[lang]))
      expect(new Set(cues).size).toBe(looks.length * 3)
      expect(new Set(looks.map(({ look }) => look.quiz.question[lang])).size).toBe(looks.length)
      expect(new Set(looks.map(({ look }) => look.quiz.reply[lang])).size).toBe(looks.length)
      for (const line of cues)
        expect(line).not.toMatch(/°|\d+\s*度|degrees?|[WASD] 键|\d+\s*mm|f\/\d/i)
    }
  })

  test('each location has a tailored outfit and shares only the sitter’s three image files', () => {
    const folder = 'public/cast/rim/'
    const files = readdirSync(folder)
    const images = new Set<string>()
    const styles = new Set<string>()
    for (const site of locations) {
      const binary = readFileSync(folder + site + '.glb')
      const {
        images: maps,
        meshes,
        materials,
      } = JSON.parse(binary.toString('utf8', 20, 20 + binary.readUInt32LE(12)))
      const names = meshes.map((m: { name: string }) => m.name)
      expect(names).toEqual(expect.arrayContaining(['outfit0', 'skin', 'hands']))
      const sleeveless = ['summer-palace', 'gallery-798', 'beidaihe', 'sunset-court', 'atelier']
      for (const piece of ['sleeves', 'cuffs'])
        expect(names.includes(piece), site + ' ' + piece).toBe(!sleeveless.includes(site))
      if (site === 'beidaihe') {
        expect(names).toEqual(expect.arrayContaining(['swimTrim', 'swimPanel', 'feet']))
        for (const piece of ['skirt', 'trousers', 'shoes', 'sole'])
          expect(names).not.toContain(piece)
      } else {
        expect(names).toEqual(expect.arrayContaining(['shoes', 'sole']))
        expect(names.includes('skirt')).not.toBe(names.includes('trousers'))
      }
      const cloth = materials.find((m: { name: string }) => m.name === 'outfit0')
      const color = cloth?.pbrMetallicRoughness?.baseColorFactor
      expect(color, site + ' outfit colour').toHaveLength(4)
      styles.add(JSON.stringify([names.sort(), color]))
      expect(maps).toHaveLength(3)
      for (const { uri } of maps) images.add(uri)
    }
    expect(styles.size).toBe(locations.length)
    expect([...images].sort()).toEqual(['sitter-albedo.jpg', 'sitter-normal.jpg', 'sitter-orm.jpg'])
    expect(files.sort()).toEqual([...images, ...locations.map((site) => site + '.glb')].sort())
  })

  test.each(looks)(
    'lesson $id is complete in both languages and usable offline',
    ({ id, site, look, lesson, i }) => {
      expect(lesson.scene).toBe(site)
      expect(lesson.look).toBe(i)
      expect(lesson.steps).toEqual(look.cues)
      const { welcome, close } = stories[site]
      const { quiz } = look
      for (const words of [
        welcome,
        close,
        ...look.cues,
        look.title,
        look.framing,
        look.reason,
        look.correction,
        look.encourage,
        quiz.question,
        quiz.reply,
        quiz.explain,
        quiz.alternative,
      ]) {
        expect(words.zh).toMatch(/[\u4e00-\u9fff]/)
        expect(words.en).not.toMatch(/[\u4e00-\u9fff]/)
        expect(words.en).toMatch(/[A-Za-z]/)
      }
      for (const suffix of ['0a', '0b', '1a', '1b', '2a', '2b', '3a', '4a', '4b'])
        expect(existsSync('public/direction/' + id + '-' + suffix + '.jpg')).toBe(true)
      expect(existsSync('public/examples/' + id + '.jpg')).toBe(true)
    },
  )

  test.each(looks)(
    'lesson $id counts each spoken choice separately from pose presets and exposure',
    ({ look, lesson }) => {
      const frame = shoot(lesson)
      const direction = frame.direction!
      const before = shoot(lesson, false).direction!
      expect(cuePose(look.pose, 0)).toEqual(before.model)
      expect(before.footroom).toBeGreaterThan(0.09)
      expect(cuePose(look.pose, 0).hands).toBe(cuePose(look.pose, 1).hands)
      expect(cuePose(look.pose, 1).body).toBe(look.pose.body)
      expect(cuePose(look.pose, 1).hands).not.toBe(look.pose.hands)
      expect(cuePose(look.pose, 2).hands).toBe(look.pose.hands)
      expect(cuePose(look.pose, 3)).toEqual(look.pose)
      for (let step = 0; step < 3; step++) {
        const result = scoreLesson(lesson, { ...frame, direction: { ...direction, step } })
        expect(result.score).toBeLessThan(80)
        expect(result.grades.slice(0, 3).filter((g) => g.passed)).toHaveLength(step)
      }
      const full = scoreLesson(lesson, frame)
      expect(full.score).toBe(100)
      expect(direction.top).toBeGreaterThan(0.01)
      expect(frame.settings.focusDistanceM).toBeCloseTo(direction.focusPlaneM, 4)
      const guided = attempt(undefined, full, 'demo', 2)
      expect(guided.independent).toBe(0)
      expect(attempt(guided, full, 'solo', 3).independent).toBe(100)
      const model = {
        ...look.pose,
        expression: look.pose.expression === 'calm' ? ('laugh' as const) : ('calm' as const),
      }
      const changed = scoreLesson(lesson, { ...frame, direction: { ...direction, model } })
      expect(changed.passed).toBe(false)
      expect(changed.grades[2]!.passed).toBe(false)
      expect(
        scoreLesson(lesson, {
          ...frame,
          direction: { ...direction, vertical: !direction.vertical },
        }).passed,
      ).toBe(false)
      expect(
        scoreLesson(lesson, { ...frame, direction: { ...direction, top: -0.01 } }).passed,
      ).toBe(false)
      expect(
        scoreLesson(lesson, {
          ...frame,
          direction: { ...direction, height: direction.height + 0.35 },
        }).passed,
      ).toBe(false)
    },
  )

  test.each(looks)(
    'lesson $id keeps the visible target on the requested point while changing sides',
    ({ site, look, i }) => {
      const actor = portraitRig(site)
      actor.setPose(look.pose)
      const { view } = look
      const pos = planPosition(site, view, look.pose.stance),
        point = eyePoint(site, view, look.pose.stance)
      const camera = new PerspectiveCamera()
      const aspect = view.vertical ? 2 / 3 : 1.5,
        crop = view.vertical ? 1.5 : 1
      const move = (offset: number, mm = view.lens) => {
        const location = { ...pos, bearing: pos.bearing + offset }
        const pose = aimAt(actor, location, point, mm, aspect, crop)
        frameCamera(camera, pose, mm, aspect, crop)
        expect(station(pose).bearing).toBeCloseTo(location.bearing)
        const eyes = project(camera, actor.subject)
        expect(eyes.x).toBeCloseTo(point.x, 5)
        expect(eyes.y).toBeCloseTo(point.y, 5)
        return observations(actor, camera, pose, {
          look: i,
          model: look.pose,
          step: 3,
          retried: false,
          light: view.light ?? 'ambient',
        })
      }
      const base = move(0),
        left = move(-8),
        right = move(8)
      if (!markFor(site, i)) {
        expect(base.alignment).toBeUndefined()
        return
      }
      expect(placement(site, i, base.alignment!).passed).toBe(true)
      expect(placement(site, i, left.alignment!).text.zh).toContain('向右')
      expect(placement(site, i, right.alignment!).text.zh).toContain('向左')
      expect(placement(site, i, move(8, 37).alignment!).passed).toBe(false)
    },
  )

  test('the timing exercise moves through rest, a smile, a laugh and a relaxed expression', () => {
    expect([0, 0.22, 0.5, 0.8, 1].map((t) => smileAt(t * duration).stage)).toEqual([0, 1, 2, 3, 4])
    expect([0, 0.22, 0.5, 0.8, 1].map((t) => smileAt(t * duration).expression)).toEqual([
      'calm',
      'smile',
      'laugh',
      'smile',
      'calm',
    ])
    for (let i = 0; i <= 100; i++) {
      const { smile, laugh } = smileAt((duration * i) / 100)
      expect(smile + laugh).toBeLessThanOrEqual(1)
      expect(Math.min(smile, laugh)).toBeGreaterThanOrEqual(0)
    }
  })

  test.each(looks)(
    'lesson $id includes a comfortable alternative without automatic credit',
    ({ look, site, i, lesson }) => {
      const option = alternatives[site][i]!
      const pose = { ...look.pose, ...option.pose }
      expect(pose).not.toEqual(look.pose)
      expect(Math.abs(pose.face - pose.body)).toBeLessThanOrEqual(70)
      expect(option.answer.en).not.toMatch(/degrees|°/i)
      expect(option.answer.zh).not.toMatch(/\d+度|°/)
      const frame = shoot(lesson)
      expect(
        scoreLesson(lesson, { ...frame, direction: { ...frame.direction!, step: 0, model: pose } })
          .passed,
      ).toBe(false)
    },
  )

  test.each(locations)(
    'a cue blends joints, then settles at the same physical eye and hand locations in %s',
    (site) => {
      const actor = portraitRig(site)
      const pose = stories[site].looks[1].pose
      actor.setPose(cuePose(pose, pose.hands === 'hold' ? 2 : 0))
      const initial = actor.bones.head!.getWorldPosition(new Vector3())
      actor.setPose(pose, true)
      const t = performance.now()
      expect(actor.advance(t + 250)).toBe(true)
      const middle = actor.bones.head!.getWorldPosition(new Vector3())
      expect(initial.distanceTo(middle)).toBeGreaterThan(0.0001)
      expect(actor.advance(t + 600)).toBe(false)
      const final = actor.landmarks().hands
      actor.setPose(pose)
      actor
        .landmarks()
        .hands.forEach((v, i) => expect(v.distanceTo(final[i]!)).toBeLessThan(0.000001))
      actor.setPose(waiting, true)
      actor.setPose(pose)
      expect(actor.moving).toBe(false)
    },
  )
})
