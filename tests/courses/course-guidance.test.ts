import { describe, expect, it } from 'vitest'
import {
  actualMode,
  cameraOptions,
  movieOptions,
  resolveCamera,
  updateCamera,
  type CameraState,
} from '../../src/camera'
import { DEFAULT_CONTROLS } from '../../src/camera/controlMaps'
import { DEFAULT_AIDS } from '../../src/camera/manualFocus'
import { lessons, scoreLesson } from '../../src/courses'
import type { Operation } from '../../src/courses/chapters/operations'
import { setup, type Studio } from '../../src/studio/Studio'
import { bodyGuide, lessonTarget, statusDirection } from '../../src/ui/body/bodyGuide'
import { menuPages, menuRoute } from '../../src/ui/body/menuMap'
import { shoot } from './lessonFrame'
import { viewfinderDials } from '../../src/ui/camera/assigned'
import { photoLayout, movieLayout, quickFields, type Field } from '../../src/ui/quick/items'
import { SCENES } from '../../src/world/catalog'

const live = {
  info: 1,
  afArea: false,
  multi: -1,
  field: 'shutterSeconds',
  main: 'aperture',
  quick: 'compensation',
  quickItems: photoLayout,
} as const
const black = { ...live, info: 5 }

function exercise(id: number, changes: Partial<CameraState> = {}, operations: Operation[] = []) {
  const lesson = lessons.find((l) => l.id === id)!
  const scene = SCENES[lesson.scene]
  const state = updateCamera(setup(lesson.scene, lesson).state, changes)
  const s = {
    state,
    mode: actualMode(state),
    controls: DEFAULT_CONTROLS,
    movie: null,
    aids: DEFAULT_AIDS,
    magnification: 1,
  } as Studio
  const grades = scoreLesson(lesson, {
    ...shoot(lesson, false),
    state,
    operations,
    settings: resolveCamera(state, scene.ev100, scene.kelvin),
    movie: null,
    prefocused: true,
    subjectDistanceM: scene.subjectDistanceM,
    backgroundDistanceM: scene.backgroundDistanceM,
    x: 0.5,
    y: 0.5,
    exposureStops: 0,
    bracketEV: 0,
    crop: 1,
    motionPx: 0,
    shakePx: 0,
    approachMps: 0,
  })
  const target = lessonTarget(lesson, grades)
  return { s, target, grades, demo: lesson.demo }
}

describe('lesson hints follow the screen and the unfinished goal', () => {
  it.each([
    [8, 9, 3],
    [153, 9, 3],
    [195, 3, 4],
  ] as const)(
    'locates the correct stills grid menu for lesson %i and requires an actual operation',
    (id, page, row) => {
      const { s, target } = exercise(id)
      const pending = bodyGuide(target, s, 'zh', live)!
      expect(pending.key).toBe('menu')
      expect(pending.hint).toContain('拍摄 ' + page)
      expect(pending.hint).toContain('第 ' + row + ' 项')
      expect(pending.hint).toContain('第 4 项「显示网格线」')
      expect(bodyGuide(target, s, 'en', live)?.hint).toContain(
        'Shoot ' + page + ', Quick Control to row ' + row,
      )
      const lesson = lessons[id - 1]!
      const example = shoot(lesson, true)
      expect(scoreLesson(lesson, { ...example, operations: [] }).passed).toBe(false)
      expect(scoreLesson(lesson, example).score).toBe(100)
    },
  )
  it('locates ISO and Kelvin settings using factory controls in the field lessons', () => {
    for (const id of [166, 168, 169, 170, 176]) {
      const steps = lessons[id - 1]!.steps
      expect(steps.map((s) => s.zh).join('')).toMatch(/M-Fn.*第 3 组.*速控转盘.*ISO/)
      const isoStep = steps.find((s) => s.en.includes('M-Fn'))!
      expect(isoStep.en).toMatch(/group 3/i)
      expect(isoStep.en).toMatch(/M-Fn.*Quick Control/)
    }
    const colour = lessons[185]!.steps.map((s) => s.zh).join('')
    expect(colour).toMatch(/MENU.*拍摄 4.*白平衡.*速控转盘.*K.*主拨盘.*4400/)
  })
  it.each(lessons)('only recommends controls on the active camera in lesson $id', (lesson) => {
    for (const demo of [false, true]) {
      const frame = shoot(lesson, demo)
      const { state, movie, settings } = frame
      const options = movie ? movieOptions(state, movie) : cameraOptions(state)
      const s = {
        state,
        movie,
        frame,
        options,
        mode: settings.actualMode,
        controls: DEFAULT_CONTROLS,
        aids: DEFAULT_AIDS,
        magnification: 1,
      } as Studio
      const quickItems = quickFields(s, movie ? movieLayout : photoLayout)
      const { main, quick } = viewfinderDials(s, live.field)
      const context = { ...live, main: main.field, quick: quick.field, quickItems }
      const grades = scoreLesson(lesson, frame)
      const first = lessonTarget(lesson, grades)
      if (!demo) expect(first).not.toBe('ready')
      for (const [i, goal] of lesson.goals.entries()) {
        const grade = grades.grades[i]!
        const tip = bodyGuide({ goal, grade, demo: lesson.demo }, s, 'zh', context)!
        if (tip.menu) expect(menuRoute(menuPages(s), tip.menu, null), grade.label.zh).toBeDefined()
        if (tip.quick) expect(quickItems, grade.label.zh).toContain(tip.quick)
        if (
          !grade.passed &&
          goal.type === 'control' &&
          (goal.field === 'filter' || goal.field === 'scn')
        ) {
          const needed = goal.field === 'filter' ? 'Filter' : 'SCN'
          expect(tip.key).toBe(s.mode === needed ? 'set' : 'mode')
        }
      }
    }
  })

  it('guides manual focus from MENU to the lens ring and checks focus visually', () => {
    const { s, target } = exercise(56)
    const first = bodyGuide(target, s, 'zh', live)
    expect(first).toMatchObject({ key: 'menu', menu: 'focusGuide' })
    expect(first?.hint).toContain('对焦向导')
    s.aids = { ...s.aids, guide: true }
    const hint = bodyGuide(target, s, 'zh', live)
    expect(hint?.key).toBe('lens')
    expect(hint?.hint).toContain('往近处')
    expect(bodyGuide('ready', s, 'zh', live)?.hint).toContain('测光')
    expect(bodyGuide('ready', s, 'en', live)?.hint).toContain('meter')
  })
  it('keeps the student in Av and explains the aperture-speed connection', () => {
    const a = exercise(24)
    const tip = bodyGuide(a.target, a.s, 'zh', live)!
    expect(tip).toMatchObject({ key: 'main', field: 'aperture' })
    expect(tip.hint).toMatch(/主拨盘.*Av.*减小光圈值/)
    expect(tip.hint).not.toContain('Tv')
    expect(bodyGuide(a.target, a.s, 'en', live)?.hint).toMatch(/Main.*Av.*lower the f-number/)
  })

  it.each([69, 70])('routes Bulb lesson %i to the timer instead of Tv or M', (id) => {
    const { s, target } = exercise(id, {
      mode: 'B',
      tripod: true,
      iso: id === 69 ? 100 : 0,
      shutterSeconds: id === 69 ? 30 : 64,
    })
    const tip = bodyGuide(target, s, 'zh', live)!
    expect(tip).toMatchObject({ key: 'menu', menu: 'bulb' })
    expect(tip.hint).toContain('B 门定时器')
    expect(tip.hint).toContain(id === 69 ? '延长' : '缩短')
    expect(bodyGuide(target, s, 'en', live)?.hint).toContain('Bulb timer')
    const pages = menuPages(s)
    expect(menuRoute(pages, tip.menu!, null)).toEqual({ page: 6, item: 'bulb' })
    expect(pages[6]!.rows[2]).toBe('bulb')
  })

  it.each([
    [159, 'subject'],
    [200, 'antiFlicker'],
  ] as const)(
    'returns to live Q in lesson %i for an item missing from the black screen',
    (id, desired) => {
      const { s, target } = exercise(id)
      expect(bodyGuide(target, s, 'zh', black)).toMatchObject({ key: 'info', quick: desired })
      expect(statusDirection('compensation', desired)).toBe('menu')
      expect(bodyGuide(target, s, 'en', live)).toMatchObject({ key: 'set', quick: desired })
    },
  )

  it('guides 197 across the black screen and keeps ISO active past the first click', () => {
    const start = exercise(197)
    expect(bodyGuide(start.target, start.s, 'en', live)?.key).toBe('info')
    expect(bodyGuide(start.target, start.s, 'zh', black)).toMatchObject({
      key: 'set',
      quick: 'iso',
    })
    const path: Field[] = ['compensation', 'shutterSeconds', 'aperture', 'iso']
    expect(path.map((item) => statusDirection(item, 'iso'))).toEqual([
      'up',
      'right',
      'right',
      'main',
    ])
    for (const iso of [500, 640, 800, 1000, 1250]) {
      const { s, target } = exercise(197, { iso }, ['blackIso'])
      expect(bodyGuide(target, s, 'zh', black)).toMatchObject({ key: 'set', quick: 'iso' })
    }
    const end = exercise(197, { iso: 1600 }, ['blackIso'])
    expect(end.target).toBe('ready')
    expect(bodyGuide(end.target, end.s, 'en', black)?.key).toBe('info')
    expect(bodyGuide(end.target, end.s, 'zh', live)?.key).toBe('shutter')
  })

  it.each([71, 72])('prepares lesson %i before registration and recalls the saved slot', (id) => {
    const start = exercise(id)
    const { mode: slot, customMode: base, ...values } = start.demo
    const context = { ...live, main: id === 71 ? 'aperture' : 'shutterSeconds' } as const
    expect(bodyGuide(start.target, start.s, 'en', context)?.key).toBe('main')
    const ready = exercise(id, values)
    expect(bodyGuide(ready.target, ready.s, 'zh', context)).toMatchObject({
      key: 'menu',
      menu: 'register',
    })
    const saved = { ...context, presets: { [slot!]: ready.s.state } }
    expect(bodyGuide(ready.target, ready.s, 'zh', saved)?.key).toBe('mode')
    expect(bodyGuide(ready.target, ready.s, 'en', saved)?.hint).toContain(slot!)
    const empty = exercise(id, { mode: slot!, customMode: 'P' })
    expect(bodyGuide(empty.target, empty.s, 'en', context)?.hint).toContain(base!)
  })

  it('keeps the remapped control active after an initial ISO change', () => {
    const rear = exercise(206, { iso: 200 }, ['dialIso'])
    const dial = bodyGuide(rear.target, rear.s, 'en', { ...live, quick: 'iso' })
    expect(dial?.key).toBe('quick')
    expect(dial?.hint).not.toContain('M-Fn')
    const ring = exercise(207, { iso: 500 }, ['ringIso'])
    ring.s.controls = { ...ring.s.controls, dials: { ...ring.s.controls.dials, ring: 'iso' } }
    expect(bodyGuide(ring.target, ring.s, 'zh', live)?.key).toBe('lens')
  })

  it.each([
    [96, 'soft', 'filterLevel'],
    [99, 'toy', 'toyTone'],
  ] as const)('highlights the dedicated Q effect icon in lesson %i', (id, filter, field) => {
    const { target, s } = exercise(id, { mode: 'Filter', filter })
    const tip = bodyGuide(target, s, 'en', { ...live, quick: field, quickItems: ['filter', field] })
    expect(tip).toMatchObject({ key: 'set', quick: field })
    const advanced = bodyGuide(target, s, 'zh', live)
    expect(advanced).toMatchObject({ key: 'set', quick: 'shootFilter', field })
  })
})
