import type { BodyKey } from '../../camera/controls'
import { cameraOptions, isoLabel, movieSettingOptions, shutterLabel } from '../../camera'
import { isoRange, type IsoLimits } from '../../camera/iso'
import type { Lang } from '../../i18n'
import type { Studio } from '../../studio/Studio'
import type { MenuItem } from '../body/menuMap'

type Speed = 'iso' | 'movieSpeed'
type Range = 'isoRange' | 'autoRange' | 'movieRange'
export type IsoEditor = Speed | Range | 'minShutter'
export interface SpeedDraft {
  kind: 'speed'
  id: Speed
  value: number
  values: readonly number[]
}
export interface RangeDraft {
  kind: 'range'
  id: Range
  min: number
  max: number
  limits: IsoLimits
  cursor: 'min' | 'max' | 'ok' | 'cancel'
  editing: number | null
}
export interface ThresholdDraft {
  kind: 'threshold'
  id: 'minShutter'
  auto: boolean
  bias: number
  seconds: number
  biases: readonly number[]
  speeds: readonly number[]
}
export type IsoDraft = SpeedDraft | RangeDraft | ThresholdDraft

export function isoTitle(id: IsoEditor, lang: Lang) {
  if (id === 'iso' || id === 'movieSpeed') return lang === 'zh' ? 'ISO感光度' : 'ISO speed'
  if (id === 'autoRange') return lang === 'zh' ? '自动范围' : 'Auto range'
  if (id === 'minShutter') return lang === 'zh' ? '最低快门速度' : 'Min. shutter spd.'
  return lang === 'zh' ? 'ISO感光度范围' : 'ISO speed range'
}
export function isoValue(value: number, movie: boolean, lang: Lang) {
  if (!value) return lang === 'zh' ? '自动' : 'Auto'
  return movie && value > 25600 ? 'H(' + value + ')' : isoLabel(value)
}
export function thresholdLabel(seconds: number) {
  return seconds === 0.5 ? '0"5' : seconds === 1 ? '1"' : shutterLabel(seconds)
}

// Each dialog edits a private draft. Only its final OK writes camera settings.
export function startIso(s: Studio, id: IsoEditor, target?: MenuItem): IsoDraft {
  const p = s.state,
    o = s.options
  if (id === 'iso' || id === 'movieSpeed')
    return { kind: 'speed', id, value: p.iso, values: o.iso! }
  if (id === 'minShutter')
    return {
      kind: 'threshold',
      id,
      auto: !p.minShutter,
      bias: p.minShutterBias,
      seconds: p.minShutter || 1 / 125,
      speeds: o.minShutter!.slice(1),
      biases: cameraOptions({ ...p, minShutter: 0 }).minShutterBias!,
    }
  const cursor =
    target === 'manualIsoMax' ||
    target === 'autoIsoMax' ||
    target === 'movieIsoMax' ||
    target === 'extendedIso'
      ? 'max'
      : 'min'
  if (id === 'movieRange') {
    const m = s.movie!,
      limits = movieSettingOptions(p, m)
    return {
      kind: 'range',
      id,
      cursor,
      editing: null,
      min: m.movieIsoMin,
      max: m.movieIsoMax,
      limits: { min: limits.movieIsoMin!, max: limits.movieIsoMax! },
    }
  }
  const auto = id === 'autoRange'
  return {
    kind: 'range',
    id,
    cursor,
    editing: null,
    min: auto ? p.autoIsoMin : p.manualIsoMin,
    max: auto ? p.autoIsoMax : p.manualIsoMax,
    limits: {
      min: auto ? o.autoIsoMin! : o.manualIsoMin!,
      max: auto ? o.autoIsoMax! : o.manualIsoMax!,
    },
  }
}

export function saveIso(s: Studio, d: IsoDraft) {
  switch (d.kind) {
    case 'speed':
      s.set({ iso: d.value })
      break
    case 'threshold':
      s.set({ minShutter: d.auto ? 0 : d.seconds, minShutterBias: d.bias })
      break
    case 'range':
      if (d.id === 'autoRange') s.set({ autoIsoMin: d.min, autoIsoMax: d.max })
      else if (d.id === 'movieRange') s.setMovie({ movieIsoMin: d.min, movieIsoMax: d.max })
      else s.set({ manualIsoMin: d.min, manualIsoMax: d.max })
  }
}

function step(values: readonly number[], current: number, n: number) {
  return values[Math.max(0, Math.min(values.length - 1, values.indexOf(current) + n))]!
}
const cells = ['min', 'max', 'ok', 'cancel'] as const
export function selectIsoCell(
  d: RangeDraft,
  cursor: RangeDraft['cursor'],
): RangeDraft | 'apply' | 'cancel' {
  if (cursor === 'cancel') return 'cancel'
  if (cursor === 'ok') return 'apply'
  if (d.editing === null) return { ...d, cursor, editing: d[cursor] }
  const min = d.cursor === 'min'
  const range = isoRange(min ? d.editing : d.min, min ? d.max : d.editing, d.limits, min)
  return { ...d, ...range, cursor, editing: cursor === d.cursor ? null : range[cursor] }
}
export const speedColumns = 7
export function isoInput(d: IsoDraft, key: BodyKey, direction = 1): IsoDraft | 'apply' | 'cancel' {
  if (key === 'menu')
    return d.kind === 'range' && d.editing !== null ? { ...d, editing: null } : 'cancel'
  if (key === 'q' || key === 'set') return d.kind === 'range' ? selectIsoCell(d, d.cursor) : 'apply'
  if (key === 'info' && d.kind === 'speed') return { ...d, value: 0 }
  if (!['main', 'quick', 'left', 'right', 'up', 'down'].includes(key)) return d
  const n = key === 'left' || key === 'up' ? -1 : key === 'right' || key === 'down' ? 1 : direction
  const vertical = key === 'up' || key === 'down'
  switch (d.kind) {
    case 'range': {
      if (d.editing !== null) {
        const values = d.cursor === 'min' ? d.limits.min : d.limits.max
        return { ...d, editing: step(values, d.editing, vertical ? -n : n) }
      }
      const i = cells.indexOf(d.cursor)
      const next = vertical
        ? i ^ 2
        : key === 'left' || key === 'right'
          ? i ^ 1
          : (i + (n % 4) + 4) % 4
      return { ...d, cursor: cells[next]! }
    }
    case 'threshold':
      if (key === 'quick' || vertical) return { ...d, auto: !d.auto }
      if (d.auto) return { ...d, bias: step(d.biases, d.bias, n) }
      return { ...d, seconds: step(d.speeds, d.seconds, key === 'main' ? -n : n) }
    case 'speed':
      return { ...d, value: step(d.values, d.value, vertical ? n * speedColumns : n) }
  }
}
