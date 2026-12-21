import { local as l } from '../../i18n'
import type { Story } from '../types'

export const ditan: Story = {
  welcome: l(
    '乔宁，咱们先一起走两步，我看看你平常的步子。我会先示范停在哪儿，你照自己的节奏来，不用等镜头。',
    'Qiao Ning, let’s walk together for a moment so I can see your usual stride. I’ll show you where to pause. Take it at your own pace.',
  ),
  close: l(
    '今天最有意思的是你走着走着突然回头那一下。我们连着翻几张好吗？看看你最喜欢哪一步。',
    'My favourite moment was that little turn as you walked. Shall we go through the sequence together? I’d love to see which step you like.',
  ),
  looks: [
    {
      title: l('走进秋光的背影', 'Walking into autumn light'),
      brief: l(
        '拍一张正走远的竖幅全身背影。让贝雷帽、风衣和错开的双脚从金色小路里分出来，用侧逆光描出发边。',
        'Make a full-length vertical from behind as she walks away. Separate beret, coat and feet from the golden path and catch a rim of light on her hair.',
      ),
      pose: {
        stance: 'stepL',
        body: -172,
        hands: 'swingR',
        face: -143,
        chin: 6,
        tilt: 7,
        gaze: 'ahead',
        expression: 'calm',
      },
      view: {
        crop: 'full',
        vertical: true,
        lens: 40,
        f: 4.5,
        bearing: -11,
        height: 1.12,
        eyeX: 0.57,
        light: 'back',
      },
      cues: [
        l(
          '朝小路里面走，背朝我，左脚先迈一小步。就在这儿停一下。',
          'Face down the path with your back to me. Take a small step with your left foot and pause there.',
        ),
        l(
          '右手跟着左脚轻轻往前摆，另一只手松松地留在身后。',
          'Let the right hand swing forward with the left foot and the other arm drift behind you.',
        ),
        l(
          '看看左前方有光的那排树，稍微抬头。就这样往前看，把刚才走路的节奏留住。',
          'Look up a little toward the sunlit trees on your left. Keep looking ahead, as though you’re still walking.',
        ),
      ],
      framing: l(
        '在「找角度」选「侧逆光」。往左半步，腰高竖拍全身。把后脑放在中线偏右，给左前方的小路留空间。对焦帽下的头发，检查两只鞋。',
        'In Frame, select Backlight. Move left for a full-length vertical at waist height. Place the back of the head just right of centre with space down the path to the left. Focus just below the beret and check both shoes.',
      ),
      reason: l(
        '40 mm、f/4.5 保留树列的纵深。看不见眼睛时，用后脑发丝判断清晰度。发边对着暗树干时轮廓更清楚，换个方向也能把重叠的双脚错开。',
        'At 40 mm and f/4.5 the rows of trees keep their depth. Judge focus on the hair at the back of the head. A darker trunk makes a lit edge stand out. Move sideways to separate the feet if they overlap.',
      ),
      encourage: l(
        '这一步刚好，帽檐下亮了一小圈。我给你看看这条路往哪儿延伸。',
        'That step was just right. There’s a thin rim of light under your beret. Look how far the path goes.',
      ),
      correction: l(
        '咱们先停下来。只要想象刚要往前走，脚下留一点距离，我绕半步拍。',
        'Let’s pause. Imagine you’re about to walk on. Just leave some distance between your feet and I’ll move around a little.',
      ),
      quiz: {
        question: l(
          '我想不起来平时走路手怎么摆了。',
          'I’ve forgotten what I usually do with my hands when I walk.',
        ),
        reply: l(
          '左脚，右手。对，这样就顺了。',
          'Left foot, right hand. Oh, that feels much easier.',
        ),
        step: 1,
        alternative: l(
          '左脚既然在前面，左手也顺势往前伸，我们拍个迈步的样子。',
          'With your left foot in front, bring your left hand forward too. Let’s make it look like a stride.',
        ),
        explain: l(
          '这次观察的是平常走路的节奏。让对侧的手随脚向前，手臂和腿就会形成交错的线条。',
          'This is an everyday walking rhythm. Let the arm opposite the leading leg swing forward to create alternating lines.',
        ),
      },
    },
    {
      title: l('等下一片银杏叶', 'Waiting for a leaf'),
      brief: l(
        '手停在下面，眼睛还在寻找树上的叶子。让动作和目光之间的空白讲出“等”的感觉。',
        'Her open hand waits below while her eyes search the canopy. Use the space between hand and gaze to suggest anticipation.',
      ),
      pose: {
        stance: 'weightR',
        body: 9,
        hands: 'palmL',
        face: 31,
        chin: 5,
        tilt: -7,
        gaze: 'up',
        expression: 'curious',
      },
      view: {
        crop: 'waist',
        vertical: false,
        lens: 52,
        f: 4,
        bearing: 16,
        height: 1.44,
        eyeX: 0.39,
      },
      cues: [
        l(
          '右腿站稳，身子朝小路那头偏一点。咱们就在这儿等风来。',
          'Rest your weight on your right leg and angle slightly towards the path. Let’s wait here for the breeze.',
        ),
        l(
          '左手摊开，像要接住一片银杏叶。胳膊弯着点，省点力气。',
          'Open your left palm as if you’re about to catch a ginkgo leaf. Keep a soft bend in your arm so it feels easy.',
        ),
        l(
          '脸朝左手那头抬一点，眼睛再往上找找。你猜哪片会先飘下来？',
          'Lift your face towards the side of your open hand, then look a little higher. Which leaf do you think will fall first?',
        ),
      ],
      framing: l(
        '往右绕到摊手的一侧，镜头在肩高，横拍到腰。眼睛放在左侧，右上留给树冠。把飘落的叶片放到掌心上方，另一只手的指尖别贴下沿。',
        'Arc right towards her open hand for a horizontal waist-up shot at shoulder height. Leave her eyes on the left and the canopy at top right. Line up a leaf above the palm. Keep the other fingertips clear of the bottom edge.',
      ),
      reason: l(
        '52 mm 能把脸和掌心连在同一画面，f/4 让金黄叶片还有些轮廓。稍低的视点能顺着目光看到树冠，注意鼻尖别挡住远眼。',
        '52 mm keeps face and palm together. At f/4 the yellow leaves retain some shape. A slightly low view follows her gaze into the canopy. Check that her nose clears the far eye.',
      ),
      encourage: l(
        '你眼睛还往上找，手已经准备好了。这个等叶子的瞬间真有意思，手先歇会儿。',
        'Your eyes were still searching and your hand was all ready. I love that moment of waiting. Rest your hand for a bit.',
      ),
      correction: l(
        '下巴稍微放回来一点，光用眼睛往上瞧。好，我能看见你在找了。',
        'Let your chin come down a touch. Just your eyes can look higher. There, I can see you searching.',
      ),
      quiz: {
        question: l('手已经伸出来啦，我在等什么呢？', 'My hand’s out. What am I waiting for?'),
        reply: l('树梢上那片，我猜就是它。', 'I’m betting on that one up in the branches.'),
        step: 2,
        alternative: l(
          '脸也往手边靠一靠，眼睛看着掌心，看看这片叶子落到哪儿了。',
          'Bring your face closer to the hand and look into your palm to see where the leaf landed.',
        ),
        explain: l(
          '看手心讲的是“已经接到”。这张要拍“还没落下”，所以手先准备好，目光继续在上方寻找。',
          'Looking into the palm tells us the leaf has landed. For anticipation, have the hand ready while the eyes still search above.',
        ),
      },
    },
    {
      title: l('一簇银杏，半边帽影', 'Ginkgo leaves and a shaded face'),
      brief: l(
        '横拍胸像，让手里一簇银杏与远处的叶子有不同的清晰度。借反光板照进贝雷帽的阴影，留下从叶尖落到脸上的视线。',
        'Frame a horizontal bust portrait with two layers of ginkgo leaves. Bounce light under the beret and follow the line from the leaf tips to her face.',
      ),
      pose: {
        stance: 'weightL',
        body: 20,
        hands: 'hold',
        face: -11,
        chin: -7,
        tilt: -5,
        gaze: 'down',
        expression: 'curious',
      },
      view: {
        crop: 'bust',
        vertical: false,
        lens: 70,
        f: 3.5,
        bearing: 10,
        height: 1.49,
        eyeX: 0.58,
        light: 'reflector',
      },
      cues: [
        l(
          '朝那棵树侧过来一点，左脚踩实。肩松一下，就站这儿。',
          'Turn a little towards that tree. Let your left foot support you. Drop your shoulders and settle there.',
        ),
        l(
          '右手轻轻拢着叶柄，像拿一把小扇子。把叶片朝我转一点，肩膀放松。',
          'Gather the stems loosely in your right hand like a tiny fan. Turn the leaves towards me and relax your shoulder.',
        ),
        l(
          '低头看看这几片叶子。要是只选一片夹进书里，你会选哪片？',
          'Look down at those leaves. If you could press just one in a book, which would you keep?',
        ),
      ],
      framing: l(
        '在「找角度」选「逆光＋反光板」。稍往右绕，略低于眼睛横拍胸像。眼睛偏右，留出左侧的叶尖，检查贝雷帽上沿。',
        'In Frame, select Backlight + fill. Arc right a little below eye height for a horizontal bust portrait. Place the eyes on the right. Keep the leaf tips on the left and check the top of the beret.',
      ),
      reason: l(
        '70 mm、f/3.5 让远叶融成色块。先对近眼合焦，放大看帽檐下的眼神光，再看近处叶片能否从金色背景中分离。',
        'At 70 mm and f/3.5, distant leaves soften into colour. Focus on the nearer eye, inspect the catchlight beneath the beret, then check the leaves in her hand against the gold.',
      ),
      encourage: l(
        '你刚才认真选叶子的神情很好，帽檐下面还能看清眼睛。',
        'I liked that look of concentration as you chose a leaf. We can still see your eyes under the beret.',
      ),
      correction: l(
        '手腕不用往上拧，手肘放松就好。我来找能看清叶片的角度。',
        'No need to twist your wrist. Rest the elbow and I’ll find a better angle on the leaves.',
      ),
      quiz: {
        question: l('叶子要举起来挡在脸边吗？', 'Should I hold the leaves up against my cheek?'),
        reply: l(
          '这么轻轻拿着，几片叶子正好能散开。',
          'Holding them lightly lets the leaves fan out.',
        ),
        step: 1,
        alternative: l(
          '把几片叶子捏在一起，举高一点，紧贴脸颊。',
          'Squeeze the leaves together and hold them high against your cheek.',
        ),
        explain: l(
          '轻拢叶柄能保留叶片之间的空隙。手肘自然下沉，帽檐、脸颊和叶子都有自己的轮廓。',
          'A loose grip leaves space between the leaves. A relaxed elbow helps separate the outlines of beret, cheek and foliage.',
        ),
      },
    },
    {
      title: l('半路回身的一笑', 'A smile mid-stride'),
      brief: l(
        '沿小路跨出右脚，手臂仍在向前摆，脸已经回过来。让人从一张照片里读出前后两个动作。',
        'Her right foot leads along the path, her arm swings and her face has turned back. Fit two beats of a walk into one picture.',
      ),
      pose: {
        stance: 'stepR',
        body: 61,
        hands: 'swingL',
        face: 14,
        chin: -5,
        tilt: 8,
        gaze: 'lens',
        expression: 'laugh',
      },
      view: {
        crop: 'threeQuarter',
        vertical: true,
        lens: 48,
        f: 3.2,
        bearing: 18,
        height: 1.34,
        eyeX: 0.46,
      },
      cues: [
        l(
          '小路在你左手那边，朝那边侧一点，右脚向前迈半步。站稳了叫我。',
          'Turn towards the path on your left, right foot half a step forward. Tell me when you’re steady.',
        ),
        l(
          '左胳膊跟着刚才那一步往前摆，摆到哪儿算哪儿。',
          'Let your left arm swing forward with the step. Wherever it lands is fine.',
        ),
        l(
          '乔宁，等我一下！回头看看我，想笑就笑，我好像又跟丢啦。',
          'Qiao Ning, wait up! Look back at me. You can laugh, I think I’ve lost you again!',
        ),
      ],
      framing: l(
        '向右绕到能看到前后手的位置，胸口高竖拍到大腿。眼睛稍偏左，右边留给前摆的手和小路，两边都避开指尖。',
        'Arc right until you see both hands. Frame vertically to mid-thigh at chest height. Place her eyes just left of centre, leaving the right for the leading hand and path. Clear both sets of fingertips.',
      ),
      reason: l(
        '48 mm、f/3.2 让树列化成延伸的色带。实拍可在机背 Q/SET 里选伺服自动对焦。先接住近眼，再把快门留给笑意出现的一刻。',
        '48 mm at f/3.2 lets the trees recede into bands of colour. For a real walk, choose Servo AF with rear Q/SET. Pick up the near eye before the smile arrives.',
      ),
      encourage: l(
        '你那一步还没走完就笑起来了，这就是我想留的一刻。谢谢，咱们停一下。',
        'You started laughing before the step was over. That’s the moment I wanted to keep. Thanks, let’s take a break.',
      ),
      correction: l(
        '不用扭着等我，先站舒服。我走到你看得见的地方，咱们只回一次头。',
        'Stand comfortably while I come round into view. You can turn back just once, with no need to hold it.',
      ),
      quiz: {
        question: l(
          '你喊我时，是要我整个转过来吗？',
          'When you call me, do I turn all the way round?',
        ),
        reply: l('好，我站好啦，等你叫我。', 'Okay, I’m steady now. Call when you’re ready.'),
        step: 0,
        alternative: l(
          '两只脚一起朝我这边站稳，等我叫你，再做一个回头的动作。',
          'Plant both feet facing me. When I call you, turn back to look at me.',
        ),
        explain: l(
          '先建立行进方向，回头才有来处。把脚朝向小路，右脚先落地，脸稍后再转回摄影师这边。',
          'A glance back needs a direction of travel first. Point the feet along the path, land the right foot, then let the face turn towards the photographer.',
        ),
      },
    },
  ],
}
