import { local as l } from '../../i18n'
import { manual, max, min, place, range, set } from '../guide'
import type { Unit } from '../types'

export const motion: Unit = {
  id: 4,
  title: l('Tv 与运动瞬间', 'Shutter speed and timing'),
  description: l(
    '观察缆车窗框的拖影，练习转向时机，再到赛道与夜街选择快门速度和快门类型。',
    'Compare gondola windows, time a change of direction and choose shutter speed and type at the track and on night streets.',
  ),
  lessons: [
    {
      id: 28,
      scene: 'gondola',
      manual: manual.tv,
      title: l('定格雪山缆车', 'Freeze the alpine gondola'),
      task: l(
        '用 Tv 拍清横向经过的红色车厢。固定机位拍两次，放大比较窗框和钢索。',
        'Use Tv to freeze the passing red cabin. Keep the camera still for two passes and compare the window frame with the cable.',
      ),
      concept: l(
        '快门从 1/100 秒加快到 1/1000 秒，同速横穿的车厢在曝光期间只走原来十分之一的距离。',
        'Changing from 1/100 to 1/1000 sec. lets the cabin travel just one tenth as far during the exposure at the same speed.',
      ),
      steps: [
        l(
          '用长焦取约 155 mm，模式转盘拨 Tv。先用 1/100 秒，保持相机不动，等车厢接近画面中央拍一张。',
          'Zoom to about 155 mm and set Tv at 1/100 sec. Hold the camera still and release when the cabin nears centre.',
        ),
        l(
          '食指转快门旁的主拨盘，调到 1/1000 秒。下一趟先半按跟住车窗，在相同位置全按。',
          'Turn the Main dial beside the shutter to 1/1000 sec. On the next pass, half-press on the window and shoot at the same spot.',
        ),
        l(
          '放大对比两张的竖窗框。钢索清楚、窗框横向发虚时，说明拍到了车厢运动。',
          'Magnify the vertical window edges. A sharp cable with sideways blur on the window reveals movement of the cabin.',
        ),
      ],
      why: l(
        '在这处机位，车厢每秒横移约 3.5 米。用 155 mm 拍摄，快门加快后，1500 像素宽的照片中拖影会从约 4.8 像素减到约 0.5 像素。',
        'Here the cabin crosses at about 3.5 metres per second. At 155 mm the faster shutter shortens the trail from about 4.8 to 0.5 pixels in a 1500-pixel-wide image.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 100 },
      demo: { mode: 'Tv', shutterSeconds: 1 / 1000 },
      goals: [
        set('mode', 'Tv'),
        range('focalLengthMm', 145, 165),
        max('motion', 0.65),
        place(0.5, 0.5, 0.1),
      ],
    },
    {
      id: 29,
      scene: 'pendulum',
      manual: manual.tv,
      title: l('等摆球短暂停住', 'Catch the change of direction'),
      task: l(
        '限制在 1/100–1/160 秒内，等摆球转向时拍到不超过 2 像素的拖影。',
        'Stay between 1/100 and 1/160 sec. and catch the turn with no more than 2 px of motion.',
      ),
      concept: l(
        '每次转向前，摆球会先减速。预判低速瞬间，可以在同样的光线下用更长的曝光而保持动作清楚。',
        'The bob slows before it reverses. Anticipating that low-speed instant lets you use a longer exposure in the same light.',
      ),
      steps: [
        l(
          '转变焦环至约 50 mm。模式转盘留在 Tv，主拨盘放慢到 1/125 秒，让快门速度与上一张有意拉开。',
          'Zoom to about 50 mm. Leave the mode dial on Tv and turn the Main dial to 1/125 s, deliberately slower than your last shot.',
        ),
        l(
          '先观察左右两个最高点。在摆球开始减速时半按跟住，把注意力放在它即将转向的位置。',
          'Watch the two high points first. Half-press to track as the bob slows and keep your attention on the place it will reverse.',
        ),
        l(
          '在球刚要转向时拍，若拖影仍长就调整时机。',
          'Shoot as the bob is about to reverse. Refine your timing if the trail is still long.',
        ),
      ],
      why: l(
        '示范在右侧转折点附近曝光。同样的快门如果在最低点释放，会留下数倍于目标的拖影。',
        'The example catches the right-hand turn. The same exposure at the bottom would leave several times the allowed trail.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 1000 },
      demo: { mode: 'Tv', shutterSeconds: 1 / 125 },
      demoTime: 0.55,
      demoPoint: { x: 0.69, y: 0.45 },
      goals: [
        range('focalLengthMm', 45, 55),
        range('shutterSeconds', 1 / 160, 1 / 100),
        max('motion', 2),
      ],
    },
    {
      id: 30,
      scene: 'neon',
      manual: manual.tv,
      title: l('让轨迹看得见', 'Make motion visible'),
      task: l(
        '保持街边建筑清楚，给雨夜车灯留下 25–60 像素的轨迹。',
        'Keep the buildings steady and leave a 25–60 px trail on the passing headlights.',
      ),
      concept: l(
        '主体拖影沿运动方向延伸，机震则让静止背景也发虚。把背景当作对照能区分这两种模糊。',
        'Subject blur follows motion. Camera shake also affects the stationary background. Use the street architecture to tell the two apart.',
      ),
      steps: [
        l(
          '把相机固定在三脚架上。模式转盘选 Tv，转主拨盘到 1/30 秒，确认光圈仍能配合。',
          'Mount the camera on a tripod. Select Tv and use the Main dial for 1/30 s. Check that the aperture is still in range.',
        ),
        l(
          '保持机身不动，半按准备。看好车灯驶入画面的方向，车灯接近中央时全按。',
          'Hold the camera still and half-press. Watch for approaching headlights and release near the middle of the frame.',
        ),
        l(
          '拍完比较车灯拖影和楼房轮廓，调快或调慢一档再试。',
          'Compare the headlight trails with the outlines of buildings. Try one stop faster or slower.',
        ),
      ],
      why: l(
        '1/30 秒可留下约 42 像素的轨迹。曝光时间翻倍，车灯走过的距离也会翻倍。',
        'At 1/30 sec. the lights travel about 42 px. Double the exposure time and their trail doubles.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 500 },
      demo: { mode: 'Tv', tripod: true, shutterSeconds: 1 / 30 },
      goals: [set('tripod', true), range('motion', 25, 60)],
    },
    {
      id: 31,
      scene: 'race',
      manual: manual.tv,
      title: l('横穿赛道的赛车', 'Freeze a car crossing the frame'),
      task: l(
        '用 120–150 mm 和 Tv 把横向运动压在 2.5 像素以内。',
        'Use Tv at 120–150 mm to keep sideways motion within 2.5 px.',
      ),
      concept: l(
        '同一物体朝相机靠近和横向掠过，留下的轨迹不同。横穿画面时，像面位移往往更大，长焦还会把它放大。',
        'A car approaching the camera and one crossing it leave different trails. Sideways travel often gives more image-plane motion, which a long lens magnifies.',
      ),
      steps: [
        l(
          '在安全的固定看台上先用 100 mm 找赛道，再转变焦环到约 135 mm，预留车头前的空间。',
          'From a fixed spectator position, find the track at 100 mm and zoom in to about 135 mm. Leave room ahead of the car.',
        ),
        l(
          '转 Tv，用主拨盘设 1/2500 秒。按 M-Fn 切到 ISO 组，速控转盘选自动，给快速快门留出曝光余地。',
          'Select Tv and set 1/2500 s with the Main dial. Press M-Fn to reach ISO and choose Auto with the Quick Control dial so exposure can keep up.',
        ),
        l(
          '赛车入画就半按追踪。全按拍下，按回放和右上放大键，检查车身轮廓是否清楚。',
          'Half-press to track as the car enters. Press fully, then use playback and the upper-right magnifier to check the bodywork edges.',
        ),
      ],
      why: l(
        '在 22 米处横移约 18 米每秒的赛车，用 135 mm、1/2500 秒可把位移控制在约 1.9 像素。',
        'At 22 m, a car crossing at about 18 m/s moves roughly 1.9 px during a 1/2500 sec. exposure at 135 mm.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 500 },
      demo: { mode: 'Tv', shutterSeconds: 1 / 2500 },
      goals: [set('mode', 'Tv'), range('focalLengthMm', 120, 150), max('motion', 2.5)],
    },
    {
      id: 32,
      scene: 'race',
      manual: manual.tv,
      title: l('给赛车一点速度感', 'Keep a hint of speed'),
      task: l(
        '固定机位，让赛车留下 15–30 像素的短拖影，同时保持 ISO 不高于 200。',
        'Keep the viewpoint fixed and leave a 15–30 px trail on the car at ISO 200 or below.',
      ),
      concept: l(
        '速度感可以来自适量的模糊。快门变慢后，Tv 会缩小光圈或降低感光度，抵消多出来的光。',
        'Some blur can convey speed. When you lengthen the exposure in Tv, the camera can stop down or lower ISO to offset the extra light.',
      ),
      steps: [
        l(
          '站位和变焦环都不动，保持约 135 mm。找固定的赛道边线作参照，让它在曝光期间留在原位。',
          'Keep your position and leave the zoom near 135 mm. Use a fixed track marking as a reference and keep it in place during exposure.',
        ),
        l(
          '在 Tv 用食指转主拨盘，从 1/2500 秒放慢到约 1/200 秒。此时相同车速能拖出十多倍长的影子。',
          'In Tv turn the Main dial from 1/2500 s down to about 1/200 s. At the same speed the car now travels over ten times as far in each exposure.',
        ),
        l(
          '在车经过时拍，观察背景清楚而车身沿运动方向拉开的效果。',
          'Shoot during the pass and compare the steady background with the car’s stretched edges.',
        ),
      ],
      why: l(
        '同一机位下拖影增至约 23 像素。与上一课对照，可以按故事需要决定是读清车身，还是强调速度。',
        'From the same spot the trail grows to about 23 px. Compare the previous frame and decide whether detail or speed tells the better story.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 2500 },
      demo: { mode: 'Tv', shutterSeconds: 1 / 200 },
      goals: [range('focalLengthMm', 120, 150), range('motion', 15, 30), max('iso', 200)],
    },
    {
      id: 33,
      scene: 'neon',
      manual: manual.tv,
      title: l('夜街上的清晰车灯', 'Hold detail in moving headlights'),
      task: l(
        '用短曝光抓住夜街车灯，拖影控制在 3 像素以内，避免明显欠曝。',
        'Use a short exposure to hold the moving lights within 3 px without severe underexposure.',
      ),
      concept: l(
        '夜间快门很快时，镜头开到最大也未必够亮。Tv 下若可用光圈已到极限，就要让 ISO 参与调节。',
        'A fast shutter at night can exhaust the widest aperture. In Tv, ISO must then carry the remaining exposure demand.',
      ),
      steps: [
        l(
          '在 45 mm 用 Tv 的主拨盘设 1/500 秒，ISO 暂留 100。半按测光，观察 f/2.8 已经开到头仍欠曝。',
          'At 45 mm use the Main dial in Tv to set 1/500 s. Leave ISO at 100 for now. Half-press to see that even f/2.8 leaves the frame underexposed.',
        ),
        l(
          '松开快门，按快门旁的 M-Fn 找到 ISO，转速控转盘选 AUTO。再半按读出 ISO，观察光圈是否还在极限。',
          'Release the shutter. Press M-Fn beside it to find ISO and turn the Quick Control dial to Auto. Half-press again to read ISO and see whether the aperture is still at its limit.',
        ),
        l(
          '对准经过的车灯拍摄，比较拖影和暗部颗粒。',
          'Shoot the passing lights and compare their trail with grain in dark areas.',
        ),
      ],
      why: l(
        '在这个光线下，f/2.8、1/500 秒约需 ISO 12800。允许一些噪点可以保住移动中的形状。',
        'Here f/2.8 and 1/500 sec. need roughly ISO 12800. Accepting some grain can preserve the shape of a moving subject.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 500, iso: 100 },
      demo: { mode: 'Tv', shutterSeconds: 1 / 500, iso: 0 },
      goals: [set('iso', 0), range('focalLengthMm', 40, 50), max('motion', 3)],
    },
    {
      id: 34,
      scene: 'neon',
      manual: manual.tv,
      title: l('把车灯画成光带', 'Draw a ribbon of light'),
      task: l(
        '架起相机，让车灯留下 150–350 像素的轨迹，把感光度降回 ISO 400 以内。',
        'Mount the camera, leave a 150–350 px trail and bring ISO down to 400 or less.',
      ),
      concept: l(
        '发光物在曝光期间扫过传感器，会在不同位置留下亮度。让背景稳定，流动的车灯才有参照。',
        'A moving light contributes brightness at different points during an exposure. A steady background gives those trails a reference.',
      ),
      steps: [
        l(
          '先架稳机身，沿用上张的 Tv 和自动 ISO。主拨盘放慢到 1/5 秒附近，让灯在一次曝光里横走一段。',
          'Set up a tripod and keep Tv and Auto ISO from the last shot. Use the Main dial for about 1/5 s so the lamps can travel across the frame during one exposure.',
        ),
        l(
          '把镜头对准车灯将要经过的位置。半按跟焦时机身不跟车转，让路面和建筑保持静止。',
          'Aim where the headlights will pass. Half-press to track focus while keeping the body still so the road and buildings stay fixed.',
        ),
        l(
          '车灯进入画面中部时拍，查看光带与路面轮廓。',
          'Shoot as the lights reach mid-frame. Inspect the trails against the road edges.',
        ),
      ],
      why: l(
        '1/5 秒相对 1/500 秒多了近七档，足以让感光度显著回落。亮点轨迹的长度仍取决于速度和方向。',
        'One fifth of a second gives about 100 times the light of 1/500 sec., nearly seven stops. The trail still depends on speed and direction.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 500 },
      demo: { mode: 'Tv', shutterSeconds: 1 / 5, tripod: true },
      goals: [set('tripod', true), range('motion', 150, 350), max('iso', 400)],
    },
    {
      id: 35,
      scene: 'race',
      manual: manual.shutter,
      title: l('电子前帘的速度上限', 'Find the first-curtain limit'),
      task: l(
        '在电子前帘和 Tv 下，用最快的可选速度拍清横穿赛道的赛车。',
        'Use the fastest available speed in Tv with the electronic first-curtain shutter.',
      ),
      concept: l(
        'R8 的电子前帘由电子方式开始曝光，以机械后帘结束，最高 1/4000 秒。高速配大光圈时，真机的焦外形状有时会受影响。',
        'On the R8, electronic first-curtain starts exposure electronically and ends with a mechanical rear curtain. It reaches 1/4000 sec. Fast speeds at wide apertures can affect real out-of-focus highlights.',
      ),
      steps: [
        l(
          '转 Tv，按机背左上 MENU。主拨盘翻到红色拍摄 7，速控转盘选第 5 项「快门模式」，按 Q/SET 选电子前帘。',
          'Select Tv and press MENU at the upper left of the back. Use the Main dial for red Shooting 7, then the Quick Control dial for row 5, Shutter mode. Press Q/SET and choose Elec. 1st-curtain.',
        ),
        l(
          '半按退出菜单再松开。食指转主拨盘加快快门，看看读数是否停在 1/4000 秒。',
          'Half-press to exit, then release. Turn the Main dial towards shorter exposures. Does it stop at 1/4000 s?',
        ),
        l(
          '用自动 ISO 在赛车通过时拍摄，查看感光度的代价。',
          'Shoot the passing car with Auto ISO. Check the sensitivity cost.',
        ),
      ],
      why: l(
        '1/4000 秒的拖影极小。若题材用 1/1000 秒就够，减慢两档可把所需 ISO 降至约四分之一。',
        'At 1/4000 sec. motion is tiny. If 1/1000 sec. is adequate, slowing by two stops can cut the required ISO to about a quarter.',
      ),
      start: { mode: 'Tv', shutterMode: 'electronic', shutterSeconds: 1 / 1000 },
      demo: { mode: 'Tv', shutterMode: 'efcs', shutterSeconds: 1 / 4000 },
      goals: [set('mode', 'Tv'), set('shutterMode', 'efcs'), set('shutterSeconds', 1 / 4000)],
    },
    {
      id: 36,
      scene: 'race',
      manual: manual.specs,
      title: l('解锁 1/16000 秒', 'Reach 1/16000 sec.'),
      task: l(
        '选择电子快门与单拍，在 Tv 下使用 1/16000 秒捕捉赛车。',
        'Use electronic shutter and single shooting in Tv to catch the car at 1/16000 sec.',
      ),
      concept: l(
        'R8 需要电子快门，并在 Tv 或 M 等允许条件下才能选到这档。高速连拍+会限制最高速度。电子快门逐行读取，高速运动仍可能变形。',
        'This R8 setting requires electronic shutter and an eligible mode such as Tv or M. High-speed continuous + limits the top speed. Electronic readout can still distort rapid movement.',
      ),
      steps: [
        l(
          '模式转盘选 Tv。按 MENU → 红色拍摄 7 → 快门模式，选「电子」并用 Q/SET 确认。',
          'Set the mode dial to Tv. Go to MENU → red Shooting 7 → Shutter mode, select Electronic and confirm with Q/SET.',
        ),
        l(
          '半按返回后松开。按 Q/SET 把驱动从高速连拍+ 改成单拍。回到取景，转主拨盘越过 1/8000 秒到 1/16000 秒。',
          'Half-press and release. Use Q/SET to change Drive from High-speed continuous + to single shooting. Return to the shooting view and turn the Main dial past 1/8000 s to 1/16000 s.',
        ),
        l(
          '开启自动 ISO，拍车身并比较第 31 课的亮度和噪点。',
          'Enable Auto ISO, photograph the car and compare brightness and grain with lesson 31.',
        ),
      ],
      why: l(
        '这是边界实验。普通赛道照片往往无需这么短的曝光，拍前应权衡 ISO、画质与读取变形。',
        'This is a limit test. Most track photos need less speed. Weigh the ISO penalty and readout distortion before using the maximum.',
      ),
      start: { mode: 'Tv', shutterMode: 'efcs', shutterSeconds: 1 / 4000, drive: 'highPlus' },
      demo: { mode: 'Tv', shutterMode: 'electronic', drive: 'single', shutterSeconds: 1 / 16000 },
      goals: [
        set('mode', 'Tv'),
        set('shutterMode', 'electronic'),
        set('drive', 'single'),
        set('shutterSeconds', 1 / 16000),
        min('focalLengthMm', 100),
      ],
    },
  ],
}
