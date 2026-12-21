import { local as l } from '../../i18n'
import type { Story } from '../types'

export const palaceSnow: Story = {
  welcome: l(
    '江禾，手暖和吗？我先把机位找好。咱们一次拍一个小动作，觉得冷就直接收起来暖手，不用等我说。',
    'Jiang He, are your hands warm? I’ll get into position first. One small gesture at a time. If you get cold, warm your hands straight away.',
  ),
  close: l(
    '今天拍到雪光落在你脸上的样子了。辛苦啦，咱们先去暖和一下，再一起选喜欢的红墙和雪景。',
    'We caught the snow light on your face. Thank you. Let’s warm up first, then choose our favourites against the wall and snow.',
  ),
  looks: [
    {
      title: l('红墙前的毛线帽', 'A woolly hat against red'),
      brief: l(
        '从背后横拍江禾。让帽顶绒球、围巾和大衣的外轮廓落在朱墙上，用左侧留白交代她面对的方向。',
        'Photograph Jiang He from behind in a horizontal frame. Set the pompom, scarf and coat against red and leave space to the left where she is looking.',
      ),
      pose: {
        stance: 'weightR',
        body: -150,
        hands: 'loose',
        face: -127,
        chin: 6,
        tilt: -4,
        gaze: 'ahead',
        expression: 'calm',
      },
      view: {
        crop: 'threeQuarter',
        vertical: false,
        lens: 42,
        f: 5.6,
        bearing: 10,
        height: 1.34,
        eyeX: 0.64,
        light: 'back',
      },
      cues: [
        l(
          '转过去，背朝我，身子稍偏向墙那头。右脚站稳，另一边膝盖松一点。',
          'Turn your back to me and angle a little towards the far end of the wall. Rest on your right foot and soften the other knee.',
        ),
        l(
          '先轻轻甩一下手，再让它们落在身边。手心朝里，手指松开。',
          'Give your hands a little shake, then let them fall by your sides. Palms in and fingers easy.',
        ),
        l(
          '头朝左边那段屋檐偏一点，看看上面那层雪。就停在这儿，不用看我。',
          'Turn your head a little towards the eaves I’m pointing at. Look up at the snow and stay facing away.',
        ),
      ],
      framing: l(
        '在「找角度」选「侧逆光」。向右绕，胸口高横拍七分身。毛线帽放在右三分线，对焦后脑的针织纹。调高低，让绒球和宫檐之间留一段红。',
        'In Frame, select Backlight. Arc right at chest height for a horizontal three-quarter view. Place the hat on the right third and focus on the knit at the back. Adjust height for a strip of red between pompom and eaves.',
      ),
      reason: l(
        '42 mm、f/5.6 能保留屋檐的走向。白帽与积雪亮度接近，碰在一起容易消失。先用红墙分开它们，再看侧逆光能否勾出深色大衣的肩线。',
        'At 42 mm and f/5.6 the eaves stay distinct. Snow and a white hat can merge. Separate them with the red wall, then check how the backlight traces the shoulder of the dark coat.',
      ),
      encourage: l(
        '我从后面看见你轻轻抬了一下头，绒球刚好留在红墙里了。',
        'I saw that tiny lift of your head from behind. Your pompom sits right against the red wall.',
      ),
      correction: l(
        '衣服有点厚，胳膊可以离开身边一小点。我从这儿正好能看见手指了。',
        'With the extra layers, could your arms float just clear of your sides? There, I can see your fingers now.',
      ),
      quiz: {
        question: l(
          '穿得这么厚，我的胳膊是不是特别僵？',
          'I’m wearing so many layers. Am I holding my arms too stiffly?',
        ),
        reply: l(
          '甩两下好多了，手也暖和一点了。',
          'That little shake helped. My hands feel warmer too.',
        ),
        step: 1,
        alternative: l(
          '两手顺着衣服的侧缝贴好，手臂夹住，咱们拍个安静的站姿。',
          'Press your hands against the side seams and hold your arms in for a quiet standing pose.',
        ),
        explain: l(
          '厚衣服会吃掉手臂的轮廓。先活动再垂下，肘和手指容易留出缝隙，安静的站姿也更省力。',
          'Extra layers can hide the arms. Letting the hands fall after a shake leaves space at the elbows and fingers and makes a still pose easier to hold.',
        ),
      },
    },
    {
      title: l('掌心里的第一片雪', 'The first snowflake'),
      brief: l(
        '让左手掌心接住视线，拍出看清雪花时刚刚浮现的笑。把雪枝当作边框。',
        'Let her gaze land on the left palm. Catch the first hint of a smile at a snowflake. Use a snowy branch at the edge.',
      ),
      pose: {
        stance: 'easy',
        body: 12,
        hands: 'palmL',
        face: 48,
        chin: -10,
        tilt: -6,
        gaze: 'down',
        expression: 'smile',
      },
      view: {
        crop: 'waist',
        vertical: true,
        lens: 60,
        f: 4.5,
        bearing: 19,
        height: 1.61,
        eyeX: 0.46,
      },
      cues: [
        l(
          '这次两脚都踩好，身子往挂着雪的树枝那边侧一点点。',
          'This time keep both feet planted and turn slightly towards the snowy branches.',
        ),
        l(
          '左手出来接一下雪，好吗？掌心微微拢起来，咱们就拍一下。',
          'Would you catch some snow in your left hand? Cup the palm just a little. We’ll be quick.',
        ),
        l(
          '脸朝着手心，低头看看。好小一片呀，快化了吧？对，笑一点点就好。',
          'Turn and look down into your palm. Such a tiny flake, almost melted already! There’s that little smile.',
        ),
      ],
      framing: l(
        '走到右前方，略高于她的眼睛竖拍到腰。眼睛刚好靠中线左边，把一粒雪花对到右边的掌心上方，留住雪枝。再看另一边，手腕别贴边。',
        'From the right just above eye level, frame vertically to the waist. Keep her eyes just left of centre, with a snowflake just above the open palm and the snowy branch on the right. Check the other wrist clears the edge.',
      ),
      reason: l(
        '60 mm、f/4.5 让手和眼睫都有轮廓。稍微俯拍，观察掌缘和雪地能不能分开。雪地明亮，回放时也看一下高光警告。',
        '60 mm at f/4.5 keeps the hand and lashes distinct. From just above, check that the edge of the palm stands out against the snow. Inspect the highlight alert in playback.',
      ),
      encourage: l(
        '拍好啦，快把手暖起来。刚才你看手心那一下，像发现了一件小宝贝。',
        'Got it, warm your hand now. That little look into your palm felt like you’d found a treasure.',
      ),
      correction: l(
        '下次手心再朝天开一点好吗？头留在刚才的地方，我来换个位置。',
        'Next time could you tip your palm up a little more? Keep your head where it was. I’ll move.',
      ),
      quiz: {
        question: l(
          '雪花落下来了，我要抬头给你看吗？',
          'A flake just landed. Should I look up and show you?',
        ),
        reply: l('快看，只剩一点水珠啦。', 'Look, it’s a tiny drop of water already.'),
        step: 2,
        alternative: l(
          '手捧着雪别动，脸转过来看我，咱们拍张开心的留念照。',
          'Keep the snow in your palm, turn to me and give me a happy smile for a souvenir picture.',
        ),
        explain: l(
          '看镜头适合分享发现的喜悦。这张要让人看出她刚在手里发现雪花，目光先落在掌心会更清楚。',
          'Looking at the camera shares the discovery with a friend. Here we want the discovery itself. Direct her gaze to the palm first.',
        ),
      },
    },
    {
      title: l('围巾里的一点暖意', 'Warmth in a winter scarf'),
      brief: l(
        '右手轻托围巾，眼神从墙边回到镜头，拍出想听答案的神情。看清嘴角和下巴的线条。',
        'Let her right hand meet the scarf as she turns back, curious to hear an answer. Keep a clear view of her mouth and chin.',
      ),
      pose: {
        stance: 'weightL',
        body: 34,
        hands: 'collarR',
        face: -10,
        chin: -6,
        tilt: 9,
        gaze: 'lens',
        expression: 'curious',
      },
      view: {
        crop: 'bust',
        vertical: false,
        lens: 65,
        f: 3.2,
        bearing: -13,
        height: 1.54,
        eyeX: 0.53,
      },
      cues: [
        l(
          '重心放左脚，肩膀往宫檐那边转一点。对，脚不用再挪。',
          'Angle towards the eaves with your weight on your left foot. Let your shoulders turn a little. Your feet can stay put.',
        ),
        l(
          '右手往领口这儿来，指尖轻轻托着围巾下沿就好。',
          'Bring your right hand to your collar. Just rest your fingertips against the lower edge of your scarf.',
        ),
        l(
          '回头看看我，头偏一点。想请你喝点热的，猜猜我会选哪一种？',
          'Turn back to me with a little tilt. Guess what hot drink I’ve picked?',
        ),
      ],
      framing: l(
        '从左边绕到她右手这一侧，平视横拍胸像。眼睛略靠右，围巾和手肘都收进来。让宫门和带雪的枝条留在脸旁边。',
        'Arc left towards her right hand for a horizontal bust portrait at eye level. Keep her eyes just right of centre. Include scarf and elbow, with the gate and snowy twigs clear of her face.',
      ),
      reason: l(
        '65 mm、f/3.2 把红墙和雪柔化成两片颜色。眼睛、围巾和手有前后距离，半按优先对准近眼，手的轮廓清楚就够了。',
        '65 mm at f/3.2 softens the red wall and snow into two bands of colour. Eye, scarf and hand are at different depths. Half-press on the near eye. A clear outline of the hand is enough.',
      ),
      encourage: l(
        '刚才你歪着头看我，好像真等着我说答案。拍到了，这回该去找热饮了。',
        'That tilt of your head made me feel you were waiting for an answer. I’ve got it. Now we should find that hot drink.',
      ),
      correction: l(
        '让围巾落下来一点，手轻轻托着。咱们再猜一次，想喝什么？',
        'Let the scarf settle a little lower with your hand resting there. One more guess. What would you like to drink?',
      ),
      quiz: {
        question: l(
          '托着围巾的时候，脸上该是什么表情呀？',
          'What kind of expression should I make with my hand by the scarf?',
        ),
        reply: l('嗯……是热可可吗？', 'Hmm… hot chocolate?'),
        step: 2,
        alternative: l(
          '回头看我，眉毛一起抬高，双眼睁大一些，咱们拍个好奇的表情。',
          'Turn to me, raise both eyebrows and open your eyes wider for a curious expression.',
        ),
        explain: l(
          '直接要求做五官动作容易拍成惊讶。给出一个等答案的小情境，在她回应前就能拍到细微的好奇。',
          'Lifting both brows and widening the eyes can read as surprise. A question to answer gives you a brief look of curiosity just before she replies.',
        ),
      },
    },
    {
      title: l('红梅枝上的雪光', 'Plum blossoms in reflected snow light'),
      brief: l(
        '让红梅枝和白围巾构成前后两层，拍一张轻闭双眼的冬日胸像。检查花枝有没有压住脸颊。',
        'Layer a sprig of red plum blossom against the white scarf. Make a winter bust portrait with her eyes gently closed and the twig clear of her cheek.',
      ),
      pose: {
        stance: 'weightR',
        body: 19,
        hands: 'hold',
        face: 28,
        chin: 7,
        tilt: 5,
        gaze: 'ahead',
        expression: 'serene',
      },
      view: { crop: 'bust', vertical: true, lens: 70, f: 4, bearing: -3, height: 1.48, eyeX: 0.7 },
      cues: [
        l(
          '右脚踩稳，肩膀朝亮的雪地偏一点。冷了就告诉我。',
          'Settle onto your right foot and angle your shoulders towards the bright snow. Let me know if you get cold.',
        ),
        l(
          '右手接住这枝准备好的红梅，轻轻捏住枝梗，让花在围巾旁边歇着。',
          'Take this sprig of plum blossom in your right hand. Hold the stem lightly and let the flowers rest by your scarf.',
        ),
        l(
          '脸再朝亮处抬一点，像刚闻到花香。愿意的话，轻轻合眼，呼完这口气就睁开。',
          'Lift your face a touch towards the light as if you’ve just noticed the scent. If you like, close your eyes and open them after one breath.',
        ),
      ],
      framing: l(
        '在「找角度」选「现场光」。向左绕一点，略低于眼睛竖拍胸像。给绒球留空，别切断花枝和手指相接的地方。',
        'In Frame, select Available. Arc left just below eye height for a vertical bust portrait. Leave room for the pompom and keep the fingers and stem together in the frame.',
      ),
      reason: l(
        '70 mm、f/4 让枝条与远墙分开。先放大检查近侧睫毛，再看红梅和围巾交界处的细节。若花与红墙混在一起，小幅移动镜头。',
        'At 70 mm and f/4, separate the twig from the distant wall. Inspect the near lashes, then check the boundary between red blossom and white scarf. Move a little if the flowers disappear into the wall.',
      ),
      encourage: l(
        '可以睁眼啦。花就在围巾旁边，雪地反上来的光把睫毛也照亮了。',
        'Open your eyes now. The blossom is framed by the scarf and the snow lit up your lashes.',
      ),
      correction: l(
        '枝条往下松一点，闻到花香那样轻轻抬头就好。',
        'Let the twig settle lower and lift your face a little, as if you’d just caught the scent.',
      ),
      quiz: {
        question: l('要把花凑到鼻尖吗？', 'Should I bring the flowers right to my nose?'),
        reply: l('停在围巾旁边就行，这样放着也很轻松。', 'By my scarf? That feels comfortable.'),
        step: 1,
        alternative: l(
          '举高一点，让梅花贴着鼻尖，手臂端住别动。',
          'Raise the flowers to the tip of your nose and keep your arm still.',
        ),
        explain: l(
          '以围巾为落点，手臂容易放松，鼻尖和唇线也会留出来。想拍闻花的感觉，可以靠抬头和呼吸完成。',
          'The scarf gives the hand a resting point that clears the nose and lips. A small lift of the head and a breath suggest the scent.',
        ),
      },
    },
  ],
}
