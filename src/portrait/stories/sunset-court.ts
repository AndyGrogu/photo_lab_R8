import { local as l } from '../../i18n'
import type { Story } from '../types'

export const sunsetCourt: Story = {
  welcome: l(
    '许晴，趁这半场空着，咱们顺着场地线走两步。你习惯从哪边起步？只要热身的感觉，跑起来之前就拍好了。',
    'Xu Qing, while this end of the court is clear, shall we try a couple of steps along the line? Which foot feels natural to start with? We’ll catch the warm-up before it turns into a run.',
  ),
  close: l(
    '换边的那一步和你听到比分的笑，我都留着呢。咱们到阴凉处喝点水，慢慢挑。',
    'I’ve got both that step as you changed ends and your smile at the score. Let’s take some water into the shade and choose together.',
  ),
  looks: [
    {
      title: l('低垂的球拍和下一步', 'A low racket and room to move'),
      brief: l(
        '用侧逆光拍横幅全身照。许晴向画面右侧迈出左脚，右手球拍自然下垂。把整个拍框和她即将走进的场地一起留在画面里。',
        'Use backlight for a full horizontal portrait. Xu Qing steps to the right of the frame with her left foot, racket low in her right hand. Keep the racket head and space for the next step.',
      ),
      pose: {
        stance: 'stepL',
        body: 32,
        hands: 'hold',
        face: 18,
        chin: -3,
        tilt: 1,
        gaze: 'ahead',
        expression: 'curious',
      },
      view: {
        crop: 'full',
        vertical: false,
        lens: 35,
        f: 5.6,
        bearing: -5,
        height: 0.98,
        eyeX: 0.4,
        light: 'back',
      },
      cues: [
        l(
          '朝你左手边的空场转过去，左脚先迈一小步。脚落地就行。',
          'Turn towards the open court on your left. Take one small step with your left foot and let it land.',
        ),
        l(
          '右手握住拍柄，让拍头自然垂在身旁，左臂松开。咱们就走这一步。',
          'Take the handle in your right hand and let the racket head hang naturally beside you. Relax your left arm. Just one step.',
        ),
        l(
          '看看前面等着你的队友，刚才那一分配合得怎么样？',
          'Look towards your teammate up ahead. How did that last point feel?',
        ),
      ],
      framing: l(
        '在「找角度」选「侧逆光」。略往左绕，腰高用 35 mm 横拍全身。人略偏左，左边留出拍框，右边给下一步。检查拍框、鞋底和球场白线。',
        'In Frame, select Backlight. Arc slightly left for a waist-high, full horizontal at 35 mm. Place her left of centre, with space for the racket on the left and her next step on the right. Check frame, soles and court lines.',
      ),
      reason: l(
        'f/5.6 保留场地的几何线条。逆光使人物迎向镜头的一面变暗，先看球拍和裙摆的轮廓，再微调机位，让网带避开握拍的手。',
        'At f/5.6 the lines of the court retain their shape. Backlight darkens the camera side. Check the outlines of racket and skirt, then move to separate the net tape from her grip.',
      ),
      encourage: l(
        '这一步很轻，球拍也跟着落下来了。顺着场地线，我都能猜到你下一步往哪儿走。',
        'That was a light step and the racket settled with it. I can follow the lines to where you’re heading.',
      ),
      correction: l(
        '先把拍子放低，手腕松一松。脚步不用放大，我往旁边挪一点。',
        'Let the racket hang low and ease your wrist. Keep the step small. I’ll move sideways.',
      ),
      quiz: {
        question: l(
          '我是不是该助跑一下，才有比赛的感觉？',
          'Should I take a run-up to give it a match-day feel?',
        ),
        reply: l('一步就能拍到？那我左脚先。', 'Just one step? I’ll lead with the left.'),
        step: 0,
        alternative: l(
          '从很远的地方冲到网前，跑到我喊停为止。',
          'Sprint from the far end towards the net and keep going until I call out.',
        ),
        explain: l(
          '练习要看清前脚、后脚和手臂的关系。一小步让动作容易重现，也能让摄影师预先留好位置。',
          'The exercise is about the shape of the arms and feet. A small, repeatable step lets the photographer plan where each will fall.',
        ),
      },
    },
    {
      title: l('网带从哪儿经过', 'Where the net crosses'),
      brief: l(
        '拍一张横幅七分身，让抬起的右手挡住刺眼的光。把手、眉眼、球网的白色上沿分成三层。',
        'Frame a horizontal three-quarter portrait as her raised right hand shades her eyes. Separate hand, brow and the white tape along the net.',
      ),
      pose: {
        stance: 'weightL',
        body: -29,
        hands: 'shade',
        face: -19,
        chin: 5,
        tilt: -5,
        gaze: 'up',
        expression: 'curious',
      },
      view: {
        crop: 'threeQuarter',
        vertical: false,
        lens: 50,
        f: 4,
        bearing: 10,
        height: 1.42,
        eyeX: 0.6,
      },
      cues: [
        l(
          '身子朝球网那一边，重心偏左。我们找个不用迎着太阳的方向。',
          'Turn towards the net with your weight on the left. Let’s find a direction away from the sun.',
        ),
        l(
          '右手搭在眉毛上面，手腕松松的，给眼睛留条透光的小缝。',
          'Raise your right hand above your brow with a soft wrist. Leave a little gap for light to reach your eyes.',
        ),
        l(
          '看看我指的那边，想象有个高球刚过网。你猜会落在哪儿？',
          'Look where I’m pointing. Imagine a lob just clearing the net. Where do you think it’ll land?',
        ),
      ],
      framing: l(
        '往右绕到肩膀高，50 mm 横拍到大腿，眼睛略偏右。先看右手的轮廓，再上下挪机位，让球网的白边离开下巴。',
        'Arc right at shoulder height. Shoot horizontally to mid-thigh at 50 mm, with the eyes right of centre. Check the outline of her right hand, then move up or down to clear the chin from the net tape.',
      ),
      reason: l(
        'f/4 下亮白的直线仍会吸引视线。改变镜头高度，球网相对脸的位置也会变。等掌缘与眉毛分开，就能看见她在追什么。',
        'Bright straight lines still draw attention at f/4. Change camera height to move the net relative to the face. A gap above the brow reveals the direction of her gaze.',
      ),
      encourage: l(
        '你刚才像是真的判断出了落点。来看看，眼睛和手之间还透着一点光。',
        'You looked as though you’d read that shot perfectly. See the little sliver of light above your eyes?',
      ),
      correction: l(
        '手先放下，我找好角度再请你遮一下。眼睛看我这边的空处就好。',
        'Rest your hand until I have the angle. When you shade your eyes again, look just past me.',
      ),
      quiz: {
        question: l(
          '手放到眉毛这儿，会把脸全挡住吗？',
          'Will my hand hide my face if it’s here by my brow?',
        ),
        reply: l(
          '我还能从下面看见你，这样行吗？',
          'I can still see you underneath. Does that work?',
        ),
        step: 1,
        alternative: l(
          '用手掌紧贴额头，手腕往下压，把所有光都挡住。',
          'Press your hand to your forehead and bend the wrist down to block all the light.',
        ),
        explain: l(
          '压低手腕很容易连眼睛也一起遮住。先把掌心和眉毛分开，摄影师再降低一点机位观察。',
          'A bent wrist can hide the eyes too. Leave space above the brow and lower the camera slightly to check the view.',
        ),
      },
    },
    {
      title: l('换边时，拍头朝上', 'Racket up at the change of ends'),
      brief: l(
        '换个方向走，右脚落地时举起拍头，拍竖幅全身照。和第 257 课比较，观察拍框的方向如何改变留白。',
        'Reverse the step. Raise the racket head as the right foot lands and make a full vertical portrait. Compare the space around the racket with lesson 257.',
      ),
      pose: {
        stance: 'stepR',
        body: -21,
        hands: 'hold',
        face: -12,
        chin: -4,
        tilt: -5,
        gaze: 'lens',
        expression: 'calm',
      },
      view: {
        crop: 'full',
        vertical: true,
        lens: 42,
        f: 4.5,
        bearing: 2,
        height: 1.04,
        eyeX: 0.59,
      },
      cues: [
        l(
          '这回往你右边转，右脚试着往前送半步，像换边刚要出发。',
          'Turn to your right this time and send the right foot half a step forward, as if you’re changing ends.',
        ),
        l(
          '右手握住球拍，把拍头往上带一点，手肘留在身边。左手自然放下来。',
          'Hold the racket in your right hand and tip the head up, elbow by your side. Rest your left arm.',
        ),
        l(
          '眼睛回来找我。咱们想想下一球往哪儿发，安静一下就够了。',
          'Bring your eyes back here. Take a quiet moment to think about the next serve.',
        ),
      ],
      framing: l(
        '在「找角度」选「现场光」。接近正面，腰高用 42 mm 竖拍全身。眼睛稍偏右，左上留住拍框，给两只鞋和球场白线都留一点空隙。',
        'In Frame, select Available. Work near centre at waist height for a full vertical at 42 mm. Keep the eyes slightly right, include the racket at upper left and separate both shoes from the lines.',
      ),
      reason: l(
        'f/4.5 能保留球拍和衣褶的细节。先检查拍框没有被画边切断，再看拍柄是否和手腕连成一条僵直的线。横移可以把围网的立柱从拍线里移开。',
        'At f/4.5 inspect the racket and pleats. Check the entire hoop, then look for a relaxed wrist on the grip. Move sideways to keep fence posts out of the strings.',
      ),
      encourage: l(
        '脚还在朝前，眼睛已经看回来了。这个停顿很像比赛里想下一球的样子。',
        'Your step still points forward while your eyes come back to us. That pause feels like planning the next point.',
      ),
      correction: l(
        '肩膀留在那边，眼睛过来就行。要是回头不舒服，我再往你面前走一点。',
        'Leave your shoulders there and bring your eyes back. I can move further round if the turn feels awkward.',
      ),
      quiz: {
        question: l(
          '看你的时候，肩膀和脚也要一起转过来吗？',
          'Should my shoulders and feet turn to you when I look back?',
        ),
        reply: l(
          '这样脚步还朝前，我也能看见你。',
          'I can see you and keep my step going in the same direction.',
        ),
        step: 2,
        alternative: l(
          '全身都转回来，双脚并齐，眼睛盯着镜头等我。',
          'Turn all the way round, bring your feet together and stare into the lens while you wait.',
        ),
        explain: l(
          '全身回正会丢掉出发的方向。用下一球给她一个思考的瞬间，肩线和目光就能自然分开。',
          'Squaring the whole body loses the direction of the step. Thinking about the next serve lets the shoulders and eyes point different ways.',
        ),
      },
    },
    {
      title: l('听到比分的那一秒', 'The moment she hears the score'),
      brief: l(
        '换上 RF85mm，开到 f/2，拍球场上的逆光笑容。横拍半身，把夕阳照亮的发边、眼睛和腰间的手都保留下来。',
        'Fit the RF85mm at f/2 for a backlit laugh on court. Include the rim-lit hair, sharp eyes and the hand at the waist in a horizontal waist-up portrait.',
      ),
      pose: {
        stance: 'weightR',
        body: 34,
        hands: 'hipR',
        face: -7,
        chin: 3,
        tilt: 7,
        gaze: 'lens',
        expression: 'laugh',
      },
      view: {
        crop: 'waist',
        vertical: false,
        lens: 85,
        f: 2,
        bearing: -10,
        height: 1.51,
        eyeX: 0.58,
        light: 'reflector',
      },
      cues: [
        l(
          '换右腿站实，肩膀稍微朝边线，咱们当作刚打完一局。',
          'Rest on your right leg and turn your shoulders towards the sideline, as if the game just ended.',
        ),
        l(
          '右手在腰边歇一下，肩膀放下来，喘口气。',
          'Rest your right hand at your waist. Let your shoulders drop as you catch your breath.',
        ),
        l(
          '许晴，看这边！记分的人把咱俩的名字写反了，今天算谁赢？',
          'Xu Qing, over here! They’ve put our names the wrong way round on the board. Who won today?',
        ),
      ],
      framing: l(
        '在「找角度」选「逆光＋反光板」。换 RF85mm 和 f/2，机距约 4 m。向左绕，略低于眼睛横拍到腰。眼睛靠右，留住腰边的手和左侧发梢。',
        'In Frame, select Backlight + fill. Choose the RF85mm at f/2, about 4 m away. Arc left below eye height. Frame horizontally to the waist, eyes slightly right, with room for her fingers and sunlit hair.',
      ),
      reason: l(
        '85 mm 把远处球网收成色带。维持机位，从侧逆光切到加反光板，比较眼下阴影和头发亮边。重新确认近眼焦点，等她笑起来再拍。',
        'At 85 mm the net becomes a band of colour. Hold position and add fill to the backlight. Compare the shadow beneath the eyes and the bright hair edge. Confirm near-eye focus and catch the laugh.',
      ),
      encourage: l(
        '这个笑来得比我报分还快！你看，头发边上还留着一圈夕阳。',
        'You were laughing before I finished reading the score! There’s a line of sunlight along your hair too.',
      ),
      correction: l(
        '先放松，我换一下位置。等我把比分报对了，咱们再对视一次。',
        'Relax while I move. When I get the score right, let’s meet eyes again.',
      ),
      quiz: {
        question: l('现在要我摆个赢球的姿势吗？', 'Do I need to strike a victory pose?'),
        reply: l('那咱们都赢了，谁也别改名字！', 'Then we both won. Leave the names as they are!'),
        step: 2,
        alternative: l(
          '请把笑容固定好，露出牙齿，眼睛睁大一点别动。',
          'Hold the smile in place with your teeth showing, eyes wide and still.',
        ),
        explain: l(
          '一件具体的小趣事能让眉眼和嘴角一起动。先把构图准备好，按下快门以后就让她放松。',
          'A shared joke can move the eyes and mouth together. Be ready before you tell it and let her relax as soon as you have the frame.',
        ),
      },
    },
  ],
}
