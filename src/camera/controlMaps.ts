import type { BodyKey } from './controls'
import { local as l, type Lang } from '../i18n'
import type { CameraField, Mode } from './types'

// C013, Custom Functions 3. Only actions implemented by this trainer are listed.
export const CONTROL_BUTTONS = [
  'half',
  'record',
  'mfn',
  'afOn',
  'aeLock',
  'afPoint',
  'up',
  'down',
  'left',
  'right',
  'set',
] as const satisfies readonly BodyKey[]
export type ControlButton = (typeof CONTROL_BUTTONS)[number]
export type ControlMedia = 'still' | 'movie'

const actions = {
  afOn: l('测光和自动对焦启动', 'Metering and AF start'),
  meter: l('开始测光', 'Metering start'),
  aeHalf: l('自动曝光锁（按下按钮时）', 'AE lock while button pressed'),
  afPoint: l('自动对焦点选择', 'AF point selection'),
  directAF: l('直接选择自动对焦点', 'Direct AF point selection'),
  afCenter: l('将自动对焦点设为中央', 'Set AF point to center'),
  afArea: l('直接选择自动对焦区域', 'Direct AF area selection'),
  subject: l('直接选择检测的被摄体', 'Direct subject to detect selection'),
  afSwitch: l('单次自动对焦 ⇄ 伺服自动对焦', 'One-Shot AF ⇄ Servo AF'),
  eye: l('眼睛检测', 'Eye detection'),
  vehicleSpot: l('定点检测', 'Spot detection'),
  peaking: l('峰值', 'Peaking'),
  drive: l('驱动模式', 'Drive mode'),
  aeLock: l('自动曝光锁／闪光曝光锁', 'AE lock / FE lock'),
  iso: l('ISO 感光度', 'ISO speed'),
  alo: l('自动亮度优化', 'Auto Lighting Optimizer'),
  wb: l('白平衡', 'White balance'),
  style: l('照片风格', 'Picture Style'),
  record: l('短片记录', 'Movie recording'),
  movieServo: l('暂停短片伺服自动对焦', 'Pause Movie Servo AF'),
  digitalZoom: l('数字变焦', 'Digital zoom'),
  movieTimer: l('短片自拍定时器', 'Movie self-timer'),
  mfn: l('转盘功能设置', 'Dial function settings'),
  dof: l('景深预览', 'Depth-of-field preview'),
  erase: l('Fv 模式下重置所选项目', 'Reset selected item in Fv mode'),
  eraseAll: l('Fv 模式下重置 Tv / Av / ± / ISO', 'Reset Tv/Av/±/ISO in Fv mode'),
  set: l('速控屏幕', 'Quick Control screen'),
  zoom: l('放大／缩小', 'Magnify / reduce'),
  play: l('回放图像', 'Play back images'),
  menu: l('显示菜单', 'Display menu'),
  off: l('无效', 'Disable'),
}
export type ButtonChoice = keyof typeof actions
export type ButtonAction = BodyKey | Exclude<ButtonChoice, 'meter' | 'aeHalf' | 'directAF'>

export function actionLabel(choice: ButtonChoice, media: ControlMedia, lang: Lang) {
  if (choice === 'aeLock' && media === 'movie')
    return lang === 'zh' ? '自动曝光锁（保持）' : 'AE lock (hold)'
  return actions[choice][lang]
}

export const CONTROL_DIALS = ['main', 'quick', 'ring'] as const
export type ControlDial = (typeof CONTROL_DIALS)[number]
type BodyDial = 'main' | 'quick'
const mainActions = ['shutterSeconds', 'aperture', 'off'] as const
const quickActions = [
  'afArea',
  'compensation',
  'iso',
  'shutterSeconds',
  'aperture',
  'wb',
  'kelvin',
  'style',
  'off',
] as const
const ringActions = [
  'afArea',
  'meter:afArea',
  'shutterSeconds',
  'aperture',
  'compensation',
  'iso',
  'meter:shutterSeconds',
  'meter:aperture',
  'meter:compensation',
  'meter:iso',
  'wb',
  'kelvin',
  'style',
  'meter:wb',
  'meter:kelvin',
  'meter:style',
  'off',
] as const
export const DIAL_ACTIONS = { main: mainActions, quick: quickActions, ring: ringActions }
export type DialChoice = (typeof ringActions)[number]
type DialField = Exclude<(typeof quickActions)[number], 'off'>
const dialLabels = {
  afArea: l('选择自动对焦区域', 'Select AF area'),
  shutterSeconds: l('更改快门速度', 'Change shutter speed'),
  aperture: l('更改光圈值', 'Change aperture'),
  compensation: l('曝光补偿', 'Exposure compensation'),
  iso: l('设置ISO感光度', 'Set ISO speed'),
  wb: l('白平衡选择', 'White balance selection'),
  kelvin: l('选择色温', 'Select color temperature'),
  style: actions.style,
}

export function dialLabel(choice: DialChoice, dial: ControlDial, lang: Lang) {
  const field = ringField(choice)
  if (!field) return actions.off[lang]
  if (dial !== 'ring') {
    if (field === 'shutterSeconds')
      return lang === 'zh' ? 'M模式下的快门速度设置' : 'Shutter speed setting in M mode'
    if (field === 'aperture')
      return lang === 'zh' ? 'M模式下的光圈设置' : 'Aperture setting in M mode'
  }
  if (!choice.startsWith('meter:')) return dialLabels[field][lang]
  const name = field === 'iso' ? actions.iso[lang] : dialLabels[field][lang]
  return name + (lang === 'zh' ? '（按住测光按钮的同时）' : ' (hold metering button)')
}
type Buttons = Record<ControlButton, ButtonChoice>
type Dials = { [K in ControlDial]: (typeof DIAL_ACTIONS)[K][number] }

export interface ControlMaps {
  still: Buttons
  movie: Buttons
  dials: Dials
  reverseDials: boolean
  reverseRing: boolean
  swapDials: boolean
}

const still: Buttons = {
  half: 'afOn',
  record: 'record',
  mfn: 'mfn',
  afOn: 'afOn',
  aeLock: 'aeLock',
  afPoint: 'afPoint',
  up: 'erase',
  down: 'eraseAll',
  left: 'erase',
  right: 'eraseAll',
  set: 'set',
}
export const DEFAULT_CONTROLS: ControlMaps = {
  still,
  movie: { ...still, up: 'digitalZoom', down: 'digitalZoom', left: 'off', right: 'off' },
  dials: { main: 'shutterSeconds', quick: 'aperture', ring: 'meter:compensation' },
  reverseDials: false,
  reverseRing: false,
  swapDials: false,
}

export function buttonChoices(key: ControlButton, media: ControlMedia): readonly ButtonChoice[] {
  const photo = media === 'still'
  // The half-press and movie-button cells are blank in the movie column.
  // The separate Movie shutter button function menu owns movie half-press.
  if (!photo && (key === 'half' || key === 'record')) return []
  if (key === 'half') return ['afOn', 'meter', 'aeHalf']
  const choices: ButtonChoice[] = []
  const cross = key === 'up' || key === 'down' || key === 'left' || key === 'right'
  const shoulder = key === 'record' || key === 'mfn' || key === 'afOn' || key === 'aeLock'
  if (key === 'afOn' || key === 'aeLock') choices.push('afOn')
  choices.push('afPoint')
  if (cross) choices.push('directAF')
  choices.push('afCenter')
  if (photo) choices.push('afArea', 'subject', 'afSwitch')
  choices.push('eye', 'vehicleSpot', 'peaking')
  if (photo) choices.push('drive')
  if (shoulder) choices.push('aeLock')
  choices.push('iso', 'alo', 'wb', 'style')
  if (shoulder || key === 'afPoint') choices.push('record')
  if (!photo) choices.push('movieServo', 'digitalZoom', 'movieTimer')
  choices.push('mfn')
  if (photo) {
    if (key !== 'afPoint') choices.push('dof')
    choices.push('erase', 'eraseAll')
  }
  choices.push('set', 'zoom', 'play', 'menu', 'off')
  return choices
}

/** Fixed functions and menu navigation bypass remapping. The exposure
 * engine handles shutter half-press, including on a physical full press. */
export function buttonAction(controls: ControlMaps, key: BodyKey, movie: boolean): ButtonAction {
  if (key === 'half' || !(key in controls.still)) return key
  const assigned = controls[movie ? 'movie' : 'still'][key as ControlButton]
  if (assigned === 'directAF' || assigned === 'meter' || assigned === 'aeHalf') return key
  return assigned
}

export function shootDial(controls: ControlMaps, dial: BodyDial): BodyDial {
  if (!controls.swapDials) return dial
  return dial === 'main' ? 'quick' : 'main'
}

export function dialDirection(controls: ControlMaps, dial: BodyDial, mode: Mode, d: number) {
  return controls.reverseDials && (mode === 'M' || dial === 'main') ? -d : d
}

export function dialField(
  controls: ControlMaps,
  dial: BodyDial,
  mode: Mode,
  normal: CameraField | undefined,
) {
  const action = controls.dials[dial]
  if (action === 'off') return undefined
  if ((action === 'shutterSeconds' || action === 'aperture') && mode !== 'M') return normal
  return action
}

export function ringField(action: DialChoice): DialField | undefined {
  if (action === 'off') return undefined
  return action.replace('meter:', '') as DialField
}

export function ringDirection(controls: ControlMaps, steps: number) {
  const field = ringField(controls.dials.ring)
  return controls.reverseRing && (field === 'shutterSeconds' || field === 'aperture')
    ? -steps
    : steps
}

export function assignDial(dials: Dials, dial: ControlDial, action: DialChoice): Dials {
  if (dial === 'ring') return { ...dials, ring: action }
  // Keep both M exposure axes reachable when the two dials are exchanged.
  const other = dial === 'main' ? 'quick' : 'main'
  const result = { ...dials, [dial]: action }
  if ((action === 'shutterSeconds' || action === 'aperture') && dials[other] === action)
    result[other] = action === 'aperture' ? 'shutterSeconds' : 'aperture'
  return result
}

const storageName = 'r8.controls'
function validMaps(value: ControlMaps) {
  return (
    typeof value?.reverseDials === 'boolean' &&
    typeof value.reverseRing === 'boolean' &&
    typeof value.swapDials === 'boolean' &&
    CONTROL_DIALS.every((key) =>
      (DIAL_ACTIONS[key] as readonly DialChoice[]).includes(value.dials?.[key]),
    ) &&
    CONTROL_BUTTONS.every(
      (key) =>
        buttonChoices(key, 'still').includes(value.still?.[key]) &&
        (key === 'half' || key === 'record'
          ? value.movie?.[key] === DEFAULT_CONTROLS.movie[key]
          : buttonChoices(key, 'movie').includes(value.movie?.[key])),
    )
  )
}

export function readControls(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.window?.localStorage,
): ControlMaps {
  const saved = storage?.getItem(storageName)
  if (!saved) return DEFAULT_CONTROLS
  try {
    const value = JSON.parse(saved)
    return validMaps(value) ? value : DEFAULT_CONTROLS
  } catch {
    return DEFAULT_CONTROLS
  }
}
export function writeControls(
  controls: ControlMaps,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.window?.localStorage,
) {
  storage?.setItem(storageName, JSON.stringify(controls))
}
