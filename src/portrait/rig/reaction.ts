import { MathUtils } from 'three'
import { local } from '../../i18n'
import type { LocationId, Pose } from '../types'

// A short, repeatable response for shutter timing practice. The photograph
// stores the instant, not a live clock or a recording of the photographer.
export const duration = 3.8
export const invitation: Record<LocationId, ReturnType<typeof local>> = {
  yuyuantan: local(
    '我头发上是不是也落了花瓣？帮我瞧瞧？',
    'Did a petal land in my hair? Can you check for me?',
  ),
  'summer-palace': local(
    '要是湖里的小鸭子也想合影，你给它留哪边？',
    'Which side should we save for a duck who wants to join the portrait?',
  ),
  ditan: local(
    '猜猜我刚才从相机包里倒出来几片叶子？',
    'How many leaves do you think I just tipped out of my camera bag?',
  ),
  'palace-snow': local(
    '猜对了，热可可。你那杯要加几颗棉花糖？',
    'You guessed it, hot chocolate! How many marshmallows for yours?',
  ),
  beidaihe: local(
    '你看，我刚理好的头发又飞起来啦！',
    'Look at my hair. I fixed it a second ago and there it goes again!',
  ),
  'gallery-798': local(
    '要是给那个红圈起个早餐的名字，你会叫它什么？',
    'If we named that red loop after a breakfast food, what would you call it?',
  ),
  sanlitun: local(
    '找到我啦？我差点把橱窗里的倒影当成你了。',
    'Found me? I nearly waved at your reflection in the window.',
  ),
  'hutong-cafe': local(
    '要是给今天这杯咖啡起个小名，你会叫它什么呀？',
    'What nickname would you give that cup of coffee today?',
  ),
  orchard: local(
    '如果把这颗苹果画成表情，你觉得它是甜的还是酸的？',
    'If that apple had a face, would it look sweet or sour?',
  ),
  'book-aisle': local(
    '如果有只猫给你写了本书，书名会是什么？',
    'If a cat wrote a book about you, what would it call it?',
  ),
  'sunset-court': local(
    '刚才那一球，落在界内还是落在我的相机包里？',
    'Did that last ball land in bounds or in my camera bag?',
  ),
  atelier: local(
    '如果让那座石膏雕塑来给我们俩拍照，谁会先笑场？',
    'If the plaster sculpture took our portrait, which of us would laugh first?',
  ),
}

export function smileAt(second: number) {
  const t = second / duration
  const open = MathUtils.smoothstep(t, 0.29, 0.48) * (1 - MathUtils.smoothstep(t, 0.55, 0.79))
  const smile = MathUtils.smoothstep(t, 0.085, 0.33) * (1 - MathUtils.smoothstep(t, 0.75, 1))
  const stage = t < 0.085 ? 0 : t < 0.355 ? 1 : t < 0.68 ? 2 : t < 0.94 ? 3 : 4
  const expression: Pose['expression'] = open > 0.5 ? 'laugh' : smile > 0.08 ? 'smile' : 'calm'
  return { stage, expression, smile: smile * (1 - open), laugh: open }
}

/** Timed in seconds like the face. The intake lifts the shoulders before the
 * laugh. Two shorter exhales and a delayed nod settle back into the same pose. */
export function breathAt(second: number) {
  const pulse = (start: number, peak: number, end: number) =>
    MathUtils.smootherstep(second, start, peak) * (1 - MathUtils.smootherstep(second, peak, end))
  const inhale = pulse(0, 1.19, 1.96)
  const release = pulse(1.14, 1.85, 3.39)
  const secondBeat = pulse(1.94, 2.25, 2.77)
  const nod = pulse(2.21, 2.9, duration)
  return {
    lift: 2.4 * inhale - 1.6 * release + 1.5 * secondBeat,
    lean: -1.2 * inhale + 2.7 * release + 0.65 * secondBeat,
    chin: 3.9 * release + 1.75 * secondBeat - 2.25 * nod,
    tilt: 2.8 * release - 1.15 * nod,
  }
}

export const timing = [
  local('还在听你说', 'Listening'),
  local('笑意刚起', 'First hint of a smile'),
  local('笑开了', 'Full laugh'),
  local('笑意慢慢收住', 'Smile settling'),
  local('回到放松状态', 'At rest'),
]
export const timingTips = [
  local(
    '目光安静，嘴角还没动。保留这一张，再试着晚一点拍。',
    'The mouth is still. Keep this quiet frame, then try releasing a little later.',
  ),
  local(
    '嘴角开始上扬，眼神还很清楚。再拍一张笑开后的，比较眼角。',
    'The lips are lifting and the eyes still read clearly. Compare the eyes in a later frame.',
  ),
  local(
    '眼角和脸颊都跟着动了。检查近眼是否清楚，再试一次提早按快门。',
    'The cheeks and eye corners have joined in. Check the nearer eye, then try an earlier frame.',
  ),
  local(
    '笑意还在，嘴角已经放松。把这张和笑得最开的一张给她一起挑。',
    'A softer smile is still there. Offer this one and the full laugh for her to choose between.',
  ),
  local(
    '表情已经放松。想抓到笑意就先半按对好焦，等眼角一动再全按。',
    'The expression has settled. To catch the smile, half-press first and release as the eye corners move.',
  ),
]
