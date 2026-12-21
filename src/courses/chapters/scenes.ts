import { local as l } from '../../i18n'
import { max, min, place, range, set } from '../guide'
import type { Unit } from '../types'

export const scenes: Unit = {
  id: 10,
  title: l('SCN 的十三个选择', 'Thirteen Special Scene choices'),
  description: l(
    '按场景挑选自动策略，并了解真机全景、夜景及多张合成的拍摄条件。',
    'Choose an automatic strategy and learn the conditions for panoramas, night scenes and multi-frame captures.',
  ),
  lessons: [
    {
      id: 82,
      scene: 'portrait',
      manual: 'UG-02_BasicShooting_0050.html',
      title: l('快速突出人物', 'Single out a person quickly'),
      task: l(
        '从 A+ 切到 SCN 人像，用标准镜头长端让背景退后。',
        'Move from A+ to SCN Portrait and use the long end of the standard zoom for separation.',
      ),
      concept: l(
        'SCN 把题材告诉相机。人像模式倾向于虚化背景，也会照顾肤色。主体与背景拉开距离时更容易看出效果。',
        'SCN tells the camera about the subject. Portrait favours a soft background and skin tones. Separation is easier to see when the background is well behind the person.',
      ),
      steps: [
        l(
          '机顶右肩模式转盘拨到 SCN，按机背十字键中央 Q/SET，转快门旁的主拨盘选「人像」，再按 Q/SET 确认。',
          'Turn the mode dial on the right shoulder to SCN. Press Q/SET in the centre of the rear cross keys, turn the Main dial beside the shutter to Portrait and press Q/SET again.',
        ),
        l(
          '左手转变焦环至 60–70 mm，让人物与后方树木拉开距离。检查眼睛检测为自动，半按找靠近镜头的眼睛。',
          'Zoom to 60–70 mm with your left hand and leave space between the person and trees. Check that Eye detection is Auto and half-press on the nearer eye.',
        ),
        l(
          '选择近眼拍摄，对比第 13 课的 Av 成片。',
          'Focus on the near eye, shoot and compare with the Av picture in lesson 13.',
        ),
      ],
      why: l(
        '70 mm 缩窄视角，避开两边杂乱的枝叶。若要知道把光圈从 f/2.8 收到 f/4 会怎样，回到 Av 保持相同取景再比较。',
        'At 70 mm the narrower view excludes distracting branches on either side. To see what changes from f/2.8 to f/4, switch to Av and compare at the same framing.',
      ),
      start: { mode: 'A+', focalLengthMm: 35 },
      demo: { mode: 'SCN', scn: 'portrait', focalLengthMm: 70, eye: 'auto' },
      goals: [set('scn', 'portrait'), set('eye', 'auto'), range('focalLengthMm', 60, 70)],
    },
    {
      id: 83,
      scene: 'group',
      manual: 'UG-02_BasicShooting_0060.html',
      title: l('一排人变成两排', 'When one row becomes two'),
      task: l(
        '把 SCN 人像换成合影，用偏广焦段给前后排都留出景深。',
        'Switch SCN from Portrait to Group Photo. Use a wider view for both rows.',
      ),
      concept: l(
        '单人照片常让背景变软，合影希望各张脸都清楚。让前后两排尽量靠近，可以降低对景深的需求。',
        'A portrait often softens the surroundings. A group needs several faces sharp. Keeping rows close reduces the depth you need.',
      ),
      steps: [
        l(
          '保持 SCN，按 Q/SET，选当前人像图标，用主拨盘切到合影并确认。把两排人安排得近一些。',
          'Stay in SCN. Press Q/SET, select the current Portrait icon and turn the Main dial to Group Photo. Confirm, then bring the two rows a little closer together.',
        ),
        l(
          '转变焦环从 60 mm 退到 32–42 mm 之间，让最外侧人物的头肩与画框有间隙。',
          'Zoom out from 60 mm to 32–42 mm. Leave space between the frame and the heads and shoulders at the ends.',
        ),
        l(
          '对中间人物合焦，拍后分别检查前后排。',
          'Focus on the middle person. Check both rows after the shot.',
        ),
      ],
      why: l(
        '约 38 mm 为边缘留出余量。真机拍摄还可以连拍几张，减少眨眼影响。',
        'About 38 mm gives room at the edges. In the field take several frames to reduce the risk of blinks.',
      ),
      start: { mode: 'SCN', scn: 'portrait', focalLengthMm: 60 },
      demo: { mode: 'SCN', scn: 'group', focalLengthMm: 38 },
      goals: [
        set('scn', 'group'),
        range('focalLengthMm', 32, 42),
        max('nearM', 3.6),
        min('farM', 6),
      ],
    },
    {
      id: 84,
      scene: 'lake',
      manual: 'UG-02_BasicShooting_0070.html',
      title: l('把风光层次铺开', 'Build layers in a landscape'),
      task: l(
        '启用 SCN 风光，安排水面、红帆与远山，让清晰区覆盖远山。',
        'Use SCN Landscape to layer water, sail and peaks. Keep the distant mountains within depth of field.',
      ),
      concept: l(
        '风光模式偏向较大的景深，并突出自然景物的蓝与绿。相机能选曝光，却不会替你安排前、中、远景。',
        'Landscape favours depth of field and brings out blues and greens. You still arrange foreground, middle distance and background.',
      ),
      steps: [
        l(
          '转到 SCN，按 Q/SET 后用主拨盘选风光并确认。变焦环退至 28–35 mm，把近岸也纳入画面。',
          'Select SCN, press Q/SET and use the Main dial to choose Landscape. Confirm and zoom out to 28–35 mm to include the nearby shore.',
        ),
        l(
          '让红帆靠右三分线，留出水面。需要网格时，从 MENU → 基本区拍摄 3 → 拍摄信息显示 → 显示网格线选 3×3。',
          'Place the sail near the right third and include some water. For a grid use MENU → Basic Zone Shooting 3 → Shooting info. disp. → Grid display → 3×3.',
        ),
        l(
          '以船为焦点，拍摄后检查远山边缘。',
          'Focus on the boat and check the mountain edges in playback.',
        ),
      ],
      why: l(
        '广角给中景主体留出相邻空间，远界足够远时，红帆与山体轮廓都能保持清楚。',
        'Wide framing leaves space around the middle-distance subject. Enough depth keeps the sail and distant ridge distinct.',
      ),
      start: { mode: 'A+' },
      demo: { mode: 'SCN', scn: 'landscape', focalLengthMm: 30 },
      goals: [
        set('scn', 'landscape'),
        max('focalLengthMm', 35),
        min('farM', 440),
        place(2 / 3, 0.5, 0.11),
      ],
    },
    {
      id: 85,
      scene: 'dusk',
      manual: 'UG-02_BasicShooting_0080.html',
      title: l('全景先找扫描路线', 'Plan a panorama sweep'),
      task: l(
        '在 SCN 全景拍摄中以 35–50 mm 预演水平扫描，把红帆放在中段。',
        'In SCN Panoramic shot, rehearse a horizontal sweep at 35–50 mm with the sail near the middle.',
      ),
      concept: l(
        '真机在持续全按时拼合沿一个方向拍下的画面。近处栏杆容易受视差影响，移动目标也可能产生接缝。本课评估模式和中段取景。',
        'The body combines frames during a sweep while the shutter stays fully pressed. Nearby rails can show parallax and moving subjects can leave seams. This task grades mode and central framing.',
      ),
      steps: [
        l(
          '机顶选 SCN，按 Q/SET 用主拨盘选全景拍摄。调到 35–50 mm，按星号下方的对焦点选择键选扫描方向。',
          'Choose SCN, press Q/SET and select Panoramic shot with the Main dial. Set 35–50 mm and use AF point selection below the star to choose the sweep direction.',
        ),
        l(
          '先试转机身找到起点和终点，让红帆位于中段。回到起点半按合焦，全按并沿箭头匀速转动，结束时松开。',
          'Rehearse the sweep with the sail in the middle. At the starting position half-press to focus, then hold the shutter fully down and turn smoothly along the arrow. Release to finish.',
        ),
        l(
          '检查远岸有没有断开。模拟器辅助扫描对准中段拍一次即可。手动扫描从起点按住快门并跟箭头转动（空格加方向键）。',
          'Check the shore for seams. In the simulator, assisted scanning needs one shot aimed at the middle. For manual scanning start at one end and follow the arrow with the shutter held down (Space plus an arrow key).',
        ),
      ],
      why: l(
        '保留红帆作为中段参照，首尾都留余量，方便检查扫描时是否逐渐偏离水平。',
        'The sail is a useful midpoint. Allow margin at both ends and use the midpoint to catch gradual drift.',
      ),
      start: { mode: 'SCN', scn: 'landscape', focalLengthMm: 28 },
      demo: { mode: 'SCN', scn: 'panorama', focalLengthMm: 40 },
      goals: [set('scn', 'panorama'), range('focalLengthMm', 35, 50), place(0.5, 0.5, 0.14)],
    },
    {
      id: 86,
      scene: 'race',
      manual: 'UG-02_BasicShooting_0090.html',
      title: l('运动模式抢位置', 'Pick the instant in Sports'),
      task: l(
        '用运动模式默认高速连拍，在赛车进入中央区域时抓一张。',
        'Use Sports with its default high-speed drive and capture the car near the centre.',
      ),
      concept: l(
        '运动模式偏向快速快门和连续追焦。预先选好动作最有表现力的位置，等主体进入后再短连拍。',
        'Sports favours speed and continuous focus. Choose where the action will read best before the subject reaches it, then use a short burst.',
      ),
      steps: [
        l(
          '模式转盘选 SCN，按 Q/SET，主拨盘选运动并确认。看驱动图标是否为高速连拍 H。',
          'Set the mode dial to SCN, press Q/SET, turn the Main dial to Sports and confirm. Look for the H high-speed continuous drive symbol.',
        ),
        l(
          '左手转到 100–150 mm，在固定看台上把画面中央对准赛车即将通过的位置，两边留出跟踪余地。',
          'Zoom to 100–150 mm with your left hand. From a fixed viewing spot, centre the expected crossing and leave room to track on both sides.',
        ),
        l(
          '车头一入画就半按，蓝框跟住车身后在中央附近全按短连拍。回放比较前后两张。',
          'Half-press as the car enters. Once the blue frame follows it, press fully for a brief burst near the centre and compare adjacent frames.',
        ),
      ],
      why: l(
        '较短的长焦端给车辆进入和离开画面留下余地。若目标是单帧极清晰，回到 Tv 自选更快的快门。',
        'The short end of the telephoto gives room for entry and exit. For a stricter single-frame freeze, choose a faster shutter in Tv.',
      ),
      start: { mode: 'A+' },
      demo: { mode: 'SCN', scn: 'sports', focalLengthMm: 120, drive: 'high' },
      goals: [
        set('scn', 'sports'),
        set('drive', 'high'),
        range('focalLengthMm', 100, 150),
        place(0.5, 0.5, 0.18),
      ],
    },
    {
      id: 87,
      scene: 'street',
      manual: 'UG-02_BasicShooting_0100.html',
      title: l('儿童模式与活动空间', 'Leave room with Kids mode'),
      task: l(
        '用街角行人代练儿童模式，把人物留在左侧，右方预留行动空间。',
        'Practise Kids mode with the street figure as a stand-in. Keep the subject left and leave room on the right.',
      ),
      concept: l(
        '儿童模式适合活跃表情，默认高速连拍。真机拍摄时先选与孩子视线接近的高度，并留意移动方向。',
        'Kids mode suits lively expressions and defaults to high-speed drive. On location, begin near the child’s eye level and look ahead in the direction of travel.',
      ),
      steps: [
        l(
          '在 SCN 按机背 Q/SET，主拨盘把合影换成儿童。观察驱动模式是否切到高速连拍。',
          'In SCN press rear Q/SET. Turn the Main dial from Group Photo to Kids. Check that drive mode shows High-speed continuous.',
        ),
        l(
          '先拿街角行人做站位练习。转变焦环到约 40 mm，蹲低一点取景，把人放在左三分线。',
          'Use the street pedestrian as a stand-in. Zoom to about 40 mm, lower your viewpoint slightly and put the person near the left third.',
        ),
        l(
          '向右留活动空间。半按跟随，在表情或步态改变的一瞬间全按，拍两三张就松开。',
          'Leave room to move on the right. Half-press to follow. As the expression or stride changes, press fully for a few frames and release.',
        ),
      ],
      why: l(
        '保留行动空间能让突然的动作仍在取景范围内。实拍先观察再抓表情，减少无目的的长连拍。',
        'Leaving room helps keep a sudden move in the frame. Watch for an expression before starting a short burst.',
      ),
      start: { mode: 'SCN', scn: 'group' },
      demo: { mode: 'SCN', scn: 'kids', drive: 'high', focalLengthMm: 40 },
      goals: [set('scn', 'kids'), set('drive', 'high'), place(1 / 3, 0.5, 0.09)],
    },
    {
      id: 88,
      scene: 'race',
      manual: 'UG-02_BasicShooting_0110.html',
      title: l('摇摄要跟到快门之后', 'Follow through a pan'),
      task: l(
        '选摇摄和灵活区域 1，尝试在跟随赛车时让它保持在画面中央附近。',
        'Select Panning with Flexible Zone 1. Follow the car and keep it near centre.',
      ),
      concept: l(
        '摇摄让相机随主体同向转动，背景相对画面移动。真机的额外运动补偿依镜头兼容性而定，本课还检查主体拖影。',
        'In a pan, the camera turns with the subject and the background moves across the frame. Extra correction on the R8 depends on the lens. This exercise also measures subject blur.',
      ),
      steps: [
        l(
          'SCN 下按 Q/SET，主拨盘从运动切到摇摄。再进速控，把自动对焦区域设为灵活区域 1。',
          'In SCN press Q/SET and turn the Main dial from Sports to Panning. Reopen Quick Control and set AF area to Flexible Zone AF 1.',
        ),
        l(
          '用 100–135 mm。先找车身标记半按跟焦，从腰部匀速向右转。对比最小与中等摇摄效果下的快门。',
          'Use 100–135 mm. Half-press on a spot on the car and turn smoothly to the right from your waist. Compare shutter speeds at Minimum and Medium panning effects.',
        ),
        l(
          '车到中间全按，继续同速跟车再停。模拟器先用辅助摇摄，后试手动摇摄（按住 →，按空格时继续跟随）。',
          'Press fully near the centre and keep turning at the same speed before stopping. In the simulator try assisted, then manual panning (hold → and keep following as you press Space).',
        ),
      ],
      why: l(
        '按下快门就停转，会让车辆在曝光后半段继续滑过画面。练习时先求跟随平稳，再求更长的背景线。',
        'Stopping at the press lets the car slip across the frame during the remainder of the exposure. Aim for smooth following before seeking longer streaks.',
      ),
      start: { mode: 'SCN', scn: 'sports' },
      demo: { mode: 'SCN', scn: 'panning', focalLengthMm: 100, afArea: 'zone1' },
      goals: [
        set('scn', 'panning'),
        set('afArea', 'zone1'),
        range('focalLengthMm', 100, 135),
        range('motion', 0, 8),
        place(0.5, 0.5, 0.18),
      ],
    },
    {
      id: 89,
      scene: 'flower',
      manual: 'UG-02_BasicShooting_0120.html',
      title: l('微距模式不能突破镜头极限', 'Close-up mode has lens limits'),
      task: l(
        '选择 SCN 微距，使用 60–70 mm，在最近对焦距离外填满花朵细节。',
        'Select SCN Close-up at 60–70 mm. Fill the frame with flower detail while staying outside minimum focus.',
      ),
      concept: l(
        '微距模式会选择适合小物体的设置。镜头实际能达到的放大倍率和最短对焦距离仍由镜头设计决定。',
        'Close-up mode chooses settings for small subjects. The optical design still sets the available magnification and minimum focus distance.',
      ),
      steps: [
        l(
          '用 RF28–70mm。模式转盘选 SCN，按 Q/SET，主拨盘选微距并确认。留意在近距离不要挡住花上的光。',
          'Use the RF28–70mm. Choose SCN, press Q/SET, turn the Main dial to Close-up and confirm. At close range watch for your own shadow on the flower.',
        ),
        l(
          '转变焦环到 60–70 mm，机身焦平面离花约 40–55 厘米。半按若不合焦，先后退一点再试。',
          'Zoom to 60–70 mm. Keep about 40–55 cm between the flower and the focal plane mark. If a half-press fails to focus, move back a little.',
        ),
        l(
          '对花蕊拍一张，检查近处花瓣是否遮挡主体。',
          'Focus on the centre. Check whether any near petal obscures it.',
        ),
      ],
      why: l(
        '70 mm 在这个位置能放大花蕊，仍留出合焦余量。真正需要更高倍率时应选择合适的微距镜头。',
        'At this position 70 mm enlarges the flower while keeping some focus margin. For greater reproduction ratios choose a suitable macro lens.',
      ),
      start: { mode: 'A+', focalLengthMm: 35 },
      demo: { mode: 'SCN', scn: 'closeup', focalLengthMm: 70 },
      goals: [set('scn', 'closeup'), range('focalLengthMm', 60, 70), range('distance', 0.4, 0.55)],
    },
    {
      id: 90,
      scene: 'food',
      manual: 'UG-02_BasicShooting_0130.html',
      title: l('食物模式下安排桌面', 'Compose the table in Food mode'),
      task: l(
        '在食物模式下把拉花移到右侧，让旁边的桌面进入画面。',
        'In Food mode place the foam on the right and include part of the surrounding table.',
      ),
      concept: l(
        '食物模式偏向明亮的表现，并减轻暖光造成的偏红。自动设置以后仍要自己处理餐具边缘、反光与空隙。',
        'Food mode favours a bright result with less redness under warm lamps. You still control tableware edges, reflections and space.',
      ),
      steps: [
        l(
          '在 SCN 按 Q/SET，用主拨盘选「食物」并确认。再进速控找色调，朝冷色调一格，和标准色调下的奶泡比较。',
          'In SCN press Q/SET and choose Food with the Main dial. Confirm, reopen Quick Control and move Color tone one step towards cool. Compare the foam with Standard.',
        ),
        l(
          '变焦环从 70 mm 退回约 42 mm。观察哪些餐具能交代咖啡馆环境，哪些只会从边角伸进来。',
          'Zoom back from 70 mm to about 42 mm. Choose which table items describe the café and which just intrude at the edges.',
        ),
        l(
          '把拉花移到右三分线，检查杯沿再拍。',
          'Place the foam on the right third. Check the rim and shoot.',
        ),
      ],
      why: l(
        '稍宽的取景可以说明咖啡所处的环境，右侧拉花与左侧桌面构成主次关系。',
        'A slightly wider view puts the drink in context. The foam on the right takes priority over the table on the left.',
      ),
      start: { mode: 'A+', focalLengthMm: 70 },
      demo: { mode: 'SCN', scn: 'food', foodTone: -1, focalLengthMm: 42 },
      goals: [set('scn', 'food'), range('focalLengthMm', 35, 48), place(0.64, 0.5)],
    },
    {
      id: 91,
      scene: 'night-portrait',
      manual: 'UG-02_BasicShooting_0140.html',
      title: l('夜景人像的准备动作', 'Prepare for Night Portrait'),
      task: l(
        '在灯下人像中启用 SCN 夜景人像和三脚架，拍到人物和周围的夜色。',
        'Use SCN Night Portrait and a tripod to include both the person and surrounding night light.',
      ),
      concept: l(
        '真机夜景人像需要外接闪光灯给人物补光，较慢的快门记录背景。这里近似呈现补光效果，现场需另配闪光灯。',
        'Night Portrait on the R8 requires an external flash to light the person. A slower shutter captures the background. The simulator approximates fill light. You need an actual flash on location.',
      ),
      steps: [
        l(
          '架稳相机，实机准备好兼容外接闪光灯。转到 SCN，按机背 Q/SET，用主拨盘选夜景人像并确认。',
          'Mount the camera and prepare a compatible external flash for a real shoot. Turn to SCN, press rear Q/SET, select Night Portrait with the Main dial and confirm.',
        ),
        l(
          '转变焦环至 28–40 mm，留出夜景灯光。注意别让最亮的灯点紧挨人物头部。',
          'Zoom to 28–40 mm and leave room for the lights. Keep the brightest points clear of the person’s head.',
        ),
        l(
          '对人物拍摄。真机要提醒人物在闪光后继续保持姿势。',
          'Photograph the subject. On location ask the person to hold still after the flash.',
        ),
      ],
      why: l(
        '相机稳定能保留背景边缘，人物稳定能减少环境光造成的重影。两者需要分别照顾。',
        'A still camera preserves the background edges. A still subject reduces ghosting from ambient light. Both matter.',
      ),
      start: { mode: 'SCN', scn: 'portrait' },
      demo: { mode: 'SCN', scn: 'nightPortrait', focalLengthMm: 35, tripod: true },
      goals: [set('scn', 'nightPortrait'), set('tripod', true), range('focalLengthMm', 28, 40)],
    },
    {
      id: 92,
      scene: 'dim-interior-evening',
      manual: 'UG-02_BasicShooting_0150.html',
      title: l('找一个不会走动的夜景', 'Choose a still night subject'),
      task: l(
        '在手持夜景模式下，打开镜头 IS，手持拍灯下静物。',
        'Use Handheld Night Scene with lens IS and no tripod on a lamp-lit still life.',
      ),
      concept: l(
        '真机会连续拍下四张再对齐合成。快速移动的车辆可能留下重影，静物能让你先专注握持稳定性。',
        'The R8 aligns and combines four frames. A moving vehicle may leave ghosts. A still life lets you focus on keeping the camera steady.',
      ),
      steps: [
        l(
          '把镜头侧面的 STABILIZER 拨到 ON。离开脚架，模式转盘拨 SCN，按 Q/SET 用主拨盘选手持夜景。',
          'Slide the lens STABILIZER switch to ON. Work handheld, turn the mode dial to SCN and press Q/SET to choose Handheld Night Scene with the Main dial.',
        ),
        l('焦距退到约 35 mm，双肘靠稳。', 'Zoom out to about 35 mm and brace your elbows.'),
        l(
          '对陶罐半按合焦。全按一次后保持握姿，等四张连拍完成再放下相机，放大检查罐口有无重影。',
          'Half-press on the vase. Press fully once and hold your posture until all four shots are complete. Then lower the camera and magnify the rim to check for ghosting.',
        ),
      ],
      why: l(
        '无须等行人离开的静物适合第一次练习。示范用于理解拍摄条件，真实多帧效果还受帧间移动影响。',
        'A still life removes the timing problem of people crossing. This example teaches the conditions. Actual stacking depends on movement between frames.',
      ),
      start: { mode: 'P', tripod: true, isOn: false },
      demo: { mode: 'SCN', scn: 'handheldNight', focalLengthMm: 35, isOn: true, tripod: false },
      goals: [
        set('scn', 'handheldNight'),
        set('tripod', false),
        set('isOn', true),
        max('focalLengthMm', 45),
      ],
    },
    {
      id: 93,
      scene: 'portrait',
      manual: 'UG-02_BasicShooting_0160.html',
      title: l('让逆光主体保持静止', 'Hold still for HDR Backlight'),
      task: l(
        '用 SCN HDR 逆光控制，把明亮的背景与静止人物一起收入画面。',
        'Use SCN HDR Backlight Control to include both the bright background and the still portrait subject.',
      ),
      concept: l(
        '真机会合成三张亮度不同的照片，帮助保留高反差中的阴影细节。主体在三张之间移动时，轮廓可能重叠。',
        'The camera combines three exposures to help retain shadow detail in a high-contrast scene. Subject movement between them can leave multiple outlines.',
      ),
      steps: [
        l(
          '三脚架固定机位，转到 SCN，按机背 Q/SET。用快门旁的主拨盘选 HDR 逆光控制，再按 Q/SET 确认。',
          'Set a tripod, turn to SCN and press rear Q/SET. Select HDR Backlight Control with the Main dial near the shutter and confirm with Q/SET.',
        ),
        l(
          '用 40–55 mm，同时保留人脸和背景亮部。',
          'Use 40–55 mm and include both face and bright background.',
        ),
        l(
          '等人站稳再半按对准脸。全按一次，等整组完成，放大检查面部和明亮背景交界处。',
          'Wait for the subject to settle, then half-press on the face. Press fully once, let the sequence finish and magnify the boundary with the bright background.',
        ),
      ],
      why: l(
        '选择静止主体和稳定机位能减少合成错位。人物持续运动时，单张点测脸部通常更可控。',
        'A still subject and camera reduce alignment errors. If the person keeps moving, a single frame spot-metered on the face is easier to control.',
      ),
      start: { mode: 'A+' },
      demo: { mode: 'SCN', scn: 'hdrBacklight', focalLengthMm: 50, tripod: true },
      goals: [set('scn', 'hdrBacklight'), set('tripod', true), range('focalLengthMm', 40, 55)],
    },
    {
      id: 94,
      scene: 'bird',
      manual: 'UG-02_BasicShooting_0170.html',
      title: l('安静观察栖鸟', 'A quiet frame of a perched bird'),
      task: l(
        '远距离用 SCN 静音快门单拍，保持 300 mm 以上焦距。',
        'Use SCN Silent shutter for a single frame from a distance at 300 mm or longer.',
      ),
      concept: l(
        '静音快门关闭提示和快门释放声，并使用电子快门。镜头对焦或光圈动作仍可能有声，快速运动和频闪灯下要留意变形与条纹。',
        'Silent shutter suppresses beeps and release sounds and uses electronic shutter. Lens focusing or aperture movement may remain audible. Fast motion and flickering lights can cause distortion or banding.',
      ),
      steps: [
        l(
          '留在 SCN，按十字键中央 Q/SET，主拨盘把运动改成静音快门，确认驱动已为单拍。',
          'In SCN press Q/SET in the cross keys. Turn the Main dial from Sports to Silent shutter and check for single shooting.',
        ),
        l(
          '保持约 8 米距离。先在 150 mm 找到鸟，左手缓慢转到 300–400 mm，尽量减少突然的动作。',
          'Stay around 8 m away. Find the bird at 150 mm, then slowly zoom to 300–400 mm with your left hand and avoid sudden movements.',
        ),
        l(
          '等鸟停在枝头再拍，检查眼睛与枝条。',
          'Wait for a still moment and inspect the eye and branch after shooting.',
        ),
      ],
      why: l(
        '长焦让你留在原地取景。现场应尊重野生动物的活动范围，不为拍照逼近或惊扰。',
        'The long lens lets you frame from where you are. In the field, leave wildlife room and avoid disturbing it for a picture.',
      ),
      start: { mode: 'SCN', scn: 'sports', focalLengthMm: 150 },
      demo: { mode: 'SCN', scn: 'silent', focalLengthMm: 380, drive: 'single' },
      goals: [
        set('scn', 'silent'),
        set('drive', 'single'),
        min('focalLengthMm', 300),
        min('distance', 7),
      ],
    },
  ],
}
