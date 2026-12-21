import { local as l } from '../../i18n'
import { manual, max, min, place, range, set } from '../guide'
import type { Unit } from '../types'

export const landscape: Unit = {
  id: 28,
  title: l('风光专题', 'Landscape photography'),
  description: l(
    '从雾凇松枝到城市天际线，在中美八处景区练习选景与曝光。完成正面构图后，点「360° 环顾」试拍身后风景。',
    'Frame a frosted cone or a distant skyline at eight sites in China and the US. After each exercise, try 360° views to shoot behind you.',
  ),
  lessons: [
    {
      id: 269,
      scene: 'zhangjiajie',
      manual: manual.av,
      title: l('张家界 · 让云海穿过画面', 'Zhangjiajie · Layers of mist'),
      task: l(
        '在白天用 28–35 mm 拍一张有前、中、远三层的照片。主峰松冠放在画面中央稍上。',
        'Use 28–35 mm in daylight. Place the main pines just above centre and keep three distinct layers.',
      ),
      concept: l(
        '把近处较黑的石峰留在边角，让云雾从空隙穿过。远峰受到雾气影响，反差会比近峰弱。',
        'Keep a dark foreground edge and a gap for the mist. Haze naturally lowers contrast on distant peaks.',
      ),
      steps: [
        l(
          '先用 70 mm 看主峰，再沿原机位退到 32 mm。找出两侧近峰、松冠和浅蓝色远山。',
          'Start at 70 mm, then zoom out to 32 mm without moving. Identify the side cliffs, pines and pale blue distance.',
        ),
        l(
          '用 Av、ISO 100，收至 f/11。半按对准主峰松冠，比较它与两侧石壁的细节。',
          'Choose Av, ISO 100 and f/11. Half-press on the central pines and compare them with the side cliffs.',
        ),
        l(
          '让松冠位于横向一半、从上往下约四成处。拍后检查近峰有没有连成一堵墙。',
          'Frame the pines halfway across and about 40% down. Check that the foreground still has gaps.',
        ),
      ],
      why: l(
        '远峰在 f/5.6 也可能清晰。再拍一张比较边缘。课后点「360° 环顾」转向木栈道，让弯道从角落引向林间。',
        'Try f/5.6 and compare distant edge detail. After class, use 360° views to lead the eye from a corner along the curving walkway.',
      ),
      start: { mode: 'Av', focalLengthMm: 70, aperture: 2.8, iso: 100 },
      demo: { mode: 'Av', focalLengthMm: 32, aperture: 11, iso: 100 },
      goals: [
        set('mode', 'Av'),
        range('focalLengthMm', 28, 35),
        range('aperture', 8, 11),
        max('iso', 200),
        place(0.5, 0.4, 0.075),
      ],
    },
    {
      id: 270,
      scene: 'zhangjiajie',
      manual: manual.style,
      title: l('张家界 · 黑白长焦取一峰', 'Zhangjiajie · One peak in monochrome'),
      task: l(
        '换长焦，把松冠放在左上三分点附近。只靠明暗把前峰和雾中的远峰分开。',
        'Switch to a telephoto and place the pines near the upper left third. Separate the peaks by tone.',
      ),
      concept: l(
        '同一机位变焦只改变取景范围。截掉近处的参照物后，层叠的山峰更显紧密。要改变它们的相对大小，需要移动机位。',
        'Zooming from one position narrows the view. Removing foreground cues makes the peaks look closer together. Move the camera to change their relative sizes.',
      ),
      steps: [
        l(
          '保持原机位，装 RF100-400mm，先试 135 mm。将最深的松冠与背后亮雾错开。',
          'Stay in place, fit the RF100-400mm and try 135 mm. Look for light mist behind the darkest pines.',
        ),
        l(
          '在照片风格中选单色。用 Av 设 f/8，观察松针轮廓能否从岩壁上分离。',
          'Select Monochrome Picture Style. Try f/8 in Av and check the trees against the cliff face.',
        ),
        l(
          '让松冠落在左上三分点，右边留下较亮的雾带。半按确认合焦再拍。',
          'Place the pines at the upper left third. Leave lighter mist on the right, confirm focus and shoot.',
        ),
      ],
      why: l(
        '放大远峰看轮廓。如果两座峰灰度太接近，调整取景让雾带隔开它们，通常比把整张照片提亮更有效。',
        'Inspect the silhouettes. Where two peaks share a grey tone, try framing a strip of mist between them before brightening the entire photo.',
      ),
      start: { mode: 'Av', focalLengthMm: 35, aperture: 8 },
      demo: { mode: 'Av', lens: 'tele', focalLengthMm: 135, aperture: 8, style: 'monochrome' },
      goals: [
        set('style', 'monochrome'),
        range('focalLengthMm', 120, 170),
        place(0.35, 0.36, 0.07),
      ],
    },
    {
      id: 271,
      scene: 'huangshan',
      manual: manual.preview,
      title: l('黄山 · 一米内的雾凇', 'Huangshan · Frost within a metre'),
      task: l(
        '用 60–70 mm 近拍结霜的松果。让鳞片前缘清楚，后方雪峰化成柔和的色块。',
        'Use 60–70 mm on the frosted cone. Keep its front scales crisp and turn distant ridges into soft shapes.',
      ),
      concept: l(
        '松果距机身约 96 厘米。近摄时景深很浅，最亮的霜针和松果前缘可能落在不同的清晰范围里。',
        'The cone is about 96 cm away. At close range, bright frost and the front scales can sit in different planes of sharpness.',
      ),
      steps: [
        l(
          '从 42 mm 的环境照开始，观察枝条斜线。转到 70 mm，把松果放在画面右侧三分线附近。',
          'Study the branch at 42 mm. Zoom to 70 mm and put the cone near the right third.',
        ),
        l(
          'Av 从 f/11 开到 f/4，预览景深。让枝后的山脊变软，避免它横穿松果。',
          'In Av, open from f/11 to f/4. Preview depth of field and keep the soft ridge away from the cone.',
        ),
        l(
          '对在松果中段的鳞片上，保持前后距离拍摄。放大看棕色鳞片与白霜的边界。',
          'Focus on a central scale and hold your distance. Magnify the boundary between brown scales and white frost.',
        ),
      ],
      why: l(
        '后排松针软，试 f/5.6 增加景深。阵风里松果拖影，改用 1/500 秒或等风停。三脚架能稳住相机，枝头仍会动。',
        'Try f/5.6 for deeper focus. If a gust moves the cone, try 1/500 s or wait. A tripod steadies the camera while the branch can still move.',
      ),
      start: { mode: 'Av', focalLengthMm: 42, aperture: 11 },
      demo: { mode: 'Av', focalLengthMm: 70, aperture: 4 },
      goals: [
        range('focalLengthMm', 60, 70),
        range('aperture', 2.8, 5.6),
        max('distance', 1.05),
        min('background', 24),
        place(0.63, 0.5, 0.08),
      ],
    },
    {
      id: 272,
      scene: 'yellowstone',
      manual: manual.wb,
      title: l('黄石 · 先交代温泉的尺度', 'Yellowstone · Give the spring scale'),
      task: l(
        '在大棱镜温泉俯瞰点拍一张日光全景。让彩色池缘完整，画面上方保留木栈道。',
        'Make a daylight overview of Grand Prismatic Spring. Include its coloured rim and the boardwalk above.',
      ),
      concept: l(
        '一圈颜色本身很难说明温泉有多大。远处细小的游人和木栈道为画面提供了熟悉的尺度。',
        'The coloured rings alone give little sense of size. Tiny visitors and a boardwalk supply a familiar scale.',
      ),
      steps: [
        l(
          '站在观景点，选 32–38 mm。先看栈道的位置，再检查下方橙色纹路有没有被切得太紧。',
          'From the overlook, use 32–38 mm. Find the boardwalk, then check the lower orange channels for tight cropping.',
        ),
        l(
          '白平衡从阴影切到日光，比较浅色矿物的色偏。用 ISO 100 和 f/8 保留细纹。',
          'Switch from Shade to Daylight WB. Compare the pale crust and use ISO 100 at f/8 for fine texture.',
        ),
        l(
          '把近侧蓝绿水色交界留在中央略下方，等水汽飘开些再拍。',
          'Keep the near turquoise transition just below centre. Wait for the steam to thin and shoot.',
        ),
      ],
      why: l(
        '固定日光白平衡，便于比较色带。课后环顾林间空地，定格马鹿，设动物检测和伺服对焦，再播放并半按跟拍。',
        'Use Daylight WB to compare the colours. After class, freeze the elk in 360° views. Set Animals and Servo AF, resume and hold a half-press.',
      ),
      start: { mode: 'Av', focalLengthMm: 65, aperture: 5.6, wb: 'shade' },
      demo: { mode: 'Av', focalLengthMm: 35, wb: 'daylight', iso: 100, aperture: 8 },
      goals: [
        range('focalLengthMm', 32, 38),
        set('wb', 'daylight'),
        max('iso', 200),
        place(0.5, 0.54, 0.065),
      ],
    },
    {
      id: 273,
      scene: 'yellowstone',
      manual: manual.style,
      title: l('黄石 · 把池缘拍成色带', 'Yellowstone · Abstract bands of colour'),
      task: l(
        '用长焦截取近侧池缘。让蓝绿、黄色和橙色在画面中形成连续色带，去掉栈道和树林。',
        'Isolate the near rim with a telephoto. Fill the frame with blue, gold and orange, excluding the boardwalk and trees.',
      ),
      concept: l(
        '同一片温泉可以只看图案。长焦缩小取景范围，让细小的放射状水道成为线条。',
        'A tight crop turns the pool into a pattern. A longer lens makes narrow runoff channels read as lines.',
      ),
      steps: [
        l(
          '从刚才的 35 mm 换到 RF100-400mm，试 125 mm。保持日光白平衡。',
          'Change from 35 mm to the RF100-400mm at about 125 mm. Keep Daylight WB.',
        ),
        l(
          '照片风格选择中性。把蓝绿交界移到左上方，让橙色的分叉纹路伸向底边。',
          'Choose Neutral Picture Style. Shift the turquoise boundary towards the upper left and let orange channels reach the bottom.',
        ),
        l(
          '半按对在蓝绿交界，沿四条边检查是否还露出栈道。拍后比较两张照片里的浅黄色。',
          'Focus at the turquoise boundary and check every edge for the boardwalk. Compare the pale yellows with your overview.',
        ),
      ],
      why: l(
        '高饱和色块容易吞掉相邻的细小色差。中性风格保留了较缓的反差，便于观察黄橙之间的过渡。',
        'Strong saturation can hide small hue differences. The gentler contrast of Neutral helps reveal the transition from yellow to orange.',
      ),
      start: { mode: 'Av', focalLengthMm: 35, wb: 'daylight', aperture: 8 },
      demo: {
        mode: 'Av',
        lens: 'tele',
        focalLengthMm: 125,
        wb: 'daylight',
        aperture: 8,
        style: 'neutral',
      },
      goals: [
        range('focalLengthMm', 105, 145),
        set('wb', 'daylight'),
        set('style', 'neutral'),
        place(0.32, 0.23, 0.085),
      ],
    },
    {
      id: 274,
      scene: 'tiantan',
      manual: manual.shootingInfo,
      title: l('天坛 · 对齐台阶和金顶', 'Beijing · Align steps and finial'),
      task: l(
        '白天正拍祈年殿。让中央台阶、匾额与金顶落在同一条竖线上，保留顶部和台阶前的空隙。',
        'Photograph the hall in daylight. Align the stairs, plaque and finial vertically and leave space at both ends.',
      ),
      concept: l(
        '站偏了再转机身，匾额虽然能居中，台阶两边却会一宽一窄。先找准中轴，再决定镜头朝向。',
        'A camera turned from one side can centre the plaque but leave uneven stairs. Find the central axis before aiming.',
      ),
      steps: [
        l(
          '从正面观察两侧栏杆。用网格核对匾额到左右画边的距离，再看台阶两端。',
          'Compare both balustrades. Use a grid to check equal margins around the plaque and then inspect the ends of the steps.',
        ),
        l(
          '变焦到约 38 mm，Av 设 f/8。让匾额贴近画面中心，留出金顶上方的天空。',
          'Zoom to about 38 mm and set f/8 in Av. Keep the plaque near centre with sky above the finial.',
        ),
        l(
          '确认机身没有横向倾斜，半按合焦并拍摄。检查底部台阶有没有被切断。',
          'Keep the camera level from side to side. Confirm focus and make sure the lowest step stays in frame.',
        ),
      ],
      why: l(
        '从最下方两段栏杆检查对称。课后转身拍祈年门，透过门洞留出中轴线。雨燕入画时试 1/1000 秒。',
        'Check symmetry at the lower rails. Then turn to frame the central path through Qinian Gate. Try 1/1000 s when the swifts pass.',
      ),
      start: { mode: 'Av', focalLengthMm: 60, aperture: 2.8 },
      demo: { mode: 'Av', focalLengthMm: 38, aperture: 8 },
      goals: [range('focalLengthMm', 35, 40), range('aperture', 8, 11), place(0.5, 0.5, 0.033)],
    },
    {
      id: 275,
      scene: 'tiantan',
      manual: manual.style,
      title: l('天坛 · 在檐下找重复的节奏', 'Beijing · Repeating eaves'),
      task: l(
        '用 180–240 mm 截取蓝瓦、匾额和梁枋。保留弧线两端，检查细密纹理。',
        'Isolate tiles, plaque and beams at 180–240 mm. Follow the curves to both edges and inspect fine texture.',
      ),
      concept: l(
        '建筑局部靠重复和间隔组织画面。先选一条主线，让上下相邻的装饰成为陪衬。',
        'Architectural details are built from intervals and repetition. Choose one main curve and let adjacent decoration support it.',
      ),
      steps: [
        l(
          '换 RF100-400mm，转到 200 mm。沿下层屋檐找一条完整的蓝色弧线。',
          'Fit the RF100-400mm and try 200 mm. Trace the blue curve along the lower eaves.',
        ),
        l(
          '用 Av、f/8、自动 ISO，照片风格选精细致节。半按检查快门，保持手持稳定。',
          'Set Av, f/8, Auto ISO and Fine Detail. Check shutter speed at half-press and hold steady.',
        ),
        l(
          '将匾额摆在中央略上方，对在金字上。拍后放大对照字边与瓦棱。',
          'Frame the plaque just above centre and focus on its gold letters. Inspect the lettering against the tile ridges.',
        ),
      ],
      why: l(
        '精细致节能强调小边缘，却无法挽救手震。字和瓦都沿同一方向拖开时，先缩短曝光再试。',
        'Fine Detail emphasises small edges. If both text and tiles streak in the same direction, try a faster shutter.',
      ),
      start: { mode: 'Av', focalLengthMm: 40, aperture: 8 },
      demo: {
        mode: 'Av',
        lens: 'tele',
        focalLengthMm: 200,
        aperture: 8,
        iso: 0,
        style: 'fineDetail',
      },
      goals: [range('focalLengthMm', 180, 240), set('style', 'fineDetail'), place(0.5, 0.4, 0.065)],
    },
    {
      id: 276,
      scene: 'golden-gate',
      manual: manual.compensation,
      title: l('金门大桥 · 留住落日的颜色', 'Golden Gate · Hold the sunset'),
      task: l(
        '把近塔放在画面稍偏右的位置，用桥面把视线引向左侧远塔。让落日晚霞保留层次。',
        'Place the near tower just right of centre and follow the deck to the distant tower on the left. Preserve sunset colour.',
      ),
      concept: l(
        '落日附近的云比桥身亮得多。适当降低曝光，能让明亮的云还看得出颜色，桥身也会暗下来。',
        'Clouds near sunset are much brighter than the bridge. Reducing exposure preserves their colour while deepening the bridge tones.',
      ),
      steps: [
        l(
          '先用 38–42 mm 同时框住两座桥塔和右侧亮云。近塔横梁放在横向约六成处。',
          'At 38–42 mm keep both towers and the bright clouds on the right. Put the near beam about 60% across.',
        ),
        l(
          'Av 设 f/5.6，先拍零补偿。再将曝光补偿拨到 −2/3 EV，保持构图重拍。',
          'Set f/5.6 in Av. Shoot at zero compensation, then repeat at −2/3 EV without reframing.',
        ),
        l(
          '比较云边的橙色和桥塔暗部，看桥面的斜线是否仍然清楚。',
          'Compare orange cloud edges and tower shadows. Check whether the diagonal deck is still distinct.',
        ),
      ],
      why: l(
        '画面里允许有少量极亮的光源。优先保留云层过渡和桥塔轮廓，再按现场亮度微调补偿。',
        'A few brilliant highlights can stay bright. Judge cloud gradients and tower outlines before adjusting compensation for the actual light.',
      ),
      start: { mode: 'Av', focalLengthMm: 60, aperture: 5.6 },
      demo: { mode: 'Av', focalLengthMm: 40, aperture: 5.6, compensation: -2 / 3 },
      goals: [
        set('mode', 'Av'),
        range('focalLengthMm', 38, 42),
        range('compensation', -1, -0.6),
        range('exposure', -1.1, -0.45),
        place(0.59, 0.47, 0.057),
      ],
    },
    {
      id: 277,
      scene: 'golden-gate',
      manual: manual.m,
      title: l('金门大桥 · 半秒车灯线', 'Golden Gate · Half-second trails'),
      task: l(
        '切换到 M，固定机身。让车灯沿桥面拉开一小段亮线，同时保持桥塔和吊索稳定。',
        'Use M and steady support. Draw short light trails across the deck while keeping the tower and cables crisp.',
      ),
      concept: l(
        '车灯的轨迹随时间拉长。曝光时间加倍时，要少进一档光才能维持同样的桥身亮度。',
        'Light trails lengthen with time. Doubling exposure time requires one stop less light elsewhere to hold the same bridge brightness.',
      ),
      steps: [
        l(
          '架三脚架，换长焦到 120 mm。将近塔横梁移到左上角，截取桥面、吊索和右侧的车流。',
          'Use a tripod at 120 mm. Put the near beam in the upper left corner. Frame the deck, cables and traffic to the right.',
        ),
        l(
          'M 挡固定 ISO 100。从 f/8、1/8 秒换到 f/16、1/2 秒，两次都拍一张。',
          'Use M and ISO 100. Compare f/8 at 1/8 sec. with f/16 at 1/2 sec.',
        ),
        l(
          '放大查看车灯之间的间隙，再观察横梁边缘。如果整座桥都拖影，检查支撑。',
          'Magnify the gaps between the headlights and inspect beam edges. If the whole bridge streaks, check the support.',
        ),
      ],
      why: l(
        '光圈收小两档恰好抵消四倍的曝光时间。缩到 f/16 可能损失少量细节，先想清楚这张照片需要多长的灯线。',
        'Closing two stops balances four times the shutter duration. At f/16 diffraction may soften detail, so choose the trail length deliberately.',
      ),
      start: { mode: 'M', focalLengthMm: 55, shutterSeconds: 1 / 8, aperture: 8, iso: 100 },
      demo: {
        mode: 'M',
        lens: 'tele',
        focalLengthMm: 120,
        shutterSeconds: 0.5,
        aperture: 16,
        iso: 100,
        tripod: true,
      },
      goals: [
        set('mode', 'M'),
        set('tripod', true),
        range('shutterSeconds', 0.4, 0.6),
        max('iso', 100),
        range('focalLengthMm', 110, 135),
        place(0.17, 0.105, 0.064),
      ],
    },
    {
      id: 278,
      scene: 'bund',
      manual: manual.timer,
      title: l('上海外滩 · 给倒影留出空间', 'Shanghai · Room for reflections'),
      task: l(
        '用两秒曝光记录外滩灯火。钟楼和穹顶保持清楚，让江面倒影自然延伸。',
        'Expose for two seconds on the Bund. Keep the clock and dome sharp and give reflections space to extend.',
      ),
      concept: l(
        '建筑的位置固定，灯在江面上的倒影随水波变化。长曝光会把这段变化叠在一起，水面的亮纹更连贯。',
        'Buildings remain still while reflected lights change with the ripples. A long exposure blends those changes into smoother bands.',
      ),
      steps: [
        l(
          '用三脚架和 2 秒自拍。约 50 mm 取景，瞄准海关大钟，让钟面在画面上方约四分之一处。',
          'Set a tripod and 2-second self-timer. Frame at about 50 mm with the clock a quarter of the way down.',
        ),
        l(
          '用 M、ISO 100、f/8、2 秒。确认取景下方有足够的水面，按下快门等拍摄结束。',
          'Choose M, ISO 100, f/8 and 2 sec. Leave water at the bottom, release and wait for the exposure to end.',
        ),
        l(
          '放大检查钟面指针。再看江面，分清倒影的舒展和整张照片的抖动。',
          'Magnify the clock hands. Look at the river to distinguish smooth reflections from shake across the frame.',
        ),
      ],
      why: l(
        '自拍只延迟释放。快门打开后才记录水纹和船灯。课后环顾身后的东方明珠，比较仰拍和水平拍时的垂直线。',
        'Only the exposure changes the ripples and boat trails. Turn toward the Oriental Pearl and compare verticals with a level and a tilted camera.',
      ),
      start: { mode: 'M', focalLengthMm: 50, shutterSeconds: 1 / 30, aperture: 4, iso: 1600 },
      demo: {
        mode: 'M',
        focalLengthMm: 50,
        shutterSeconds: 2,
        aperture: 8,
        iso: 100,
        drive: 'timer2',
        tripod: true,
      },
      goals: [
        set('tripod', true),
        set('drive', 'timer2'),
        range('shutterSeconds', 1.6, 2.5),
        max('iso', 200),
        place(0.52, 0.235, 0.065),
      ],
    },
    {
      id: 279,
      scene: 'manhattan',
      manual: manual.wb,
      title: l('纽约 · 冷色夜空与暖色塔冠', 'New York · A warm crown against blue'),
      task: l(
        '长焦拍帝国大厦。固定色温，保留塔冠的暖色和暮蓝天空的冷色，给天线留出空间。',
        'Use a telephoto and fixed colour temperature. Keep the crown warm against the blue sky and leave room for the antenna.',
      ),
      concept: l(
        '楼顶泛光灯、办公室灯与天空的色温不同。白平衡会一起影响它们，先决定要保留什么颜色。',
        'Floodlights, office lights and sky differ in colour. White balance shifts them together. Decide which colours matter first.',
      ),
      steps: [
        l(
          '用三脚架和 100–110 mm。把观景台灯带放在右侧三分线、从上往下约六成处。',
          'Use a tripod at 100–110 mm. Position the observation deck on the right third, about 60% down.',
        ),
        l(
          'Av 选 f/8、ISO 100。将白平衡调到 K，先看 6000 K，再试 3700 K。',
          'Set Av, f/8 and ISO 100. Select K for white balance. Compare 6000 K with 3700 K.',
        ),
        l(
          '确认塔尖警示灯没有出画，半按对在灯带上。拍后检查灯下的窗格是否仍有层次。',
          'Keep the beacon in frame. Half-press on the lit deck and inspect the windows below after capture.',
        ),
      ],
      why: l(
        '较低的 K 值让暖色塔冠更醒目。再从露台另一端俯拍中央公园，升高机位避开前景护栏，比较冷暖与明暗。',
        'A lower Kelvin setting sets off the warm crown. Across the terrace, raise the camera above the rail to compare lights and shadows in Central Park.',
      ),
      start: { mode: 'Av', focalLengthMm: 175, aperture: 8, wb: 'kelvin', kelvin: 6000 },
      demo: {
        mode: 'Av',
        focalLengthMm: 105,
        aperture: 8,
        iso: 100,
        wb: 'kelvin',
        kelvin: 3700,
        tripod: true,
      },
      goals: [
        set('tripod', true),
        set('wb', 'kelvin'),
        range('kelvin', 3500, 3900),
        range('focalLengthMm', 100, 110),
        place(0.64, 0.61, 0.069),
      ],
    },
    {
      id: 280,
      scene: 'arches',
      manual: manual.m,
      title: l('拱门国家公园 · 在石拱上方拍星点', 'Arches · Stars above the sandstone'),
      task: l(
        '夜间用广角让石拱围住星空。在固定机位拍出短小星点，保留岩石轮廓。',
        'Use a wide lens at night. Frame the stars with the arch, keeping the points small and the rock legible.',
      ),
      concept: l(
        '三脚架能稳定石拱。星空仍会随地球自转移动，焦距越长、曝光越久，星点越容易拉成线。',
        'A tripod steadies the arch. Earth’s rotation still moves the stars across the frame. Longer lenses and longer exposures increase visible trailing.',
      ),
      steps: [
        l(
          '架三脚架，设 28 mm。用放大画面确认石梁边缘清楚，留出上方星空。',
          'Mount a tripod at 28 mm. Magnify the stone span to check focus and leave sky above.',
        ),
        l(
          'M 挡从 f/2.8、30 秒、ISO 200 改为 f/2.8、8 秒、ISO 800，对比两张的星点。',
          'In M compare f/2.8, 30 sec. and ISO 200 with f/2.8, 8 sec. and ISO 800. Compare the stars.',
        ),
        l(
          '拍完放大看画面边缘的星点和石梁。如果石头清楚而星点拖长，再缩短快门并补足 ISO。',
          'Inspect stars at the edge and the rock. If the arch is sharp but stars streak, shorten the exposure and increase ISO.',
        ),
      ],
      why: l(
        '8 秒是这一机位的起点。转向背后的岩窗，用相同参数再拍。放大比较不同朝向的星点长度，检查石缘是否清晰。',
        'Start with eight seconds. Turn to the small rock window and repeat. Magnify each photo to compare star lengths and stone edges.',
      ),
      start: {
        mode: 'M',
        focalLengthMm: 28,
        aperture: 2.8,
        shutterSeconds: 30,
        iso: 200,
        tripod: true,
      },
      demo: {
        mode: 'M',
        focalLengthMm: 28,
        aperture: 2.8,
        shutterSeconds: 8,
        iso: 800,
        tripod: true,
      },
      goals: [
        set('mode', 'M'),
        set('tripod', true),
        range('focalLengthMm', 28, 32),
        max('aperture', 3.2),
        range('shutterSeconds', 6, 10),
        range('iso', 640, 1250),
      ],
    },
  ],
}
