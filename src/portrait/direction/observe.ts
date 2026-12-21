import { local as l, type Localized } from '../../i18n'
import type { PortraitFrame } from '../scene/framing'
import type { Expression, Gaze, Hands, Pose, Stance } from '../types'

// Prompts for the person behind the camera. Keep these separate from lines
// spoken to the model, especially when referring to edges of the picture.
const weight = l(
  '看两边肩膀和腰线。承重的一边站稳，另一边膝盖能松下来，就会有起伏。',
  'Look at the shoulders and waist. With weight on one foot, the other knee can relax and the lines begin to slope.',
)
const step = l(
  '看前后脚有没有叠成一条腿。挪到斜前方一点，鞋尖之间就能透出地面。',
  'Can you tell the feet apart? A small move off axis can reveal ground between the toes.',
)
const shoulders = l(
  '沿肩线看到锁骨。两肩稍有高低，靠镜头的肩膀和下巴之间还能留出空间吗？',
  'Follow the slope of the shoulders to the collarbone. Is there space between the near shoulder and the chin?',
)
const turn = l(
  '比较下巴与颈侧的轮廓。身体转开一点，脸回向镜头，留意近眼如何接到光。',
  'Look at the line of the jaw against the neck. As the body turns away and the face turns back, watch how light reaches the near eye.',
)
const stance: Record<Stance, Localized> = {
  chair: l(
    '让椅面和双脚形成支点。从膝盖斜前方拍，留出鞋尖与椅腿的空隙。',
    'Work from an angle to the knees. Separate the shoes from the chair legs and keep the seat visible.',
  ),
  sand: l(
    '略抬机位，分开两条小腿。看左手能否顺着前臂搭到膝盖上，指尖自然下垂。',
    'Raise the camera a little to separate the legs. Look for a soft line from forearm to wrist and fingers resting over the knee.',
  ),
  recline: l(
    '看右肩到撑地手的斜线，掌外留一点沙地。再略微横移，把远处的脚跟从小腿后面露出来。',
    'Follow the line from right shoulder to supporting hand. Leave sand beyond the palm and move sideways until you can see the far heel.',
  ),
  easy: l(
    '看两边肩膀有没有放下来。站姿安静时，肩膀稍微转开，脸仍可以朝着你。',
    'Check that both shoulders settle. Even in a quiet stance, the shoulders can turn while the face stays with you.',
  ),
  weightL: weight,
  weightR: weight,
  stepL: step,
  stepR: step,
  cross: l(
    '看脚踝和膝盖。前脚只是轻搭，重心还在后脚。实拍时若站不稳，分开脚就好。',
    'Watch the ankles and knees. Most weight stays on the back foot. Let her uncross if balance is difficult.',
  ),
}
const hip = l(
  '从手肘和腰之间找一小块背景。若手臂和衣服连成一片，你可以先走半步。',
  'Find a sliver of background inside the elbow. If the arm disappears into the outfit, move half a step first.',
)
const hair = l(
  '观察指尖和眼尾之间的空隙。手碰到头发的一瞬间就能拍，不需要一直举着。',
  'Watch for a gap between fingertips and the outer eye. Shoot as she brushes her hair so the arm does not have to stay up.',
)
const palm = l(
  '看能不能看到掌心，手指是否分得开。如果只剩一条边，摄影师可以把镜头稍抬高。',
  'Can you see into her palm and distinguish the fingertips? Raise the camera a little if you see only the edge.',
)
const collar = l(
  '看手指有没有挡住下巴。等指尖刚接触衣料时拍，手腕通常比抓紧时更松。',
  'Check that the chin is clear. Catch the first contact with the cloth, while the wrist is still relaxed.',
)
const swing = l(
  '看前摆的手和另一侧肩膀。手腕松下来，两臂一前一后，步子就有了节奏。',
  'Compare the forward hand with the opposite shoulder. Relaxed wrists and arms swinging in opposite directions give the stride a rhythm.',
)
const point = l(
  '让指尖和脸颊刚好相接，留意鼻尖和眼睛有没有被遮住。',
  'Look for the moment the finger meets the cheek. Leave the eyes and nose in view.',
)
const chin = l(
  '顺着食指看下颌线，稍微向侧面走，留出下唇和手指之间的空隙。',
  'Follow the index finger along the jaw. Move sideways for a little space below the lower lip.',
)
const heart = l(
  '让两根指尖从背景里分离。轻移机位，看看小心形是否仍然清楚。',
  'Find a clean patch of background behind the crossed fingertips so the little heart reads clearly.',
)
const cover = l(
  '手指挡住一部分笑意，靠近眼睛的高光和眼尾传达情绪。',
  'Let the fingers hide a little of the smile. Check the catchlights and the corners of the eyes.',
)
const call = l(
  '拇指和小指都要入画。往手这一侧走半步，看看手势和下颌能不能分开。',
  'Keep both the thumb and the little finger in frame. Try half a step towards the hand for a clear outline.',
)
const hands: Record<Hands, Localized> = {
  doubleV: l(
    '手指在眼尾外侧留一线空隙。往后退一点，把两边的手腕也收进来。',
    'Leave a gap between the fingers and the eyes. Step back to keep both wrists in frame.',
  ),
  pointL: point,
  pointR: point,
  chinL: chin,
  chinR: chin,
  heartL: heart,
  heartR: heart,
  coverL: cover,
  coverR: cover,
  callL: call,
  callR: call,
  nest: l(
    '保留手腕和脸颊间的斜线，往视线那一侧多留一点画面。',
    'Keep the diagonal from the wrists to the cheek. Leave room where she is looking.',
  ),
  flower: l(
    '留住两边指尖和下巴的轮廓。正面拍一张，再试一点点侧光。',
    'Keep both sets of fingertips and the line of the chin clear. Compare frontal and side light.',
  ),
  ears: l(
    '先拉开一点距离，给指尖留出头顶空间，再检查两侧手肘有没有被截断。',
    'Step back to leave space above both fingertips. Check the edges for clipped elbows.',
  ),
  hold: l(
    '看指尖有没有和背景粘在一起。调整机位，让手里的东西离开下颌线，留住它的轮廓。',
    'Separate fingers from the background. Move until the prop is clear of the jaw and its outline reads.',
  ),
  rest: l(
    '沿着肩、肘、腕找承重点。手腕别贴画面边，注意支撑一侧的肩膀有没有耸起。',
    'Trace the supporting arm from shoulder to wrist. Leave space around the wrist and watch for a raised shoulder.',
  ),
  hipL: hip,
  hipR: hip,
  hairL: hair,
  hairR: hair,
  palmL: palm,
  palmR: palm,
  collarL: collar,
  collarR: collar,
  swingL: swing,
  swingR: swing,
  loose: l(
    '看手自然落下以后，指尖和衣服能不能分开。想收紧构图时，避开从腕关节处裁切。',
    'Once the hands drop, can you see the fingertips against the outfit? When framing tighter, avoid cutting through the wrists.',
  ),
  back: l(
    '留意两侧肘部的轮廓。双手在身后时，换个角度仍能看清手臂的去向。',
    'Look at the outline of each elbow. A small shift in viewpoint can show where the arms go when the hands are behind her.',
  ),
  fold: l(
    '看上面那只手有没有压住下面所有的手指。留出几根指尖，画面会更轻松。',
    'Does the top hand hide every finger below it? A few visible fingertips make a lighter gesture.',
  ),
  elbow: l(
    '视线沿前臂往上走，能不能顺着手势回到脸上？让托住手肘的那只手也入画。',
    'Follow the forearm upwards. Does it lead back to her face? Include the hand supporting the elbow.',
  ),
  shade: l(
    '手和眉毛之间要透一点光。若看不见眼睛，先小幅降低机位，别让她一直举着手。',
    'Look for a strip of light above the brow. If her eyes disappear, lower the camera a little and keep the hold brief.',
  ),
}
const expression: Record<Expression, Localized> = {
  glance: l(
    '给视线前方留白，看看近眼有没有接到光。拍到嘴角刚动的瞬间就好。',
    'Leave room in the direction of the glance and catch the first hint of a smile in the near eye.',
  ),
  spark: l(
    '注意眼里的反光，笑意刚到眼角时拍一张。',
    'Watch the catchlights. Shoot as the smile reaches her eyes.',
  ),
  puff: l(
    '从正面看脸颊两侧的弧线，趁她刚鼓起脸颊时拍。',
    'Frame the curve of both cheeks from the front and catch the start of the puff.',
  ),
  cool: l(
    '留住近眼的高光。稍微降低机位，比较下颌轮廓和眼神的变化。',
    'Keep the near eye lit. Lower the camera slightly and compare the jawline and gaze.',
  ),
  calm: l(
    '看嘴角和眉心是否放松。表情安静，视线也能讲故事。',
    'Look for ease at the mouth and brow. A quiet face leaves the eyes room to tell the story.',
  ),
  smile: l(
    '看嘴角刚抬起来时眼角的变化。试着在笑意刚出现时拍一张。',
    'Watch the outer corners of the eyes as the lips lift. Catch the start of the smile.',
  ),
  laugh: l(
    '对比两张的眼角和脸颊。实拍时等她回应你的玩笑，拍到就让她歇一歇。',
    'Compare the cheeks and outer eyes. Wait for the response to your joke, take the frame and let her rest.',
  ),
  curious: l(
    '观察眉尾和微微张开的嘴唇。一个她愿意回答的问题，能给你一个等待的瞬间。',
    'Watch the brow and slightly parted lips. A question she wants to answer gives you a moment of anticipation.',
  ),
  wink: l(
    '对准睁开的右眼，等左眼睫毛落下来再拍。',
    'Focus on her open right eye and wait for the left lashes to meet.',
  ),
  smirk: l(
    '找一侧嘴角的弧线，比较两边脸颊的高低。',
    'Look for the raised lip corner and compare the cheeks.',
  ),
  surprise: l(
    '给眉毛上方留一点空间，观察眼睛和嘴唇是否同时打开。',
    'Leave space above the brows and watch the eyes and lips open together.',
  ),
  pout: l(
    '稍微侧一点拍，观察唇线和下巴之间的阴影。',
    'Try a slight side angle and check the shadow below the lips.',
  ),
  focused: l(
    '让眼里保留一点高光，别把眉骨下方压得太暗。',
    'Keep a catchlight visible and check the shadows under the brow.',
  ),
  bliss: l(
    '观察笑起来的脸颊和闭合的睫毛，侧光会勾出弧线。',
    'Check the lifted cheeks and closed lashes. Side light reveals their curves.',
  ),
  serene: l(
    '闭眼后看睫毛和鼻梁的轮廓。实拍只需一口气，拍完告诉她可以睁眼了。',
    'When the eyes close, watch the eyelashes and nose in profile. Take one breath and tell her when to open her eyes.',
  ),
}
const gazeAway = l(
  '沿目光看向画面边缘，那边还有空间吗？',
  'Follow the gaze to the edge. Is there room there?',
)
const gaze: Record<Gaze, Localized> = {
  left: gazeAway,
  right: gazeAway,
  lens: l(
    '看近眼里的反光，半按快门确认对焦框落在近眼上。',
    'Look for the catchlight. Half-press to confirm focus on the nearer eye.',
  ),
  ahead: l(
    '顺着鼻尖找视线的去处。',
    'Follow the direction of the nose to see where she is looking.',
  ),
  down: l(
    '低头时留意眼睫毛是否还接得到光。',
    'As the eyes drop, check that light still reaches her lashes.',
  ),
  up: l(
    '稍稍抬眼就够了，别让她直视强光。',
    'A small upward glance is enough. Keep her gaze away from harsh light.',
  ),
}
// A saved shot and the live view can crop much tighter than the teaching pair.
export function notice(
  pose: Pose,
  which: 'stance' | 'hands' | 'expression' | 'gaze',
  frame?: Pick<PortraitFrame, 'footroom' | 'span' | 'wristMargin' | 'handMargin' | 'headFocus'>,
) {
  if (frame?.headFocus && which !== 'hands')
    return l(
      '先对焦后脑发丝。挪半步，让发梢与肩线透出背景，观察逆光勾出的亮边。',
      'Focus on the visible hair. Take half a step to separate the hair and shoulder, then check the rim of light.',
    )
  if (which === 'stance') {
    if (frame && frame.footroom < 0) return frame.span < 0.39 ? turn : shoulders
    return stance[pose.stance]
  }
  if (which === 'hands') {
    if (
      frame &&
      Math.min(frame.wristMargin, frame.handMargin) < 0 &&
      ['loose', 'fold', 'swingL', 'swingR', 'back', 'hipL', 'hipR'].includes(pose.hands)
    )
      return l(
        '沿画面下沿看手臂的裁切位置。想保留手势，可以后退一点，把指尖也收进来。',
        'Check where the frame cuts the arms. If the gesture matters, step back to include the fingertips.',
      )
    return hands[pose.hands]
  }
  if (which === 'gaze') return gaze[pose.gaze]
  return expression[pose.expression]
}
