import { local as l, type Localized } from '../../i18n'
import type { LocationId, Pose } from '../types'

// One possible response to a preference, never a requirement to keep posing.
function change(pose: Partial<Pose>, request: Localized, answer: Localized) {
  return { pose, request, answer }
}
type Option = ReturnType<typeof change>
export const alternatives: Record<LocationId, [Option, Option, Option, Option]> = {
  yuyuantan: [
    change(
      { stance: 'easy', body: 8, hands: 'loose', face: 0, tilt: 0 },
      l('站久了腿有点酸。', 'My legs are getting tired.'),
      l(
        '当然，先坐会儿。要是还想拍，咱们两脚踩实，就拍你看着我的样子。',
        'Of course. Have a seat first. If you’d like another, plant both feet and just look at me.',
      ),
    ),
    change(
      { hands: 'loose', face: -23, chin: 4, expression: 'serene', gaze: 'ahead' },
      l('风一吹，我有点睁不开眼。', 'The wind is making my eyes water.'),
      l(
        '先去背风处歇会儿。要不要换张听风的？手放下，轻轻闭会儿眼，我就拍一张。',
        'Let’s get out of the wind first. If you like, let your hands fall and close your eyes for one quiet frame.',
      ),
    ),
    change(
      { hands: 'fold', expression: 'smile', tilt: 1 },
      l('一直举着手，肩膀都酸了。', 'My shoulder aches from holding my arm up.'),
      l(
        '好，先放下来，不用再举了。还想试的话，双手在身前歇着，回头看看我就行。',
        'Let your arm down. We can leave it there. If you feel like another, rest your hands together and glance back at me.',
      ),
    ),
    change(
      { expression: 'smile', gaze: 'up', face: -28, chin: 3 },
      l('闭上眼睛我反而有点紧张。', 'I feel nervous with my eyes shut.'),
      l(
        '好，咱们睁着眼。你愿意看看那枝刚开的花吗？看你最喜欢的那朵就好。',
        'Let’s keep them open. Would you like to pick your favourite blossom on that branch with your eyes?',
      ),
    ),
  ],
  'summer-palace': [
    change(
      { hands: 'fold', body: 26, face: 35 },
      l('手放在后面，我的肩膀有点紧。', 'My shoulders feel tight with my hands behind me.'),
      l(
        '好，手收回来歇会儿。要不要把手松松地叠在前面？桥的位置我来找。',
        'Bring your hands back to rest. Would it feel easier to let them meet loosely in front? I’ll line up the bridge.',
      ),
    ),
    change(
      { hands: 'loose', face: -16, gaze: 'down', chin: -9, expression: 'calm', stance: 'easy' },
      l('太阳有点刺眼，我不想迎着光站。', 'I’d rather not face the bright sun.'),
      l(
        '咱们先到阴凉的地方。你要是想继续，手就垂着，看看脚边荷叶的影子吧。',
        'Let’s find some shade. If you want to continue, let your hands hang loose and look down towards the lotus shadows.',
      ),
    ),
    change(
      { stance: 'easy', body: 8, face: -16, tilt: 1 },
      l('两脚一交叉，脚下就不太稳。', 'I lose my balance with my feet crossed.'),
      l(
        '赶紧分开，站稳要紧。扇子还在手里就好，咱们从这边看荷叶。',
        'Uncross your feet and get comfortable. Keep the fan in your hand and let’s look at the leaves from here.',
      ),
    ),
    change(
      { stance: 'easy', body: 0, face: 0, hands: 'loose', chin: 0, tilt: 0, expression: 'smile' },
      l('突然回头有点晕。', 'Turning quickly made me dizzy.'),
      l(
        '先停，咱们坐下来歇一会儿。改天也行。等你觉得舒服了，就朝我站着，不用回头。',
        'Let’s stop and sit down. We can come back another day. Only when you’re comfortable, stand facing me without turning.',
      ),
    ),
  ],
  ditan: [
    change(
      { stance: 'easy', hands: 'loose', body: -144, face: -138, chin: 5, gaze: 'up' },
      l('走走停停，我老惦记哪只脚在前面。', 'I keep thinking about which foot goes first.'),
      l(
        '那咱们先停一停。两脚都踩稳，还是背朝我，看看树梢最亮的叶子。',
        'Let’s stop here with both feet planted. Keep your back to me and look up at the brightest leaves.',
      ),
    ),
    change(
      { hands: 'fold', expression: 'smile', gaze: 'up', face: 24 },
      l('风大，我想把手收起来。', 'It’s windy. I’d like to put my hand down.'),
      l(
        '快收回来暖一暖。要是还想看叶子，咱们就用眼睛追一片，我把手也留在画面里。',
        'Bring it back and warm your hands. If you feel like watching, follow one leaf with your eyes. I’ll include your hands too.',
      ),
    ),
    change(
      { hands: 'loose', face: -18, chin: 1, gaze: 'left', expression: 'calm' },
      l('我想把这几片叶子先收好。', 'I’d like to put the leaves away for a moment.'),
      l(
        '好呀，手先放下来。看树后面那条小路，我从这里拍帽檐的光。',
        'Of course. Rest your hands and look down the path behind the trees. I’ll catch the light on your beret.',
      ),
    ),
    change(
      { body: 18, face: 15, stance: 'weightR', hands: 'loose', expression: 'smile' },
      l('回头这个动作有点扭脖子。', 'That turn feels uncomfortable on my neck.'),
      l(
        '先回来，咱们不拧着。要不要整个身子都朝我这儿一点？我也走过来找你。',
        'Come back to an easy position. Would you turn your whole body towards me a little? I’ll move to meet you.',
      ),
    ),
  ],
  'palace-snow': [
    change(
      { hands: 'fold', body: -145, face: -136, chin: 1 },
      l('手指冻僵了，能不能先暖一暖？', 'My fingers are cold. Can I warm them up first?'),
      l(
        '当然，先暖暖手。等你还想拍，就背朝我，把两只手轻轻合在身前。',
        'Of course, warm up first. If you want another frame, face away and rest your hands together in front.',
      ),
    ),
    change(
      { hands: 'fold', gaze: 'up', face: 26, chin: 4, expression: 'curious' },
      l(
        '雪化了手好冷，这次我不想接雪。',
        'The melted snow is cold. I’d rather not catch any more.',
      ),
      l(
        '不接了，先擦干暖暖手。要不要光看看树梢上的雪？手就收在身前。',
        'No more catching. Dry your hands and warm them. Would you like to just look up at the snow on the branches?',
      ),
    ),
    change(
      { hands: 'fold', expression: 'smile', tilt: 3 },
      l('围巾总往下掉，咱们能换个动作吗？', 'My scarf keeps slipping. Can we do something else?'),
      l(
        '能呀，你先把它围舒服。咱们不碰围巾了，手松松地放在一起，等我说热饮的答案。',
        'Absolutely. Take a moment to get it comfortable. Leave the scarf alone, rest your hands together and wait for the hot drink reveal.',
      ),
    ),
    change(
      { face: -11, chin: 0, expression: 'smile', gaze: 'lens' },
      l('我想留一张睁着眼的照片给家里人。', 'I’d like one with my eyes open for my family.'),
      l(
        '好呀，咱们给家里人拍。你想看看我吗？就像视频接通那一刻，朝他们笑一下。',
        'Of course. Shall we make one for them? Look over here if you like, as if they’ve just answered a video call.',
      ),
    ),
  ],
  beidaihe: [
    change(
      {
        stance: 'sand',
        hands: 'palmL',
        body: 34,
        face: 57,
        gaze: 'down',
        chin: -12,
        expression: 'curious',
      },
      l(
        '左手搭在膝盖上，我总想抓住裙边。',
        'I keep reaching for the wrap when my hand’s on my knee.',
      ),
      l(
        '右手还撑着。愿意的话，左手摊开，看看掌心有没有一小粒沙。',
        'Keep your right hand on the sand. If you like, open your left palm and see if there’s a grain of sand there.',
      ),
    ),
    change(
      {
        stance: 'sand',
        body: 42,
        hands: 'rest',
        face: 65,
        chin: 2,
        tilt: 2,
        gaze: 'ahead',
        expression: 'smile',
      },
      l('我想坐直些看海，斜靠久了不舒服。', 'I’d rather sit more upright and look at the water.'),
      l(
        '当然，先歇一下。咱们换个坐法，膝盖轻轻屈着，眼睛看看海。',
        'Of course. Rest for a moment. Let’s sit up with a soft bend in the knee and look out to sea.',
      ),
    ),
    change(
      { hands: 'loose', tilt: 1, face: 4, expression: 'smile' },
      l('杯子外面都是水，我想先放下。', 'The cup is dripping. Can I put it down?'),
      l(
        '好，交给我吧。手放下来，朝我笑一下，我们在伞下再拍一张。',
        'Sure, I’ll take it. Rest your arms and give me a little smile for one more in the shade.',
      ),
    ),
    change(
      {
        stance: 'weightR',
        body: 173,
        face: 177,
        tilt: 1,
        hands: 'loose',
        gaze: 'ahead',
        expression: 'calm',
      },
      l('我想看着海就好，不回头可以吗？', 'Can I just watch the sea instead of turning back?'),
      l(
        '当然。肩膀转到舒服的位置，手垂下来，看看那片亮的海面就行。',
        'Of course. Turn your shoulders as far as feels comfortable. Let your arms drop and look out across that bright water.',
      ),
    ),
  ],
  'gallery-798': [
    change(
      { stance: 'easy', body: -148, face: -156, chin: 0, hands: 'fold', expression: 'calm' },
      l('我看画时喜欢把手叠在前面。', 'I usually rest my hands together when I look at art.'),
      l(
        '就按你的习惯，双脚站稳，手松松叠着。你慢慢看，我在后面等。',
        'Do just that. Plant both feet and rest your hands together. Take your time, I’ll wait behind you.',
      ),
    ),
    change(
      { hands: 'back', body: 22, face: 2, expression: 'smile' },
      l(
        '我想把展册放下，手背在身后看展。',
        'I’d like to set the guide down and put my hands behind me.',
      ),
      l(
        '好，展册给我。你照平常的样子站好，回头看看我就行。',
        'Of course. I’ll take it. Stand as you normally would, hands behind you, and glance back at me.',
      ),
    ),
    change(
      { hands: 'loose', tilt: 2, expression: 'smile' },
      l('托着胳膊有点拘束，我能松开吗？', 'Can I let go of my elbow? I feel a bit restricted.'),
      l(
        '当然，手垂下来就好。你先歇一下，我找好红圈再叫你，咱们不用赶。',
        'Of course. Let your arms hang loose. Have a rest and I’ll call you when the red ring is lined up. No rush.',
      ),
    ),
    change(
      { face: -8, gaze: 'lens', expression: 'calm', tilt: 0 },
      l('能不能留一张看镜头的？', 'Could we also take one looking into the camera?'),
      l(
        '可以呀。咱们先对视一下，嘴角放松，喜欢现在这个样子就拍。',
        'Of course. Let’s make eye contact and relax the mouth. If this feels right to you, we’ll shoot.',
      ),
    ),
  ],
  sanlitun: [
    change(
      { stance: 'easy', body: -27, hands: 'fold', face: -13 },
      l('商场门口人多，我想站在原地。', 'I’d feel better staying in one spot near the shops.'),
      l(
        '好，就留在这块亮地上。站稳了，肩膀轻轻侧向橱窗，我来找角度。',
        'Stay in this patch of light. Plant both feet, angle your shoulders towards the window and let me find the view.',
      ),
    ),
    change(
      { hands: 'loose', face: -22, gaze: 'left' },
      l('耳环有点重，我不想碰到它。', 'My earrings are heavy. I’d rather not brush against them.'),
      l(
        '好，手先放下来。蓝光还是留在脸边，你就看看橱窗里的倒影。',
        'Of course. Hands down. I’ll keep the blue light along your cheek while you watch the reflection.',
      ),
    ),
    change(
      { stance: 'easy', hands: 'loose', face: -12, gaze: 'left', expression: 'smile' },
      l('交叉着脚站着有点累。', 'It’s tiring to keep my legs crossed.'),
      l(
        '把脚分开歇一歇。手机先收起来，看看街角，就当朋友快到了。',
        'Uncross your feet and rest. Put the phone away and look down the street as if your friend is almost here.',
      ),
    ),
    change(
      { expression: 'smile', chin: -6, tilt: 0, face: 2 },
      l('我不太习惯大笑，能不能就点点头？', 'A big laugh feels unnatural. Can I just nod?'),
      l(
        '当然。听到名字的时候，看着我点一下头。我就等你认出我的那一刻。',
        'Yes. When you hear your name, look at me and give a little nod. I’ll catch that moment of recognition.',
      ),
    ),
  ],
  'hutong-cafe': [
    change(
      { stance: 'chair', hands: 'fold', body: 32, face: 42, chin: -4, gaze: 'down' },
      l('窗外有点晃，我想看看屋里。', 'The window is bright. Could I look into the room?'),
      l(
        '当然，就坐在这里，身子往桌边转一点。两只手在腿上歇着，看看桌上的书。',
        'Of course. Stay seated and turn towards the table. Rest your hands together in your lap and look at the book.',
      ),
    ),
    change(
      { stance: 'chair', hands: 'rest', chin: -4, tilt: -2, gaze: 'down', expression: 'calm' },
      l('杯子有点烫，我想先放下。', 'The cup is hot. Can I put it down?'),
      l(
        '当然。双手搁回膝盖上，先看看桌子那头，等咖啡凉一点再说。',
        'Of course. Rest your hands on your knees and glance towards the table while the coffee cools.',
      ),
    ),
    change(
      { stance: 'chair', hands: 'rest', face: -18, chin: 3, gaze: 'left', expression: 'smile' },
      l('我想留着眼神，不想闭眼拍。', 'I’d like to keep my eyes open.'),
      l(
        '好，手搁回腿上，咱们睁着眼看看窗外。看到喜欢的景色，就对它笑一笑吧。',
        'Rest your hands on your legs and look outside. Give a little smile to whatever catches your eye.',
      ),
    ),
    change(
      { face: -32, gaze: 'ahead', expression: 'smile', tilt: 4 },
      l('我还是比较喜欢不看镜头的自己。', 'I like how I look when I’m not facing the camera.'),
      l(
        '就听你的。像刚才聊天那样，侧脸看看窗外。咱们拍完放在一起，你来挑。',
        'Let’s try it your way. Turn towards the window as you did while we were talking. We’ll put both pictures together and you can choose.',
      ),
    ),
  ],
  orchard: [
    change(
      { hands: 'back', face: 32, chin: 0, gaze: 'ahead', expression: 'smile' },
      l(
        '我怕不小心碰掉果子，手还是收回来吧。',
        'I might knock the apple off. Can I keep my hands away?',
      ),
      l(
        '好呀，把手松松放到背后。喜欢这颗就多看它一会儿，我来找光。',
        'Of course. Rest your hands behind you and take another look at that apple while I find the light.',
      ),
    ),
    change(
      { body: 4, face: 8, chin: -2, tilt: 2, hands: 'loose', expression: 'calm' },
      l(
        '我不太喜欢边拨头发边回头，可以简单一些吗？',
        'Could we keep it simple? Turning while fixing my hair feels awkward.',
      ),
      l(
        '可以，就朝我站着，让手自然垂下。我说句话，你听着就行。',
        'Sure. Face me with your arms down. I’ll tell you something and you can just listen.',
      ),
    ),
    change(
      { stance: 'easy', hands: 'loose', face: 3, chin: 4, gaze: 'up', expression: 'smile' },
      l(
        '我想先把苹果放回去，拍张看树梢的。',
        'Could I put the apple back and look up at the branches?',
      ),
      l(
        '当然，双脚站舒服，手垂下来，找找最上面那片亮亮的叶子。',
        'Of course. Plant both feet, rest your arms and find the brightest leaf near the top.',
      ),
    ),
    change(
      { hands: 'loose', face: 13, chin: 3, tilt: -2, gaze: 'ahead', expression: 'serene' },
      l(
        '树叶晃得眼睛有点累，我可以闭一会儿吗？',
        'The flickering leaves are tiring my eyes. May I close them for a moment?',
      ),
      l(
        '当然，手也放下来歇会儿。想拍的话，咱们就留一张听树叶响的。',
        'Of course. Rest your arms too. If you like, we can take one while you listen to the leaves.',
      ),
    ),
  ],
  'book-aisle': [
    change(
      { stance: 'easy', body: -8, hands: 'loose', face: -18, gaze: 'down', chin: -5 },
      l(
        '旁边人来人往的，我想往宽一点的地方站。',
        'It’s busy here. Could we stand somewhere with more room?',
      ),
      l(
        '咱们先让大家过去。找个宽敞的位置，站正一点，看看低处那排就好。',
        'Let’s wait for everyone to pass. In a clear spot, face me a little more and browse the lower shelf.',
      ),
    ),
    change(
      { stance: 'chair', hands: 'rest', face: -15, chin: 5, gaze: 'up', expression: 'smile' },
      l('我想先放下书，看看更上面那排。', 'Could I set the book down and check the higher shelf?'),
      l(
        '好，坐着慢慢找。双手歇在膝盖上，目光往上走就行。',
        'Sure. Stay seated, rest your hands near your knees and let your gaze travel up the shelves.',
      ),
    ),
    change(
      { body: -21, hands: 'loose', face: -9, chin: 0, tilt: 2, expression: 'smile' },
      l(
        '我想安静一点，笑得太大声怕打扰别人。',
        'Can we keep it quiet? I don’t want to disturb anyone.',
      ),
      l(
        '当然，咱们不用出声。你把答案留在心里，朝我笑一下就好。',
        'Absolutely. Keep the answer to yourself and just give me a little smile.',
      ),
    ),
    change(
      { body: 22, face: 8, tilt: 4, chin: -1, gaze: 'lens', expression: 'smile' },
      l('最后想留一张跟你对视的，可以吗？', 'Could we end with one looking straight at you?'),
      l(
        '可以。咱们轻轻转回来，看到镜头里的小亮点就对我笑一笑。',
        'Of course. Turn gently back and smile at me as you find the little glint in the lens.',
      ),
    ),
  ],
  'sunset-court': [
    change(
      { stance: 'weightL', body: 29, hands: 'hipL', face: 19, gaze: 'ahead', chin: 1 },
      l('我还没热身，不太想迈步。', 'I haven’t warmed up. Could we skip the step?'),
      l(
        '先把拍子放下。左脚站稳，左手歇在腰边，看看前面的空场。',
        'Set the racket aside. Rest on your left foot with your left hand at the waist and look down the empty court.',
      ),
    ),
    change(
      { hands: 'back', body: -17, face: -8, chin: -5, gaze: 'down', expression: 'calm' },
      l(
        '我想先把手放下来，看看地上的边线。',
        'I’d like to lower my hand and look at the court markings.',
      ),
      l(
        '行，咱们换到背光这边，手放在身后歇会儿。你看看脚边的线就好。',
        'Of course. Let’s turn away from the glare. Rest your hands behind you and follow the line by your feet.',
      ),
    ),
    change(
      { stance: 'easy', body: -25, hands: 'loose', face: -27, gaze: 'ahead', expression: 'smile' },
      l('我走路时更想看前面，不太想回头。', 'I prefer to look ahead when I walk.'),
      l(
        '咱们先停一下，球拍交给我。手自然垂着，看看前面，我从侧面来拍。',
        'Let’s pause and I’ll take the racket. Rest your arms and look ahead while I move to the side.',
      ),
    ),
    change(
      { hands: 'loose', face: -15, chin: -3, tilt: 2, expression: 'smile' },
      l('我觉得轻轻笑一下更像平常的我。', 'A small smile feels more like me.'),
      l(
        '好呀，手也先放下来。你就想着今天最喜欢的那一球，朝我点点头。',
        'Lovely. Let your hand drop. Think of your favourite point of the day and give me a little nod.',
      ),
    ),
  ],
  atelier: [
    change(
      { hands: 'fold', stance: 'easy', body: -15, face: -10, tilt: -3, expression: 'smile' },
      l('画笔拿久了，我想松松手指。', 'My fingers need a break from holding the brush.'),
      l(
        '好，把笔放下。手在身前松松叠着，咱们聊聊这幅画。',
        'Set the brush down. Rest your hands together in front and tell me about the painting.',
      ),
    ),
    change(
      { hands: 'loose', body: 3, face: 11, chin: 1, tilt: 3, gaze: 'ahead', expression: 'calm' },
      l('我想睁着眼睛看窗边，也让手歇一会儿。', 'I’d like to keep my eyes open and rest my arms.'),
      l(
        '好，手放下来。朝我这边转回一点，看看窗边没有直射光的地方。',
        'Yes, let your arms drop. Turn back a little and look towards a shaded spot beside the window.',
      ),
    ),
    change(
      { body: 12, hands: 'loose', face: -4, tilt: 1, chin: -1, expression: 'calm' },
      l(
        '脖子有点紧，咱们能把肩膀也转过来吗？',
        'My neck feels tight. Could I turn my shoulders too?',
      ),
      l(
        '可以，先回到最舒服的角度。手也歇着，咱们就这样看一张照片。',
        'Yes. Settle at a comfortable angle and rest your hand. Let’s look at a frame together.',
      ),
    ),
    change(
      { stance: 'chair', body: 17, hands: 'fold', face: 11, tilt: -2, expression: 'smile' },
      l('我平时坐着会把手叠在膝上。', 'I usually sit with my hands together in my lap.'),
      l(
        '就这样吧，两手轻轻相叠，肩膀放松。咱们再留一个笑。',
        'Do just that. Rest your hands together in your lap, relax your shoulders and give me one more little smile.',
      ),
    ),
  ],
}
