import { local as l } from '../../i18n'
import { manual, max, min, place, set } from '../guide'
import type { Unit } from '../types'

export const autofocus: Unit = {
  id: 7,
  title: l('对焦与驱动', 'Focus and drive'),
  description: l(
    '根据主体选择追踪对象、对焦面积和拍摄节奏，学会识别失焦与运动模糊。',
    'Pick a subject, focus area and cadence. Separate missed focus from motion blur.',
  ),
  lessons: [
    {
      id: 55,
      scene: 'flower',
      manual: manual.area,
      title: l('对焦点再缩小一点', 'A smaller focus point'),
      task: l(
        '用单次自动对焦和定点自动对焦，避开花瓣，选择花蕊。',
        'Use One-Shot with Spot AF to select the flower centre instead of the petals.',
      ),
      concept: l(
        '定点自动对焦覆盖范围比单点更小，适合隔着细小前景找目标。它控制对焦区域，曝光用的点测光是另一项设置。',
        'Spot AF samples a smaller patch than 1-point AF, useful between fine foreground elements. Spot metering is a separate exposure setting.',
      ),
      steps: [
        l(
          '在 Av 用主拨盘设 f/5.6。按机背十字键中央 Q/SET，用上下键选「自动对焦操作」，主拨盘选单次。',
          'Set f/5.6 with the Main dial in Av. Press Q/SET in the centre of the rear cross keys. Go up or down to AF operation and turn the Main dial to One-Shot.',
        ),
        l(
          '仍在速控画面，移到「自动对焦区域」，由单点改为更小的「定点」。半按退出，轻触花蕊放置小框。',
          'Stay in Quick Control. Move to AF area and change 1-point AF to the smaller Spot AF. Half-press to return, then tap the stamens to place the small frame.',
        ),
        l(
          '半按确认合焦，保持位置拍摄。',
          'Half-press to confirm focus and stay still as you shoot.',
        ),
      ],
      why: l(
        '缩小寻找范围能减少对焦落在花瓣的机会。微风吹动时，小点反而容易偏离目标，要重新考虑区域大小。',
        'A smaller area helps exclude petals. In a breeze it can drift off target, so reconsider the area when the flower moves.',
      ),
      start: { mode: 'Av', aperture: 5.6, afArea: 'point' },
      demo: { mode: 'Av', aperture: 5.6, af: 'oneShot', afArea: 'spot' },
      demoPoint: { x: 0.5, y: 0.5 },
      goals: [set('af', 'oneShot'), set('afArea', 'spot'), set('aperture', 5.6)],
    },
    {
      id: 56,
      scene: 'depth-row-overcast',
      manual: manual.mf,
      title: l('把焦点从 7 米拉回 3 米', 'Pull focus from 7 m to 3 m'),
      task: l(
        '保持 MF 和大光圈，手动把焦平面移到 3 米标尺。',
        'Stay in MF at a wide aperture and move the focus plane to the 3 m chart.',
      ),
      concept: l(
        'MF 时由左手转对焦环。向导框指示往近处还是远处转，峰值给清楚的轮廓着色。放大后两者暂时隐藏，更方便看细节。',
        'In MF your left hand controls focus. The guide shows which way to turn. Peaking colors sharp edges. Both hide when you magnify to check fine detail.',
      ),
      steps: [
        l(
          'RF28–70mm 伸至 70 mm，Av 主拨盘开到 f/2.8。镜头左侧拨到 MF，手指找到最前端的对焦环。',
          'Extend the RF28–70mm to 70 mm and open to f/2.8 with the Main dial in Av. Set the left lens switch to MF and find the focus ring at the front.',
        ),
        l(
          '按机背左上 MENU，用 INFO 切到紫色 AF。主拨盘到第 5 页，速控转盘选第 2 项「对焦向导」，按 Q/SET 选开并确认。',
          'Press MENU at top left, then INFO to reach magenta AF. Turn Main to page 5. Use Quick Control for row 2, Focus guide. Press Q/SET, select On and confirm.',
        ),
        l(
          '半按退出，轻触 3 米标尺。转对焦环向近处调到三角重合变绿，点屏幕右下放大镜复查刻度。回到整幅取景后拍摄。',
          'Half-press to exit. Tap the 3 m chart. Turn the ring nearer until the arrows meet in green. Tap the lower-right magnifier to check the scale, then return to full view and shoot.',
        ),
      ],
      why: l(
        '70 mm 和 f/2.8 把景深压窄，前后标尺的清晰度差别更明显。移动机位后，要重新检查距离。',
        'At 70 mm and f/2.8 the shallow depth of field makes it easy to tell the charts apart. Check focus again if the camera moves.',
      ),
      start: { mode: 'Av', af: 'mf', aperture: 2.8, focusDistanceM: 7 },
      demo: { mode: 'Av', af: 'mf', aperture: 2.8, focusDistanceM: 3 },
      goals: [set('af', 'mf'), min('focalLengthMm', 65), max('aperture', 3.2)],
    },
    {
      id: 57,
      scene: 'kites',
      manual: manual.af,
      title: l('追随转向的风筝', 'Track a turning kite'),
      task: l(
        '试用人工智能自动对焦和扩展区域，在风筝开始移动后拍清它。',
        'Try AI Focus AF with an expanded area. Catch the kite as it gains speed.',
      ),
      concept: l(
        'AI Focus 可在判断主体开始运动时，由单次转向伺服。对于始终高速移动的主体，可以直接指定伺服。',
        'AI Focus can switch from One-Shot to Servo when movement begins. For a subject already moving quickly, choosing Servo directly gives you that behaviour from the start.',
      ),
      steps: [
        l(
          '在 Tv 用主拨盘设 1/1000 秒。按机背 Q/SET 选「自动对焦操作」，从单次改成人工智能自动对焦（AI Focus）。',
          'Set 1/1000 s with the Main dial in Tv. Press rear Q/SET for AF operation and change One-Shot to AI Focus AF.',
        ),
        l(
          '在同一速控画面选「自动对焦区域」，用主拨盘找上下左右四点的扩展区域。半按返回，先找减速中的风筝。',
          'In the same overlay select AF area. Use the Main dial to find the four-way expansion symbol. Half-press to return and find the kite as it slows.',
        ),
        l(
          '保持半按，风筝改变方向后再完全按下。',
          'Maintain a half-press and shoot as the kite changes direction.',
        ),
      ],
      why: l(
        '扩展区域能容许小幅瞄准误差。切换时机由真机算法判断，这里练习设置选择和动作时机。',
        'Expansion gives a little aiming margin. The physical camera determines when to switch. Here you practise the configuration and timing.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 1000, af: 'oneShot', afArea: 'point' },
      demo: { mode: 'Tv', shutterSeconds: 1 / 1000, af: 'aiFocus', afArea: 'expand' },
      goals: [set('af', 'aiFocus'), set('afArea', 'expand'), max('motion', 1.5)],
    },
    {
      id: 58,
      scene: 'race',
      manual: manual.af,
      title: l('伺服追随赛车', 'Follow the car with Servo'),
      task: l(
        '用伺服自动对焦和整个区域追踪赛车，让车身拖影不超过 3 像素。',
        'Use Servo AF and Whole area AF on the car. Keep the body trail within 3 px.',
      ),
      concept: l(
        '伺服在保持半按时持续更新对焦，真机跟踪框通常为蓝色。它负责距离变化，横向动作仍靠快门凝固。',
        'Servo updates focus during a half-press. The R8 normally shows a blue tracking frame. Focus handles distance changes, while shutter speed stops sideways motion.',
      ),
      steps: [
        l(
          '按十字键中央 Q/SET，在取景速控画面用上下键选项目、主拨盘改值。把自动对焦操作改为伺服，区域改为整个区域。',
          'Press Q/SET in the centre of the cross keys. On the shooting overlay choose items with up/down and change values with the Main dial. Set Servo AF and Whole area AF.',
        ),
        l(
          '半按退出并松开。保持 Tv，主拨盘从 1/500 秒调到 1/2000 秒，让横向位移缩短到约四分之一。',
          'Half-press and release. In Tv turn the Main dial from 1/500 s to 1/2000 s to reduce sideways displacement to about a quarter.',
        ),
        l(
          '车头进入画面即半按跟住，看到蓝框贴住车身，接近中央时全按。',
          'Start a half-press as the nose enters. Watch the blue frame stay on the bodywork and press fully near the centre.',
        ),
      ],
      why: l(
        '整个区域允许被摄体横跨较大范围。若对焦正确却仍见横向条纹，应先缩短曝光时间。',
        'Whole area leaves room for a crossing subject. If focus looks right but horizontal streaks remain, shorten exposure.',
      ),
      start: { mode: 'Tv', af: 'oneShot', afArea: 'point', shutterSeconds: 1 / 500 },
      demo: { mode: 'Tv', af: 'servo', afArea: 'whole', shutterSeconds: 1 / 2000 },
      goals: [set('af', 'servo'), set('afArea', 'whole'), max('motion', 3)],
    },
    {
      id: 59,
      scene: 'race',
      manual: manual.area,
      title: l('从干扰中指定车辆', 'Tell the camera to favour vehicles'),
      task: l(
        '把检测对象指定为车辆，用周围扩展区域给赛车一个明确的起始位置。',
        'Choose Vehicles and use the surrounding expanded AF area to start tracking the car deliberately.',
      ),
      concept: l(
        '检测的被摄体决定追踪优先级。指定车辆有助于从其他物体中找到赛车。扩展区域先由中央点起步，再借助周围区域。',
        'Subject detection sets tracking priority. Vehicles helps favour the race car. Expanded AF can begin on the centre point and use neighbouring points for support.',
      ),
      steps: [
        l(
          '保留 Tv、1/2500 秒和伺服。按机背左上 MENU，按 INFO 切到 AF，在 AF 1 第 4 项「检测的被摄体」选车辆。',
          'Keep Tv, 1/2500 s and Servo. Press MENU at the upper left of the back. Use INFO for AF and choose Vehicles under Subject to detect, row 4 of AF 1.',
        ),
        l(
          '同页第 2 项「自动对焦区域」选扩展区域的周围选项。半按返回，准备让中央起始点先落到车身。',
          'On the same page open row 2, AF area, and use Expand AF area, Around. Half-press to return and line the starting point up with the car.',
        ),
        l(
          '车进入时跟住拍，看看清晰度与上一课是否一致。',
          'Track and shoot as it enters. Compare detail with the previous frame.',
        ),
      ],
      why: l(
        '指定对象减少寻找目标的歧义。真机识别会受角度和遮挡影响，关键时刻还要观察实际追踪框。',
        'A specific detection priority reduces ambiguity. On the real camera, angle and obstruction still matter, so monitor the tracking frame.',
      ),
      start: { mode: 'Tv', af: 'servo', shutterSeconds: 1 / 2500 },
      demo: {
        mode: 'Tv',
        af: 'servo',
        shutterSeconds: 1 / 2500,
        afArea: 'around',
        subject: 'vehicles',
      },
      goals: [
        set('af', 'servo'),
        set('subject', 'vehicles'),
        set('afArea', 'around'),
        max('motion', 3),
      ],
    },
    {
      id: 60,
      scene: 'bird',
      manual: manual.area,
      title: l('让鸟眼成为优先目标', 'Prioritize a bird’s eye'),
      task: l(
        '在 300 mm 以上选择动物检测、自动眼睛检测和伺服。',
        'Use at least 300 mm with Animals, automatic eye detection and Servo AF.',
      ),
      concept: l(
        'R8 的动物检测包括鸟类。树枝遮挡时可能先识别身体或面部，眼睛框出现后再判断焦点有没有落在想要的位置。',
        'Animal detection on the R8 includes birds. A branch can cause the camera to find a body or face first. Watch for the eye frame and verify where it lands.',
      ),
      steps: [
        l(
          '先在 150 mm 找到鸟。按机背 MENU → AF 1 → 检测的被摄体，选「动物」。把同页的「眼睛检测」从关改成自动。',
          'Find the bird at 150 mm. Press rear MENU → AF 1 → Subject to detect and select Animals. On that page switch Eye detection from Disable to Auto.',
        ),
        l(
          '确认 AF 1 的自动对焦操作为伺服。半按返回，让鸟保持在画面内，再缓转变焦环至 300–400 mm。',
          'Check that AF operation in AF 1 is Servo. Half-press to return. Keep the bird in view as you slowly zoom to 300–400 mm.',
        ),
        l(
          '在 Tv 用 1/800 秒。半按确认鸟眼上的小框后拍摄，按回放键，放大检查眼睛与旁边的苇枝。',
          'Use 1/800 s in Tv. Half-press to check the small frame on the eye and shoot. Magnify playback to compare the eye with nearby reeds.',
        ),
      ],
      why: l(
        '400 mm 的清晰范围很窄，身体和眼睛可能不在一个焦平面。眼睛通常是观看者最先检查的细节。',
        'At 400 mm the body and eye may lie in different focus planes. Viewers often inspect the eye first.',
      ),
      start: {
        mode: 'Tv',
        shutterSeconds: 1 / 800,
        focalLengthMm: 150,
        subject: 'auto',
        eye: 'off',
      },
      demo: {
        mode: 'Tv',
        shutterSeconds: 1 / 800,
        focalLengthMm: 400,
        af: 'servo',
        subject: 'animals',
        eye: 'auto',
      },
      goals: [
        set('subject', 'animals'),
        set('eye', 'auto'),
        set('af', 'servo'),
        min('focalLengthMm', 300),
      ],
    },
    {
      id: 61,
      scene: 'portrait',
      manual: manual.area,
      title: l('人像先看靠近镜头的眼睛', 'Find the nearer eye'),
      task: l(
        '指定人物和自动眼睛检测，让近眼在上三分线附近合焦。',
        'Select People and automatic eye detection. Put the nearer eye near the upper third.',
      ),
      concept: l(
        '眼睛检测可自动选择，也能优先左眼或右眼。真机若未找到优先侧，可能选中另一只。浅景深时要看框的位置再决定。',
        'Eye detection can select automatically or prioritise a side. The R8 may choose the other eye if the preferred one is hidden. With shallow depth, inspect the frame before firing.',
      ),
      steps: [
        l(
          '按 MENU，切至 AF 1。第 4 项「检测的被摄体」从无改为人物，第 5 项「眼睛检测」设为自动。按 Q/SET 确认。',
          'Press MENU and open AF 1. Change Subject to detect in row 4 from None to People and set Eye detection in row 5 to Auto. Confirm with Q/SET.',
        ),
        l(
          '半按返回。用 Av 的主拨盘开到 f/2.8，轻轻调整取景，让近眼靠近上三分线。',
          'Half-press to return. In Av use the Main dial to open to f/2.8. Aim gently to place the near eye close to the upper third.',
        ),
        l(
          '选中正确的眼睛，拍摄后放大对照发丝与眼部。',
          'Select the intended eye. Magnify the photo and compare hair and eye detail.',
        ),
      ],
      why: l(
        '画面中心不必落在眼睛上。保留适量额头空间，并把清晰的焦点放在眼睛，能把注意力留给表情。',
        'The eye need not be at frame centre. Leave some space above and put critical sharpness on the eye to draw attention to expression.',
      ),
      start: { mode: 'Av', subject: 'none', eye: 'off', aperture: 5.6 },
      demo: { mode: 'Av', subject: 'people', eye: 'auto', aperture: 2.8 },
      goals: [
        set('subject', 'people'),
        set('eye', 'auto'),
        max('aperture', 3.5),
        place(0.5, 1 / 3, 0.1),
      ],
    },
    {
      id: 62,
      scene: 'tram',
      manual: manual.drive,
      title: l('高速连拍与单张清晰度', 'Burst rate and frame sharpness'),
      task: l(
        '用电子快门、高速连拍+ 和伺服抓住电车，单张拖影控制在 1.5 像素内。',
        'Use electronic shutter, High-speed continuous + and Servo. Keep each tram trail within 1.5 px.',
      ),
      concept: l(
        '高速连拍+ 在电子快门下最高约 40 张/秒，电子前帘约 6 张/秒，实速受条件影响。连拍率决定间隔，单帧动作模糊由曝光时间决定。',
        'High-speed continuous + reaches up to about 40 fps electronically or 6 fps with electronic first-curtain under suitable conditions. Cadence spaces frames. Exposure time determines blur within each one.',
      ),
      steps: [
        l(
          '拨 Tv。按 MENU → 拍摄 7 → 快门模式，选电子。半按退出，主拨盘设约 1/1250 秒。',
          'Choose Tv. Select Electronic under MENU → Shooting 7 → Shutter mode. Half-press to exit and set about 1/1250 s with the Main dial.',
        ),
        l(
          '按快门旁 M-Fn，找到「驱动模式／自动对焦操作」组合。主拨盘选高速连拍+，速控转盘选伺服。',
          'Press M-Fn by the shutter to find the Drive mode and AF operation pair. Use the Main dial for High-speed continuous + and the Quick Control dial for Servo.',
        ),
        l(
          '先半按跟住电车，在过中线前短暂全按并保持。松开后回放，放大一张看边缘，再比较相邻位置。',
          'Half-press to track the tram. Press fully and hold briefly just before the centre. Release, magnify one frame for edge detail and compare adjacent positions.',
        ),
      ],
      why: l(
        '短连拍增加遇到理想位置的机会。若每张都糊，应查快门与合焦，不要只提高连拍率。',
        'A short burst gives more chances at the desired position. If every frame blurs, check speed and focus before changing drive rate.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 250, drive: 'single', shutterMode: 'efcs' },
      demo: {
        mode: 'Tv',
        af: 'servo',
        shutterSeconds: 1 / 1250,
        drive: 'highPlus',
        shutterMode: 'electronic',
      },
      goals: [
        set('af', 'servo'),
        set('shutterMode', 'electronic'),
        set('drive', 'highPlus'),
        max('motion', 1.5),
      ],
    },
    {
      id: 63,
      scene: 'group',
      manual: manual.timer,
      title: l('合影时给自己留十秒', 'Give yourself ten seconds'),
      task: l(
        '用 10 秒自拍和三脚架安排合影，把前后排都纳入清晰范围。',
        'Set a ten-second self-timer on a tripod and keep both rows in focus.',
      ),
      concept: l(
        '两秒自拍主要为了避开触碰机身的震动。十秒让摄影者有时间入列。应先对准与自己站位距离接近的人合焦。',
        'A two-second delay helps vibration settle. Ten seconds gives the photographer time to join the group. Focus on a person near the intended standing distance.',
      ),
      steps: [
        l(
          '把相机架稳。按机背十字键中央 Q/SET，选驱动模式，主拨盘转至带 10 的自拍图标。',
          'Mount the camera securely. Press Q/SET in the centre of the rear cross keys, choose Drive mode and turn the Main dial to the timer icon marked 10.',
        ),
        l(
          '半按退出。在 Av 用主拨盘设 f/8，让准备留在原地的同伴站在中间一排，半按对准他的眼睛。',
          'Half-press to exit. In Av set f/8 with the Main dial. Have a friend stay in the middle row and half-press on their eye.',
        ),
        l(
          '全按一次后松手，走到预留的位置。拍完看两边是否切到人，放大检查前后排有没有人闭眼。',
          'Press fully once and release. Take your reserved place in the group. Check both edges for cut-off people and magnify both rows for closed eyes.',
        ),
      ],
      why: l(
        '42 mm、f/8 让前后站位都有余量。实拍可以用自拍连拍增加大家同时睁眼的机会。',
        '42 mm and f/8 leave room around both rows. On location the continuous self-timer can improve the chance of everyone having open eyes.',
      ),
      start: { mode: 'Av', aperture: 2.8 },
      demo: { mode: 'Av', tripod: true, drive: 'timer10', aperture: 8 },
      goals: [set('drive', 'timer10'), set('tripod', true), max('nearM', 3.6), min('farM', 6)],
    },
  ],
}
