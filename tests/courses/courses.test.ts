import { describe, expect, test } from 'vitest'
import { shoot } from './lessonFrame'
import {
  aebOffsets,
  cameraOptions,
  DEFAULT_CAMERA,
  displayPreview,
  MODES,
  movieOptions,
  movieSettingOptions,
  updateMovieCamera,
  updateMovieSettings,
  updateCamera,
} from '../../src/camera'
import { chapters, courseOrder, glossary, lessons, scoreLesson } from '../../src/courses'
import { exposureStack } from '../../src/studio/render/sequence'
import { setup } from '../../src/studio/Studio'
import { SCENES } from '../../src/world/catalog'

describe('course content', () => {
  test('the bilingual glossary pairs a definition and a practice note with an existing lesson', () => {
    expect(glossary).toHaveLength(40)
    const lessonIds = new Set(lessons.map((lesson) => lesson.id))
    for (const entry of glossary) {
      expect(lessonIds.has(entry.lesson), entry.term.en).toBe(true)
      for (const text of [entry.term, entry.definition, entry.practice]) {
        expect(text.zh).toMatch(/[\u4e00-\u9fff]/)
        expect(text.en).toMatch(/[a-z]/i)
        expect(text.en).not.toMatch(/[\u4e00-\u9fff]/)
      }
    }
    for (const lang of ['zh', 'en'] as const) {
      expect(new Set(glossary.map((entry) => entry.term[lang])).size).toBe(glossary.length)
    }
  })

  test('has unique lesson numbers and chapter links', () => {
    expect(lessons.map((l) => l.id)).toEqual(lessons.map((_, i) => i + 1))
    expect([...new Set(courseOrder.map((l) => l.chapter))]).toEqual(chapters.map((c) => c.id))
    for (const language of ['zh', 'en'] as const) {
      for (const field of ['title', 'task', 'concept', 'why'] as const) {
        expect(new Set(lessons.map((l) => l[field][language])).size).toBe(lessons.length)
      }
    }
  })

  test('uses all scenes, dial positions, Special Scene choices and Creative Filters', () => {
    const demos = lessons.filter((l) => !l.movie).map((lesson) => lesson.demo)
    expect(new Set(lessons.map((l) => l.scene))).toEqual(new Set(Object.keys(SCENES)))
    expect(new Set(demos.map((demo) => demo.mode))).toEqual(new Set(MODES))
    const scenes = cameraOptions(updateCamera(DEFAULT_CAMERA, { mode: 'SCN' }))
    const filters = cameraOptions(updateCamera(DEFAULT_CAMERA, { mode: 'Filter' }))
    expect(new Set(demos.filter((d) => d.mode === 'SCN').map((d) => d.scn))).toEqual(
      new Set(scenes.scn),
    )
    expect(new Set(demos.filter((d) => d.mode === 'Filter').map((d) => d.filter))).toEqual(
      new Set(filters.filter),
    )
  })

  test.each(lessons)('$id has bilingual steps and a valid official guide path', (lesson) => {
    expect(lesson.manual).toMatch(/^UG-\d\d_[\w-]+_\d{4}\.html$/)
    for (const field of [lesson.title, lesson.task, lesson.concept, ...lesson.steps, lesson.why]) {
      expect(field.zh).toMatch(/[\u4e00-\u9fff]/)
      expect(field.en).toMatch(/[a-z]/i)
      expect(field.en).not.toMatch(/[\u4e00-\u9fff]/)
    }
  })

  test.each(lessons)('$id gives full marks to its executable demonstration', (lesson) => {
    const shot = shoot(lesson)
    const result = scoreLesson(lesson, shot)
    expect(result.grades.filter((item) => !item.passed)).toEqual([])
    expect(result.score).toBe(100)
    expect(result.passed).toBe(true)
    for (const [key, choice] of Object.entries(lesson.demo)) {
      expect(shot.state[key as keyof typeof shot.state], key).toBe(choice)
    }
  })

  test.each(lessons)('$id asks for an action beyond releasing the shutter', (lesson) => {
    expect(scoreLesson(lesson, shoot(lesson, false)).passed).toBe(false)
  })

  test.each(lessons)(
    '$id can be reproduced from the start preset without clearing hidden settings',
    (lesson) => {
      let { state, movie } = setup(lesson.scene, lesson)
      for (const [key, value] of Object.entries(lesson.demo)) {
        const field = key as keyof typeof state
        if (state[field] === value) continue
        const choices = (movie ? movieOptions(state, movie) : cameraOptions(state))[field]
        if (choices) expect(choices, field).toContain(value)
        if (movie) {
          movie = updateMovieSettings({ ...state, [field]: value }, movie, {})
          state = updateMovieCamera(state, { [field]: value }, movie)
        } else state = updateCamera(state, { [field]: value })
      }
      if (movie && lesson.movie) {
        for (const [key, value] of Object.entries(lesson.movie.demo)) {
          const field = key as keyof typeof movie
          if (movie[field] === value) continue
          const choices = movieSettingOptions(state, movie)[field]
          expect(choices, field).toContain(value)
          movie = updateMovieSettings(state, movie, { [field]: value })
          state = updateMovieCamera(state, {}, movie)
        }
        const replay = shoot({ ...lesson, demo: state, movie: { ...lesson.movie, demo: movie } })
        expect(scoreLesson(lesson, replay, lesson.movie.seconds).score).toBe(100)
        expect(scoreLesson(lesson, replay, lesson.movie.seconds - 0.1).passed).toBe(false)
        return
      }
      const replay = shoot({ ...lesson, demo: state })
      expect(scoreLesson(lesson, replay).score).toBe(100)
    },
  )

  test.each(lessons)(
    '$id cannot be passed with an absent or severely misexposed subject',
    (lesson) => {
      const shot = shoot(lesson)
      expect(scoreLesson(lesson, { ...shot, x: -0.2 }).passed).toBe(false)
      expect(scoreLesson(lesson, { ...shot, exposureStops: 9 }).passed).toBe(false)
    },
  )

  test('a different framing inside the allowed zone still passes', () => {
    const lesson = lessons[0]!
    const shot = shoot(lesson)
    expect(scoreLesson(lesson, { ...shot, x: 0.57, y: 0.58 }).score).toBe(100)
  })

  test('a near miss has partial credit but selecting the wrong mode cannot pass', () => {
    const lesson = lessons[0]!
    const shot = shoot(lesson)
    const near = scoreLesson(lesson, { ...shot, exposureStops: 0.8 })
    expect(near.score).toBeGreaterThanOrEqual(80)
    expect(near.score).toBeLessThan(100)
    const wrong = scoreLesson(lesson, { ...shot, state: { ...shot.state, mode: 'M' } })
    expect(wrong.passed).toBe(false)
  })

  test('accepts an alternate pair in the manual portrait and a second mode in the final assignment', () => {
    const portrait = lessons[44]!
    const alternate = shoot({
      ...portrait,
      demo: { mode: 'M', aperture: 2.8, shutterSeconds: 1 / 500, iso: 100 },
    })
    expect(scoreLesson(portrait, alternate).score).toBe(100)
    const final = lessons[112]!
    const otherMode = shoot({
      ...final,
      demo: { mode: 'M', aperture: 8, focalLengthMm: 28, shutterSeconds: 1 / 25, iso: 100 },
    })
    expect(scoreLesson(final, otherMode).score).toBe(100)
  })

  test('a stored but inactive creative setting does not count in Basic Zone', () => {
    const lesson = lessons[74]!
    const hidden = shoot({ ...lesson, demo: { mode: 'A+', wb: 'tungsten' } })
    expect(scoreLesson(lesson, hidden).passed).toBe(false)
  })

  test('Auto ISO is distinct from manually selecting the same resolved ISO', () => {
    const lesson = lessons[39]!
    const demo = shoot(lesson)
    const manualIso = shoot({ ...lesson, demo: { ...lesson.demo, iso: demo.settings.iso } })
    expect(manualIso.settings.iso).toBe(demo.settings.iso)
    expect(scoreLesson(lesson, manualIso).passed).toBe(false)
  })

  test('meter lock matters when a spot reading is recomposed', () => {
    const lesson = lessons[51]!
    const recomposed = shoot({ ...lesson, demoMeterLock: false })
    expect(recomposed.exposureStops).toBeLessThan(-1)
    expect(scoreLesson(lesson, recomposed).passed).toBe(false)
  })

  test('freezing headlights does not satisfy a deliberate trail assignment', () => {
    const lesson = lessons[29]!
    const fast = shoot({ ...lesson, demo: { ...lesson.demo, shutterSeconds: 1 / 2000 } })
    expect(fast.motionPx).toBeLessThan(1)
    expect(scoreLesson(lesson, fast).passed).toBe(false)
  })

  test('normal exposure is incorrect for an intentional silhouette', () => {
    const lesson = lessons[52]!
    const shot = shoot(lesson)
    expect(scoreLesson(lesson, { ...shot, exposureStops: 0 }).passed).toBe(false)
  })

  test('a crossing at the same distance in the wrong direction fails the approach lesson', () => {
    const lesson = lessons[114]!
    const inbound = shoot(lesson)
    const outbound = shoot({ ...lesson, demoTime: 4.75 })
    expect(outbound.subjectDistanceM).toBeCloseTo(inbound.subjectDistanceM)
    expect(outbound.approachMps).toBeLessThan(0)
    expect(scoreLesson(lesson, outbound).passed).toBe(false)
  })

  test('a stale One-Shot lock cannot pass a sharp approach at the right distance', () => {
    const lesson = lessons[114]!
    const start = shoot(lesson)
    const later = shoot({ ...lesson, demoTime: 0.25 })
    expect(scoreLesson(lesson, later).passed).toBe(true)
    const locked = {
      ...later,
      settings: { ...later.settings, focusDistanceM: start.settings.focusDistanceM },
    }
    expect(scoreLesson(lesson, locked).passed).toBe(false)
  })

  test('a near bend is out of focus at the far pre-focus distance', () => {
    const lesson = lessons[119]!
    const near = shoot({ ...lesson, demoTime: 2.375 })
    expect(near.settings.focusDistanceM - near.subjectDistanceM).toBeGreaterThan(10)
    expect(scoreLesson(lesson, near).passed).toBe(false)
  })

  test('the short trail exercise accepts both intermediate third-stop speeds', () => {
    const lesson = lessons[121]!
    const alternate = shoot({ ...lesson, demo: { ...lesson.demo, shutterSeconds: 1 / 200 } })
    expect(scoreLesson(lesson, alternate).score).toBe(100)
  })

  test('the full-stop exercise resolves a third-stop Auto ISO absent from the manual list', () => {
    const shot = shoot(lessons[123]!)
    expect(shot.settings.iso).toBe(640)
    expect(cameraOptions(shot.state).iso).not.toContain(640)
  })

  test.each([
    { id: 125, offsets: [0, -1, 1] },
    { id: 126, offsets: [-1, -0.5, 0, 0.5, 1] },
  ])('all frames in AEB lesson $id are checked against their own target', ({ id, offsets }) => {
    const lesson = lessons[id - 1]!
    const state = shoot(lesson).state
    expect(aebOffsets(state)).toEqual(offsets)
    for (const offset of offsets) {
      const frame = shoot(lesson, true, offset)
      expect(Math.abs(frame.exposureStops - offset)).toBeLessThan(0.35)
      expect(scoreLesson(lesson, frame).score).toBe(100)
      expect(scoreLesson(lesson, { ...frame, exposureStops: offset + 1.5 }).passed).toBe(false)
    }
  })

  test.each([
    { id: 127, exposure: true },
    { id: 128, exposure: false },
  ])('the preview exercise $id changes live depth on V', ({ id, exposure }) => {
    const state = shoot(lessons[id - 1]!).state
    expect(displayPreview(state, false)).toEqual({ exposure, dof: false })
    expect(displayPreview(state, true)).toEqual({ exposure: true, dof: true })
  })

  test.each([
    { first: 129, second: 130, scale: 500, ev: 9 },
    { first: 133, second: 134, scale: 32, ev: 5 },
  ])(
    'lessons $first and $second vary exposure time at matched brightness',
    ({ first, second, scale, ev }) => {
      const a = shoot(lessons[first - 1]!)
      const b = shoot(lessons[second - 1]!)
      expect(a.settings.focalLengthMm).toBe(b.settings.focalLengthMm)
      expect(b.settings.shutterSeconds / a.settings.shutterSeconds).toBeCloseTo(scale)
      for (const frame of [a, b]) {
        const { aperture, shutterSeconds, iso } = frame.settings
        const ev100 = Math.log2(((aperture ** 2 / shutterSeconds) * 100) / iso)
        expect(Math.abs(ev100 - ev)).toBeLessThan(0.1)
        expect(frame.exposureStops).toBeCloseTo(ev - ev100, 5)
      }
      expect(scoreLesson(lessons[second - 1]!, a).passed).toBe(false)
    },
  )

  test('the two HDR briefs produce a moving exposure and a three-source skyline merge', () => {
    const falling = shoot(lessons[131]!)
    const skyline = shoot(lessons[134]!)
    expect(falling.settings.iso).toBe(800)
    expect(exposureStack(falling)).toBeUndefined()
    const stack = exposureStack(skyline)!
    expect(stack.hdr).toBe(true)
    expect(stack.samples.map((s) => s.duration).sort((a, b) => a - b)).toEqual([1, 2, 4])
    const wrong = shoot({ ...lessons[134]!, demo: { ...lessons[134]!.demo, hdr: 'off' } })
    expect(scoreLesson(lessons[134]!, wrong).passed).toBe(false)
  })

  test('the blue-hour cover accepts aperture priority and negative compensation', () => {
    const l = lessons[135]!
    const av = shoot({ ...l, demo: { ...l.demo, mode: 'Av', compensation: -2 / 3 } })
    expect(scoreLesson(l, av).score).toBe(100)
  })

  test('studio presets use legal lamp positions and brightness steps', () => {
    for (const lesson of lessons.filter((lesson) => lesson.scene === 'studio-portrait')) {
      for (const demo of [false, true]) {
        const light = shoot(lesson, demo).lighting!
        for (const [value, min, max, step] of [
          [light.azimuth, -135, 135, 5],
          [light.elevation, 0, 65, 5],
          [light.fillStops, 0, 5, 0.5],
          [light.ev100, 6, 14, 1],
          [light.kelvin, 2800, 7500, 100],
        ] as const) {
          expect(value).toBeGreaterThanOrEqual(min)
          expect(value).toBeLessThanOrEqual(max)
          expect(Number.isInteger(value / step)).toBe(true)
        }
      }
    }
  })

  test('the split and fill portraits keep the key and camera unchanged', () => {
    const split = shoot(lessons[138]!)
    const filled = shoot(lessons[139]!)
    expect(filled.state).toEqual(split.state)
    expect(filled.lighting).toEqual({ ...split.lighting, fillStops: 1.5 })
    expect(2 ** (split.lighting!.fillStops - filled.lighting!.fillStops)).toBe(8)
    expect(scoreLesson(lessons[139]!, split).passed).toBe(false)
  })

  test('equivalent light angles work but reversing left and right fails', () => {
    const lesson = lessons[137]!
    const alternate = shoot({ ...lesson, demoLighting: { azimuth: -50, elevation: 25 } })
    expect(scoreLesson(lesson, alternate).score).toBe(100)
    const reversed = shoot({ ...lesson, demoLighting: { azimuth: 50, elevation: 25 } })
    expect(scoreLesson(lesson, reversed).passed).toBe(false)
  })

  test('rim lighting is independent of aperture and the fill setting', () => {
    const lesson = lessons[140]!
    const off = shoot({ ...lesson, demoLighting: { ...lesson.demoLighting, rim: false } })
    expect(scoreLesson(lesson, off).passed).toBe(false)
  })

  test('white balance is graded relative to the current lamp, not a fixed preset', () => {
    const lesson = lessons[141]!
    const alternate = shoot({
      ...lesson,
      demoLighting: { kelvin: 3400 },
      demo: { ...lesson.demo, kelvin: 3300 },
    })
    expect(scoreLesson(lesson, alternate).score).toBe(100)
    const mismatch = shoot({ ...lesson, demo: { ...lesson.demo, kelvin: 5200 } })
    expect(scoreLesson(lesson, mismatch).passed).toBe(false)
    const hidden = shoot({ ...lesson, demo: { ...lesson.demo, wb: 'auto' } })
    expect(scoreLesson(lesson, hidden).passed).toBe(false)
  })

  test('two stops of key brightness correct the studio exposure without moving any camera dial', () => {
    const lesson = lessons[142]!
    const a = shoot(lesson, false)
    const b = shoot(lesson)
    expect(b.state).toEqual(a.state)
    expect(b.meter - a.meter).toBeCloseTo(2)
    expect(b.exposureStops - a.exposureStops).toBeCloseTo(2)
    expect(Math.abs(b.exposureStops)).toBeLessThan(0.05)
    const isoOnly = shoot({
      ...lesson,
      demo: { ...lesson.demo, iso: 400 },
      demoLighting: { ev100: 10 },
    })
    expect(isoOnly.exposureStops).toBeCloseTo(b.exposureStops)
    expect(scoreLesson(lesson, isoOnly).passed).toBe(false)
  })

  test('the studio commission accepts a second exposure mode and different lamp positions', () => {
    const l = lessons[143]!
    const tv = shoot({
      ...l,
      demo: { ...l.demo, mode: 'Tv', shutterSeconds: 1 / 250 },
      demoLighting: { azimuth: 55, elevation: 35, fillStops: 2.5, rim: true, ev100: 11 },
    })
    expect(scoreLesson(l, tv).score).toBe(100)
  })
})
