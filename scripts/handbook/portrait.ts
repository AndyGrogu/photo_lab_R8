import { local as l, type Localized } from '../../src/i18n'
import { reflectorNotes } from '../../src/portrait/stories/lightStudy'
import { fromBehind, lightNames, offsetAngle, propNames } from '../../src/portrait/session'
import type { Direction, LocationId, PortraitLight } from '../../src/portrait/types'

const lightTips: Record<PortraitLight, Localized> = {
  ambient: l(
    '先看现场最亮的地方。横移半步，让亮斑避开人物轮廓。',
    'Find the brightest patch. Move sideways until it clears the outline.',
  ),
  back: l(
    '让光从侧后方擦过发梢。看亮边是否连续，放大检查最亮的发丝还有没有层次。',
    'Place the light behind and to one side. Trace the rim of the hair and check the brightest strands for texture.',
  ),
  reflector: l(
    '保留发梢的亮边。把白板放在暗侧，逐渐靠近，观察阴影什么时候开始变浅。',
    'Keep the rim on the hair. Bring a white reflector closer on the shadow side and watch the shadows lift.',
  ),
}

// Share the teaching prompts between the offline cue cards and both editions
// of the field guide. Lighting and focus follow the actual lesson camera.
export function portraitGuide(site: LocationId, { pose, view, framing }: Direction) {
  const light = view.light ?? 'ambient'
  const lightLabel = lightNames[light]
  // The field guides name the lighting setup separately. Keep the on-site
  // directions, without a duplicate instruction to open the desktop panel.
  const onLocation = l(
    framing.zh.replace('在「找角度」选「' + lightLabel.zh + '」。', ''),
    framing.en.replace('In Frame, select ' + lightLabel.en + '. ', ''),
  )
  const rear = fromBehind(pose.face, view.bearing)
  const turn = !rear && Math.abs(offsetAngle(pose.body, view.bearing)) >= 90
  const prop = pose.hands === 'hold' ? propNames[site] : undefined
  const seat =
    pose.stance === 'chair'
      ? l('坐姿', 'Seated')
      : pose.stance === 'sand'
        ? l('沙地坐姿', 'On the sand')
        : pose.stance === 'recline'
          ? l('斜倚', 'Reclining')
          : undefined
  const outline = rear ? l('背影', 'Back view') : turn ? l('回眸', 'Looking back') : undefined
  const check = rear
    ? l(
        '半按对焦后脑，检查帽沿或发梢与肩线。',
        'Half-press on the back of the head. Check the outline of the hat or hair against the shoulders.',
      )
    : turn
      ? l(
          '等她回眸露出近眼再半按对焦。',
          'Wait for the near eye to appear, then half-press to focus.',
        )
      : l('半按快门检查近眼。', 'Half-press and check the near eye.')
  const support =
    pose.stance === 'chair'
      ? l(
          '请她先坐稳，镜头降到坐姿高度，看椅沿是否切过手腕。',
          'Let her settle. Lower the camera and check where the seat edge crosses the wrists.',
        )
      : pose.stance === 'sand'
        ? l(
            '选平坦的干沙坐下。略微俯拍，看清双腿之间的空隙，给支撑手和脚尖留空间。',
            'Choose level dry sand. Aim slightly down to separate the legs. Leave room for the supporting hand and toes.',
          )
        : pose.stance === 'recline'
          ? l(
              '先让她找到舒服的支点。把镜头放低，看支撑手臂与身体之间的空隙。',
              'Let her find comfortable support. Lower the lens and look for a gap between the supporting arm and the torso.',
            )
          : undefined
  return {
    light,
    lightLabel,
    lightTip: lightTips[light],
    reflector: reflectorNotes[site],
    framing: onLocation,
    focusTarget: rear ? ('head' as const) : ('eye' as const),
    check,
    prop,
    seat,
    outline,
    support,
    labels: [
      seat ?? l('站姿与重心', 'Stance'),
      prop ?? (pose.hands === 'rest' ? l('支点与双手', 'Hand support') : l('手臂与手指', 'Hands')),
      outline ?? l('视线与表情', 'Expression'),
    ],
    propTip:
      prop &&
      l(
        '先看' + prop.zh + '和指尖的接触处，再检查它的轮廓有没有挡住脸。',
        prop.en + ' · Check the grip and fingertips, then keep the outline clear of the face.',
      ),
  }
}
