import { describe, it, expect } from 'vitest'
import { entries, label, tips } from '../../src/ui/quick/reference'
import { iconTasks } from '../../src/ui/quick/iconTasks'
import { photoLayout } from '../../src/ui/quick/items'
import { SCENES } from '../../src/world/catalog'

describe('Q icon exercises', () => {
  it('matches the sample still photograph layout and values', () => {
    expect(entries.map((e) => e.id)).toEqual(photoLayout)
    expect(entries.map((e) => e.value)).toEqual([
      'point',
      'oneShot',
      'auto',
      'FL',
      'single',
      'center',
      'true',
      'auto',
      'portrait',
      'off',
      '3:2',
    ])
    expect(new Set(iconTasks.map((x) => x.field))).toEqual(new Set(photoLayout))
  })
  it.each(iconTasks)('offers a reachable value for $field in each language', (task) => {
    const entry = entries.find((e) => e.id === task.field)!
    const value = entry.values.find((x) => String(x) === task.value)
    expect(value).toBeDefined()
    for (const lang of ['zh', 'en'] as const) {
      expect(label(entry.id, value!, lang).length).toBeGreaterThan(0)
      expect(SCENES[task.scene].name[lang]).toBeTruthy()
      expect(task[lang].length).toBeGreaterThan(10)
      expect(tips[task.field]![lang === 'zh' ? 0 : 1].length).toBeGreaterThan(10)
    }
  })
})
