import { local as l } from '../../i18n'
import type { Story } from '../types'

export const atelier: Story = {
  welcome: l(
    '陈曦，窗边这道光会从你肩上过去。站在画架旁，我们试试不同的朝向。哪边光刺眼，你就告诉我。',
    'Chen Xi, the window light will skim your shoulder. Let’s try a few turns here beside the easel. Tell me if the light feels too bright.',
  ),
  close: l(
    '你一转脸，窗光就从脸颊移到了肩头。咱们先看一遍，你最想把哪一张放在画室里？',
    'As you turned, the light moved from your cheek to your shoulder. Let’s look through them. Which frame would you hang in the studio?',
  ),
  looks: [
    {
      title: l('画笔、画架与肩线', 'Brush, easel and shoulder'),
      brief: l(
        '用侧逆光勾出陈曦的肩线。让画笔停在画架和脸之间，给笔尖留一块干净的背景，横拍到大腿。',
        'Use backlight to trace Chen Xi’s shoulder. Keep the brush between easel and face with a plain patch behind the tip. Make a horizontal mid-thigh portrait.',
      ),
      pose: {
        stance: 'weightR',
        body: -4,
        hands: 'hold',
        face: -14,
        chin: 2,
        tilt: 5,
        gaze: 'left',
        expression: 'curious',
      },
      view: {
        crop: 'threeQuarter',
        vertical: false,
        lens: 45,
        f: 5.6,
        bearing: 2,
        height: 1.4,
        eyeX: 0.62,
        light: 'back',
      },
      cues: [
        l(
          '右脚站实，肩稍微朝画架一点。就当刚画完，停下来看看这幅画。',
          'Rest on your right foot and angle your shoulders a little towards the easel, as if pausing after the last stroke.',
        ),
        l(
          '右手轻轻拿起画笔，笔尖朝上。手停在胸前，离脸松开一点。',
          'Hold the brush lightly in your right hand, tip up. Pause at chest height with space between brush and face.',
        ),
        l(
          '眼睛往画面里走一点。要给那艘帆船再添一笔，你会画什么？',
          'Let your eyes settle on the painting. What would you add to that little sailboat?',
        ),
      ],
      framing: l(
        '在「找角度」选「侧逆光」。接近正面，略低于眼睛用 45 mm 横拍七分身。人偏右，画架留左边，别让笔尖碰到画布的边。',
        'In Frame, select Backlight. Stay near centre, just below eye height, for a horizontal three-quarter shot at 45 mm. Keep her to the right and the easel to the left. Clear the brush tip from the canvas edge.',
      ),
      reason: l(
        'f/5.6 保留画室的几何线条。暗部有助于看清肩头的一线光，画笔也要有清楚的轮廓。小幅横移，让笔杆从深色画框前移开。',
        'At f/5.6 the room keeps its geometry. Let shadow reveal the light on her shoulder. Move sideways until the brush stands clear of the dark easel.',
      ),
      encourage: l(
        '你像是已经知道要添哪一笔了。你看，画也留在这张里面。',
        'You look as if you’ve decided on that last stroke. Look, we kept the painting in the frame too.',
      ),
      correction: l(
        '你留在原地，肩稍微松开。我往旁边绕一点，给你和画都留些空间。',
        'Stay there and let your shoulders soften. I’ll arc a little to give you and the painting some room.',
      ),
      quiz: {
        question: l('我需要站在画架正前方吗？', 'Should I stand directly in front of the easel?'),
        reply: l(
          '这样站我能瞧见你，还能看见画。',
          'From here I can see both you and the painting.',
        ),
        step: 0,
        alternative: l(
          '站到画布前面去，双肩摆平，正对着我。',
          'Stand in front of the canvas with your shoulders square to me.',
        ),
        explain: l(
          '画布要在照片里留下自己的形状。给身体一个朝向，摄影师便能从侧面找出人和画的间隔。',
          'The canvas needs its own outline in the photograph. Give her body a direction and move round to find space between her and the art.',
        ),
      },
    },
    {
      title: l('面向光，肩留在暗处', 'Turn the face towards the light'),
      brief: l(
        '用竖幅半身照表现窗边明暗过渡。让她轻轻托住右肘，脸偏向右侧窗光，在放松闭眼时观察睫毛和颧骨的亮线。',
        'Use a vertical waist-up portrait for the transition from shade to window light. With the right elbow cradled, turn her face towards the light on the right. Watch lashes and cheekbone as the eyes close.',
      ),
      pose: {
        stance: 'weightL',
        body: -19,
        hands: 'elbow',
        face: 27,
        chin: 5,
        tilt: -6,
        gaze: 'ahead',
        expression: 'serene',
      },
      view: {
        crop: 'waist',
        vertical: true,
        lens: 58,
        f: 4,
        bearing: -6,
        height: 1.33,
        eyeX: 0.6,
      },
      cues: [
        l(
          '左脚踩稳，身子还朝画架一些。肩膀就留在这边。',
          'Settle onto your left foot. Keep your shoulders angled a little towards the easel.',
        ),
        l(
          '左手轻轻托住右手肘，右手停在左肩的胸针旁，像让胳膊休息一下。',
          'Cup the right elbow lightly in your left hand. Let the right hand pause by the brooch on your left shoulder, giving the arm a rest.',
        ),
        l(
          '脸慢慢朝亮的那边转。愿意的话，轻轻合眼，听一口呼吸就够。',
          'Turn gently towards the light. If you like, close your eyes softly for the length of a breath.',
        ),
      ],
      framing: l(
        '向左绕到胸口高，58 mm 竖拍至腰，眼睛稍偏右，左侧给手肘留点空。让亮的脸颊朝向窗光，手指、下巴和托住手肘的手都要看得清。',
        'Arc left at chest height and frame vertically to the waist at 58 mm. Place the eyes slightly right with room for the elbow to the left. Check fingers, chin and the supporting hand.',
      ),
      reason: l(
        'f/4 保留手势和脸的关系。侧光下看鼻影有没有压住嘴角，先合焦再请她短暂闭眼。睫毛的亮边可以帮你检查焦点。',
        'Use f/4 to link the hand and face. In side light, check the nose shadow against the mouth. Focus before asking her to close her eyes briefly. Check sharpness along the lashes.',
      ),
      encourage: l(
        '你刚才呼气的时候，肩膀也松下来了。那一点光刚好停在睫毛上。',
        'Your shoulders softened as you breathed out. A little light caught your lashes at just the right moment.',
      ),
      correction: l(
        '先睁眼休息一下。我把镜头抬一点，再拍的时候手指不用靠太近。',
        'Open your eyes and take a moment. I’ll raise the camera a little. Next time the fingers can stay farther from your chin.',
      ),
      quiz: {
        question: l(
          '胳膊这样抬着有点费力，哪只手能借点力？',
          'It’s hard to hold my arm up. Can I support it somehow?',
        ),
        reply: l(
          '托住手肘就轻松多了，肩膀也能放下来。',
          'Supporting the elbow helps. My shoulder can relax now.',
        ),
        step: 1,
        alternative: l(
          '把两个手肘都抬高，胳膊用力夹住，手指往脖子边靠。',
          'Lift both elbows and squeeze your arms together with your fingers close to the neck.',
        ),
        explain: l(
          '下方的手可以分担重量，肩颈也更容易放松。留出手指和下巴的间隔，侧光就能画清轮廓。',
          'The lower hand can share the weight, easing the shoulder and neck. A gap below the chin lets the side light trace a clean outline.',
        ),
      },
    },
    {
      title: l('暗部里的一点眼神', 'A glance from the shadow side'),
      brief: l(
        '用 RF85mm、f/2 从暗侧拍横幅胸像。让她从窗边回头，肩线朝右，眼神回到镜头，观察近眼里的一点反光。',
        'Make a horizontal bust portrait from the shadow side with the RF85mm at f/2. Let her turn back from the window, shoulders to the right and eyes on you. Look for a glint in the near eye.',
      ),
      pose: {
        stance: 'weightR',
        body: 37,
        hands: 'hairR',
        face: -15,
        chin: -5,
        tilt: 8,
        gaze: 'lens',
        expression: 'smile',
      },
      view: {
        crop: 'bust',
        vertical: false,
        lens: 85,
        f: 2,
        bearing: -8,
        height: 1.52,
        eyeX: 0.53,
      },
      cues: [
        l(
          '右脚站稳，身子转向窗边，像刚刚听见有人叫你。',
          'Settle on your right foot and turn towards the window, as if someone has just called to you.',
        ),
        l(
          '右手顺着耳边的头发往后捋，指尖在颈后轻轻停一下。',
          'Brush the hair behind your right ear and let your fingertips pause at the nape of your neck.',
        ),
        l(
          '陈曦，想看看刚才拍的那张吗？往我这儿回个头，嗯，刚才的笑就好。',
          'Chen Xi, would you like a look at that last shot? Glance back this way. Yes, that little smile.',
        ),
      ],
      framing: l(
        '选 RF85mm 和 f/2，机距约 2.9 m，稍往左站，和眼睛同高横拍胸像。把眼睛放在中线略偏右，半按检查近眼，留意鼻梁旁的阴影。',
        'Select the RF85mm at f/2. Move slightly left to about 2.9 m and frame horizontally at eye height. Keep her eyes just right of centre. Half-press to check the near eye and watch the shadow by the nose.',
      ),
      reason: l(
        'f/2 时，眼睛和颈后的手指可能不在同一片清晰区域。放大检查近眼，再看暗侧头发与背景能否分开。回头后要重新确认焦点。',
        'At f/2, her eye and the fingers behind her neck may fall on different focus planes. Magnify the near eye and check the hair against the darker background. Recheck focus after the turn.',
      ),
      encourage: l(
        '眼睛刚转过来，嘴角也跟着动了一点。我喜欢你想看照片的这个表情。',
        'Your eyes came back and the corners of your mouth moved with them. I love that look of wanting to see the photograph.',
      ),
      correction: l(
        '先把手放下，我让镜头再靠近你面对的方向一点。回头舒服就好。',
        'Drop your hand for a moment. I’ll move closer to the direction you’re facing so the turn feels easy.',
      ),
      quiz: {
        question: l(
          '我一回头就像在摆姿势。能给我一个回头的理由吗？',
          'Turning back feels posed. Can you give me a reason to look round?',
        ),
        reply: l(
          '当然想看，刚才那张是不是拍到睫毛了？',
          'Of course I want to see! Did you catch the light on my lashes?',
        ),
        step: 2,
        alternative: l(
          '一直侧着站，脖子尽量拧回来，笑容维持得久一点。',
          'Keep your body side-on, twist your neck as far back as possible and hold the smile.',
        ),
        explain: l(
          '邀请她看照片，目光就有了去处。摄影师移近她的正面，也能在较小的转头幅度下拍到眼神。',
          'Inviting her to see a frame gives the gaze a destination. Moving towards her front reduces the turn needed for eye contact.',
        ),
      },
    },
    {
      title: l('坐在画凳上的肖像', 'Seated on the studio stool'),
      brief: l(
        '用标准变焦镜头竖拍完整坐姿。让手掌轻放在裙摆上，利用斜肩裙、画凳和窗格的线条安排画面。',
        'Make a full vertical with the standard zoom. Let the hands rest on the skirt. Balance the one-shoulder dress, stool and window lines.',
      ),
      pose: {
        stance: 'chair',
        body: 28,
        hands: 'rest',
        face: 12,
        chin: -3,
        tilt: -4,
        gaze: 'lens',
        expression: 'calm',
      },
      view: {
        crop: 'full',
        vertical: true,
        lens: 50,
        f: 5.6,
        bearing: 10,
        height: 0.87,
        eyeX: 0.47,
        light: 'reflector',
      },
      cues: [
        l(
          '在画凳上坐稳，身体朝亮的那侧一点。双脚踩实，一只脚轻轻错开。',
          'Settle on the stool and turn a little towards the light. Rest both feet on the floor with one a little forward.',
        ),
        l(
          '两只手放到膝盖附近，让指尖顺着裙子的褶子往下，肩膀也歇一歇。',
          'Rest both hands near your knees and let the fingers follow the pleats. Soften your shoulders.',
        ),
        l(
          '眼睛看着我，轻轻收一下下巴。想象这张照片会挂在你的画室里。',
          'Meet my eyes and lower your chin a touch. Imagine this portrait hanging in your studio.',
        ),
      ],
      framing: l(
        '在「找角度」选「逆光＋反光板」。换标准变焦 50 mm、f/5.6。稍往右，坐姿胸口高竖拍全身，眼睛靠中线。看清裙摆、两只鞋和凳脚。',
        'In Frame, select Backlight + fill. Use the standard zoom at 50 mm and f/5.6. Move slightly right at seated chest height for a full vertical, eyes near centre. Check hem, shoes and stool legs.',
      ),
      reason: l(
        '先看侧逆光勾出的肩线，再加反光板找回近眼和手背的层次。坐姿里脚尖比脸更靠近相机，退一步、降低机位，能减少膝盖被夸大的感觉。',
        'Study the rim on her shoulder, then add fill to bring out the near eye and hands. In a seated pose the feet are closer than the face. Step back and lower the camera to reduce exaggerated knees.',
      ),
      encourage: l(
        '肩头那圈光还在，手也松下来了。挂在画室的话，你会把这张放在哪儿？',
        'The light on your shoulder stayed and your hands relaxed. Where would you hang this in the studio?',
      ),
      correction: l(
        '先动一动腿，坐舒服。我降低相机，等裙摆落好了咱们再拍。',
        'Move your legs and sit comfortably. I’ll lower the camera and we’ll wait until the skirt settles.',
      ),
      quiz: {
        question: l(
          '坐这张凳子，我是不是得把脚收在下面？',
          'Should I tuck my feet under this stool?',
        ),
        reply: l(
          '脚踩稳以后，肩膀也能放松了。',
          'With my feet on the ground I can relax my shoulders.',
        ),
        step: 0,
        alternative: l(
          '双脚收到凳子底下，脚跟抬起来，上身一直挺直别动。',
          'Pull your feet under the stool, lift your heels and hold your torso perfectly upright.',
        ),
        explain: l(
          '双脚落地能帮她坐稳。稍微错开以后，两只鞋和凳脚更容易分辨。摄影师可以从不同高度检查裙摆。',
          'Feet on the ground give support. A small offset separates shoes and stool legs. Check the hem from different camera heights.',
        ),
      },
    },
  ],
}
