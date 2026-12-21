import { local as l } from '../../i18n'
import { manual, max, min, place, range, set } from '../guide'
import type { Unit } from '../types'

export const wildlife: Unit = {
  id: 13,
  title: l('林径追狐', 'Follow the fox'),
  description: l(
    '同一只赤狐会迎面跑来、横穿弯道，再背向远去。先看路线，再分别练合焦时机与连续追焦。',
    'Watch the fox approach, cross the bends and run away. Learn the route before testing focus timing and continuous tracking.',
  ),
  lessons: [
    {
      id: 114,
      scene: 'wildlife',
      manual: manual.tv,
      title: l('先找到远处的弯道', 'Find the far bend first'),
      task: l(
        '用 100–160 mm 从原机位观察，在赤狐距你约 17–19 米、横穿远处弯道时拍下环境照。',
        'From the initial viewpoint use 100–160 mm for a habitat picture. Catch the fox crossing the far bend at about 17–19 m.',
      ),
      concept: l(
        '在长焦端追丢目标，先缩短焦距。赤狐沿同一条路线往返，你可以先观察一圈，记住它在哪儿转弯。',
        'If you lose a subject at long zoom, zoom out. This fox repeats its route. Watch one circuit and note where it turns.',
      ),
      steps: [
        l(
          '保持原机位。左手托住 RF100–400mm，把变焦环从 300 mm 退到约 135 mm，给赤狐前后留出跑道。',
          'Keep your position. Cradle the RF100–400mm in your left hand and zoom out from 300 to about 135 mm. Leave some trail ahead of and behind the fox.',
        ),
        l(
          '先不拍，观察一圈。看它背向跑远，在林间找一棵树或一块亮地，记住它在哪儿转成侧面。',
          'Watch a lap before shooting. Follow the fox as it runs away and pick a tree or patch of light to mark where it turns broadside.',
        ),
        l(
          'Tv 用主拨盘设 1/1000 秒。半按跟到远弯，等它横穿时全按。拍后看画面有没有交代它从哪里来。',
          'In Tv use the Main dial for 1/1000 s. Half-press to follow the far bend and press fully as the fox crosses. Does the picture show where it came from?',
        ),
      ],
      why: l(
        '示范在约 18 米、135 mm 拍摄，保留了奔跑路线。实地观察动物时应保持距离，等它进入合适位置。',
        'At about 18 m, 135 mm includes the path as well as the fox. In the field, keep your distance and let wildlife enter the composition.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 1000, focalLengthMm: 300 },
      demo: { mode: 'Tv', shutterSeconds: 1 / 1000, focalLengthMm: 135 },
      demoTime: 7.125,
      goals: [
        range('focalLengthMm', 100, 160),
        range('distance', 17, 19),
        { type: 'travel', direction: 'across' },
      ],
    },
    {
      id: 115,
      scene: 'wildlife',
      manual: manual.af,
      title: l('单次合焦能保持多久', 'How long does a focus lock last?'),
      task: l(
        '在赤狐迎面接近到 11–13 米时，用单次自动对焦拍摄，让对焦距离和主体距离相差不超过 0.2 米。',
        'Use One-Shot AF as the fox approaches at 11–13 m. Keep focus within 0.2 m of the subject.',
      ),
      concept: l(
        '单次自动对焦锁定的是一个距离。即使画面里仍是同一只赤狐，它也可能在你按住半程时跑出原来的清晰范围。',
        'One-Shot locks a distance. During a held half-press the same fox can leave the original plane of sharp focus.',
      ),
      steps: [
        l(
          '按机背 Q/SET，选「自动对焦操作」，主拨盘改为单次。先试半按合焦后等半秒再全按，回放看焦点落在赤狐身后多远。',
          'Press rear Q/SET, choose AF operation and use the Main dial for One-Shot. Half-press to focus and deliberately wait half a second before shooting. Look for sharp detail behind the fox.',
        ),
        l(
          '松开快门让相机解除锁焦。它下一次迎面跑到约 12 米时，重新把小框对准头部再半按。',
          'Release the shutter to clear focus lock. Next time the fox approaches about 12 m, aim the frame at its head and half-press again.',
        ),
        l(
          '这次一合焦就全按，尽量缩短两段行程间的停顿。放大比较两次拍到的眼睛和地面。',
          'This time press fully as soon as focus is acquired. Minimise the pause between the two stages. Magnify both shots to compare the eyes and ground.',
        ),
      ],
      why: l(
        '赤狐迎面每秒接近约 2.9 米，十分之一秒就能跑近约 29 厘米。示范在通过中央时才合焦，刻意缩短锁焦等待时间。',
        'The approach is about 2.9 m/s, nearly 29 cm in a tenth of a second. The example acquires focus at the centre crossing, minimizing the delay after lock.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 1600, af: 'servo' },
      demo: { mode: 'Tv', shutterSeconds: 1 / 1600, af: 'oneShot' },
      demoTime: 0,
      goals: [
        set('af', 'oneShot'),
        { type: 'travel', direction: 'toward' },
        range('distance', 11, 13),
        max('focusError', 0.2),
        min('focalLengthMm', 260),
      ],
    },
    {
      id: 116,
      scene: 'wildlife',
      manual: manual.af,
      title: l('伺服跟到十米处', 'Track the approach to ten metres'),
      task: l(
        '换成伺服，保持 260 mm 以上焦距，在赤狐从远处跑近到 9.5–11 米时合焦拍摄。',
        'Switch to Servo at 260 mm or longer. Keep the approaching fox in focus when it reaches 9.5–11 m.',
      ),
      concept: l(
        '保持半按期间，伺服持续更新对焦距离。再次拍同一段路线，可以把焦距、快门保持不变，只比较两种对焦操作。',
        'Servo updates the focus distance throughout a half-press. Repeat the same pass with identical speed and zoom to isolate AF behaviour.',
      ),
      steps: [
        l(
          '保留 Tv、1/1600 秒、约 300 mm。按十字键中央 Q/SET，将自动对焦操作改为伺服，区域选整个区域。',
          'Keep Tv, 1/1600 s and about 300 mm. Press Q/SET in the middle of the cross keys. Set AF operation to Servo and AF area to Whole area.',
        ),
        l(
          '赤狐刚入画就半按快门，持续把蓝框留在头部，观察它逐渐变大。保持半按，不要反复松手。',
          'Half-press as the fox enters and keep the blue frame on the head as it grows larger. Maintain pressure rather than repeatedly lifting your finger.',
        ),
        l(
          '它过中央后继续朝你跑时，再等一小段才全按。回放看比上节更近的头部是否清楚。',
          'Let it pass the centre and run a little closer before pressing fully. Check in playback whether the now closer head looks sharp.',
        ),
      ],
      why: l(
        '示范拍在约 10.7 米。若仍锁在 12 米，长焦下的眼睛已经离开清晰区。先检查距离误差，再决定需不需要加快快门。',
        'The example is near 10.7 m. A focus lock left at 12 m would now miss the eye. Check the distance error before raising shutter speed.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 1600, af: 'oneShot' },
      demo: { mode: 'Tv', shutterSeconds: 1 / 1600, af: 'servo', afArea: 'whole' },
      demoTime: 0.45,
      goals: [
        set('af', 'servo'),
        { type: 'travel', direction: 'toward' },
        range('distance', 9.5, 11),
        min('focalLengthMm', 260),
        max('focusError', 0.2),
      ],
    },
    {
      id: 117,
      scene: 'wildlife',
      manual: manual.drive,
      title: l('转身以后继续跟', 'Keep tracking after the turn'),
      task: l(
        '在赤狐背向跑远、距离增至 12.5–15 米时，用伺服和低速连拍记录跑姿。',
        'As the fox runs away through 12.5–15 m, use Servo with low-speed drive to capture its stride.',
      ),
      concept: l(
        '同一地点会出现方向相反的两次经过。背向时眼睛可能被身体挡住，观察追踪框是否还跟在目标上。',
        'The fox crosses the same ground in two directions. Its eyes may disappear from view on the retreat. Watch whether the frame stays on the subject.',
      ),
      steps: [
        l(
          '先变到 220 mm 左右。按快门旁 M-Fn 到驱动／自动对焦组，食指主拨盘选低速连拍，拇指速控转盘选伺服。',
          'Zoom to about 220 mm. Use M-Fn by the shutter to reach the drive and AF pair. Set low-speed continuous with the Main dial and Servo with the Quick Control dial.',
        ),
        l(
          '等赤狐绕近弯后露出背部。看它在画面里逐渐变小，眼睛被挡住时把对焦框留在身体上。',
          'Wait for a rear view after the near bend. Check that the fox is shrinking in the frame. Keep the AF frame on its body when the eyes are hidden.',
        ),
        l(
          '保持半按追踪，进入目标距离后短按一串，检查背部轮廓。',
          'Track on a half-press and make a short burst at the target distance. Inspect the back outline.',
        ),
      ],
      why: l(
        '低速连拍便于分辨相邻姿态。实拍时如果识别框消失，可用扩展区域先咬住身体轮廓，等头部重新可见。',
        'Low-speed bursts make stride changes easier to compare. If detection drops on the real camera, use an expanded area on the body until the head is visible again.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 1250, af: 'servo', drive: 'single' },
      demo: { mode: 'Tv', shutterSeconds: 1 / 1250, af: 'servo', drive: 'low', focalLengthMm: 220 },
      demoTime: 5.2,
      goals: [
        set('af', 'servo'),
        set('drive', 'low'),
        { type: 'travel', direction: 'away' },
        range('distance', 12.5, 15),
        max('focusError', 0.25),
      ],
    },
    {
      id: 118,
      scene: 'wildlife',
      manual: manual.area,
      title: l('近眼与前方留白', 'A sharp eye and room ahead'),
      task: l(
        '在 350–400 mm 指定动物和自动眼睛检测，赤狐迎面跑来时让近眼靠近左上三分交点。',
        'At 350–400 mm choose Animals and automatic eye detection. Place the nearer eye near the upper-left third as the fox approaches.',
      ),
      concept: l(
        '这里用赤狐模拟动物眼睛追踪。R8 指南列出狗、猫、鸟、马，实拍狐狸不保证识别成功。要看框的位置，必要时手选对焦点。',
        'This simulation tracks a fox eye. The R8 guide lists dogs, cats, birds and horses. A real fox may go undetected. Check the frame and select a point if needed.',
      ),
      steps: [
        l(
          '从 180 mm 找到赤狐。按机背 MENU → AF 1，选伺服、动物和自动眼睛检测，确认后退回拍摄菜单。',
          'Find the fox at 180 mm. In rear MENU → AF 1 choose Servo, Animals and automatic eye detection. Confirm and return to the shooting menu.',
        ),
        l(
          '到红色拍摄 9 → 拍摄信息显示 → 显示网格线，选 3×3。半按返回，左手转变焦环至 350–400 mm。',
          'Open red Shooting 9 → Shooting info. disp. → Grid display and select 3×3. Half-press to return and zoom to 350–400 mm with your left hand.',
        ),
        l(
          '它从左后方跑来时半按跟住头部，等近眼接近左上交点再全按。检查右侧是否留够奔跑空间。',
          'As it runs in from the far left, half-press to follow the head. Press fully as the near eye reaches the upper-left crossing. Check for running room on the right.',
        ),
      ],
      why: l(
        '380 mm 下在眼睛前方留出空间，可以保留动势。若只想要一个紧凑的头部特写，先确认耳尖和鼻尖有没有被边缘切掉。',
        'At 380 mm, space ahead of the eye keeps a sense of movement. Before tightening further, check the ears and muzzle against the frame edges.',
      ),
      start: {
        mode: 'Tv',
        shutterSeconds: 1 / 1600,
        af: 'servo',
        subject: 'auto',
        eye: 'off',
        focalLengthMm: 180,
      },
      demo: {
        mode: 'Tv',
        shutterSeconds: 1 / 1600,
        af: 'servo',
        subject: 'animals',
        eye: 'auto',
        focalLengthMm: 380,
      },
      demoTime: 9.3,
      goals: [
        set('subject', 'animals'),
        set('eye', 'auto'),
        range('focalLengthMm', 350, 400),
        { type: 'travel', direction: 'toward' },
        place(0.37, 0.38, 0.105),
      ],
    },
    {
      id: 119,
      scene: 'wildlife',
      manual: manual.tv,
      title: l('近弯快速横穿', 'A fast crossing at the near bend'),
      task: l(
        '在 5–6.5 米近弯用 100–125 mm 抓拍横穿的赤狐，让头部位移控制在 2 像素以内。',
        'At the near bend, 5–6.5 m away, use 100–125 mm and hold head travel within 2 px during the crossing.',
      ),
      concept: l(
        '同一跑速下，距离越近，横穿画面的速度越快。提前退到长焦镜头短端，给完整身体和尾巴预留位置。',
        'At the same running speed a closer subject sweeps across the frame faster. Zoom out early to make room for both body and tail.',
      ),
      steps: [
        l(
          '留在原机位，不要靠近动物。把 RF100–400mm 的变焦环提前转回 100 mm 附近，让近弯完整入画。',
          'Stay where you are and keep your distance from the animal. Turn the RF100–400mm back to about 100 mm before the near bend fills the frame.',
        ),
        l(
          '模式转盘选 Tv。主拨盘调至 1/1600 秒或更快，保持自动 ISO。按 Q/SET 核对伺服和动物检测。',
          'Choose Tv on the mode dial and set 1/1600 s or faster on the Main dial. Keep Auto ISO. Press Q/SET to check Servo and animal detection.',
        ),
        l(
          '等它从右向左经过近弯，眼睛靠近左侧三分线时拍摄。',
          'Wait for the right-to-left crossing at the near bend. Release near the left third.',
        ),
      ],
      why: l(
        '示范用 100 mm、1/2000 秒留出四肢活动空间。快门速度决定曝光持续多久。实拍还有从按下到开始曝光的时滞，可先半按追踪，略早释放快门，再根据成片位置调整。',
        'The example uses 100 mm and 1/2000 sec. for room around the legs. Shutter speed sets exposure duration. On a real camera, allow for the delay before exposure starts. Track on a half-press, shoot a little early and refine timing from the result.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 250, focalLengthMm: 300 },
      demo: {
        mode: 'Tv',
        shutterSeconds: 1 / 2000,
        focalLengthMm: 100,
        subject: 'animals',
        af: 'servo',
      },
      demoTime: 2.49,
      goals: [
        range('focalLengthMm', 100, 125),
        { type: 'travel', direction: 'across' },
        range('distance', 5, 6.5),
        max('motion', 2),
        place(0.34, 0.45, 0.13),
      ],
    },
    {
      id: 120,
      scene: 'wildlife',
      manual: manual.mf,
      title: l('守住一个焦点等它经过', 'Pre-focus and wait for the pass'),
      task: l(
        '用 MF 和 300–370 mm 在远弯预对焦。赤狐横穿 17–19 米范围时拍摄，对焦距离误差控制在 0.3 米内，拖影不超过 1.6 像素。',
        'Pre-focus in MF at 300–370 mm. Catch the far crossing at 17–19 m with focus within 0.3 m and motion within 1.6 px.',
      ),
      concept: l(
        '固定路线上的动物会重复经过相近位置。先把焦点留在预计经过的地方，按快门的时机就决定了它能否落在清晰区。',
        'A recurring route can bring the subject through the same point repeatedly. Set focus on that crossing first. Release timing now determines whether the animal falls within the sharp zone.',
      ),
      steps: [
        l(
          '先定好约 350 mm 的构图。找远弯约 18.3 米处的草或石块。将 RF100–400mm 镜身的 AF/MF 开关拨到 MF。',
          'Frame at about 350 mm first. Find grass or a rock on the far bend around 18.3 m away. Slide the AF/MF switch on the RF100–400mm to MF.',
        ),
        l(
          '放大取景，转镜头对焦环把参照物调清楚。恢复全画面，Tv 用主拨盘设约 1/2000 秒，固定机位。',
          'Magnify the view and turn the focus ring to sharpen the reference. Return to the whole view. In Tv use the Main dial for about 1/2000 s and hold that position.',
        ),
        l(
          '等赤狐沿远弯从右向左、头部接近左三分线时全按。回放比较毛发和脚下草叶，分辨失焦与横向拖影。',
          'When the fox crosses the far bend from right to left, shoot as the head nears the left third. Compare fur with the ground beneath it to separate missed focus from sideways blur.',
        ),
      ],
      why: l(
        '示范提前对好 18.3 米。近弯也会横穿同一区域，但距离相差十多米。最后切回伺服重拍一次，比较哪种方式更适合这条路线。',
        'The example pre-focuses at 18.3 m. The near turn crosses the same area over ten metres closer. Repeat in Servo and decide which method suits this route.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 500, af: 'servo' },
      demo: {
        mode: 'Tv',
        shutterSeconds: 1 / 2000,
        af: 'mf',
        focusDistanceM: 18.3,
        focalLengthMm: 350,
      },
      demoTime: 7.22,
      goals: [
        set('af', 'mf'),
        range('focalLengthMm', 300, 370),
        { type: 'travel', direction: 'across' },
        range('distance', 17, 19),
        max('focusError', 0.3),
        max('motion', 1.6),
        place(0.35, 0.45, 0.11),
      ],
    },
  ],
}
