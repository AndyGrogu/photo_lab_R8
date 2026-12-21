import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CAMERA,
  DEFAULT_MOVIE,
  MODES,
  cameraOptions,
  updateCamera,
  isBasic,
  type Mode,
} from '../../src/camera'
import { DEFAULT_CONTROLS } from '../../src/camera/controlMaps'
import { lessons, chapters } from '../../src/courses'
import type { Grade } from '../../src/courses/types'
import { operations } from '../../src/courses/chapters/operations'
import { channelBins } from '../../src/optics/histogram'
import type { Studio } from '../../src/studio/Studio'
import { menuPages, menuRoute, submenus, infoPage } from '../../src/ui/body/menuMap'
import { bodyGuide, lessonTarget } from '../../src/ui/body/bodyGuide'
import { shootingDials, shootingButtons } from '../../src/ui/camera/assigned'
import { photoLayout, movieLayout, quickFields, visibleRange } from '../../src/ui/quick/items'
import { initialView, nextInfo, patchProfile, savedDisplay } from '../../src/ui/view'

function body(mode: Mode = 'Av', movie = false) {
  const state = updateCamera(DEFAULT_CAMERA, { mode })
  return {
    state,
    options: cameraOptions(state),
    mode,
    movie: movie ? DEFAULT_MOVIE : null,
    controls: DEFAULT_CONTROLS,
  } as Studio
}
const context = {
  info: 1,
  afArea: false,
  multi: -1,
  field: 'shutterSeconds',
  main: 'aperture',
  quick: 'compensation',
  quickItems: photoLayout,
} as const
const pending: Grade = {
  label: { zh: '练习', en: 'Practice' },
  actual: { zh: '未完成', en: 'Pending' },
  hint: { zh: '对准交点', en: 'Use an intersection' },
  passed: false,
}

describe('C013 menu and LCD training paths', () => {
  it.each(MODES)('keeps the right red page, row and group for %s', (mode) => {
    for (const movie of [false, true]) {
      const s = body(mode, movie)
      const pages = menuPages(s)
      const zone = isBasic(s.state)
      const page = movie ? 7 : zone ? 3 : 9
      const row = movie ? 7 : zone ? 4 : 3
      expect(infoPage(s)).toBe(page)
      expect(pages[page - 1]!.rows[row - 1]).toBe('shootingInfo')
      expect(menuRoute(pages, 'grid', null)).toEqual({ page: page - 1, item: 'shootingInfo' })
      expect(menuRoute(pages, 'grid', 'shootingInfo')?.item).toBe('grid')
      expect(menuRoute(pages, 'luminance', 'shootingInfo')?.item).toBe('histogram')
      expect(menuRoute(pages, 'luminance', 'histogram')?.item).toBe('luminance')
      expect(menuRoute(pages, 'distanceUnit', 'shootingInfo')?.item).toBe('lensInfo')
      expect(menuRoute(pages, 'distanceUnit', 'lensInfo')?.item).toBe('distanceDisplay')
      const mfPage = pages.find((p) => p.rows.includes('focusGuide'))!
      expect(mfPage.rows.slice(0, 2)).toEqual(['mfPeak', 'focusGuide'])
      expect(mfPage.page).toBe(zone ? (movie ? 3 : 4) : 5)
      expect(menuRoute(pages, 'peakColor', null)?.item).toBe('mfPeak')
      expect(pages.filter((p) => p.zone === 'custom')).toHaveLength(zone ? 0 : 5)
      expect(pages.find((p) => p.zone === 'play' && p.page === 4)!.rows.slice(1, 4)).toEqual([
        'playAlert',
        'playFocus',
        'playGrid',
      ])
    }
  })
  it('locates the grid and C.Fn entries without confusing still/movie settings', () => {
    expect(submenus.shootingInfo.slice(3, 5)).toEqual(['grid', 'histogram'])
    const pages = menuPages(body())
    const controls = pages.find((page) => page.zone === 'custom' && page.page === 3)!
    expect(controls.rows).toEqual([
      'reverseDials',
      'reverseRing',
      'swapDials',
      'buttons',
      'dials',
      'resetControls',
    ])
    expect(menuRoute(pages, 'autoIsoMax', 'isoSetup')?.item).toBe('autoRange')
    expect(menuRoute(menuPages(body('M', true)), 'autoIsoMax', 'movieIsoSetup')?.item).toBe(
      'movieAuto',
    )
    expect(menuRoute(pages, 'focusComposite', null)?.item).toBe('focusSeries')
  })
  it('uses six controls left and five below Return at right on the default stills overlay', () => {
    expect(quickFields(body(), photoLayout)).toEqual([
      'afArea',
      'af',
      'subject',
      'jpeg',
      'drive',
      'metering',
      'antiFlicker',
      'wb',
      'style',
      'shootFilter',
      'area',
    ])
    expect(movieLayout).toHaveLength(11)
    expect(quickFields(body('A+'), photoLayout)).toContain('assist')
    expect(quickFields(body('Filter', true), movieLayout)).toContain('movieFilter')
    for (const count of [1, 5, 8, 12, 40, 77]) {
      for (let i = 0; i < count; i++) {
        const r = visibleRange(count, i)
        expect(i >= r.left && i < r.right && r.right <= count && r.right - r.left <= 8).toBe(true)
      }
    }
  })
  it('isolates display profiles, preserves disabled screens and never starts movies on a black LCD', () => {
    const profile = {
      ...initialView,
      grid: 3,
      rgb: true,
      ...patchProfile(initialView, { enabled: false }),
    }
    expect(nextInfo(profile, false)).toBe(2)
    expect(nextInfo({ ...profile, info: 4 }, false)).toBe(5)
    expect(nextInfo({ ...profile, info: 4 }, true)).toBe(2)
    expect(savedDisplay(JSON.stringify(profile), false)).toMatchObject({
      info: 2,
      grid: 3,
      rgb: true,
    })
    const onlyBlack = {
      ...profile,
      profiles: profile.profiles.map((p, i) => ({ ...p, enabled: i === 4 })),
    }
    expect(savedDisplay(JSON.stringify(onlyBlack), true)).toEqual(initialView)
    expect(savedDisplay(JSON.stringify(onlyBlack), false).info).toBe(5)
    expect(savedDisplay('bad storage', false)).toBe(initialView)
    expect(initialView.profiles[0]!.enabled).toBe(true)
  })
  it('splits the colour channels into independent 64-bin graphs', () => {
    const [r, g, b] = channelBins(
      new Uint8ClampedArray([255, 0, 0, 255, 255, 128, 3, 255, 90, 250, 0, 255]),
    )
    expect(r![63]).toBe(2)
    expect(g![32]).toBe(1)
    expect(b![0]).toBe(3)
  })
})
describe('teaching the physical controls', () => {
  it('distinguishes Fv reset, AF point navigation, and direct button assignment', () => {
    const s = body('Fv')
    const mapping = (enabled: boolean) =>
      shootingButtons(
        s,
        'en',
        enabled,
        () => {},
        () => {},
      )
    expect(
      ['up', 'left', 'down', 'right'].map((k) =>
        mapping(true).map(k as 'up' | 'left' | 'down' | 'right'),
      ),
    ).toEqual(['erase', 'erase', 'eraseAll', 'eraseAll'])
    expect(mapping(false).map('down')).toBe('down')
    s.controls = { ...s.controls, still: { ...s.controls.still, down: 'directAF', set: 'off' } }
    expect(mapping(true).map('down')).toBe('down')
    expect(mapping(true).map('set')).toBeUndefined()
    expect(mapping(true).map('q')).toBe('q')
    expect(mapping(false).map('set')).toBe('set')
  })
  it('can swap and reverse shooting dials without altering menu and M-Fn navigation', () => {
    const s = body('M')
    s.controls = { ...s.controls, swapDials: true, reverseDials: true }
    expect(shootingDials(s, 'shutterSeconds', 'aperture', true).main).toMatchObject({
      field: 'aperture',
      sign: -1,
    })
    expect(shootingDials(s, 'drive', 'af', false).main).toMatchObject({ field: 'drive', sign: 1 })
  })
  it('follows an unfinished composition goal after setting the grid, then signals readiness', () => {
    const lesson = lessons.find((l) => l.id === 153)!
    const results = { passed: false, score: 40, grades: lesson.goals.map(() => pending) }
    const s = body()
    expect(bodyGuide(lessonTarget(lesson, results), s, 'zh', context)).toMatchObject({
      key: 'menu',
    })
    results.grades[0] = { ...pending, passed: true }
    const after = bodyGuide(lessonTarget(lesson, results), s, 'zh', context)!
    expect(after).toMatchObject({ key: null, hint: '对准交点' })
    const ready = { ...results, grades: results.grades.map((g) => ({ ...g, passed: true })) }
    expect(bodyGuide(lessonTarget(lesson, ready), s, 'en', context)?.key).toBe('shutter')
    expect(bodyGuide(undefined, s, 'zh', context)).toBeUndefined()
  })
  it('changes the next control after a button assignment and instructs AF-ON in both languages', () => {
    const s = body('Tv')
    const target = { goal: { type: 'operation', action: 'backFocus' } as const, grade: pending }
    expect(bodyGuide(target, s, 'en', context)?.key).toBe('menu')
    s.controls = { ...s.controls, still: { ...s.controls.still, half: 'meter' } }
    for (const lang of ['zh', 'en'] as const) {
      expect(bodyGuide(target, s, lang, context)?.key).toBe('afOn')
      expect(bodyGuide('ready', s, lang, context)?.hint).toContain('AF-ON')
    }
  })
  it('teaches every required action at least once and keeps keyboard-only shortcuts out of these instructions', () => {
    const tasks = lessons.flatMap((l) => l.goals.filter((g) => g.type === 'operation'))
    expect(chapters).toHaveLength(28)
    expect(lessons.filter((l) => l.chapter === 27).map((l) => l.id)).toEqual(
      Array.from({ length: 48 }, (_, i) => 217 + i),
    )
    expect(lessons).toHaveLength(283)
    expect(tasks).toHaveLength(43)
    expect(new Set(tasks.map((g) => g.action))).toEqual(new Set(Object.keys(operations)))
    for (const op of Object.values(operations)) {
      expect(op.hint.en).not.toMatch(/keyboard|spacebar|ctrl|shortcut/i)
      expect(op.hint.zh).not.toMatch(/按空格|键盘|快捷键/)
    }
  })
})
