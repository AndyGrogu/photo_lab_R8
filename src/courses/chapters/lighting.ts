import { local as l, type Lang } from '../../i18n'
import { LIGHT_LABELS, type StudioLighting } from '../../world/lighting'
import type { Goal } from '../types'

type LightGoal = Extract<Goal, { type: 'lighting' }>
type LightField = LightGoal['field']

export function light(field: LightField, min: number, max = min): LightGoal {
  return { type: 'lighting', field, min, max }
}

/** Measured from the camera. Left and right refer to the photographer's view. */
export function lightValue(field: keyof StudioLighting, value: number | boolean, lang: Lang) {
  if (typeof value === 'boolean') return value ? l('开', 'On')[lang] : l('关', 'Off')[lang]
  if (field === 'kelvin') return value + ' K'
  if (field === 'ev100') return 'EV ' + value
  if (field === 'fillStops')
    return value + (lang === 'zh' ? ' 档' : value === 1 ? ' stop' : ' stops')
  return (value < 0 ? '−' : field === 'azimuth' && value > 0 ? '+' : '') + Math.abs(value) + '°'
}

export function lightLabel(goal: LightGoal, lang: Lang) {
  const { field, min, max } = goal
  const target =
    lightValue(field, min, lang) +
    (min === max ? '' : (lang === 'zh' ? ' 至 ' : ' to ') + lightValue(field, max, lang))
  return LIGHT_LABELS[field][lang] + ' · ' + target
}

// Partial credit for a small dial miss. A one-stop EV error changes the
// requested exposure substantially and is outside the target.
const scale = { azimuth: 20, elevation: 20, fillStops: 1, ev100: 1, kelvin: 600 }
export function lightCredit({ field, min, max }: LightGoal, n: number) {
  const delta = Math.max(0, min - n, n - max)
  return 1 - delta / scale[field]
}

export function lightHint(field: LightField, increase: boolean) {
  switch (field) {
    case 'azimuth':
      return increase
        ? l(
            '在「布光」中把主灯移向相机右侧，水平角数值会增大。',
            'In Lighting move the key toward camera right to increase its azimuth.',
          )
        : l(
            '在「布光」中把主灯移向相机左侧，水平角数值会减小。',
            'In Lighting move the key toward camera left to reduce its azimuth.',
          )
    case 'elevation':
      return increase
        ? l(
            '调高主灯仰角，观察鼻影向下延伸。',
            'Raise the key. Watch the nose shadow move downward.',
          )
        : l(
            '降低主灯仰角，查看眉骨下的暗部。',
            'Lower the key and check the shadow under the brow.',
          )
    case 'fillStops':
      return increase
        ? l(
            '加大辅灯低于主灯的档数，让暗侧更深。',
            'Increase the number of stops below the key to deepen the shadow side.',
          )
        : l(
            '减小辅灯低于主灯的档数，让暗侧亮起来。',
            'Reduce the number of stops below the key to brighten the shadow side.',
          )
    case 'ev100':
      return increase
        ? l(
            '在「布光」中提高主灯 EV，半按重新测光。',
            'Increase the key EV in Lighting and half-press to meter again.',
          )
        : l(
            '在「布光」中降低主灯 EV，再看曝光标尺。',
            'Reduce the key EV in Lighting and check the meter again.',
          )
    case 'kelvin':
      return increase
        ? l(
            '先调高「布光」里的光源色温，再单独设置相机白平衡。',
            'Raise the light temperature in Lighting, then adjust camera white balance separately.',
          )
        : l(
            '先调低「布光」里的光源色温，再单独设置相机白平衡。',
            'Lower the light temperature in Lighting, then adjust camera white balance separately.',
          )
  }
}
