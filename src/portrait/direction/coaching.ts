import { local, type Localized } from '../../i18n'
import type { Goal, LessonShot } from '../../courses/types'
import { lightNames, offsetAngle, seated, propNames } from '../session'
import { frameSpan } from '../scene/framing'
import { stories } from '../stories'
import { placement } from '../scene/alignment'
import { waiting, type Directing, type Direction, type Intent, type Pose } from '../types'

export const criteria: Record<Intent, Localized> = {
  light: local('辨认光向与补光', 'Light direction and fill'),
  stance: local('开口引导 · 姿态与重心', 'Cue the pose and weight shift'),
  hands: local('接着引导 · 手臂和手指', 'Give the hands a task'),
  mood: local('等待回应 · 眼神与表情', 'Direct the gaze and expression'),
  alignment: local('让背景与动作对齐', 'Align the background with the pose'),
  angle: local('摄影师的站位与镜头高度', 'Camera side and height'),
  framing: local('画幅、景别与画面边缘', 'Orientation, shot size and edges'),
}
export const cropNames: Record<Direction['view']['crop'], Localized> = {
  full: local('全身', 'Full length'),
  threeQuarter: local('七分身', 'Three-quarter'),
  waist: local('半身', 'Waist up'),
  bust: local('胸像', 'Bust'),
  close: local('特写', 'Close-up'),
}
export const cueNames = [
  local('姿态与重心', 'Posture'),
  local('手臂与手指', 'Hands'),
  local('视线与表情', 'Expression'),
]
export function startDirecting(look = 0, model = waiting): Directing {
  return { look, model, step: 0, retried: false, light: 'ambient' }
}
/** Cues accumulate. The model turns naturally with her shoulders until the
 * photographer gives an explicit eyeline. An incorrect choice never advances the pose. */
export function cuePose(goal: Pose, step: number): Pose {
  if (step === 3) return goal
  // The support is already in place before the first spoken cue.
  const seat = seated(goal.stance)
  const rest = goal.stance === 'chair' ? 'fold' : 'hairL'
  const hands =
    step === 2
      ? goal.hands
      : seat
        ? goal.hands === 'rest'
          ? rest
          : 'rest'
        : goal.hands === 'loose'
          ? 'fold'
          : 'loose'
  // Once seated on sand, turning the whole model would drag the feet
  // and supporting palm. Start with her attention on the raised knee.
  if (step === 0 && (goal.stance === 'sand' || goal.stance === 'recline'))
    return {
      ...waiting,
      stance: goal.stance,
      hands,
      body: goal.body,
      face: goal.body - 28,
      chin: -12,
      gaze: 'down',
    }
  if (step === 0) return { ...waiting, stance: seat ? goal.stance : 'easy', hands }
  return { ...waiting, stance: goal.stance, body: goal.body, face: goal.body, gaze: 'ahead', hands }
}

export function poseMatches(current: Pose, pose: Pose) {
  return [
    current.stance === pose.stance && Math.abs(offsetAngle(current.body, pose.body)) < 14,
    current.hands === pose.hands,
    current.expression === pose.expression &&
      current.gaze === pose.gaze &&
      Math.abs(offsetAngle(current.face, pose.face)) < 13 &&
      Math.abs(current.chin - pose.chin) < 10 &&
      Math.abs(current.tilt - pose.tilt) < 10,
  ] as const
}

export function assessPortrait(goal: Extract<Goal, { type: 'portrait' }>, shot: LessonShot) {
  const look = stories[goal.location].looks[goal.index]!
  const { pose, view } = look
  const p = shot.direction
  const step =
    goal.intent === 'stance' ? 0 : goal.intent === 'hands' ? 1 : goal.intent === 'mood' ? 2 : null
  const pending = local('等待引导', 'Awaiting cue')
  function check(passed: boolean, actual: Localized, hint: Localized) {
    return { actual, hint, credit: Number(passed) }
  }
  if (!p) return check(false, pending, look.brief)
  if (step !== null) {
    const guided = p.look === goal.index && p.step > step
    const match = poseMatches(p.model, pose)[step]
    const tip = guided
      ? local(
          '动作变了。回到「说什么」，点上方的步骤，重说这一句，再观察回应。',
          'The pose changed. Return to Direct and repeat the cue.',
        )
      : local('在「说什么」中亲自练习这句。', 'Practise this line in Direct.')
    return check(
      guided && match,
      guided ? (match ? look.cues[step] : local('动作已改变', 'Pose changed')) : pending,
      !guided && step === look.quiz.step
        ? local(
            '先看模特需要做什么，再选更清楚、体贴的一句。',
            'Think about the action she needs, then choose a clear, considerate cue.',
          )
        : local(
            tip.zh + '「' + look.cues[step].zh + '」',
            tip.en + ' “' + look.cues[step].en + '”',
          ),
    )
  }
  if (goal.intent === 'light') {
    const target = view.light!
    const tip =
      target === 'reflector'
        ? local(
            '在「找角度」选逆光＋反光板。对比头发边缘和眼窝，看反光板能否把阴影里的眼神带回来。',
            'Choose Backlight + fill in Frame. Compare the rim on the hair with the light in the eye sockets.',
          )
        : local(
            '在「找角度」选侧逆光，先收起反光板。观察发梢的亮边和阴影里的轮廓。',
            'Select Backlight in Frame without a reflector. Look for a rim of light against the shadows.',
          )
    return check(p.light === target, lightNames[p.light], tip)
  }
  if (goal.intent === 'alignment') {
    if (!p.alignment || p.model.hands !== pose.hands || p.step < 3)
      return check(false, pending, look.framing)
    const guide = placement(goal.location, goal.index, p.alignment)
    return check(guide.passed, guide.passed ? guide.text : guide.name, guide.text)
  }
  if (goal.intent === 'angle') {
    const side = offsetAngle(view.bearing, p.bearing)
    const high = view.height - p.height
    const sideways = Math.abs(side) > 9
    const shift = sideways
      ? side > 0
        ? local('向右绕一点', 'Arc right')
        : local('向左绕一点', 'Arc left')
      : high > 0
        ? local('把机位升高些', 'Lift the camera')
        : local('把机位降低些', 'Lower the camera')
    const position = local(
      (p.bearing < -3 ? '左侧' : p.bearing > 3 ? '右侧' : '正面') +
        ' · ' +
        p.height.toFixed(2) +
        ' m',
      (p.bearing < -3 ? 'Left' : p.bearing > 3 ? 'Right' : 'Front') +
        ' · ' +
        p.height.toFixed(2) +
        ' m',
    )
    return check(
      !sideways && Math.abs(high) <= 0.16,
      position,
      local(shift.zh + '。' + look.framing.zh, shift.en + '. ' + look.framing.en),
    )
  }
  if (p.obstructed)
    return check(
      false,
      local('伞杆遮住人物', 'Umbrella pole in the way'),
      local(
        '在「找角度」沿圆环左右挪一点，等伞杆与头部错开再半按对焦。',
        'Arc sideways in Frame until the pole clears the head, then half-press again.',
      ),
    )
  const vertical = local('竖幅', 'Vertical')
  const horizontal = local('横幅', 'Horizontal')
  if (p.vertical !== view.vertical)
    return check(
      false,
      p.vertical ? vertical : horizontal,
      view.vertical
        ? local(
            '把相机转成竖幅，再检查头顶和下沿。',
            'Turn the camera upright, then check the top and bottom edges.',
          )
        : local(
            '横着拿相机。眼睛注视的那侧留些空间。',
            'Hold the camera horizontally. Leave some space in front of her gaze.',
          ),
    )
  const ratio = p.span / frameSpan(view.crop, pose.stance)
  if (ratio < 0.84 || ratio > 1.16)
    return check(
      false,
      ratio < 1 ? local('太紧', 'Too tight') : local('太远', 'Too loose'),
      shot.state.lens === 'rf85'
        ? ratio < 1
          ? local(
              '85 mm 是定焦镜头。后退一点，重新对准近眼。',
              'With the fixed 85 mm, step back and refocus on the near eye.',
            )
          : local(
              '用 85 mm 拍得更紧些，往前走一点，再对准近眼。',
              'Move closer for a tighter frame with the 85 mm, then refocus on the near eye.',
            )
        : ratio < 1
          ? local('后退一点，或把变焦环转向广角端。', 'Step back or turn the zoom ring wider.')
          : local('向前靠近一点，或转变焦环拉近。', 'Move in or zoom a little longer.'),
    )
  if (p.top < 0.008)
    return check(
      false,
      local('发顶或帽子贴边', 'Crown at edge'),
      local(
        '稍微抬起镜头，让头顶留出一线背景。',
        'Aim slightly higher to leave a little headroom.',
      ),
    )
  if (pose.hands === 'hold' && p.propMargin !== undefined && p.propMargin < 0.008) {
    const prop = propNames[goal.location]
    return check(
      false,
      local(prop.zh + '贴边', prop.en + ' at edge'),
      local(
        '先把' + prop.zh + '完整收入画面，再检查持握的手指和手腕。',
        'Include the whole prop, then check its grip and the wrist.',
      ),
    )
  }
  if (view.crop === 'full' && p.footroom < 0.018)
    return check(
      false,
      local('脚下空间不足', 'Too tight at feet'),
      local(
        '给脚下留一点地面。后退半步，或轻轻压低镜头。',
        'Keep some ground below the feet. Step back or aim slightly lower.',
      ),
    )
  if (view.crop === 'threeQuarter' || view.crop === 'full') {
    if (Math.min(p.elbowMargin, p.wristMargin) < 0.012)
      return check(
        false,
        local('手肘或手腕贴边', 'Elbow or wrist at edge'),
        local(
          '后退小半步，给弯起的手肘和手腕留些背景，再重新对焦。',
          'Take a small step back. Leave some space around the elbows and wrists, then refocus.',
        ),
      )
    if (p.handMargin < 0.012)
      return check(
        false,
        local('手指贴边', 'Hand at edge'),
        local('先往后退一点，让手指也完整入画。', 'Step back slightly to include the fingertips.'),
      )
  }
  return check(true, cropNames[view.crop], look.framing)
}
