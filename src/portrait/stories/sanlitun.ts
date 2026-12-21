import { local as l } from '../../i18n'
import type { Story } from '../types'

export const sanlitun: Story = {
  welcome: l(
    '唐悦，咱们先在橱窗边试拍一张，一起看看光，好吗？喜欢蓝一点还是带点粉？人多时我们就等一等。',
    'Tang Yue, shall we test the light by the window and have a look together? Do you like a cooler blue or a touch of pink? We can pause whenever it gets busy.',
  ),
  close: l(
    '你选的这个位置，眼睛里有橱窗的光，发梢还有一点粉。咱们一起挑照片，哪些能分享等你看过再定。',
    'Your spot caught the window in your eyes and a little pink in your hair. Let’s pick our favourites. We’ll decide what can be shared after you’ve seen them.',
  ),
  looks: [
    {
      title: l('从橱窗前走过', 'Passing a shop window'),
      brief: l(
        '把商圈夜色和唐悦的完整步态放在一起。身体朝蓝色橱窗那侧，边走边向摄影师打个招呼。',
        'Fit the evening lights and Tang Yue’s full stride in one frame. Turn her towards the blue window and catch a quick hello as she passes.',
      ),
      pose: {
        stance: 'stepR',
        body: -24,
        hands: 'swingL',
        face: -8,
        chin: -4,
        tilt: -7,
        gaze: 'lens',
        expression: 'smile',
      },
      view: {
        crop: 'full',
        vertical: true,
        lens: 38,
        f: 3.2,
        bearing: -16,
        height: 1.22,
        eyeX: 0.47,
      },
      cues: [
        l(
          '朝我这边走，身子稍微偏向蓝橱窗，右脚先。就在这块亮地上停。',
          'Walk towards me, angled a little towards the blue window. Right foot first. Pause in this pool of light.',
        ),
        l(
          '左手跟着脚步轻轻往前摆，另一只手就让它往后去。',
          'Let your left hand swing a little forward with the step. The other hand can drift back.',
        ),
        l(
          '脸转回来，下巴收一点，眼睛跟我打声招呼。像刚下班碰到朋友那样。',
          'Turn back to me, chin down a touch. Say hello with your eyes and smile as if we’d just met after work.',
        ),
      ],
      framing: l(
        '从左前方迎上去，镜头降到胸口下方，竖拍全身。把人放在中线稍左，右边留住粉色灯牌。留出鞋尖与下沿之间的倒影。',
        'Meet her from the left with the lens just below chest height for a vertical full-length shot. Place her just left of centre, pink sign on the right. Leave some reflection below the toes.',
      ),
      reason: l(
        '38 mm、f/3.2 兼顾街景与进光量。夜里实拍边走边拍，可用 M、1/320 秒和自动 ISO 起步。先在亮处试拍，再请她经过。',
        '38 mm at f/3.2 balances street detail and light. For a real walk at night, try M, 1/320 s and Auto ISO as a starting point. Test the bright spot before asking her to walk through.',
      ),
      encourage: l(
        '你踩到那块光的时候刚好看了我一眼。这张街上的颜色和你的笑都有了。',
        'You glanced over just as you stepped into the light. We got those street colours and your smile together.',
      ),
      correction: l(
        '我先给你指一下脚下这块光，走到这里就停。到了咱俩再对一下眼神。',
        'I’ll point out this patch of light on the ground. Stop when you reach it, then let’s catch each other’s eye.',
      ),
      quiz: {
        question: l(
          '这边的灯一块亮一块暗，我在哪儿停？',
          'The light keeps changing along here. Where should I stop?',
        ),
        reply: l('好，我看到橱窗前的那块光了。', 'I see the bright patch in front of the window.'),
        step: 0,
        alternative: l(
          '沿着整排橱窗一直走吧，什么时候回头都行，我在这儿抓一张。',
          'Walk all the way along the windows and turn back whenever you like. I’ll catch a frame from here.',
        ),
        explain: l(
          '相邻橱窗的亮度和颜色会变。先约好哪块光、哪只脚，就能在脸有光的那一刻接住她的回应。',
          'Neighbouring windows can change brightness and colour. Agreeing on a patch of light and a leading foot helps you catch her greeting while the face is lit.',
        ),
      },
    },
    {
      title: l('让两种灯各照一边', 'Two colours, two edges'),
      brief: l(
        '让脸朝橱窗，另一侧发梢接住粉色轮廓光。区分脸上的主光和头发边缘的亮色。',
        'Let the shop window light her face while pink catches the outer hair. Separate the light on her cheek from the colour at the edge.',
      ),
      pose: {
        stance: 'weightR',
        body: -35,
        hands: 'hairL',
        face: -24,
        chin: -4,
        tilt: 3,
        gaze: 'ahead',
        expression: 'calm',
      },
      view: {
        crop: 'bust',
        vertical: false,
        lens: 65,
        f: 2.8,
        bearing: 8,
        height: 1.48,
        eyeX: 0.59,
      },
      cues: [
        l(
          '身体朝亮橱窗那一侧，重心交给右脚。左肩就让它靠我近一点。',
          'Angle towards the bright window on your right. Let your right foot take the weight and leave your left shoulder closer to me.',
        ),
        l(
          '左手摸摸耳朵前面那缕头发，指尖轻轻往后顺一下。',
          'Could you brush that strand just in front of your ear back with your left fingertips?',
        ),
        l(
          '脸朝蓝光那边，放松嘴角。顺着我手指的地方，看看橱窗里有什么。',
          'Face the blue light. Soften your mouth and look into the window where I’m pointing.',
        ),
      ],
      framing: l(
        '向右挪半步，肩高横拍胸像。眼睛靠右，左边留蓝色橱窗。看粉光落在手背的地方，检查指尖有没有遮住近眼。',
        'Step a little right for a horizontal bust portrait at shoulder height. Keep her eyes to the right and blue window to the left. Find the pink on her hand. Check that her fingertips clear the eye.',
      ),
      reason: l(
        '65 mm、f/2.8 让远处灯牌化开，眼睛仍要清晰。冷暖光来自不同方向，先转脸选主光，再决定白平衡要保留多少现场颜色。',
        '65 mm at f/2.8 softens distant signs. Keep the eye sharp. Cool and warm light arrive from different directions. Choose the face light by turning first, then decide how much colour to keep with white balance.',
      ),
      encourage: l(
        '你看，脸上是凉凉的蓝，粉色还落在手上。这一拨头发，两个颜色就分开了。',
        'Look, the blue is cool across your cheek while the pink lights your hand. They separated as you brushed your hair back.',
      ),
      correction: l(
        '手先休息，脸往橱窗那儿靠一点点。好，这样眼睛里也有光了。',
        'Rest your hand for a moment. Turn a shade more towards the window. Good, the light has reached your eyes too.',
      ),
      quiz: {
        question: l(
          '两边灯的颜色不一样，脸要朝着哪盏？',
          'The two lights are different colours. Which one do I turn towards?',
        ),
        reply: l(
          '蓝的这边？橱窗里好像还有一层倒影。',
          'The blue one? There’s another reflection in that window.',
        ),
        step: 2,
        alternative: l(
          '眼睛看橱窗，脸先正对我，蓝光和粉光就让它们一起照上来。',
          'Look at the window with your eyes but face me. Let both blue and pink fall across your face.',
        ),
        explain: l(
          '只移眼珠不会改变脸上受光的方向。把脸也带向选定的橱窗，才能让冷光主导脸部，暖光留在轮廓上。',
          'Moving only the eyes leaves the face light unchanged. Turn the face towards the chosen window so the cool light leads and the warmer colour stays at the edge.',
        ),
      },
    },
    {
      title: l('街角的一条消息', 'A message on the corner'),
      brief: l(
        '拍唐悦在街角等朋友的瞬间。让她看向右手里的手机，用夜色里的两种灯光勾出指尖和侧脸。',
        'Photograph Tang Yue waiting for a friend. Let her glance at the phone in her right hand. Use the two colours of street light to outline fingers and cheek.',
      ),
      pose: {
        stance: 'cross',
        body: -17,
        hands: 'hold',
        face: -28,
        chin: -8,
        tilt: -5,
        gaze: 'down',
        expression: 'curious',
      },
      view: {
        crop: 'waist',
        vertical: false,
        lens: 55,
        f: 3.2,
        bearing: 4,
        height: 1.42,
        eyeX: 0.55,
      },
      cues: [
        l(
          '朝蓝色橱窗那头侧身。脚踝可以轻轻交叠，像在等一个还没到的朋友。',
          'Angle towards the blue shopfront. Cross your ankles lightly if you like, as if you’re waiting for a friend.',
        ),
        l(
          '右手把手机拿到胸前，屏幕朝自己。另一只手放松，先不用点开。',
          'Bring your phone to chest height in your right hand with the screen facing you. Relax your other arm. No need to tap anything.',
        ),
        l(
          '想象朋友发来一句「我到啦」。低头瞧一眼，你猜她在哪个路口？',
          'Imagine your friend has just texted “I’m here.” Glance down. Which corner do you think she means?',
        ),
      ],
      framing: l(
        '在「找角度」选「现场光」。稍往右绕，肩膀高横拍到腰，眼睛稍偏右。让手机边缘从深色夹克里分出来，避开嘴角，左边留一段亮灯的街道。',
        'In Frame, select Available. Arc a little right at shoulder height for a horizontal waist-up shot, eyes just right of centre. Keep the phone clear of her mouth and jacket, with the lit street on the left.',
      ),
      reason: l(
        '55 mm、f/3.2 留下可辨认的灯光。手机离镜头更近，先确认焦点在近眼，再看指尖和屏幕边缘。用店招的光看脸，不必展示私人消息。',
        'At 55 mm and f/3.2, the lights are still distinct. The phone is closer, so check the near eye first, then the fingertips and phone edge. Use shop light on the face and keep messages private.',
      ),
      encourage: l(
        '你一低头，我就想知道朋友说了什么。下一张咱们拍你认出她的时候。',
        'That glance makes me wonder what your friend said. Next, let’s catch the moment you spot her.',
      ),
      correction: l(
        '脸稍微抬回来，眼睛还停在手机上。你不用把屏幕给我看。',
        'Lift your chin a little while you keep looking at the phone. The screen can stay towards you.',
      ),
      quiz: {
        question: l('这条消息要给你看吗？', 'Do you need to see the message?'),
        reply: l(
          '那我只瞄一眼，像她刚告诉我到了。',
          'I’ll glance down as if she just said she’d arrived.',
        ),
        step: 2,
        alternative: l(
          '把屏幕正对着镜头，眼睛看我，等我把字也拍清楚。',
          'Turn the screen towards the lens and look up while I photograph the text.',
        ),
        explain: l(
          '等人的故事可以靠目光来讲。先看手机，下一张再抬眼认人，两张连起来就有了时间顺序。',
          'A glance can tell the story. Let her check the phone, then look up to recognise someone in the next frame. The pair gives a sense of time.',
        ),
      },
    },
    {
      title: l('原来你在这儿', 'There you are'),
      brief: l(
        '承接街角等人的上一张，让肩膀暂时留在原方向，眼睛转回镜头，接住认出朋友时的笑。',
        'Continue the street-corner story. Leave her shoulders facing down the street and catch the laugh as her eyes return to you.',
      ),
      pose: {
        stance: 'stepR',
        body: 49,
        hands: 'collarR',
        face: -4,
        chin: -1,
        tilt: 7,
        gaze: 'lens',
        expression: 'laugh',
      },
      view: {
        crop: 'threeQuarter',
        vertical: true,
        lens: 47,
        f: 2.8,
        bearing: 0,
        height: 1.52,
        eyeX: 0.49,
      },
      cues: [
        l(
          '身子还朝着灯牌，右脚再迈小半步。待会儿听见我叫你再回头。',
          'Stay turned towards the sign, right foot forward. Wait for my call.',
        ),
        l(
          '右手顺一顺夹克领口，指尖在银色拉链旁边轻轻停一下。',
          'Brush your right hand along the collar of your jacket, pausing lightly beside the silver zip.',
        ),
        l(
          '唐悦，我在这儿呢！脸转回来看我。咱俩刚才是不是擦肩而过了？',
          'Tang Yue, I’m over here! Turn back and look at me. Did we just walk right past each other?',
        ),
      ],
      framing: l(
        '从街边绕回正面，把相机举到肩膀高，竖拍至大腿。眼睛回到中间，蓝灯和粉灯分列两侧，检查双手有没有完整入画。',
        'Return to the front and lift to shoulder height. Frame vertically to mid-thigh with her eyes centred between blue and pink lights. Check that both hands fit inside the frame.',
      ),
      reason: l(
        '47 mm 给转身留余地，f/2.8 帮助夜里保住快门速度。先对近眼，等笑出来时拍。回放时把上一张和这张连着看。',
        '47 mm leaves room for a turn. At night f/2.8 helps keep a useful shutter speed. Focus on the near eye and shoot as she laughs. Review this frame straight after the last one.',
      ),
      encourage: l(
        '这两张连着看就有故事了，你从找人到认出我的表情特别鲜活。要不要一起翻一遍？',
        'These two tell a story together. Your face changed the moment you found me. Shall we go through them together?',
      ),
      correction: l(
        '咱们先缓一下，笑一会儿再拍也行。等你准备好了我再叫你一声。',
        'Let’s take a moment. Enjoy the laugh first if you like. I’ll call you again when you’re ready.',
      ),
      quiz: {
        question: l(
          '我怕转过来太快，你来得及吗？',
          'What if I turn too quickly? Will you catch it?',
        ),
        reply: l('好，你喊我再回头。', 'Okay. I’ll wait until you call.'),
        step: 0,
        alternative: l(
          '先把身子转过来对着我，右脚往我这儿迈，站好等我喊你。',
          'Turn your body towards me first, step over here with your right foot and wait for me to call.',
        ),
        explain: l(
          '肩膀留在灯牌方向，观众才知道她刚才在找谁。行动从脸和眼睛开始，下一张再让身体跟来。',
          'Shoulders pointing down the street tell us where she was searching. Start recognition with the eyes and face. Let her body follow in another frame.',
        ),
      },
    },
  ],
}
