import { local as l } from '../../i18n'
import type { Story } from '../types'

export const bookAisle: Story = {
  welcome: l(
    '陆遥，咱们从你常逛的那排书开始吧。你慢慢找，我会跟你说我在哪边。有人经过就先把通道让出来。',
    'Lu Yao, shall we start at a shelf you like? Take your time browsing. I’ll tell you where I am and we’ll leave the aisle clear for anyone walking through.',
  ),
  close: l(
    '谢谢你领我逛这一排。从远处看书店，到靠近一点看你的眼睛，哪张最像平时来这里的你？',
    'Thanks for showing me this shelf. From the wide view down the aisle to that last close-up, which feels most like an ordinary visit here?',
  ),
  looks: [
    {
      title: l('把书架当作第二道边框', 'A frame within the frame'),
      brief: l(
        '横拍陆遥和书架。让左侧立柱露出一小段，肩膀与架子之间留条缝，给书店的纵深留位置。',
        'Frame Lu Yao horizontally with a strip of shelving at the left. Keep a gap between her shoulder and the upright so the aisle can lead into the frame.',
      ),
      pose: {
        stance: 'weightL',
        body: -34,
        hands: 'back',
        face: -24,
        chin: -3,
        tilt: 4,
        gaze: 'left',
        expression: 'calm',
      },
      view: {
        crop: 'waist',
        vertical: false,
        lens: 50,
        f: 4,
        bearing: 6,
        height: 1.42,
        eyeX: 0.59,
      },
      cues: [
        l(
          '左脚站稳，肩膀朝书架侧过去一点，离架子还有空儿吗？',
          'Settle on your left foot with your shoulders turned towards the shelves. Is there a little space beside you?',
        ),
        l(
          '手先放在身后歇一会儿，就像还在犹豫要读哪一本。',
          'Rest your hands behind you, as if you’re still deciding what to read.',
        ),
        l(
          '你看看我指着的这一排，哪个书脊的颜色最先吸引你？',
          'Look along the row I’m pointing at. Which colour catches your eye first?',
        ),
      ],
      framing: l(
        '站在右侧，镜头略低于眼睛。50 mm 横拍到腰，把人放在中线偏右。先看左边立柱的宽度，再看肩膀前面那道缝。',
        'Move right with the lens just below eye level. Frame horizontally to the waist at 50 mm, just right of centre. Check the width of the left upright and the strip of space beside her shoulder.',
      ),
      reason: l(
        '在 f/4 下先看书架能否辨认，再小幅左右移动。前面的立柱移动得比远处书架快，利用这个视差，让竖线避开脸。',
        'At f/4, check that you can still read the shelving. Take a small step sideways. The foreground upright shifts faster than the distant shelves, so you can move the line clear of her face.',
      ),
      encourage: l(
        '你正好看向那排书，照片里也能跟着你的目光往里逛。',
        'Your gaze leads us to that shelf. It feels like browsing the aisle with you.',
      ),
      correction: l(
        '你站在这儿就好，我往旁边挪一小步，把那根木条从你肩边移开。',
        'Stay where you are. I’ll take a small step to bring the wood clear of your shoulder.',
      ),
      quiz: {
        question: l('我应该贴着书架站吗？', 'Should I lean right against the bookcase?'),
        reply: l(
          '这里正好能站稳，也看得清这一排。',
          'I feel steady here and I can see the whole row.',
        ),
        step: 0,
        alternative: l(
          '尽量往书架上靠，让肩膀贴紧木板，头也往那边偏。',
          'Press your shoulder against the wood and lean your head towards it.',
        ),
        explain: l(
          '紧贴立柱会挤掉肩膀旁边的空隙。先把人站舒服，再由摄影师左右移动寻找边框。',
          'Pressing against the upright closes the gap at the shoulder. Find a comfortable place for her first, then move sideways to frame it.',
        ),
      },
    },
    {
      title: l('坐下来读封底', 'A pause to read the back cover'),
      brief: l(
        '让陆遥坐下端详手中书。整把椅子和鞋尖都要留在竖幅里，用书架的竖线检验机位高低。',
        'Seat Lu Yao with a book to study. Include the chair and shoes in a vertical frame and use the upright shelves to judge camera height.',
      ),
      pose: {
        stance: 'chair',
        body: -18,
        hands: 'hold',
        face: -28,
        chin: -6,
        tilt: -4,
        gaze: 'down',
        expression: 'curious',
      },
      view: {
        crop: 'full',
        vertical: true,
        lens: 45,
        f: 4.5,
        bearing: 9,
        height: 0.94,
        eyeX: 0.58,
        light: 'reflector',
      },
      cues: [
        l(
          '坐在书架旁边，脚踩在地板上，身体往书架那头侧一点。椅子坐得舒服吗？',
          'Sit beside the shelves, feet on the floor. Angle a little towards the books. Is the chair comfortable?',
        ),
        l(
          '右手拿住书的下半边，封面对着我，左手在膝盖上歇着。',
          'Support the lower part of the book with your right hand, cover facing me. Rest your left hand on your knee.',
        ),
        l(
          '眼睛往封底上落一点。第一行写的是什么？咱们先读到这里。',
          'Lower your eyes to the back cover. What’s on the first line? Let’s stop there for a moment.',
        ),
      ],
      framing: l(
        '在「找角度」选「逆光＋反光板」。向右绕，坐姿胸口高，45 mm 竖拍完整坐姿。眼睛稍偏右，留住书架、封面下沿和鞋底。',
        'In Frame, select Backlight + fill. Move right at seated chest height. Use 45 mm for a full vertical, eyes slightly right. Keep the shelves, lower edge of the cover and soles in view.',
      ),
      reason: l(
        'f/4.5 保留书脊的色块。先看反光板补到低头的脸上没有，再检查书架是否向内倾斜。改变机位高度比大幅俯仰更容易保留竖线。',
        'At f/4.5, keep blocks of colour on the spines. Check the fill on her lowered face, then see whether the shelves lean inwards. Change camera height to avoid a steep tilt.',
      ),
      encourage: l(
        '你刚才像是读到特别有意思的一句。这张也拍到了你最喜欢的那一排书。',
        'It looks as if you’ve just read a line you love. We kept your favourite shelf too.',
      ),
      correction: l(
        '手臂累了就把书放在腿上歇歇。我换个高度，再请你拿一下。',
        'Rest the book on your lap for a moment. I’ll adjust the camera before we try another.',
      ),
      quiz: {
        question: l(
          '封面朝哪边？要用两只手捧着吗？',
          'Which way should the cover face? Should I use both hands?',
        ),
        reply: l(
          '右手托住下面就行，我也能看看封底。',
          'I can hold the lower part and still read the back.',
        ),
        step: 1,
        alternative: l(
          '把书举到眼睛前面，两只手抓住书的上沿，把脸藏在后面。',
          'Raise the book to eye level and grip its top edge with both hands, hiding your face behind it.',
        ),
        explain: l(
          '书的下半部给手一个明确的落点。把视线给封底，摄影师既能看到封面，也能看到她在读什么的神情。',
          'The lower half gives the hand a clear resting point. Looking at the back cover lets the camera see both the front and her response.',
        ),
      },
    },
    {
      title: l('从书架旁探出笑意', 'A smile beside the shelves'),
      brief: l(
        '换上 RF85mm 拍一张 f/2 横幅胸像。让书架留在一旁，抓住陆遥从书页的世界回到镜头前的笑。',
        'Mount the RF85mm for a horizontal bust portrait at f/2. With the shelves to one side, catch Lu Yao returning from her thoughts with a smile.',
      ),
      pose: {
        stance: 'weightR',
        body: -38,
        hands: 'hairR',
        face: -9,
        chin: -4,
        tilt: 9,
        gaze: 'lens',
        expression: 'laugh',
      },
      view: {
        crop: 'bust',
        vertical: false,
        lens: 85,
        f: 2,
        bearing: 7,
        height: 1.57,
        eyeX: 0.61,
      },
      cues: [
        l(
          '右脚多站实一点，肩膀朝书架，身子留在过道里。',
          'Shift onto your right foot with your shoulders towards the shelf and your body in the aisle.',
        ),
        l(
          '用右手把耳边的头发轻轻捋一下，像刚发现旁边有人。',
          'Brush back the hair by your right ear as if you’ve just noticed someone nearby.',
        ),
        l(
          '陆遥，往我这儿探一眼，要是把咱们刚才迷路的经过写成书，会叫什么？',
          'Lu Yao, peek over here. If you wrote a book about us getting lost just now, what would you call it?',
        ),
      ],
      framing: l(
        '选 RF85mm 和 f/2，机距约 2.9 m，略往右站到眼睛高。横拍胸像，眼睛偏右，右肘和书架中间留一线背景。半按，确认对焦框在眼睛上，书架边缘和手指都避开眼尾。',
        'Select the RF85mm at f/2. Move slightly right at eye height, about 2.9 m away. Frame horizontally to the chest, eyes right of centre. Keep a gap between her right elbow and the shelf. Half-press to check eye focus, clear of shelving and fingers.',
      ),
      reason: l(
        '长焦近景里轻微的歪头已经很明显。f/2 能把远处书脊化成色带，紧挨脸的立柱仍可能很清楚。用脚步分开它们，再等笑意出现。',
        'A slight tilt reads clearly in this tight view. At f/2 distant spines soften into coloured bands, but a nearby upright may stay sharp. Move to separate it from her face, then wait for the smile.',
      ),
      encourage: l(
        '书名我记住了！你想到答案的那一下也正好拍下来了。',
        'I’ll remember that title! We caught the instant you thought of it too.',
      ),
      correction: l(
        '不必一直探着头，先歇一下。等我叫你的时候看过来，我会在这里。',
        'You don’t need to hold that tilt. Take a moment and glance over when I call. I’ll be right here.',
      ),
      quiz: {
        question: l(
          '我平时在书店都不说话，怎么突然要对着镜头笑呀？',
          'I’m usually quiet in a bookshop. How am I supposed to laugh into a lens?',
        ),
        reply: l(
          '就叫《走错三次的摄影师》，怎么样？',
          'How about The Photographer Who Took Three Wrong Turns?',
        ),
        step: 2,
        alternative: l(
          '看我，眼睛睁大，嘴角再高一点，一直笑到听见快门。',
          'Look at me, open your eyes wide and lift the corners of your mouth. Keep smiling until you hear the shutter.',
        ),
        explain: l(
          '给她一个你们都经历过的情境，会唤起具体的反应。先合焦，留心她想到书名时眼角的变化。',
          'A shared experience invites a personal response. Focus first and watch the corners of her eyes as the title comes to mind.',
        ),
      },
    },
    {
      title: l('书沿上方的眼睛', 'The eyes above the book'),
      brief: l(
        '站着拿书，换 RF85mm、f/2.8 竖拍胸像。让封面和眼睛分出前后次序，近眼要清楚，书沿避开嘴角。',
        'With her standing and holding a book, use the RF85mm at f/2.8 for a vertical bust portrait. Separate cover from eyes, keeping the nearer eye sharp and the book below the lips.',
      ),
      pose: {
        stance: 'easy',
        body: 18,
        hands: 'hold',
        face: -13,
        chin: -6,
        tilt: -5,
        gaze: 'down',
        expression: 'calm',
      },
      view: {
        crop: 'bust',
        vertical: true,
        lens: 85,
        f: 2.8,
        bearing: 6,
        height: 1.55,
        eyeX: 0.56,
      },
      cues: [
        l(
          '两脚站舒服，身子稍稍朝过道，脸待会儿再转回来。',
          'Stand easily with your shoulders angled towards the aisle. We’ll turn your face back in a moment.',
        ),
        l(
          '右手拿着刚才那本书，封面给我看，书的上沿停在下巴下面就好。',
          'Hold that book in your right hand with the cover towards me. Let the top edge sit below your chin.',
        ),
        l(
          '脸稍微朝窗户，眼睛看看封底第一行。读到想停的地方就停一下。',
          'Turn your face a little towards the window. Look at the first line on the back and pause wherever you like.',
        ),
      ],
      framing: l(
        '在「找角度」选「现场光」。换 RF85mm 和 f/2.8。机距约 1.9 m，略往右站，眼高竖拍胸像。眼睛略偏右，书沿和嘴角之间留一点空。',
        'In Frame, select Available. Use the RF85mm at f/2.8. Move slightly right to about 1.9 m. Frame a vertical bust portrait at eye height, eyes a little right, with space between book and lips.',
      ),
      reason: l(
        '比上节靠近后，景深变浅。距相机更近的是封面，半按确认对焦框落在近眼。再用同一机位拍一张 f/2，比较书名和睫毛的清晰度。',
        'Moving closer than in the previous portrait narrows depth of field. The cover is nearer, so half-press to confirm focus on the near eye. Repeat at f/2 from the same position to compare title and lashes.',
      ),
      encourage: l(
        '刚才笑完安静下来的样子，我也很喜欢。你看，眼睫毛上还有窗边的光。',
        'I like that quiet moment after your laugh. Look at the window light along your lashes.',
      ),
      correction: l(
        '我稍微降低镜头，书往下一点。眼睛还看着封底就好。',
        'I’ll lower the camera a little. Let the book drop a touch and keep looking at the back cover.',
      ),
      quiz: {
        question: l(
          '我低着头看书时，还能看到眼睛吗？',
          'Will my eyes still show if I look down at the books?',
        ),
        reply: l(
          '抬一点脸，眼睛还看得见这行字。',
          'With my face a little higher, I can still see that line.',
        ),
        step: 2,
        alternative: l(
          '把头低下去，书举到眼睛前，紧贴着书看最下面一行。',
          'Bow your head, lift the book to your eyes and lean in to read the very last line.',
        ),
        explain: l(
          '额头和书沿都可能遮住眼睛。让书稍低、脸略抬，再用目光找到第一行，眼睛仍能接到窗光。',
          'Both brow and book can shade the eyes. Keep the book low, the face slightly lifted and the eyes on the first line so window light reaches them.',
        ),
      },
    },
  ],
}
