import { local as l, type Localized } from '../i18n'
import type { Mode } from './types'

// Clockwise engravings with the camera viewed from above, lens pointing away.
export const DIAL_MODES: readonly Mode[] = [
  'A+',
  'Fv',
  'P',
  'Tv',
  'Av',
  'M',
  'B',
  'C1',
  'C2',
  'Filter',
  'SCN',
  'Hybrid',
]

export const BODY_LABELS = {
  lens: l('镜头开关、控制环与换镜', 'Lens switches, control ring and lens change'),
  movie: l('静止图像／短片 · 点击或左右拨动', 'Stills / movies · click or slide the switch'),
  power: l(
    '电源与多功能锁 · 点选或拖动至 OFF、LOCK、ON',
    'Power · click or drag to OFF, LOCK or ON',
  ),
  mode: l(
    '模式转盘 · 点击选择，拖动或滚轮换档',
    'Mode dial · click to choose, drag or scroll to turn',
  ),
  main: l('主拨盘 · 点左右两侧、拖动或滚动', 'Main dial · click either side, drag or scroll'),
  quick: l(
    '速控转盘 · 点左右两侧、拖动或滚动',
    'Quick Control dial · click either side, drag or scroll',
  ),
  mfn: l('M-Fn · 点按或拖动切换功能组', 'M-Fn · tap or drag to change groups'),
  shutter: l(
    '半按快门对焦，完全按下拍摄（鼠标右键半按，左键拍摄。触屏按住后下滑）',
    'Half-press to focus, press fully to shoot (right-click to half-press, left-click to shoot. On touch, hold, then slide down).',
  ),
  half: l('半按快门', 'Half-press shutter'),
  record: l('开始／停止短片记录', 'Start or stop movie recording'),
  afOn: l('AF-ON 启动自动对焦', 'AF-ON · start autofocus'),
  aeLock: l('自动曝光锁', 'AE lock'),
  afPoint: l('自动对焦点选择／放大', 'Select AF point or magnify'),
  menu: l('MENU 菜单', 'MENU · open menu'),
  info: l('INFO 切换拍摄信息', 'INFO · cycle shooting displays'),
  q: l('触摸屏 · 打开速控', 'Touchscreen · open Quick Control'),
  set: l('Q/SET 速控／确认', 'Q/SET · Quick Control or confirm'),
  up: l('十字键 · 上', 'Cross keys · up'),
  down: l('十字键 · 下', 'Cross keys · down'),
  left: l('十字键 · 左', 'Cross keys · left'),
  right: l('十字键 · 右', 'Cross keys · right'),
  play: l('回放照片', 'Playback'),
  erase: l(
    '删除 · Fv 下短按重设当前项，长按全部重设',
    'Erase · in Fv tap to reset one, hold to reset all',
  ),
  eraseAll: l('重设全部曝光项目', 'Reset all exposure controls'),
} satisfies Record<string, Localized>

export type BodyKey = keyof typeof BODY_LABELS

// Center, width and optional height in the drawing's coordinates. The transparent
// touch targets extend slightly beyond small, round physical buttons.
export type HitArea = readonly [key: BodyKey, x: number, y: number, width: number, height?: number]

export const TOP_KEYS: readonly HitArea[] = [
  ['power', 342, 147, 55, 40],
  ['movie', 68, 174, 58, 66],
  ['mode', 246, 171, 69],
  ['shutter', 329, 54, 49, 32],
  ['mfn', 319, 80, 44, 21],
  ['main', 341, 101, 56, 25],
  ['quick', 319, 178, 48],
  ['record', 292, 129, 30],
  ['lens', 151, 43, 188, 74],
]

export const BACK_KEYS: readonly HitArea[] = [
  ['menu', 47, 71, 32, 26],
  ['afOn', 290, 74, 27],
  ['aeLock', 318, 73, 25],
  ['afPoint', 320, 97, 24],
  ['info', 258, 130, 27],
  ['up', 276, 145, 28, 20],
  ['left', 254, 167, 20, 28],
  ['set', 276, 167, 24],
  ['right', 298, 167, 20, 28],
  ['down', 276, 189, 28, 20],
  ['play', 257, 205, 25],
  ['erase', 293, 205, 25],
  ['q', 201, 119, 29, 25],
]

export const isWheel = (key: BodyKey) => key === 'mode' || key === 'main' || key === 'quick'
export const isArrow = (key: BodyKey) =>
  key === 'up' || key === 'down' || key === 'left' || key === 'right'

/** In drawing coordinates, the detents around the rear dial lie at 11°, 35° and 59°. */
export function powerAt(x: number, y: number) {
  const degrees = (Math.atan2(x - 319, 178 - y) * 180) / Math.PI
  return degrees < 23 ? -1 : degrees < 47 ? 0 : 1
}

export function dragStep(key: BodyKey, dx: number, dy: number, fine: boolean) {
  const horizontal = Math.abs(dx) >= Math.abs(dy)
  const step = fine ? 28 : key === 'mode' || key === 'mfn' ? 17 : 11
  const delta = horizontal ? dx : -dy
  if (Math.abs(delta) < step) return
  const direction = Math.sign(delta)
  const distance = step * direction
  const target: BodyKey =
    isArrow(key) || key === 'set'
      ? horizontal
        ? direction > 0
          ? 'right'
          : 'left'
        : direction > 0
          ? 'up'
          : 'down'
      : key
  return { target, direction, x: horizontal ? distance : 0, y: horizontal ? 0 : -distance }
}
