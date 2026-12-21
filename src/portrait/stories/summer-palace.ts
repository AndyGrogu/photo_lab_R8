import { local as l } from '../../i18n'
import type { Story } from '../types'

export const summerPalace: Story = {
  welcome: l(
    '闻夏，湖边这么亮，咱们先找个眼睛舒服的方向。我会指给你看，觉得晒就跟我说，随时去阴凉处歇会儿。',
    'Wen Xia, it’s bright on the lake. Let’s find a direction that feels comfortable for your eyes. I’ll point it out. We can head for the shade any time.',
  ),
  close: l(
    '谢谢你陪我等这阵风。桥在远处那张有旅行的感觉，回头那张很像你在跟朋友打招呼。你想先看哪张？',
    'Thanks for waiting for the breeze with me. The bridge shot feels like a travel story. In the other one you’re greeting a friend. Which shall we look at first?',
  ),
  looks: [
    {
      title: l('给桥留一个位置', 'Room for the bridge'),
      brief: l(
        '把闻夏放在湖边画面的左侧，用她朝右望的方向把视线引向十七孔桥。',
        'Place Wen Xia to the left of the lakeside scene. Use her gaze to lead the viewer towards the Seventeen-Arch Bridge on the right.',
      ),
      pose: {
        stance: 'weightL',
        body: 42,
        hands: 'back',
        face: 34,
        chin: -2,
        tilt: 2,
        gaze: 'right',
        expression: 'calm',
      },
      view: {
        crop: 'threeQuarter',
        vertical: false,
        lens: 40,
        f: 6.3,
        bearing: -5,
        height: 1.03,
        eyeX: 0.34,
      },
      cues: [
        l(
          '桥在你左手边，往那边侧一点。左脚踩实，站得舒服吗？',
          'The bridge is on your left. Turn a little that way. Does it feel comfortable to rest on your left foot?',
        ),
        l(
          '把手松松放到身后吧，就像停下来看看湖面。',
          'Let your hands rest loosely behind you, as though you’ve stopped to look over the lake.',
        ),
        l(
          '脸也顺着肩膀转过去，看看我指的远处。不用特意笑，静静看一会儿。',
          'Turn your face the same way. Look into the distance where I’m pointing. Take in the view. No need to smile.',
        ),
      ],
      framing: l(
        '向左挪一点，降至腰高横拍到大腿。人靠左三分线，右边留给桥拱和柳枝。看湖面是否平直，再把桥栏降到肩膀以下。',
        'Step slightly left. At waist height frame horizontally to mid-thigh. Keep her on the left third with arches and willow to the right. Level the water and bring the railing below the shoulders.',
      ),
      reason: l(
        '40 mm 为湖面留出宽度，f/6.3 比大光圈多保留一些桥的轮廓。半按对准近眼，再看桥和人能否分别被认出来。',
        '40 mm gives the lake width. At f/6.3 more of the bridge outline survives than at a wide aperture. Half-press on the near eye and check that both she and the bridge read clearly.',
      ),
      encourage: l(
        '你刚刚往那儿一看，桥就像是咱们下一站了。手可以放回来啦。',
        'The way you looked over there made the bridge feel like our next stop. Let your hands come back now.',
      ),
      correction: l(
        '身子不用再转啦。我把手往前送一点，你跟着看过来，脖子会舒服些。',
        'Your shoulders are good there. I’ll bring my hand forward a little. Follow it with your eyes so your neck can rest.',
      ),
      quiz: {
        question: l(
          '桥在我后面，要回头看它吗？',
          'The bridge is behind me. Do I turn round to look at it?',
        ),
        reply: l(
          '这样站挺好，湖面也看得见。',
          'This feels fine. I can see the lake from here too.',
        ),
        step: 0,
        alternative: l(
          '面朝桥站好，我从这边给你拍张侧脸。',
          'Face the bridge and I’ll shoot your profile from here.',
        ),
        explain: l(
          '桥在她斜后方，正对桥容易拍到后脑勺。用桥提示方向，再用手在前方给她一个近些的视线落点。',
          'The bridge sits behind her. Facing it fully could turn her back to you. Use it for direction, then offer a visible mark in front with your hand.',
        ),
      },
    },
    {
      title: l('柳荫下的手势', 'Shade under the willows'),
      brief: l(
        '让抬起的右手和柳枝隔空呼应。看清眉眼，指尖与垂柳之间留一点天空。',
        'Echo the willow with her raised right hand. Keep both eyes visible and leave a little sky between the fingertips and the leaves.',
      ),
      pose: {
        stance: 'stepL',
        body: 22,
        hands: 'shade',
        face: 23,
        chin: 4,
        tilt: -4,
        gaze: 'up',
        expression: 'curious',
      },
      view: {
        crop: 'waist',
        vertical: true,
        lens: 48,
        f: 4.5,
        bearing: -10,
        height: 1.32,
        eyeX: 0.45,
      },
      cues: [
        l(
          '朝柳树那边转一点，左脚往前探小半步，停在这儿就好。',
          'Turn a little towards the willow. Ease your left foot half a step forward and pause there.',
        ),
        l(
          '右手给自己搭个小凉棚。手抬到眉毛上面一点，手肘别累着。',
          'Use your right hand as a little sunshade. Float it just above your brow, easy on the elbow.',
        ),
        l(
          '下巴抬一点，往柳枝那边看看。哪一根先动了？我们一起找找。',
          'Bring your chin up a touch and look up towards the willow. Which twig moves first? Let’s find it.',
        ),
      ],
      framing: l(
        '从左前方稍低于眼睛的位置竖拍到腰，眼睛略靠左。先看她的近眼，再抬高或放低相机，让手沿离开眉眼。',
        'From the left, a little below her eyes, shoot vertically to the waist with her eyes slightly left. Watch the near eye as you adjust height to clear the edge of her hand.',
      ),
      reason: l(
        '48 mm 让弯起的手臂留得下，f/4.5 兼顾面部和手势。手掌遮光时要重看眼窝亮度，别让半按时的对焦框停在手上。',
        '48 mm leaves room for a bent arm. At f/4.5 both face and gesture can read. Check for shadows under the hand and confirm the AF box rests on the eye.',
      ),
      encourage: l(
        '刚才你找柳叶的时候，眼睛里那点好奇特别好。拍到了，胳膊放下来吧。',
        'I loved that look of curiosity as you searched the leaves. I’ve got it, rest your arm now.',
      ),
      correction: l(
        '从我这儿看，手正好挡住眼睛啦。往上挪一指宽，好，就这儿。',
        'Your hand’s just covering your eyes from here. A finger’s width higher? There we go.',
      ),
      quiz: {
        question: l(
          '光有点晃眼，我能用手挡一下吗？',
          'It’s a bit bright. Can I shade my eyes with my hand?',
        ),
        reply: l(
          '嗯，现在不刺眼了。这样还能看见我的眼睛吗？',
          'That’s easier. Can you still see my eyes?',
        ),
        step: 1,
        alternative: l(
          '右手紧贴眉毛，替眼睛把光都挡住。我等你摆稳了再拍。',
          'Rest your right hand firmly against your brows to block all the light. I’ll wait until you’re steady.',
        ),
        explain: l(
          '手贴眉毛会压暗眼窝，也可能遮住眼睛。手先松松悬着，再由摄影师找出能看见近眼的高度。',
          'A hand pressed to the brows can shade or hide the eyes. Let the hand hover, then find the camera height that reveals the nearer eye.',
        ),
      },
    },
    {
      title: l('团扇与荷叶', 'The round fan and the lotus'),
      brief: l(
        '竖拍一张全身照。用团扇呼应水面的圆叶，保留完整扇面、旗袍盘扣与脚下的路。',
        'Make a full-length vertical. Echo the lotus leaves with the round fan, keeping the fan, dress fastenings and path beneath her feet visible.',
      ),
      pose: {
        stance: 'cross',
        body: -10,
        hands: 'hold',
        face: -20,
        chin: -6,
        tilt: 4,
        gaze: 'left',
        expression: 'smile',
      },
      view: {
        crop: 'full',
        vertical: true,
        lens: 46,
        f: 4.5,
        bearing: -12,
        height: 1.02,
        eyeX: 0.57,
        light: 'reflector',
      },
      cues: [
        l(
          '这块平地站着舒服吗？身子朝荷叶那头，脚踝轻轻交叠一下，站不稳就分开。',
          'Is this patch of ground comfortable? Turn towards the lotus. Cross lightly at the ankles if that feels steady. Feet apart is fine too.',
        ),
        l(
          '右手松松握住扇柄，扇面朝我一点，让领口那颗盘扣也透出来。',
          'Rest the handle lightly in your right hand. Turn the fan towards me a little and leave the top fastening in view.',
        ),
        l(
          '稍微低头看看荷叶，像在找躲在叶子旁的小蜻蜓。对，就这样悄悄笑一下。',
          'Look down a little, as if searching for a dragonfly by the lotus leaves. Yes, just that little smile.',
        ),
      ],
      framing: l(
        '在「找角度」选「逆光＋反光板」。向左绕，腰高竖拍全身，人物略偏右。让扇缘避开下巴，左侧留一朵荷花，脚下留路面。',
        'In Frame, select Backlight + fill. Arc left for a waist-high, full-length vertical, with her just right of centre. Clear the chin with the fan rim, keep a lotus on the left and leave path below her feet.',
      ),
      reason: l(
        '46 mm、f/4.5 兼顾扇面和荷叶。先看眼下的阴影有没有变浅，再看扇面亮部是否还分得出纹理。靠横移分开扇缘与旗袍的盘扣。',
        'At 46 mm and f/4.5, compare the shape of the fan with the leaves. Check the lifted shadows under her eyes, then detail on the bright fan. Move sideways to separate its rim from the fastenings.',
      ),
      encourage: l(
        '脚可以分开了。你看，扇子和水里那片荷叶，像不像一对？',
        'Relax your feet now. See how your fan and that lotus leaf make a pair?',
      ),
      correction: l(
        '两脚分开站也行，拿扇子的手松下来，我往旁边挪一点。',
        'You can stand with your feet apart. Ease your grip and I’ll move a little to the side.',
      ),
      quiz: {
        question: l(
          '裙子有点长，我怕交叉着站不稳。',
          'This skirt is quite long. I’m not sure I can balance with crossed legs.',
        ),
        reply: l(
          '这儿挺平的，轻轻搭一下没问题。',
          'It’s level here. Just resting one foot in front feels fine.',
        ),
        step: 0,
        alternative: l(
          '站在原地，把两条腿交叉得更紧一点，确定脚踝完全重叠了再告诉我。',
          'Stay where you are, cross your legs more tightly and tell me when your ankles line up exactly.',
        ),
        explain: l(
          '全身照先让人站稳。确认地面，给一个可以随时撤回的动作。脚踝在画面里的重叠程度还能靠机位控制。',
          'Start with stable footing and an easy way out of the pose. You can change how much the ankles overlap in the picture by moving the camera.',
        ),
      },
    },
    {
      title: l('叫到名字的那一刻', 'At the sound of her name'),
      brief: l(
        '身体还朝荷叶，脸已转向朋友。拍出肩线和笑脸朝向不同的瞬间。',
        'Her body still faces the lotus, but her face has turned towards a friend. Catch the contrast between shoulders and smile.',
      ),
      pose: {
        stance: 'weightR',
        body: -41,
        hands: 'hairR',
        face: 13,
        chin: 4,
        tilt: 6,
        gaze: 'lens',
        expression: 'laugh',
      },
      view: {
        crop: 'bust',
        vertical: false,
        lens: 65,
        f: 3.2,
        bearing: 9,
        height: 1.83,
        eyeX: 0.54,
      },
      cues: [
        l(
          '身子还朝着荷叶，右脚踩实。待会儿我叫你，肩膀留在这儿就好。',
          'Stay turned towards the lotus and settle on your right foot. When I call you, let your shoulders stay where they are.',
        ),
        l(
          '右手顺一下耳边那缕头发，玉坠露出来就好。',
          'Brush the hair by your right ear back just enough to reveal the jade earring.',
        ),
        l(
          '闻夏，我在这儿！回头看看，终于找到你啦！',
          'Wen Xia, over here! Look back, I’ve finally found you!',
        ),
      ],
      framing: l(
        '从右前方举高相机，俯拍横幅胸像。让湖水衬着脸，眼睛略靠右。把左侧拨发的手肘收进来，荷花旁留一点空隙。',
        'Raise the camera on the right for a horizontal bust portrait from above. Set her face against water with eyes just right of centre. Keep the lifted elbow on the left with room beside the lotus flowers.',
      ),
      reason: l(
        '65 mm、f/3.2 让肩头和笑脸成为主角。先把对焦框放到眼睛附近，等转脸时确认跟上近眼，再拍回应你的第一下笑。',
        '65 mm at f/3.2 draws attention to the shoulder and smile. Start near the eye. As she turns, check that focus follows the nearer eye and catch her first laugh.',
      ),
      encourage: l(
        '就是这一眼！你的肩还在那边，人已经跟我打上招呼了。来看看。',
        'That glance! Your shoulders were still over there and you were already saying hello. Come and see.',
      ),
      correction: l(
        '脖子转到舒服的地方就停，我往你面前走一点。这样看我轻松些吗？',
        'Stop turning when it feels comfortable. I’ll come round a little further. Is it easier to see me now?',
      ),
      quiz: {
        question: l(
          '我一转过来就盯着镜头了，什么时候回头好？',
          'I end up staring into the lens as soon as I turn. When should I look back?',
        ),
        reply: l('诶，原来你在那边！', 'Oh, there you are!'),
        step: 2,
        alternative: l(
          '等我喊三二一，你把身体和脸一起转过来，对我笑一下。',
          'On the count of three turn your whole body and face towards me and smile.',
        ),
        explain: l(
          '整个人转过来适合正面合影。这张要保留“刚听见”的时间差，让肩膀留住方向，才看得见回应。',
          'Turning all the way works for a front-facing portrait. Here the instant of recognition comes from the face moving before the shoulders.',
        ),
      },
    },
  ],
}
