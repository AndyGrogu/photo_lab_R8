import { local as l } from '../../i18n'
import type { Story } from '../types'

export const yuyuantan: Story = {
  welcome: l(
    '林溪，咱们先走走，拍一张给你看看，好吗？哪个动作不习惯就换，想停随时跟我说。',
    'Lin Xi, shall we start with a stroll? I’ll take one from here and show you. We can change any pose or pause whenever you like.',
  ),
  close: l(
    '花底下看我那张很亲切，闭眼那张又很安静。咱们一起看看，你更喜欢哪种？有不想留的也告诉我。',
    'The one under the blossoms feels warm, and the one with your eyes closed is so peaceful. Which feels more like you? Tell me if there’s one you’d rather I delete.',
  ),
  looks: [
    {
      title: l('花下第一次对视', 'First glance under the blossoms'),
      brief: l(
        '让林溪握一小枝樱花，拍下她从花枝上抬眼的一瞬。借反光板照亮近眼，给左上方的花和发夹各留一点背景。',
        'Give Lin Xi a sprig of blossom and catch the moment she looks up. Use a reflector to light the near eye and separate the blossom at top left from her hair clip.',
      ),
      pose: {
        stance: 'weightR',
        body: -11,
        hands: 'hold',
        face: 4,
        chin: -5,
        tilt: 7,
        gaze: 'lens',
        expression: 'smile',
      },
      view: {
        crop: 'threeQuarter',
        vertical: true,
        lens: 50,
        f: 4,
        bearing: -5,
        height: 1.27,
        eyeX: 0.57,
        light: 'reflector',
      },
      cues: [
        l(
          '朝湖边侧一点，右脚踩实，左腿歇一歇。',
          'Turn a little towards the lake and rest on your right foot.',
        ),
        l(
          '右手拿着这小枝樱花吧，轻轻拢住枝梗，让花靠在肩膀旁边。',
          'Take this little sprig in your right hand. Hold the stem lightly and let the flowers rest by your shoulder.',
        ),
        l(
          '肩膀就停在那儿，脸转回来看我。嗨，林溪！嗯，刚才那个浅浅的笑就很好。',
          'Keep your shoulders there and turn your face back to me. Hi, Lin Xi! Just a hint of a smile.',
        ),
      ],
      framing: l(
        '在「找角度」选「逆光＋反光板」。往左半步，胸口高竖拍七分身。眼睛稍偏右，留住左上樱花，在小枝和发夹之间留一段背景。',
        'In Frame, select Backlight + fill. Step slightly left for a vertical three-quarter portrait at chest height. Keep the eyes just right of centre, with blossoms at the top left and some background between the sprig and hair clip.',
      ),
      reason: l(
        '50 mm、f/4 让花簇还看得出形状。先看逆光下暗侧的眼窝，再加反光板比较眼神光。半按快门，确认焦点在近眼，别落到花瓣上。',
        'At 50 mm and f/4 the blossoms still have shape. Check the shadow in the eye socket before adding the reflector, then compare the catchlight. Half-press to confirm focus on the near eye, clear of the petals.',
      ),
      encourage: l(
        '花刚挨着肩头，你就笑了。你看，眼睛里还有一点光。',
        'You smiled just as the blossom reached your shoulder. Look at that little light in your eyes.',
      ),
      correction: l(
        '先歇歇手。再试的时候让花枝往外一点，脸不用跟着动，我挪机位。',
        'Rest your hand first. Next time let the sprig drift out a little. Keep your face there and I’ll move.',
      ),
      quiz: {
        question: l(
          '我一看到镜头就不知道怎么站，先面朝你吗？',
          'I never know how to stand in front of a camera. Should I face you?',
        ),
        reply: l(
          '朝湖那边啊，好。这样一只脚歇着，我就没那么紧张了。',
          'Towards the lake? Okay. I feel less tense with one leg resting.',
        ),
        step: 0,
        alternative: l(
          '往左侧一点，摆个最自然的站姿。',
          'Turn left a little and give me your most natural pose.',
        ),
        explain: l(
          '面对面容易弄反左右。湖是共同看得见的方向，再点明她哪只脚承重，她就有了可照做的第一步。',
          'Left is ambiguous when you face each other. The lake gives both of you a landmark. Naming her supporting foot makes the first move easy.',
        ),
      },
    },
    {
      title: l('手心等一片花', 'A petal in the palm'),
      brief: l(
        '把注意力从镜头引到右手。让指尖、掌心和低下来的目光连成一条短斜线。',
        'Give her right hand a job. Make a short diagonal from her lowered gaze to the open palm and fingertips.',
      ),
      pose: {
        stance: 'weightL',
        body: -11,
        hands: 'palmR',
        face: -51,
        chin: -10,
        tilt: 6,
        gaze: 'down',
        expression: 'curious',
      },
      view: {
        crop: 'waist',
        vertical: false,
        lens: 58,
        f: 3.5,
        bearing: -18,
        height: 1.58,
        eyeX: 0.63,
      },
      cues: [
        l(
          '咱们朝花枝那边站一点，靠左腿站稳，右肩松下来。',
          'Turn towards the blossom a little. Settle onto your left leg and let your right shoulder drop.',
        ),
        l(
          '伸出右手接一片花瓣吧。掌心朝上，手指留条小缝。',
          'Could you catch a petal in your right hand? Palm up, with a little air between your fingers.',
        ),
        l(
          '脸跟着右手走，低头瞧瞧，好像真有一片落下来了。咦，什么颜色的？',
          'Turn your face towards your right hand and look down as if a petal just landed. Oh, what colour is it?',
        ),
      ],
      framing: l(
        '从左边绕到她摊手那一侧，略高于眼睛横拍到腰。眼睛放在右三分线，左侧给指尖留空，微调机位让一片花瓣悬在掌心上方。',
        'Move left towards her open hand. Shoot horizontally to the waist from just above eye level. Place her eyes near the right third with room on the left for her fingertips. Line up one petal above her palm.',
      ),
      reason: l(
        '58 mm 能兼顾手和脸。f/3.5 对准近眼，让指尖的线条衬在湖面上。手若挡到脸，先往侧面挪，直到两者之间露出湖水。',
        '58 mm fits hand and face together. At f/3.5 focus on the near eye and set her fingers against the lake. If the hand overlaps her face, move sideways until a strip of water appears between them.',
      ),
      encourage: l(
        '这一低头，我也跟着你去找那片花了。谢谢，手先放下歇一歇。',
        'When you looked down I found myself looking for that petal too. Thank you, give your arm a rest.',
      ),
      correction: l(
        '手往自己身边收一点点好吗？对，手肘松下来，花就落在这儿。',
        'Could you bring your hand a little closer to you? Yes, soften your elbow. That’s where the petal lands.',
      ),
      quiz: {
        question: l(
          '手里没东西，抬起来会不会很奇怪？',
          'Will it look strange to hold my hand out with nothing in it?',
        ),
        reply: l(
          '像小时候接花瓣那样？我懂了。',
          'Like catching petals when I was little? I can do that.',
        ),
        step: 1,
        alternative: l(
          '右手抬高点，五个手指都伸直，让我把整只手拍清楚。',
          'Raise your right hand a bit and stretch all five fingers out so I can see the whole hand.',
        ),
        explain: l(
          '接花瓣需要一点弧度。给出轻巧的小动作，手指会自然分开。伸直五指容易让手比表情更抢眼。',
          'Catching something light gives the fingers a gentle curve. Stretching all five out can make the hand compete with the expression.',
        ),
      },
    },
    {
      title: l('把笑声留在耳边', 'A laugh between gestures'),
      brief: l(
        '借整理鬓发的片刻拍一张带笑的近人像，保留右手的轮廓和露出来的眼睛。',
        'Catch a laugh as she tucks her hair back. Keep the outline of her right hand and a clear view of the eye.',
      ),
      pose: {
        stance: 'weightR',
        body: 19,
        hands: 'hairR',
        face: 7,
        chin: 3,
        tilt: -9,
        gaze: 'lens',
        expression: 'laugh',
      },
      view: {
        crop: 'bust',
        vertical: true,
        lens: 70,
        f: 2.8,
        bearing: 12,
        height: 1.56,
        eyeX: 0.64,
      },
      cues: [
        l(
          '右脚踩稳，肩膀朝湖边侧一点。对，像是准备接着走。',
          'Put your weight on your right foot and angle your shoulders a little toward the lake, as if you were about to take a step.',
        ),
        l(
          '想用右手顺顺发夹旁边的头发吗？指尖轻轻带过去就好。',
          'Would you like to smooth the hair beside your clip with your right hand? Just brush past with your fingertips.',
        ),
        l(
          '回头看看我，我头发里不会也藏了片花瓣吧？想笑就笑！',
          'Look back at me. Have I got a petal in my hair too? Go ahead and laugh!',
        ),
      ],
      framing: l(
        '从右侧靠近，平视竖拍胸像。眼睛稍偏右，给画面左侧的手肘让出位置。看指尖有没有碰到眼睛的轮廓。',
        'Move in from the right for a vertical bust portrait at eye level. Keep the eyes a little right of centre to make room for the elbow on the left. Check the gap between eye and fingertips.',
      ),
      reason: l(
        '70 mm、f/2.8 可以把花枝化成色块。近摄景深浅，盯住靠镜头的眼睛，确认对焦框没有落在指尖。笑出来时就拍。',
        '70 mm at f/2.8 turns the blossom into patches of colour. The sharp zone is thin up close. Check the AF box is on the nearer eye, clear of the fingertips. Shoot as the laugh starts.',
      ),
      encourage: l(
        '你刚才一笑，眼睛都亮起来了。头发也刚好拨开，我给你看看这一张。',
        'Your eyes lit up when you laughed, just as your hair moved clear. Let me show you that frame.',
      ),
      correction: l(
        '头发就让它随风吧。咱们再来一次，手从耳朵旁边轻轻掠过就好。',
        'Let the wind have the hair. Shall we try once more, just brushing your hand past your ear?',
      ),
      quiz: {
        question: l(
          '我越想笑，笑起来越别扭，怎么办？',
          'The harder I try to smile, the more awkward it feels. What do we do?',
        ),
        reply: l('哈哈，你头上还真有一片！', 'Wait, there really is a petal in your hair!'),
        step: 2,
        alternative: l(
          '看镜头，笑开一点。这个笑容再留一会儿，我把相机调好马上拍。',
          'Look at the lens and give me a bigger smile. Hold that smile while I finish setting the camera.',
        ),
        explain: l(
          '先调好相机再邀请她回应。拿眼前飘落的花瓣打趣容易逗人一笑，让人等着快门容易笑僵。',
          'Set the camera first. A joke about the drifting petals gives her something to respond to. A smile can stiffen while she waits for the shutter.',
        ),
      },
    },
    {
      title: l('闭眼听一阵风', 'Listen to the breeze'),
      brief: l(
        '用侧逆光勾出闭眼时的侧脸。让睫毛和鼻尖落在较暗的湖色上，给脸前留一片安静的空间。',
        'Use side backlight to outline her face as she closes her eyes. Place lashes and nose against a darker patch of lake and leave room in front of her.',
      ),
      pose: {
        stance: 'easy',
        body: -48,
        hands: 'back',
        face: -37,
        chin: 8,
        tilt: -4,
        gaze: 'ahead',
        expression: 'serene',
      },
      view: {
        crop: 'close',
        vertical: false,
        lens: 70,
        f: 3.2,
        bearing: 9,
        height: 1.5,
        eyeX: 0.62,
        light: 'back',
      },
      cues: [
        l(
          '两脚都踩稳，身子再往花树那边侧一些，站舒服就点点头。',
          'Plant both feet and turn a little further towards the tree. Give me a nod when you feel settled.',
        ),
        l(
          '手放到身后歇一会儿吧，胳膊松松地垂着就行。',
          'Let your hands rest behind you for a moment. Let your arms hang easily.',
        ),
        l(
          '脸转回来一点，下巴轻轻抬向花枝。愿意的话，闭眼听一下风，慢慢呼气。',
          'Bring your face back a little and lift it towards the blossom. If you like, close your eyes for a breath and listen to the breeze.',
        ),
      ],
      framing: l(
        '在「找角度」选「侧逆光」。往右绕到略低于眼睛的位置，70 mm 横拍特写。近眼偏右，左边给鼻尖和花枝留空。',
        'In Frame, select Backlight. Arc right a little below eye height and shoot a horizontal close-up at 70 mm. Place the near eye to the right, leaving space for nose and blossom on the left.',
      ),
      reason: l(
        'f/3.2 会柔化枝条。看鼻尖和发丝的亮边是否连成一片，横移让亮边落在暗背景上。闭眼后再确认近侧睫毛是否清楚。',
        'At f/3.2 the twigs soften. If the bright edge of the nose or hair blends into the background, move until it meets a darker tone. Check the near eyelashes after her eyes close.',
      ),
      encourage: l(
        '好了，可以睁眼了。刚才风一过，你脸上的光特别柔和，咱们看看。',
        'That’s it, open your eyes now. The light on your face went so soft as the breeze passed. Let’s take a look.',
      ),
      correction: l(
        '咱们先睁眼歇歇。下一张只要轻轻闭眼，呼完气就能睁开啦。',
        'Let’s rest with your eyes open. Next time let the lids meet gently for just one breath.',
      ),
      quiz: {
        question: l(
          '有风吹过来的时候，我总想眨眼。',
          'I keep wanting to blink whenever the breeze comes by.',
        ),
        reply: l('好，我能听到树叶在响。', 'Okay. I can hear the leaves rustling.'),
        step: 2,
        alternative: l(
          '脸朝花那边抬起来，先一直闭着眼，等我从几个角度都拍完。',
          'Lift your face towards the flowers and keep your eyes closed while I work through a few angles.',
        ),
        explain: l(
          '先取得同意，再给出一口气的时长。她知道什么时候能睁眼，摄影师也要提前选好机位。',
          'Offer a choice and a clear end point. One breath tells her when to open her eyes and reminds you to choose your angle in advance.',
        ),
      },
    },
  ],
}
