import { local as l } from '../../i18n'
import type { Story } from '../types'

export const beidaihe: Story = {
  welcome: l(
    '苏澜，先挑块干燥、平整的沙地试坐。你觉得舒服我再拍。冰茶和阳伞都在旁边，想休息随时招呼我。',
    'Su Lan, let’s find dry, level sand to sit on. I’ll wait until you’re comfortable. There’s iced tea and a parasol nearby whenever you want a break.',
  ),
  close: l(
    '坐在浪边和回头看我的两张很不一样。我们到伞下看看，你想把哪张留作这次海边的纪念？',
    'The seated picture and the glance over your shoulder feel very different. Let’s look under the parasol. Which would you keep from today?',
  ),
  looks: [
    {
      title: l('沙滩上，手掌落在哪里', 'Finding support on the sand'),
      brief: l(
        '拍一张横幅坐姿全身照。把机位抬到视线之上，同时交代苏澜撑在沙上的右手、屈起的左膝和两只脚。',
        'Make a horizontal full-length portrait on the sand. Shoot from above eye level. Include Su Lan’s supporting right hand, bent left knee and both feet.',
      ),
      pose: {
        stance: 'sand',
        body: 42,
        hands: 'rest',
        face: 5,
        chin: 11,
        tilt: 5,
        gaze: 'lens',
        expression: 'smile',
      },
      view: {
        crop: 'full',
        vertical: false,
        lens: 42,
        f: 5.6,
        bearing: -7,
        height: 1.38,
        eyeX: 0.39,
      },
      cues: [
        l(
          '选一块舒服的干沙坐下。左脚收近一点，右脚跟放远些，脚尖放松。',
          'Sit on a comfortable patch of dry sand. Draw your left foot closer. Rest your right heel a little farther out and relax your toes.',
        ),
        l(
          '右手在身后找个舒服的支点。左手轻搭膝盖，手指顺着腿垂下来。手腕还舒服吗？',
          'Rest your right palm on the sand behind you. Let your left hand settle on your knee, fingers draping over it. How does your wrist feel?',
        ),
        l(
          '我把相机举高了。你轻轻抬眼看我，刚才那一点笑就很好。',
          'I’ve lifted the camera. Look up gently towards me, with that little smile.',
        ),
      ],
      framing: l(
        '在「找角度」选「现场光」。向左绕，镜头举到约 1.38 米，俯拍时用浪花做背景。42 mm 横拍完整坐姿，脸略偏左。给撑地手和脚尖留一圈沙地。',
        'In Frame, select Available. Arc left and shoot down from about 1.38 m, with sea foam behind her. At 42 mm, frame her whole seated pose horizontally, face slightly left. Leave sand around the supporting hand and toes.',
      ),
      reason: l(
        'f/5.6 兼顾前伸的腿和脸。坐姿的前后距离比站着大，靠得太近，脚就会显得特别大。先退一点，再横移分开膝盖和前臂。',
        'At f/5.6 check both face and forward leg. The seated pose has more depth than standing. Moving too close enlarges the feet. Step back first, then move sideways to separate knee and forearm.',
      ),
      encourage: l(
        '手和脚都看得清，浪线也留在你前面了。先让手腕歇歇吧。',
        'I can see both feet and the hand on the sand, with the waves ahead of you. Let your wrist rest now.',
      ),
      correction: l(
        '先坐直歇一下。下一张不用往后仰那么多，我换个角度。',
        'Sit up and rest. You can lean back a little less next time and I’ll change my angle.',
      ),
      quiz: {
        question: l(
          '坐在沙上，两条腿该往哪儿放？',
          'Where should my legs go when I sit on the sand?',
        ),
        reply: l(
          '这样一长一短，我坐得稳多了。',
          'One farther out than the other feels much steadier.',
        ),
        step: 0,
        alternative: l(
          '双膝一起对着我的镜头，两只脚并紧，脚尖都往前伸。',
          'Point both knees at the camera, press your feet together and stretch the toes forwards.',
        ),
        explain: l(
          '一膝屈、一腿稍伸，能给身体一个稳定的支点，也方便从侧面看清两条腿的轮廓。先让她试坐，再找机位。',
          'A bent knee and a slightly longer leg help her settle and make the legs easier to distinguish from the side. Let her sit comfortably before placing the camera.',
        ),
      },
    },
    {
      title: l('斜倚时，地平线放哪儿', 'The horizon in a reclining portrait'),
      brief: l(
        '让双腿偏向一侧，拍出肩、腰和膝盖之间的斜线。横幅里让海平线避开颈部，保留侧系短裙和支撑手。',
        'Angle the legs to one side and follow the diagonal from shoulder to waist to knee. In a horizontal frame, keep the horizon off the neck and include the wrap skirt and supporting hand.',
      ),
      pose: {
        stance: 'recline',
        body: 45,
        hands: 'rest',
        face: 27,
        chin: 8,
        tilt: -6,
        gaze: 'ahead',
        expression: 'bliss',
      },
      view: {
        crop: 'full',
        vertical: false,
        lens: 52,
        f: 4.5,
        bearing: -8,
        height: 0.48,
        eyeX: 0.345,
      },
      cues: [
        l(
          '坐着往这边侧一点，让膝盖和脚尖一起转过来。轻轻往后靠，舒服了再说。',
          'Stay seated and let your knees and toes turn together to this side. Lean back a little and tell me when you’re comfortable.',
        ),
        l(
          '右手往后挪一点，肩膀放松。左手顺着膝盖搭下来，累了就说。',
          'Slide your right palm a little farther back. Relax your shoulders and let the left hand fall over your knee. Tell me if you get tired.',
        ),
        l(
          '脸朝风来的方向抬一点。轻轻合眼，带一点笑意。听完这一声浪就睁开。',
          'Lift your face a little into the breeze. Close your eyes with a soft smile and open them as the next wave passes.',
        ),
      ],
      framing: l(
        '在「找角度」选「现场光」。向左绕一点，把镜头降到离沙面约半米，52 mm 横拍完整坐姿。脸落在左三分线，脚尖和手掌留在画内。升降机位，让海平线离开颈部。',
        'In Frame, select Available. Arc left and lower the camera to about half a metre above the sand. At 52 mm, frame her whole pose horizontally, face on the left third, palm and toes in view. Change height to clear her neck with the horizon.',
      ),
      reason: l(
        '侧坐时肩膀容易挤到下巴。先从侧面找到颈部的空隙，再以 f/4.5 检查眼睫和手腕。调整画面下沿时避开膝关节。',
        'A reclining shoulder can crowd the chin. Move sideways for space at the neck, then check lashes and wrist at f/4.5. Avoid a crop through the knee.',
      ),
      encourage: l(
        '可以睁眼了，刚才你一呼气，肩膀就放松了。浪线也从脸旁边让开了。',
        'Open your eyes now. Your shoulder relaxed as you breathed out, and the horizon is clear of your face.',
      ),
      correction: l(
        '要是手腕吃力，先坐起来。我把相机放低一点，再找这条斜线。',
        'Sit up if your wrist feels strained. I’ll lower the camera to find that diagonal again.',
      ),
      quiz: {
        question: l('我闭眼以后，怎么知道你拍好了？', 'How will I know when to open my eyes?'),
        reply: l('一声浪就好，明白啦。', 'Just one wave. Got it.'),
        step: 2,
        alternative: l(
          '先一直闭着眼吧，我把远景和近景都拍完再叫你。',
          'Keep your eyes closed while I shoot a wide view and a close-up. I’ll let you know when I’m finished.',
        ),
        explain: l(
          '斜倚需要支撑。先完成构图，再约定一声浪的时间，让她知道何时可以睁眼、放松手腕。',
          'Leaning takes effort. Finish the framing first. Agree on one wave so she knows when to open her eyes and rest her wrist.',
        ),
      },
    },
    {
      title: l('伞下的一口冰茶', 'Iced tea in the shade'),
      brief: l(
        '利用阳伞下的光拍一张清爽的竖幅半身照。等苏澜拿起冰茶，找出杯沿、吸管和嘴角之间的空隙。',
        'Make a fresh, waist-up vertical in the shade of a parasol. As Su Lan picks up her iced tea, watch the space between cup rim, straw and smile.',
      ),
      pose: {
        stance: 'weightL',
        body: -23,
        hands: 'hold',
        face: -2,
        chin: -2,
        tilt: 5,
        gaze: 'lens',
        expression: 'laugh',
      },
      view: {
        crop: 'waist',
        vertical: true,
        lens: 58,
        f: 3.2,
        bearing: 5,
        height: 1.38,
        eyeX: 0.58,
      },
      cues: [
        l(
          '站在伞下，左脚站实，身子稍微侧一点。刚才坐久了，咱们先活动一下。',
          'Stand in the shade with your weight on your left foot and turn a little. Take a moment to stretch after sitting.',
        ),
        l(
          '右手把冰茶拿到胸前，先不喝。左手轻轻拂一下脸旁的头发，手腕放松。',
          'Hold the tea at chest height in your right hand. Before you sip, brush the hair beside your cheek with your left hand. Keep your wrist soft.',
        ),
        l(
          '抬眼看看我。你猜，刚才到底是谁把冰块全加进去了？',
          'Look up at me. Can you guess who put all that ice in your tea?',
        ),
      ],
      framing: l(
        '在「找角度」选「现场光」。略往右站，胸口上方竖拍到腰。眼睛稍偏右，让杯子落在另一侧。把左肘和杯底都收进画面，花饰上方留一点空隙。',
        'In Frame, select Available. Move right and shoot a vertical waist-up portrait just above chest height. Keep the eyes slightly right and the cup to the other side. Include the left elbow and cup base. Leave space above the flower.',
      ),
      reason: l(
        '58 mm、f/3.2 把海面反光化开。先对准近眼，看吸管有没有贴住嘴角、指尖有没有挡住眼睛。绕到背面时留意伞杆，挪开一点，让它和头发之间透出一线背景。',
        'At 58 mm and f/3.2 the water softens. Focus on the near eye. Keep the straw clear of the smile and fingertips clear of the eyes. From behind, move sideways until a strip of background separates the pole from her hair.',
      ),
      encourage: l(
        '刚才你拂着头发一笑，正好露出了眼睛。拍到啦，先喝一口吧。',
        'I caught the light in your eyes as you brushed back your hair and laughed. Enjoy your drink.',
      ),
      correction: l(
        '杯子先放低一点，肩膀松下来。我换边拍，吸管就不会挡住嘴角了。',
        'Lower the cup a little and let your shoulder relax. I’ll move so the straw clears your smile.',
      ),
      quiz: {
        question: l(
          '我该真的喝一口，还是先举着杯子？',
          'Should I take a sip or just hold the cup?',
        ),
        reply: l(
          '拿到胸前很轻松，你拍完告诉我一声。',
          'Chest height feels easy. Tell me when you have the shot.',
        ),
        step: 1,
        alternative: l(
          '吸管一直靠在嘴边，再把杯子举到脸前面来。',
          'Keep the straw at your lips and raise the cup in front of your face.',
        ),
        explain: l(
          '杯口到胸前时，手腕不容易紧张。先把吸管移出嘴角的轮廓，才能看见笑意从哪里开始。',
          'Holding the cup at chest height is easy on the wrist. With the straw clear of the lips you can see the smile begin.',
        ),
      },
    },
    {
      title: l('落日里，回头看一眼', 'A glance over the shoulder at sunset'),
      brief: l(
        '让肩背朝着镜头，留下回望的眼神。用落日勾出头发和肩线，加反光板照亮转回来的半张脸，让泳装花纹和白色裙边都保留细节。',
        'Keep her shoulder and back towards the camera and catch the glance back. Trace hair and shoulder with sunset, then bounce light onto her face. Keep detail in the print and the white hem of the skirt.',
      ),
      pose: {
        stance: 'stepL',
        body: 132,
        hands: 'swingR',
        face: 62,
        chin: -3,
        tilt: -3,
        gaze: 'lens',
        expression: 'smile',
      },
      view: {
        crop: 'threeQuarter',
        vertical: true,
        lens: 55,
        f: 4,
        bearing: 30,
        height: 1.34,
        eyeX: 0.46,
        light: 'reflector',
      },
      cues: [
        l(
          '先面朝海，左脚往前迈一小步。肩膀放松，顺着脚步走。',
          'Face the water and take one small step with your left foot. Let your shoulders move with your stride.',
        ),
        l(
          '让右手跟着这一步轻轻往前，左手落在身后。手指松一松。',
          'Let your right hand swing gently forward with that step and the left trail behind. Relax your fingers.',
        ),
        l(
          '苏澜，我在你肩膀这边。先用眼睛找我，肩膀放松，顺着转一点就好。',
          'Su Lan, I’m here by your shoulder. Let your eyes find me first, then let your shoulders follow a little.',
        ),
      ],
      framing: l(
        '在「找角度」选「逆光＋反光板」。向右绕到她能轻松回望的位置，胸口高竖拍七分身。眼睛略偏左，给指尖和裙摆留一点空间。',
        'In Frame, select Backlight + fill. Arc right until she can glance back comfortably. Take a vertical three-quarter portrait at chest height with eyes slightly left. Leave some room around her fingertips and the hem.',
      ),
      reason: l(
        '用 55 mm、f/4，先观察侧逆光下的发边，再加反光板看脸颊和近眼。身体背向镜头时，只要看得见近眼，就等她转过来重新确认眼部对焦。',
        'At 55 mm and f/4, study the rim on her hair before adding fill to the cheek and near eye. Watch for the nearer eye as she turns and confirm focus again.',
      ),
      encourage: l(
        '刚才你还在往前走，眼神已经转过来了。你看，头发边上那圈光也在。',
        'Your eyes found me in the middle of that step. See the light along the edge of your hair?',
      ),
      correction: l(
        '先转回去放松。下一张你少回一点头，我多走两步，咱们从这里碰面。',
        'Face forward and rest. Next time turn a little less. I’ll move a couple of steps to meet you.',
      ),
      quiz: {
        question: l(
          '我一回头肩膀也跟着动，脖子有点紧。',
          'My shoulders turn too, and my neck feels tight.',
        ),
        reply: l(
          '你往这边走我就能看见你了，轻松多了。',
          'I can see you now that you’ve moved. That’s much easier.',
        ),
        step: 2,
        alternative: l(
          '肩膀固定住，一直把脸转回来，直到两只眼睛都正对镜头。',
          'Keep your shoulders fixed and turn your head until both eyes face the camera straight on.',
        ),
        explain: l(
          '面对镜头的角度由两个人一起决定。摄影师主动走进她的视野，就能保留肩背转折和自然的眼神。',
          'Both people determine the angle. By moving into her field of view you keep the turn of the shoulder and a comfortable gaze.',
        ),
      },
    },
  ],
}
