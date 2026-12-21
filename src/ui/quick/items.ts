import {
  cameraLabel,
  fieldLabel,
  movieFieldLabel,
  movieLabel,
  movieSettingOptions,
  updateMovieSettings,
  isBasic,
  type CameraField,
  type MovieField,
} from '../../camera'
import type { Lang } from '../../i18n'
import { allowedSizes, aspectChoices, photoSize } from '../../studio/format'
import type { Studio } from '../../studio/Studio'

export type Field =
  CameraField | MovieField | 'jpeg' | 'area' | 'recordSize' | 'assist' | 'mic' | 'phones'
export interface Entry {
  id: Field
  name: string
  value: string
  text: string
  options: { value: string; label: string; apply: () => void }[]
  detail?: Field | undefined
  reason?: string
}
export const lcdRows: Field[][] = [
  ['shutterSeconds', 'aperture', 'iso'],
  ['compensation'],
  ['style', 'wb', 'wbAB', 'alo'],
  ['afArea', 'af', 'metering', 'drive', 'jpeg'],
]

export const photoLayout: Field[] = [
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
]
export const movieLayout: Field[] = [
  'afArea',
  'subject',
  'mic',
  'phones',
  'recordSize',
  'digitalIs',
  'wb',
  'style',
  'shootMovieFilter',
  'digitalZoom',
  'movieTimer',
]
export const photoExtras: Field[] = [
  'hdr',
  'alo',
  'clarity',
  'eye',
  'iso',
  'compensation',
  'servoWhole',
  'shutterMode',
]
export const movieExtras: Field[] = ['af', 'eye', 'iso', 'compensation', 'crop', 'autoSlow']

// C013, Basic Shooting: the Basic Zone has its own fixed layout.
// The right column always starts under Return, even with fewer than six items on the left.
export function quickSplit(s: Studio, fields: Field[]) {
  return !s.movie && isBasic(s.state) ? fields.indexOf('area') : 6
}

export function quickLocation(s: Studio, fields: Field[], id: Field, lang: Lang) {
  const pos = fields.indexOf(id)
  if (pos < 0) return ''
  return slotLocation(pos, quickSplit(s, fields), lang)
}
export function slotLocation(pos: number, split: number, lang: Lang) {
  const left = pos < split
  const row = left ? pos + 1 : pos - split + 2
  if (lang === 'zh') return (left ? '左' : '右') + '列第 ' + row + ' 格'
  return (left ? 'Left' : 'Right') + ', row ' + row
}

export function quickFields(s: Studio, layout: Field[]): Field[] {
  if (s.movie && s.mode === 'Filter')
    return [
      'movieFilter',
      s.movie.movieFilter === 'miniature' ? 'miniatureSpeed' : 'movieFilterLevel',
      'afArea',
      'subject',
      'phones',
      'recordSize',
      'movieTimer',
    ]
  if (s.movie || !isBasic(s.state)) return layout
  const keys: Field[] = []
  if (s.mode === 'Filter') {
    keys.push('filter')
    if (s.options.filterLevel) keys.push('filterLevel')
    if (s.options.toyTone) keys.push('toyTone')
    keys.push('afArea', 'subject', 'jpeg', 'drive')
  } else if (s.mode === 'SCN') {
    keys.push('scn')
    if (s.options.panEffect) keys.push('panEffect')
    if (s.options.foodTone) keys.push('foodTone')
    if (s.options.panoDirection) keys.push('panoDirection')
    keys.push('afArea', 'drive', 'jpeg')
    if (s.options.eye) keys.push('eye')
  } else {
    if (s.mode === 'A+') keys.push('assist')
    keys.push('afArea', 'subject', 'drive', 'jpeg')
  }
  return [...keys, 'area', 'recordSize']
}

export function quickEntry(s: Studio, id: Field, lang: Lang): Entry {
  const p = s.state,
    a = s.frame.settings,
    m = id === 'recordSize' ? (s.movie ?? s.videoPrefs) : s.movie
  const t = (zh: string, en: string) => (lang === 'zh' ? zh : en)
  const unavailable = t('此模式下不可更改', 'Unavailable in this mode')
  if (id === 'jpeg') {
    const options = allowedSizes(s.area).flatMap((size) =>
      (size === 'S2' ? [true] : [true, false]).map((fine) => {
        const dim = photoSize(s.area, size, s.portrait)
        return {
          value: (fine ? 'F' : 'N') + size,
          label:
            size +
            ' ' +
            (fine ? t('优', 'Fine') : t('普通', 'Normal')) +
            ' · ' +
            dim.width +
            ' × ' +
            dim.height,
          apply: () => s.setFormat(s.area, size, s.portrait, fine),
        }
      }),
    )
    const value = (s.fine || s.outputSize === 'S2' || s.composite ? 'F' : 'N') + s.outputSize
    return {
      id,
      name: t('图像画质', 'Image quality'),
      value,
      text: options.find((x) => x.value === value)!.label,
      options: s.panorama || s.composite ? [] : options,
    }
  }
  if (id === 'area') {
    const options = aspectChoices.map((value) => ({
      value,
      label:
        value === '3:2'
          ? t('全画幅 3:2', 'Full-frame 3:2')
          : value === '1.6×'
            ? t('1.6× 裁切', '1.6× crop')
            : value,
      apply: () => s.setFormat(value, s.size),
    }))
    return {
      id,
      name: t('静止图像裁切/长宽比', 'Still img cropping/aspect ratio'),
      value: s.activeArea,
      text: options.find((o) => o.value === s.activeArea)!.label,
      options: s.panorama ? [] : options,
    }
  }
  if (id === 'assist')
    return { id, name: t('创意辅助', 'Creative Assist'), text: 'A+', value: 'A+', options: [] }
  if (id === 'mic' || id === 'phones')
    return {
      id,
      name: id === 'mic' ? t('录音', 'Sound recording') : t('耳机音量', 'Headphone volume'),
      value: 'OFF',
      text: 'OFF',
      options: [],
      reason: t(
        '训练短片为静音，未模拟音频输入和监听',
        'Training videos are silent. Audio inputs and monitoring are unavailable.',
      ),
    }
  if (m) {
    const choices = movieSettingOptions(p, m)
    if (id === 'recordSize') {
      const options = choices.resolution!.flatMap((resolution) =>
        movieSettingOptions(p, { ...m, resolution }).fps!.map((fps) => ({
          value: resolution + ' ' + fps,
          label: movieLabel('resolution', resolution, lang) + ' ' + movieLabel('fps', fps, lang),
          apply: () => {
            if (s.movie) s.setMovie({ resolution, fps })
            else {
              s.videoPrefs = updateMovieSettings(p, m, { resolution, fps })
              s.notify()
            }
          },
        })),
      )
      return {
        id,
        name: t('短片记录尺寸', 'Movie rec. size'),
        value: m.resolution + ' ' + m.fps,
        text: movieLabel('resolution', m.resolution, lang) + ' ' + movieLabel('fps', m.fps, lang),
        options,
      }
    }
    if (id in m) {
      const key = id as MovieField
      const options = (choices[key] ?? []).map((v) => ({
        value: String(v),
        label: movieLabel(key, v, lang),
        apply: () => s.setMovie({ [key]: v }),
      }))
      const detail: Field | undefined =
        key === 'shootMovieFilter'
          ? choices.miniatureSpeed
            ? 'miniatureSpeed'
            : choices.movieFilterLevel
              ? 'movieFilterLevel'
              : undefined
          : undefined
      const reason =
        key === 'digitalZoom'
          ? t(
              '先选全高清 25p、29.97p 或 23.98p，并关闭短片滤镜。',
              'Choose Full HD 25p, 29.97p or 23.98p and turn movie filters off.',
            )
          : key === 'digitalIs' && !p.isOn
            ? t('先开启镜头防抖。', 'Turn on lens stabilization first.')
            : unavailable
      return {
        id,
        name: movieFieldLabel(key, lang),
        value: String(m[key]),
        text: movieLabel(key, m[key], lang),
        options,
        detail,
        reason,
      }
    }
  }
  const key = id as CameraField
  const choices = s.options
  const available = choices[key]
  const value = available ? p[key] : a[key]
  const options = (available ?? [])
    .filter((v) =>
      key === 'wb'
        ? v !== (s.awbPriority === 'white' ? 'auto' : 'white')
        : key !== 'af' || (v !== 'mf' && p.af !== 'mf'),
    )
    .map((v) => ({
      value: String(v),
      label: cameraLabel(key, v, lang, p),
      apply: () => {
        if (v === p[key]) return
        s.set({ [key]: v })
      },
    }))
  let detail: Field | undefined
  if (key === 'subject' && choices.vehicleSpot) detail = 'vehicleSpot'
  if (key === 'afArea' && choices.servoWhole) detail = 'servoWhole'
  if (key === 'drive' && choices.timerCount) detail = 'timerCount'
  if (key === 'shootFilter')
    detail = choices.toyTone ? 'toyTone' : choices.filterLevel ? 'filterLevel' : undefined
  const reason =
    key === 'antiFlicker' && p.shutterMode === 'electronic'
      ? t('先在拍摄 7 将快门模式设为电子前帘', 'Choose Elec. 1st-curtain in Shoot 7 first')
      : p.af === 'mf' && ['afArea', 'af', 'subject', 'eye'].includes(key)
        ? t('将镜头对焦模式开关拨至 AF', 'Set the lens focus switch to AF')
        : unavailable
  return {
    id,
    name: fieldLabel(key, lang, p),
    value: String(value),
    text: cameraLabel(key, value, lang, p),
    options,
    detail,
    reason,
  }
}

export function visibleRange(count: number, index: number, max = 8) {
  const left = Math.max(0, Math.min(count - max, index - Math.floor(max / 2)))
  return { left, right: Math.min(count, left + max) }
}
