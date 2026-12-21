import { local as l } from '../../i18n'
import type { Story } from '../types'

export const hutongCafe: Story = {
  welcome: l(
    '叶棠，咱们先在窗边坐坐，聊两句再拍。椅子和光线都舒服吗？你想休息的时候就说。',
    'Ye Tang, let’s sit by the window and chat before we start. How do the chair and the light feel? We can pause whenever you like.',
  ),
  close: l(
    '谢谢你把今天的心情讲给我听。相机先放下，待会儿你来挑第一张，再一起商量哪些留下、哪些可以分享。',
    'Thank you for sharing your afternoon. I’ll put the camera down. You can choose the first photo and we’ll decide together what to keep or share.',
  ),
  looks: [
    {
      title: l('窗边椅子上的侧影', 'A seated profile by the window'),
      brief: l(
        '竖幅拍下叶棠坐在窗前的完整轮廓。用侧逆光描出发边，把双手、椅脚和窗外的树留在同一张照片里。',
        'Make a full-length vertical of Ye Tang seated by the window. Trace her hair with backlight and include her hands, the chair legs and a tree outside.',
      ),
      pose: {
        stance: 'chair',
        body: -39,
        hands: 'rest',
        face: -28,
        chin: 1,
        tilt: -5,
        gaze: 'left',
        expression: 'calm',
      },
      view: {
        crop: 'full',
        vertical: true,
        lens: 45,
        f: 4,
        bearing: 14,
        height: 0.88,
        eyeX: 0.58,
        light: 'back',
      },
      cues: [
        l(
          '在窗边坐舒服，身子朝着院子那头，双脚落地，一只脚稍微往前一点。',
          'Settle on the chair facing the courtyard. Plant both feet with one a little farther forward.',
        ),
        l(
          '两只手各自在膝盖附近歇着，手指松松地顺着裙子垂下来。',
          'Rest one hand near each knee and let your fingers follow the skirt.',
        ),
        l(
          '脸往我这儿带一点，眼睛还看着窗外。咱们一起找找院门旁那片绿。',
          'Bring your face a little towards me and keep looking outside. Let’s find that patch of green beside the courtyard gate.',
        ),
      ],
      framing: l(
        '在「找角度」选「侧逆光」。向右绕，机位降到她坐着的胸口附近。45 mm 竖拍完整坐姿，眼睛靠右，窗景留在左边，鞋和椅脚都别贴边。',
        'In Frame, select Backlight. Arc right to seated chest height. Use 45 mm for a full vertical with eyes to the right and window on the left. Leave room for the shoes and chair legs.',
      ),
      reason: l(
        'f/4 保留窗框和椅背的形状。先看轮廓光能否把头发从阴影里分出来，再横移让窗框离开鼻尖。降低机位还能减轻俯拍时腿被缩短的感觉。',
        'At f/4 keep the shapes of window and chair. Check the lit hair against shadow, then move sideways to clear the nose from the window frame. Lowering the camera also reduces foreshortening of the legs.',
      ),
      encourage: l(
        '窗光刚好落在你的侧脸上。看这张，像是我路过窗口时见到你在看风景。',
        'The window light fell so softly across your face. It feels like I was passing by and caught you watching the street.',
      ),
      correction: l(
        '你先看着窗外就好，我往旁边挪挪，让那根窗框从你面前让开。',
        'Keep enjoying the view. I’ll move a little so that window frame clears your face.',
      ),
      quiz: {
        question: l(
          '我看院子里的树时，你还能看见我的眼睛吗？',
          'Can you see my eyes when I look at the tree in the courtyard?',
        ),
        reply: l(
          '嗯，脸过来一点也能看到那片绿。',
          'Yes, I can turn a little and still see that patch of green.',
        ),
        step: 2,
        alternative: l(
          '脸和眼睛都转向窗外，再往窗框那头多看一点，让我看到整片窗户。',
          'Turn your face and eyes right outside and look further along the window so I can include all the glass.',
        ),
        explain: l(
          '脸略回、眼睛留在窗外，近眼才容易被看见。窗户在画面里的大小可以由摄影师移动机位解决。',
          'Turn the face slightly back while the eyes stay outside to reveal the nearer eye. The photographer can change how much window shows by moving.',
        ),
      },
    },
    {
      title: l('杯口和眼神', 'The rim of a cup'),
      brief: l(
        '坐在桌边，右手端咖啡，拍一张能看到杯口的横幅半身照。用反光板让低头时的眼睛仍然有光。',
        'Frame a seated, waist-up horizontal portrait at the table with coffee in her right hand. Show the cup rim and bounce light into her eyes as she looks down.',
      ),
      pose: {
        stance: 'chair',
        body: 22,
        hands: 'hold',
        face: 8,
        chin: -7,
        tilt: 7,
        gaze: 'down',
        expression: 'smile',
      },
      view: {
        crop: 'waist',
        vertical: false,
        lens: 50,
        f: 4.5,
        bearing: -14,
        height: 1.22,
        eyeX: 0.44,
        light: 'reflector',
      },
      cues: [
        l(
          '还坐在椅子上，肩膀朝桌子那头转一点。脚下踩得稳吗？',
          'Stay seated and turn your shoulders slightly towards the table. Are your feet resting comfortably?',
        ),
        l(
          '右手端着这杯咖啡，拿到胸前就行，左手还在腿上歇着。杯子烫就先放下。',
          'Hold your coffee at chest height in your right hand. Rest your left hand on your leg. Set the cup down if it feels hot.',
        ),
        l(
          '眼睛看看杯口，闻到咖啡香了吗？嗯，就留着刚才那点笑。',
          'Look at the rim. Can you smell the coffee? Yes, keep that little smile.',
        ),
      ],
      framing: l(
        '在「找角度」选「逆光＋反光板」。向左绕，略高于坐姿眼位，50 mm 横拍到腰。人略偏左，留住杯口和托杯的手指，右边带一点桌面。',
        'In Frame, select Backlight + fill. Arc left just above seated eye height. Frame horizontally to the waist at 50 mm, with her slightly left. Keep the rim, fingers and a little tabletop on the right.',
      ),
      reason: l(
        '略高机位能看见杯口的椭圆。f/4.5 兼顾脸和杯子，焦点放在近眼。跟上一张比较，看反光板把眼窝的阴影提亮了多少。',
        'A slightly higher camera reveals the oval rim. At f/4.5, focus on the nearer eye and check the cup too. Compare the shadow under her brow with the previous backlit frame.',
      ),
      encourage: l(
        '刚才你低头那一下，杯口和笑容都刚刚好。手可以放下来休息了。',
        'As you glanced down I caught both the rim and the smile. Rest that hand now.',
      ),
      correction: l(
        '下巴稍微抬回来一点点，眼睛还看着杯子那头。这样我就能看到你的笑了。',
        'Bring your chin back up a little, eyes still towards the cup. Now I can see your smile.',
      ),
      quiz: {
        question: l('杯子需要举到嘴边吗？', 'Should I bring the cup to my lips?'),
        reply: l(
          '停在胸前刚好，我还能闻到咖啡香。',
          'Chest height is good. I can still smell the coffee.',
        ),
        step: 1,
        alternative: l(
          '把杯子举到鼻尖，嘴唇贴着杯沿，手肘悬着别放下来。',
          'Bring the cup to your nose, lips on the rim, and keep your elbow held up.',
        ),
        explain: l(
          '杯口放低一点，嘴角才能露出来。摄影师从略高处拍，杯口的形状也能保留下来。',
          'Keeping the rim below the mouth reveals the smile. A slightly higher camera still shows the shape of the cup.',
        ),
      },
    },
    {
      title: l('午后的一口气', 'One quiet breath'),
      brief: l(
        '让她用自己的节奏闭眼呼气。试着把耳边的手、放松的肩和窗光照到的眼睫都留在画面里。',
        'Let her close her eyes for a breath at her own pace. Include a light hand near the ear, a loose shoulder and window light over the lashes.',
      ),
      pose: {
        stance: 'chair',
        body: 23,
        hands: 'hairL',
        face: -20,
        chin: 6,
        tilt: -3,
        gaze: 'ahead',
        expression: 'serene',
      },
      view: {
        crop: 'bust',
        vertical: true,
        lens: 65,
        f: 3.2,
        bearing: -12,
        height: 1.09,
        eyeX: 0.37,
      },
      cues: [
        l(
          '还是坐着，双脚落地，肩膀朝桌子那头一点。就拍你在窗边歇一会儿，好吗？',
          'Stay seated with your feet on the floor and shoulders towards the table. May I photograph you taking a quiet moment by the window?',
        ),
        l(
          '左手轻轻碰一下耳边的头发，指尖顺过去就好。',
          'Brush the hair by your left ear gently with your left hand.',
        ),
        l(
          '让脸迎着窗户，轻轻抬一点。如果舒服，闭眼慢慢吐口气。睁眼的时间你来定。',
          'Turn towards the window and lift your face a little. If it feels good, close your eyes and exhale slowly. Open them whenever you’re ready.',
        ),
      ],
      framing: l(
        '在「找角度」选「现场光」。往左侧窗边挪，略低于坐姿眼位，竖拍胸像。眼睛靠左，右边给手肘留空。看看耳坠、手指和发梢能不能分开。',
        'In Frame, select Available. Move towards the window on the left, just below seated eye height. Make a vertical bust portrait with eyes left and room for the elbow on the right. Separate earring, fingers and hair.',
      ),
      reason: l(
        '65 mm、f/3.2 把注意力放到呼气时的神情。闭眼时可点近侧眼睫合焦。先找好机位和亮度，让她只需做一遍。',
        '65 mm at f/3.2 brings attention to the expression as she exhales. Tap the nearer lashes for focus if needed. Find your light and angle first so one breath is enough.',
      ),
      encourage: l(
        '谢谢，这一口气就够了。你看，肩一松下来，连耳边的手都变得很轻。',
        'Thank you, that one breath was enough. See how your hand softened by your ear as your shoulder dropped?',
      ),
      correction: l(
        '手先放下歇会儿吧。下次愿意的话，指尖绕到耳后一点，我就能看见眼睫毛了。',
        'Let your hand rest. If you’d like another go, let the fingertips pass just behind the ear so I can see your lashes.',
      ),
      quiz: {
        question: l(
          '刚才一直在摆动作，这一张可以松一点吗？',
          'We’ve been posing a lot. Could we take this one a little easier?',
        ),
        reply: l(
          '好呀，我想在窗边安静一会儿。',
          'Yes, a quiet moment by the window sounds lovely.',
        ),
        step: 0,
        alternative: l(
          '在椅子边上坐直，脚尖踮起来，双肩尽量往后收，我们来拍张放松的照片。',
          'Sit upright on the edge, lift your heels and pull your shoulders back for a relaxed portrait.',
        ),
        explain: l(
          '坐稳后，双脚落地能让肩颈放松。镜头的高度交给摄影师调整，她只需要按自己的节奏呼吸。',
          'With the feet supported, her shoulders and neck can relax. Let her breathe at her own pace while you adjust the camera height.',
        ),
      },
    },
    {
      title: l('把最后一张交给她', 'Her choice for the last frame'),
      brief: l(
        '请她决定愿不愿意看镜头。示范拍摄她选择对视、轻轻微笑的版本，收尾时请她一起选片。',
        'Ask if she wants to look into the camera. In this example she chooses eye contact and a small smile. Invite her to select the final picture with you.',
      ),
      pose: {
        stance: 'weightL',
        body: -24,
        hands: 'loose',
        face: 10,
        chin: -5,
        tilt: 4,
        gaze: 'lens',
        expression: 'smile',
      },
      view: {
        crop: 'close',
        vertical: false,
        lens: 70,
        f: 3.5,
        bearing: 2,
        height: 1.54,
        eyeX: 0.5,
      },
      cues: [
        l(
          '叶棠，最后一张咱们靠近一点拍好吗？左脚站稳，肩膀稍微朝着窗。',
          'Ye Tang, may I come a little closer for the last one? Settle onto your left foot with your shoulders just towards the window.',
        ),
        l(
          '手边的事都先放下，让两只手垂在身边。我们就这样聊。',
          'Let both hands rest by your sides. We can just talk like this.',
        ),
        l(
          '愿意看着我拍吗？如果想试试，脸转过来，给会收到照片的人一个微笑吧。',
          'Fancy one looking my way? If so, turn to me and smile for whoever will get this picture.',
        ),
      ],
      framing: l(
        '回到接近正面，与眼睛齐平，横幅拍一张居中的特写。双眼附近保持干净，窗边亮线和店内暖灯都留在脸外。',
        'Come almost straight on at eye level for a centred horizontal close-up. Keep the bright window edge and the warm indoor lights clear of the face.',
      ),
      reason: l(
        '70 mm、f/3.5 给眼睛留一点景深。先半按确认近眼合焦，再抬眼和她说话。问完留出安静的一拍，让她自己决定笑到什么程度。',
        '70 mm at f/3.5 gives the eyes a little depth. Half-press to check the nearer eye, then look up to talk. Leave a quiet beat after the question so she chooses how much to smile.',
      ),
      encourage: l(
        '拍好啦。我很喜欢你看过来时眼睛里的温柔。你自己看着觉得像平时的你吗？',
        'That’s the one. I love the warmth in your eyes as you look over. Does it feel like you when you see it?',
      ),
      correction: l(
        '要是看着镜头不习惯，咱们就看窗外。你喜欢刚才哪一种感觉，我们照那个来。',
        'If the lens feels awkward, look out of the window. Which moment felt right earlier? Let’s go with that.',
      ),
      quiz: {
        question: l(
          '我想留一张送给妈妈，笑得淡一点也可以吗？',
          'I’d like a picture for my mum. Would a small smile work?',
        ),
        reply: l(
          '好，就像妈妈在那头看着我一样。',
          'Yes. It feels as if Mum is right there looking at me.',
        ),
        step: 2,
        alternative: l(
          '最后一张就听我的，看镜头笑得再大一点，做头像大家都喜欢这样。',
          'For the last one, trust me and give the lens a bigger smile. Everyone likes that for a profile picture.',
        ),
        explain: l(
          '照片的用途和她自己的偏好由她决定。先问意愿，再给一个能产生回应的人或念头。她选择不对视时，就换拍法。',
          'The sitter decides what fits her and the purpose of the picture. Ask first, then offer a person or thought to respond to. If she prefers looking away, change the shot.',
        ),
      },
    },
  ],
}
