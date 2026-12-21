import { local as l } from '../../i18n'
import type { Story } from '../types'

export const orchard: Story = {
  welcome: l(
    '沈青，咱们先站在树荫里，看看哪一片光刚好落在你喜欢的地方。只看枝头的苹果就行，不用摘它。',
    'Shen Qing, let’s start in the shade. Which little patch of light do you like? We can leave the apple right there on the branch.',
  ),
  close: l(
    '来看看，眼睛旁边这片绿一张比一张清楚。你喜欢像躲在叶子里的这张，还是能认出果园的这张？',
    'Look how the greens around your eyes change. Do you like this one tucked away in the leaves, or the one where you can make out the orchard?',
  ),
  looks: [
    {
      title: l('苹果和手心之间', 'A hand below the apple'),
      brief: l(
        '用横幅半身照交代沈青和果枝的距离。让目光从青苹果落向掌心，留出一小段空气，把手和果实都拍清楚。',
        'In a horizontal waist-up portrait, follow Shen Qing’s glance from the apple to her palm. Keep both fruit and hand legible with a little daylight between them.',
      ),
      pose: {
        stance: 'weightR',
        body: 17,
        hands: 'palmL',
        face: 43,
        chin: -6,
        tilt: -6,
        gaze: 'down',
        expression: 'curious',
      },
      view: {
        crop: 'waist',
        vertical: false,
        lens: 50,
        f: 4,
        bearing: 3,
        height: 1.43,
        eyeX: 0.38,
      },
      cues: [
        l(
          '右脚踩稳，肩膀朝你左手边那颗苹果转一点。枝条离你够远吗？',
          'Settle on your right foot and turn slightly towards the apple on your left. Do you have enough room by the branch?',
        ),
        l(
          '左手轻轻摊开，想象苹果掉下来，你正好能接住它。',
          'Let your left palm open, as if the apple might drop softly into it.',
        ),
        l(
          '眼睛从苹果慢慢落到手心。你猜，要是真的掉下来，能接住吗？',
          'Let your eyes drift from the apple to your palm. If it fell, could you catch it?',
        ),
      ],
      framing: l(
        '在正面稍偏右，镜头略低于眼睛，横拍到腰。人放在左三分线附近。观察右侧的果实、手心和袖口，各自留一点树叶的底色。',
        'Stand just right of centre, a little below eye height. Frame horizontally to the waist, placing her eyes near the left third. On the right, leave a little green between fruit, palm and sleeve.',
      ),
      reason: l(
        '50 mm、f/4 能同时交代手势和果枝。先对准近眼，再看看果皮上的亮点。若枝条像是从头发上长出来，往旁边挪一步。',
        'At 50 mm and f/4, keep the gesture and branch in view. Focus on the nearer eye and check the highlight on the apple. Step sideways if a twig appears to grow out of her hair.',
      ),
      encourage: l(
        '你刚才认真看它的样子真有趣，我也想知道这颗苹果到底甜不甜了。',
        'The way you studied it made me curious. Now I want to know how sweet it is too.',
      ),
      correction: l(
        '手先放下来，我换个位置。再试一次时，掌心就停在果子下方，留一点点空。',
        'Rest your arm while I move. Next time, let your palm pause just below the apple with a little room to spare.',
      ),
      quiz: {
        question: l(
          '你想要我把苹果摘下来拿着吗？',
          'Would you like me to pick the apple and hold it?',
        ),
        reply: l(
          '哦，接一下就好。这样果子还在树上。',
          'Oh, just pretend to catch it. That leaves it on the tree.',
        ),
        step: 1,
        alternative: l(
          '你抬高点，把手伸进树叶里，找一根好看的枝条抓住。',
          'Reach higher into the leaves and find a nice branch to hold on to.',
        ),
        explain: l(
          '伸进树叶容易遮手，拉动枝条也会改变光影。用一个接住苹果的想象，手掌的方向和高度都清楚了。',
          'Reaching into the leaves can hide the hand and shift the light. Imagining a falling apple gives the palm a clear height and direction.',
        ),
      },
    },
    {
      title: l('回头时，先找近眼', 'Find the near eye on the turn'),
      brief: l(
        '换上 RF85mm，开到 f/2。等沈青回头把目光交给镜头，拍一张近眼清楚、远处绿叶化开的横幅胸像。',
        'Mount the RF85mm and open to f/2. Catch Shen Qing looking back at you in a horizontal bust portrait, with the near eye sharp against soft leaves.',
      ),
      pose: {
        stance: 'weightL',
        body: -36,
        hands: 'hairL',
        face: 14,
        chin: -4,
        tilt: -7,
        gaze: 'lens',
        expression: 'smile',
      },
      view: { crop: 'bust', vertical: false, lens: 85, f: 2, bearing: 10, height: 1.55, eyeX: 0.4 },
      cues: [
        l(
          '左脚站实，身子先转向小路，像刚听到有人从身后叫你。',
          'Rest on your left foot and turn towards the path, as if someone just called your name.',
        ),
        l(
          '左手把耳边那缕头发往后带一下，露出眼睛就行。',
          'Use your left hand to tuck that strand back, just enough to clear your eye.',
        ),
        l(
          '沈青，是我呀！回头看看，嘴角刚要笑就好。',
          'Shen Qing, it’s me! Look back here and let the smile just begin.',
        ),
      ],
      framing: l(
        '选 RF85mm，设 f/2。向右绕一点，机距约 2.9 m，镜头与眼睛同高。横拍胸像，让眼睛稍偏左，半按快门确认近眼对焦。',
        'Choose the RF85mm at f/2. Arc right at eye height and set Camera distance to about 2.9 m. Frame horizontally to the chest, eyes just left of centre. Half-press to check near-eye focus.',
      ),
      reason: l(
        '85 mm 定焦靠前后走动调整景别。f/2 时，若先合焦再等她回头，眼睛可能已经离开焦平面。等近眼露出再确认焦点，记住右侧绿叶的轮廓。',
        'With a fixed 85 mm, move to change the framing. At f/2 a turn can carry the eye off the original focus plane. Check again as the near eye appears. Remember the outline of the leaves on the right.',
      ),
      encourage: l(
        '就是你刚认出我的那一下，叶子都变成了光点，眼睛里还有一点亮。',
        'That’s the moment you recognised me. The leaves have melted into light and there’s a glint in your eye.',
      ),
      correction: l(
        '不用一直回头。你朝小路歇一会儿，听见名字再慢慢转过来，我会跟上。',
        'No need to hold the turn. Face the path for a moment, then turn gently when you hear your name. I’ll follow.',
      ),
      quiz: {
        question: l(
          '我一回头就不知该等多久，要一直笑着吗？',
          'How long should I hold the smile after I turn around?',
        ),
        reply: l('刚好听到你叫我，我就笑了。', 'I smiled as soon as I heard you call me.'),
        step: 2,
        alternative: l(
          '先转过来，把笑容准备好，等我调完相机再眨眼。',
          'Turn now and get your smile ready. Wait until I finish adjusting the camera to blink.',
        ),
        explain: l(
          '让人等参数容易把笑容定住。摄影师先完成构图，叫到名字再观察眼神，给她一个有来由的回头。',
          'Waiting on camera settings can freeze a smile. Frame first and then call her name so she has a reason to turn.',
        ),
      },
    },
    {
      title: l('托住一颗青苹果', 'A green apple in the palm'),
      brief: l(
        '收进果树、沈青和手里的青苹果。用反光板照亮掌心与果皮，让青苹果从同色的枝叶中分出来。',
        'Frame Shen Qing, the tree and a green apple in her hand. Bounce light into her palm so the fruit stands out against leaves of the same colour.',
      ),
      pose: {
        stance: 'cross',
        body: -16,
        hands: 'hold',
        face: -24,
        chin: -5,
        tilt: 7,
        gaze: 'down',
        expression: 'smile',
      },
      view: {
        crop: 'threeQuarter',
        vertical: true,
        lens: 45,
        f: 4,
        bearing: -4,
        height: 1.12,
        eyeX: 0.55,
        light: 'reflector',
      },
      cues: [
        l(
          '这块地平吗？稳的话，左脚轻轻搭到右脚前面，身子稍稍朝树那头。',
          'Is the ground level? If you feel steady, cross the left foot lightly in front of the right and turn a little towards the tree.',
        ),
        l(
          '右手从下面托住这颗苹果，手指松开一点，像在掂它有多重。',
          'Cradle this apple from below in your right palm. Soften the fingers as if weighing it.',
        ),
        l(
          '低头看看这颗苹果。要是现在咬一口，你猜是甜的还是酸的？',
          'Look down at the apple. If you took a bite now, would it be sweet or tart?',
        ),
      ],
      framing: l(
        '在「找角度」选「逆光＋反光板」。稍往左绕，腰上方竖拍七分身。眼睛略偏右，左侧给苹果留空。检查果皮、手指和袖口的分界。',
        'In Frame, select Backlight + fill. Arc slightly left above waist height for a vertical three-quarter shot. Keep her eyes just right of centre with space for the apple on the left. Check fruit, fingers and sleeve.',
      ),
      reason: l(
        '用 45 mm、f/4 先看侧逆光下的发边，再加反光板比较近眼和苹果暗面的细节。果皮和树叶同色，微调位置，让果实落在较暗的一片叶子前。',
        'At 45 mm and f/4, study the rim of her hair in backlight, then add fill and compare the near eye and shaded side of the apple. Move slightly to place the green fruit against darker leaves.',
      ),
      encourage: l(
        '你刚才像真的在猜味道。看，手指托着苹果，果皮上还有一点亮光。',
        'You really seemed to be guessing the flavour. See the light on the apple above your fingers?',
      ),
      correction: l(
        '先把手放松，我帮你接一下。下一张就让苹果坐在掌心里。',
        'Rest your hand. I’ll take the apple for now. Next time let it sit in your palm.',
      ),
      quiz: {
        question: l('要握紧一点，还是把它托起来？', 'Should I grip the apple or hold it up?'),
        reply: l(
          '放在手心里挺稳的，果子还真有点沉。',
          'It sits nicely in my palm. It has some weight to it.',
        ),
        step: 1,
        alternative: l(
          '五个手指都扣在苹果前面，把它贴在胸口。',
          'Curl all five fingers around the front and press the apple to your chest.',
        ),
        explain: l(
          '手掌从下方托住果实，指尖只需轻扶。这样能保留苹果的圆形，摄影师还可以找出果皮和手指之间的亮暗变化。',
          'Supporting the fruit from below leaves the fingertips free. Its outline stays round and the photographer can see the change in light from skin to fruit.',
        ),
      },
    },
    {
      title: l('再看一次枝头的绿', 'Bring back the shape of the leaves'),
      brief: l(
        '回到第 250 课的机位，保留 85 mm 横幅胸像，收至 f/5.6。比较苹果边缘、远处叶隙和近眼的清晰度。',
        'Return to the viewpoint in lesson 250. Keep the horizontal 85 mm bust framing and stop down to f/5.6. Compare the apple edge, the gaps in the foliage and the near eye.',
      ),
      pose: {
        stance: 'weightR',
        body: -20,
        hands: 'collarL',
        face: 26,
        chin: -8,
        tilt: 6,
        gaze: 'down',
        expression: 'smile',
      },
      view: {
        crop: 'bust',
        vertical: false,
        lens: 85,
        f: 5.6,
        bearing: 10,
        height: 1.55,
        eyeX: 0.4,
      },
      cues: [
        l(
          '咱们回到刚才那道树荫里，右脚站实，肩膀稍微朝小路。',
          'Let’s go back to that patch of shade. Weight on your right foot, shoulders angled a little towards the path.',
        ),
        l(
          '左手轻轻顺一下领口，指尖碰到布料就停。',
          'Smooth your neckline with the left hand and pause as your fingertips reach the fabric.',
        ),
        l(
          '眼睛跟着手指落下来，想象刚咬了一小口青苹果。酸不酸呀？',
          'Follow your fingertips with your eyes and imagine the first bite of that green apple. How sour is it?',
        ),
      ],
      framing: l(
        '换上 RF85mm，设 f/5.6。回到右侧约 2.9 m 的机位，和眼睛同高，横拍胸像。眼睛放在从左数四成处，和第 250 课对照同一区域的叶隙。',
        'Choose the RF85mm at f/5.6. Return to about 2.9 m on the right at eye height and frame horizontally to the chest. Keep the eyes 40% from the left and compare the same patch of leaves as in lesson 250.',
      ),
      reason: l(
        '从 f/2 收到 f/5.6 约三挡，景深增加，同一光线下快门可能变慢或 ISO 升高。想只比较光圈，在这一姿态下再拍一张 f/2，保持机位和焦点不变。',
        'Stopping down three stops from f/2 to f/5.6 deepens focus. In the same light the shutter may slow or ISO rise. To isolate aperture, repeat this pose at f/2 with position and focus unchanged.',
      ),
      encourage: l(
        '你刚才一低头，就像已经尝到苹果了。看，这张还能看出后面的叶子。',
        'As you looked down it seemed you could already taste the apple. Look, you can make out more leaves behind you now.',
      ),
      correction: l(
        '手指不用捏住领口。轻轻带过就好，我来留意手和下巴之间的空隙。',
        'No need to pinch the fabric. Just brush it lightly and I’ll watch the gap below your chin.',
      ),
      quiz: {
        question: l(
          '我一碰领口就会把裙子攥皱，手该怎么放？',
          'I keep crumpling the dress when I touch the neckline. What should my hand do?',
        ),
        reply: l('轻轻顺过去好像自然多了。', 'Brushing over it feels much more natural.'),
        step: 1,
        alternative: l(
          '把领口提起来一点，拉紧它，咱们等阳光照过来。',
          'Pull the neckline up and hold it taut until the sun comes through.',
        ),
        explain: l(
          '拉住衣料会把指节和肩膀都绷紧。给指尖一个短短的去处，停顿时就能拍下自然的手形。',
          'Pulling the fabric tight can tense the knuckles and shoulder. A short movement with a clear end gives you a relaxed hand to photograph.',
        ),
      },
    },
  ],
}
