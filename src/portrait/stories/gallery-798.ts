import { local as l } from '../../i18n'
import type { Story } from '../types'

export const gallery798: Story = {
  welcome: l(
    '周岚，咱们先看看展吧。哪件作品最吸引你？我们可以借它的线条拍几张，离作品远一点也能拍。',
    'Zhou Lan, shall we look around first? Which piece catches your eye? We can borrow its lines for a few portraits while giving it plenty of space.',
  ),
  close: l(
    '我喜欢你看画时的小停顿。蓝色那张和红环那张，你觉得哪一张更像今天逛展的心情？',
    'I loved the little pauses as you looked around. Which feels more like your visit today, the blue painting or the red loop?',
  ),
  looks: [
    {
      title: l('给看画的人留一幅画', 'A portrait of someone looking at art'),
      brief: l(
        '从周岚身后拍出她和蓝色画作的关系。用现场光表现展厅，把后脑、白色马甲和画框分开。',
        'Stand behind Zhou Lan and show her connection to the blue painting. Use available gallery light to separate the back of her head, ivory waistcoat and frame.',
      ),
      pose: {
        stance: 'cross',
        body: -144,
        hands: 'loose',
        face: -161,
        chin: 9,
        tilt: 7,
        gaze: 'ahead',
        expression: 'curious',
      },
      view: {
        crop: 'threeQuarter',
        vertical: false,
        lens: 45,
        f: 5.6,
        bearing: 4,
        height: 1.25,
        eyeX: 0.61,
      },
      cues: [
        l(
          '往那幅蓝画转过去，背朝我。舒服的话，两脚轻轻错开，别离作品太近。',
          'Face the blue painting with your back to me. If it feels comfortable, cross one foot lightly and give the artwork plenty of room.',
        ),
        l(
          '手放到身边吧，轻轻松开指尖，像刚停下来看看这幅画。',
          'Let your arms fall and soften your fingertips as if you’ve just stopped to look at the painting.',
        ),
        l(
          '看看那道蓝色弧线，顺着它往上找。它最后碰到哪一种颜色？',
          'Start at the blue arc and follow it up. What colour does it reach?',
        ),
      ],
      framing: l(
        '在「找角度」选「现场光」。接近正面机位，胸口高横拍七分身。人放在中线偏右，画留在左侧。对焦后脑短发，检查画框和肩线有没有相碰。',
        'In Frame, select Available. Stay near the centre at chest height for a horizontal three-quarter portrait. Place her right of centre with the painting to the left. Focus on her bob from behind and keep the frame clear of her shoulder.',
      ),
      reason: l(
        '45 mm、f/5.6 保留画作的形状。背影没有面部表情可读，后脑朝向和肩线就是视线的线索。往旁边挪一点，看看红环会不会碰到她的手。',
        'At 45 mm and f/5.6 the painting keeps its shape. From behind, the head and shoulder line suggest where she is looking. Move a little to keep the red ring clear of her hand.',
      ),
      encourage: l(
        '你一抬头，我就知道你看到画上哪一笔了。画框也完整留在照片里了。',
        'When you lifted your head I could tell which stroke had caught you. We kept the whole frame too.',
      ),
      correction: l(
        '就照你平时看画的样子站着。我往旁边走，给你和画之间留一点空。',
        'Stand as you normally would at a gallery. I’ll move a little to leave space between you and the painting.',
      ),
      quiz: {
        question: l('你在我后面拍，我还要回头看你吗？', 'Should I look back at you for this one?'),
        reply: l(
          '找到啦，那道蓝色弧线刚好绕过橙色。',
          'Found it. The blue arc bends around the orange.',
        ),
        step: 2,
        alternative: l(
          '眼睛先看着画，脸转到我这边，别忘了对着我笑。',
          'Keep looking at the painting but turn your face towards me and smile.',
        ),
        explain: l(
          '让她真正看画，肩膀和头部会自然朝向同一件作品。摄影师在身后找角度，留出那段看得见的距离。',
          'Give her time to study the work. Her head and shoulders will follow her interest. Move behind her to show the space between person and painting.',
        ),
      },
    },
    {
      title: l('展册的直边，雕塑的弧线', 'A guidebook and a curve'),
      brief: l(
        '让周岚用右手拿展册，拍下她停在红环旁的全身照。把方形书角、手肘和雕塑的圆弧分开。',
        'Give Zhou Lan the exhibition guide in her right hand and photograph her full length by the red ring. Separate the corner of the guide, her elbow and the curve of the sculpture.',
      ),
      pose: {
        stance: 'weightL',
        body: 27,
        hands: 'hold',
        face: -8,
        chin: -3,
        tilt: -3,
        gaze: 'lens',
        expression: 'calm',
      },
      view: { crop: 'full', vertical: true, lens: 39, f: 5, bearing: -5, height: 1.02, eyeX: 0.49 },
      cues: [
        l(
          '朝着红色雕塑侧一点，左腿站稳，右膝松下来。',
          'Angle slightly towards the red sculpture and settle on your left foot. Let your right side relax.',
        ),
        l(
          '展册用右手拿着，靠近腰边就好。封面往我这边转一点，手肘留点空。',
          'Hold the guide by your waist in your right hand. Turn the cover towards me a little and let the elbow float out.',
        ),
        l(
          '脸转回来，下巴轻轻收一点，眼睛看着镜头。咱们安安静静拍一张。',
          'Turn back and lower your chin a touch. Look into the lens. Let’s make this a quiet one.',
        ),
      ],
      framing: l(
        '在「找角度」选「现场光」。向左绕一点，腰高竖拍全身，眼睛接近中线。右侧保留红色弧线，检查展册、手肘和鞋底。',
        'In Frame, select Available. Arc left for a full-length vertical at waist height, eyes near centre. Keep the red curve on the right and check guide, elbow and shoes.',
      ),
      reason: l(
        '39 mm、f/5 留住展厅轮廓。展册贴在黑色长裤上可能只剩一道亮边，找一个能让封面、白马甲和手指都分明的角度。',
        'At 39 mm and f/5 the room keeps its form. Against dark trousers the guide can disappear. Find an angle that separates the cover, pale waistcoat and fingers.',
      ),
      encourage: l(
        '你刚才像是从展册里找到了眼前的作品。你看，封面的颜色也接上了。',
        'You looked as if you’d just found this sculpture in the guide. See how the colours echo each other?',
      ),
      correction: l(
        '手肘别用力，展册稍微转给我看看。对，我从这里拍。',
        'Relax your elbow and turn the guide towards me just a touch. Yes, I’ll take it from here.',
      ),
      quiz: {
        question: l('我要把展册贴在身前吗？', 'Should I press the guide against my body?'),
        reply: l(
          '放在腰边很顺手，你还能看到封面吧？',
          'It feels easy here by my waist. Can you see the cover?',
        ),
        step: 1,
        alternative: l(
          '把展册平贴在裤子前面，胳膊夹紧，封面别露出来。',
          'Press it flat against your trousers and tuck the arm in to hide the cover.',
        ),
        explain: l(
          '给展册一个明确的落点，手腕就能放松。略转封面，摄影师可以同时看见书角和手指。',
          'The waist gives the hand a place to rest. A small turn shows both the corner of the cover and her fingers.',
        ),
      },
    },
    {
      title: l('让红环框住她的脸', 'Frame her inside the red loop'),
      brief: l(
        '周岚留在原地，摄影师走出一个框中框。把脸放进红环的空心里，等她露出疑问的神情。',
        'Keep Zhou Lan where she is and move the camera to create a frame within the frame. Place her face inside the loop and catch a questioning look.',
      ),
      pose: {
        stance: 'weightR',
        body: -38,
        hands: 'elbow',
        face: -17,
        chin: -4,
        tilt: 4,
        gaze: 'lens',
        expression: 'curious',
      },
      view: {
        crop: 'waist',
        vertical: false,
        lens: 54,
        f: 4.5,
        bearing: -19,
        height: 1.71,
        eyeX: 0.5,
      },
      cues: [
        l(
          '你站在原地，肩往蓝画那边转一点，靠右脚站稳。我来换个位置。',
          'Stay there, angled towards the blue, weight on your right foot. I’ll move.',
        ),
        l(
          '左手从下面托住右手肘，右手落在马甲领口旁边，想想这件作品叫什么好呢？',
          'Support your right elbow with your left hand. Rest your right hand by the neckline of your vest. What would you call this piece?',
        ),
        l(
          '脸转向我，头轻轻偏一下。你猜从我这儿看，那个红圈跑哪儿去啦？',
          'Turn to me with a little tilt of your head. Guess where that red loop has landed from where I’m standing?',
        ),
      ],
      framing: l(
        '往左绕一大步，镜头略高于眼睛，横拍到腰。把脸留在中间，看红环从右边移过来。靠近时用小步微调，给发顶留一圈空隙。',
        'Arc left, a little above eye level, for a horizontal waist-up shot. Keep her centred. Watch the loop approach from the right, then take tiny steps until there’s space around her hair.',
      ),
      reason: l(
        '54 mm、f/4.5 让红环轮廓还在。摄影师横移会改变人与雕塑的重叠关系。原地只转变焦环，会把两者一起放大或缩小。',
        '54 mm at f/4.5 leaves the loop readable. Stepping sideways changes how the visitor overlaps the sculpture. Zooming from the same spot scales both together.',
      ),
      encourage: l(
        '答案来了！你看，你刚才歪着头看我的时候，红环正好把你框起来了。',
        'Here’s the answer! Look where the red loop was when you tilted your head.',
      ),
      correction: l(
        '你站得刚好。先让肩膀歇一下，我再往旁边走一小步，等我说好了再看过来。',
        'You’re in exactly the right spot. Rest your shoulders while I move a touch. Look back when I’m ready.',
      ),
      quiz: {
        question: l(
          '要把脸放在红圈里，我看不到背后，得往哪边挪？',
          'I can’t see the red ring behind me. Which way should I move?',
        ),
        reply: l('那我留在原地，等你找到位置。', 'I’ll stay here while you find your spot.'),
        step: 0,
        alternative: l(
          '你往蓝画那边慢慢挪，我也往旁边走，咱俩一起找找红环在哪儿。',
          'You edge towards the painting while I move sideways too. Let’s both keep moving until we find the loop.',
        ),
        explain: l(
          '两人同时移动很难复现刚才的位置。先让她舒服地站定，由摄影师调整前后景的重叠，再请她看过来。',
          'Moving both people makes alignment hard to repeat. Let her stand comfortably while you line up the background. Then invite the look.',
        ),
      },
    },
    {
      title: l('把蓝画变成底色', 'Turn the painting into colour'),
      brief: l(
        '从上一张的红环换到一抹蓝色。拍一张眼神落在镜头旁、嘴角带笑的面部特写。',
        'Trade the red loop for a brush of blue. Make a close portrait with a small smile and a glance just past the camera.',
      ),
      pose: {
        stance: 'easy',
        body: -17,
        hands: 'fold',
        face: 17,
        chin: -5,
        tilt: 6,
        gaze: 'left',
        expression: 'smile',
      },
      view: {
        crop: 'close',
        vertical: true,
        lens: 70,
        f: 2.8,
        bearing: 23,
        height: 1.6,
        eyeX: 0.56,
        light: 'reflector',
      },
      cues: [
        l(
          '两脚站舒服，肩膀还朝蓝画那边一点。这回我要靠近些拍脸，可以吗？',
          'Stand easily on both feet, shoulders still a little towards the blue. May I come closer for a portrait of your face?',
        ),
        l(
          '双手在身前轻轻叠着就行，肩膀跟着呼气慢慢放下来。',
          'Rest one hand on the other low in front. Let your shoulders settle as you breathe out.',
        ),
        l(
          '把脸带回来一点，目光落在我旁边举起的手上。想起刚才那个红圈了吗？',
          'Bring your face back a little. Let your eyes find my hand beside the camera. Remember that red loop?',
        ),
      ],
      framing: l(
        '在「找角度」选「逆光＋反光板」。向右绕，略高于眼睛竖拍特写。眼睛稍偏右，让蓝色笔触靠近发梢，给她一个靠镜头的视线落点。',
        'In Frame, select Backlight + fill. Arc right just above eye height for a vertical close-up. Put the eyes a little right, with the brushstroke beside her hair. Give her a point to look at near the lens.',
      ),
      reason: l(
        '70 mm、f/2.8 把蓝画化成一块底色。先看发梢与背景的分界，再比较加反光板前后的瞳孔和眼神光。',
        'At 70 mm and f/2.8, blue becomes a soft field of colour. Check where hair meets background, then compare the pupils and catchlights before and after adding fill.',
      ),
      encourage: l(
        '这点笑刚刚好。你看，刚才那整幅画，现在只剩一小抹蓝，衬着你的眼睛。',
        'That little smile was lovely. See how the whole painting has become a touch of blue beside your eyes?',
      ),
      correction: l(
        '脸的位置留着，我把手移近镜头一些。眼睛跟着我的手走就好。',
        'Keep your face there. I’ll bring my hand a bit closer to the lens. Just follow it with your eyes.',
      ),
      quiz: {
        question: l(
          '这张只拍脸的话，手还要摆吗？',
          'If it’s just my face in this one, does it matter what my hands do?',
        ),
        reply: l(
          '手有地方放，肩膀好像也跟着松下来了。',
          'Now my hands have somewhere to go, my shoulders feel easier too.',
        ),
        step: 1,
        alternative: l(
          '这一张只拍脸，手随便放。肩膀先绷住，保持刚才的位置。',
          'This is just your face, so the hands can go anywhere. Brace your shoulders to keep the position.',
        ),
        explain: l(
          '画外的手也牵动肩颈。给手一个能歇着的位置，再等她呼气，面部更容易松下来。',
          'Hands outside the frame still affect the neck and shoulders. Give them somewhere to rest and let her exhale to ease tension in the face.',
        ),
      },
    },
  ],
}
