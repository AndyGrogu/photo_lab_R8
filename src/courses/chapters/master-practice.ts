import { local as l } from '../../i18n'
import { manual, max, place, range, set } from '../guide'
import type { Unit } from '../types'

export const masterPractice: Unit = {
  id: 22,
  title: l('实战收官 · 从取景到交片', 'Final assignments · Frame to finish'),
  description: l(
    '换个模式找到同一个菜单，借两只拨盘和机背按键应对偏色、暗光、强反差与闪烁。',
    'Find familiar controls in a different mode. Use both dials and rear buttons to tackle colour casts, low light, contrast and flicker.',
  ),
  lessons: [
    {
      id: 195,
      scene: 'balloon',
      manual: manual.shootingInfo,
      title: l('绿色 A+ 的网格藏在哪一页', 'Find the grid in green A+'),
      task: l(
        '留在 A+，用机身 MENU 打开 3×3，把条纹气球放在左上交点，保留沙丘的起伏。',
        'Stay in A+. Use the camera MENU to enable 3×3 and place the striped balloon on the upper-left crossing with room for the dunes.',
      ),
      concept: l(
        '基本拍摄区隐藏一部分菜单，页码和创意区不同。遇到拍摄 9 消失，先看模式转盘，再按项目名称寻找。',
        'Basic Zone hides some menus and changes the page numbers. If Shooting 9 has disappeared, check the mode dial and look for the setting by name.',
      ),
      steps: [
        l(
          '机顶左肩选静止图像，右肩模式转盘转到绿色 A+。按机背左上 MENU，在红色拍摄标签下用主拨盘到第 3 页。',
          'Choose stills on the left shoulder and green A+ on the right. Press MENU at upper left on the back. In the red shooting tab use the Main dial for page 3.',
        ),
        l(
          '右拇指转速控转盘选第 4 项「拍摄信息显示」。按中央 Q/SET，下一层也选第 4 项「显示网格线」。按 Q/SET，选 3×3 再确认。',
          'Turn the Quick Control dial to row 4, Shooting info. disp. Press Q/SET. Select row 4 again, Grid display. Press Q/SET, select 3×3 and confirm.',
        ),
        l(
          '半按退出菜单。先用 65 mm，镜头稍向右下方转，让气球来到左上交点。重新对气球合焦，检查篮子有没有被沙脊吞没。',
          'Half-press to exit. At 65 mm aim a little down and right to bring the balloon to the top-left crossing. Refocus and check the basket against the ridge.',
        ),
      ],
      why: l(
        '气球上移后，下方多出的空间能交代地貌和高度。A+ 可以让你先专心选这个位置。转回 Av 时，同名选项在拍摄 9 第 3 项。',
        'Placing the balloon high leaves space below to describe the terrain and suggest height. A+ frees your attention for placement. Back in Av, the same item is row 3 on Shooting 9.',
      ),
      start: { mode: 'A+' },
      demo: { mode: 'A+' },
      goals: [
        { type: 'operation', action: 'gridThirds' },
        set('mode', 'A+'),
        place(1 / 3, 1 / 3, 0.067),
      ],
    },
    {
      id: 196,
      scene: 'tea',
      manual: manual.wbShift,
      title: l('茶汤要暖，瓷杯少一点黄', 'Warm tea with a cleaner porcelain rim'),
      task: l(
        '保持 4600 K，进机身白平衡偏移菜单，向蓝色 B 校正两格。保留茶色，检查浅色杯沿。',
        'Keep 4600 K. Use the camera’s WB shift menu to move two steps towards blue, B. Preserve the amber tea and check the pale rim.',
      ),
      concept: l(
        '白平衡偏移在现有设置上做微调。左 B 蓝、右 A 琥珀，上 G 绿、下 M 洋红。先认偏色方向，每次只动一个轴。',
        'WB shift fine-tunes an existing setting. Left is B for blue, right A for amber, up G for green and down M for magenta. Identify the cast and adjust one axis at a time.',
      ),
      steps: [
        l(
          '机顶选 Av，转主拨盘设 f/5.6。按 MENU → 红色拍摄 4 → 白平衡，确认 K 为 4600。先看白色杯沿偏不偏黄。',
          'Select Av and set f/5.6 with the Main dial. In MENU → red Shooting 4 → White balance check K at 4600. Look for yellow in the cup rim.',
        ),
        l(
          '同页第 3 项选「白平衡偏移/包围」，按 Q/SET。由中心按十字键左键两次，看方点移到 B2，绿／洋红方向保持零。',
          'Choose row 3, WB Shift/Bkt., and press Q/SET. From the centre press the left cross key twice to move the dot to B2. Leave green/magenta at zero.',
        ),
        l(
          '按 Q/SET 确认，半按退出。对杯中的茶汤合焦后拍摄。对照校正前后的杯沿，拍完在同一设置画面把方点移回中央。',
          'Confirm with Q/SET, then half-press to exit. Focus on the tea and shoot. Compare the rim before and after correction. Return the dot to the centre when done.',
        ),
      ],
      why: l(
        '窗边的光约 4400 K，相机按 4600 K 处理会略偏暖。向 B 微调可减轻黄调。实机在这页转速控转盘会设置白平衡包围，本课只用十字键移一个点。',
        'The window light is about 4400 K. A 4600 K setting gives slight warmth, so a small move to B reduces yellow. On the R8, turning Quick Control here sets WB bracketing. Use the cross keys to move just one dot.',
      ),
      start: { mode: 'Av', aperture: 5.6, iso: 400, wb: 'kelvin', kelvin: 4600 },
      demo: { mode: 'Av', aperture: 5.6, iso: 400, wb: 'kelvin', kelvin: 4600, wbAB: -2, wbGM: 0 },
      goals: [
        { type: 'operation', action: 'wbShift' },
        set('wb', 'kelvin'),
        set('kelvin', 4600),
        set('wbAB', -2),
        set('wbGM', 0),
      ],
    },
    {
      id: 197,
      scene: 'guitar',
      manual: manual.quick,
      title: l('在黑底速控屏抢回两档快门', 'Gain two stops on the black settings screen'),
      task: l(
        '用 INFO 切到黑底拍摄设置信息屏，再从 Q/SET 将 ISO 400 升至 1600，用 1/100 秒或更快拍清第十二品。',
        'Use INFO to reach the black shooting settings screen. Raise ISO 400 to 1600 with Q/SET and capture the twelfth fret at 1/100 s or faster.',
      ),
      concept: l(
        '黑底拍摄设置信息屏把常用参数排成多行。按 Q/SET 后用十字键选格子，主拨盘或速控转盘改值。屏幕上的行列与叠加在取景画面上的速控不同。',
        'On the black shooting settings screen, settings occupy several rows. Press Q/SET, select a cell with the cross keys and turn either dial. The arrangement differs from the shooting overlay.',
      ),
      steps: [
        l(
          '在 Av 用 70 mm、f/5.6 和 ISO 400。半按读出约 1/30 秒。松开快门，按机背十字键左上方的 INFO，直到出现黑底参数屏。',
          'Use Av at 70 mm, f/5.6 and ISO 400. Half-press for a reading near 1/30 s. Release and cycle INFO above and left of the cross keys until the black settings screen appears.',
        ),
        l(
          '按十字键中央 Q/SET，移动选框到右上角的 ISO。食指转主拨盘，经过 800 到 1600，确认读数是固定数值。',
          'Press Q/SET in the middle of the cross keys and move the selection to ISO at upper right. Turn the Main dial past 800 to 1600. Check for a fixed value.',
        ),
        l(
          '半按返回取景。若背屏仍显示参数，松开后按 INFO 切回实时画面。对准第十二品镶嵌，核对快门再拍。',
          'Half-press to return. If the settings screen remains, release and use INFO to restore the live view. Aim at the twelfth fret inlay, check the speed and shoot.',
        ),
      ],
      why: l(
        '光线和 f/5.6 都不动，ISO 翻两次让曝光从约 1/30 缩至 1/125 秒。近距离更容易看出晃动，先保住镶嵌的细边，再比较木纹里的噪点。',
        'With light and f/5.6 fixed, doubling ISO twice shortens the exposure from about 1/30 to 1/125 s. At close range shake shows readily. Check the fine inlay edge before comparing noise in the wood.',
      ),
      start: { mode: 'Av', aperture: 5.6, iso: 400 },
      demo: { mode: 'Av', aperture: 5.6, iso: 1600 },
      goals: [
        { type: 'operation', action: 'blackIso' },
        set('iso', 1600),
        max('shutterSeconds', 1 / 100),
        range('aperture', 5, 6.3),
      ],
    },
    {
      id: 198,
      scene: 'skyline',
      manual: manual.aeb,
      title: l('用三次曝光保护桥灯细节', 'Bracket the skyline to protect highlights'),
      task: l(
        '架稳相机，进曝光补偿/AEB 菜单，把基准减 2/3 档，三张的相邻间隔也设成 2/3 档。比较桥灯和江面。',
        'Mount the camera. In Expo.comp./AEB set the centre to −2/3 stop and the interval to 2/3 stop for three shots. Compare bridge lights and reflections.',
      ),
      concept: l(
        '补偿移动整组的中心，包围间隔决定三张之间相差多少。让最亮一张刚好回到原读数，就能给桥灯留出两种更暗的选择。',
        'Compensation moves the centre of the set. Bracketing changes the spacing. Keep the brightest frame at the original reading to get two darker choices for the bridge lights.',
      ),
      steps: [
        l(
          '脚架上用 Av、f/8、ISO 100 和单拍。机背 MENU → 自定义功能 1，确认增量 1/3 级、顺序 0 → − → ＋、数量 3 张。',
          'Use Av, f/8, ISO 100 and single shooting on a tripod. In rear MENU → Custom Functions 1 check third-stop increments, order 0 → − → + and three shots.',
        ),
        l(
          '红色拍摄 2 第 1 项「曝光补偿/AEB」。用机背左键把中点向左移两格，再用食指转主拨盘将两侧标记各分开两格，按 Q/SET 确认。',
          'Open Expo.comp./AEB in red Shooting 2, row 1. Press the left cross key twice to move the centre left. Turn the Main dial to spread each side by two clicks and confirm with Q/SET.',
        ),
        l(
          '半按退出，先对桥塔合焦。保持构图，全按三次拍完整组。按回放和 INFO 比较灯带与暗楼，结束后清零补偿和 AEB。',
          'Half-press to exit. Focus on the tower and press fully three times without changing the framing. Use playback and INFO to compare lights and buildings. Reset compensation and AEB.',
        ),
      ],
      why: l(
        '相对原始测光，三次依序约为 −2/3、−1⅓、0 EV。f/8 和 ISO 100 固定，快门约为 1.3、0.8 和 2 秒。亮度和车轨长度会一起变。',
        'Against the original reading the exposures are about −2/3, −1⅓ and 0 EV in order. At f/8 and ISO 100 the times are roughly 1.3, 0.8 and 2 s. Trail length changes with brightness.',
      ),
      start: { mode: 'Av', aperture: 8, iso: 100, tripod: true, drive: 'single' },
      demo: {
        mode: 'Av',
        aperture: 8,
        iso: 100,
        tripod: true,
        drive: 'single',
        compensation: -2 / 3,
        aeb: 2 / 3,
      },
      goals: [
        { type: 'operation', action: 'aebMenu' },
        set('compensation', -2 / 3),
        set('aeb', 2 / 3),
        set('aebCount', 3),
        set('tripod', true),
        range('bracketError', -0.95, -0.38),
      ],
    },
    {
      id: 199,
      scene: 'watch',
      manual: manual.area,
      title: l('越过表镜的反光对准指针轴心', 'Focus on the pivot through watch glass'),
      task: l(
        '先按对焦点选择键，再用 M-Fn 从整个区域切到定点自动对焦，把焦点放在表盘中心的小轴上。',
        'Press AF point selection, then use M-Fn to switch from Whole area to Spot AF. Focus on the tiny pivot in the centre of the dial.',
      ),
      concept: l(
        '先按哪个键会改变下一步的作用。单独按 M-Fn 打开成组功能，先按对焦点选择键再按 M-Fn 则能切换对焦区域。',
        'The first button changes the role of the next. M-Fn alone opens paired functions. After AF point selection it changes the AF area instead.',
      ),
      steps: [
        l(
          '架好三脚架，镜身拨 AF。用 Av、340 mm、f/11 和单次自动对焦。先找表镜反光，再看指针交汇处。',
          'Set up a tripod and switch the lens to AF. Use Av, 340 mm, f/11 and One-Shot. Find reflections and then the pivot where the hands meet.',
        ),
        l(
          '按机背右上星号正下方的自动对焦点选择键。接着按快门后方 M-Fn，直到区域变成最小的「定点自动对焦」。',
          'Press AF point selection directly below the star at upper right on the back. Then press M-Fn behind the shutter until you see Spot AF, the smallest area.',
        ),
        l(
          '用十字键把小框放在指针轴心边缘。半按确认变绿，全按拍照。回放放大看金属边线与附近刻度。',
          'Use the cross keys to put the frame on the edge of the pivot. Half-press for green and shoot. Magnify the metal edge and nearby markings in playback.',
        ),
      ],
      why: l(
        '340 mm 靠近最近对焦距离时，收到 f/11 仍只有几毫米景深。定点缩小搜索范围，轴心边缘比纯亮的表镜更容易提供合焦参照。',
        'At 340 mm near the focus limit, even f/11 gives only a few millimetres of depth. Spot AF narrows the search. The pivot edge offers stronger contrast than a featureless reflection.',
      ),
      start: {
        mode: 'Av',
        aperture: 11,
        iso: 100,
        tripod: true,
        af: 'oneShot',
        afArea: 'whole',
        subject: 'none',
      },
      demo: {
        mode: 'Av',
        aperture: 11,
        iso: 100,
        tripod: true,
        af: 'oneShot',
        afArea: 'spot',
        subject: 'none',
      },
      goals: [
        { type: 'operation', action: 'afAreaMfn' },
        set('afArea', 'spot'),
        set('af', 'oneShot'),
        max('focusError', 0.004),
      ],
    },
    {
      id: 200,
      scene: 'keyboard',
      manual: manual.antiFlicker,
      title: l('看不见的闪烁，拍得出的亮暗差', 'Detect flicker before the final shot'),
      task: l(
        '用电子前帘，在 Q 速控的防闪烁拍摄项目按 INFO 检测，再启用防闪烁。以约 1/250 秒拍清 W 键。',
        'Use electronic first curtain. In Quick Control select Anti-flicker shooting, press INFO to detect and enable it. Photograph the W key at about 1/250 s.',
      ),
      concept: l(
        '这排键帽受 100 Hz 闪烁光照明，一个周期为 1/100 秒。1/250 秒只取到一段周期，拍摄时刻不同，亮度可能不同。',
        'The lamp over these keys flickers at 100 Hz. Each cycle takes 1/100 s. At 1/250 s a frame samples part of that cycle, so release timing can change brightness.',
      ),
      steps: [
        l(
          '模式转盘选 Tv，主拨盘设 1/250 秒。按 MENU → 拍摄 7 → 快门模式选电子前帘。半按返回，ISO 留在自动。',
          'Select Tv and set 1/250 s with the Main dial. In MENU → Shooting 7 → Shutter mode select Elec. 1st-curtain. Half-press to return and keep Auto ISO.',
        ),
        l(
          '按机背十字键中央 Q/SET，选右列返回箭头下的「防闪烁拍摄」。按十字键左上方的 INFO 检测，读提示后转主拨盘选启用。',
          'Press rear Q/SET and select Anti-flicker shoot. below the return arrow on the right. Press INFO above the cross keys to detect, read the result and turn the Main dial to Enable.',
        ),
        l(
          '半按退出，确认 W 键字母清楚。用同一构图连拍几次，比较相邻键帽与背景灯带。换光源后重新检测。',
          'Half-press to return and check focus on the W legend. Make several exposures from one position and compare the keys with the light strip. Detect again if the lighting changes.',
        ),
      ],
      why: l(
        '普通防闪烁拍摄检测 100 或 120 Hz，选影响较小的时刻释放快门。它可能增加时滞，连拍间隔也可能改变。实拍遇到其他频率的灯，要另外测试快门。',
        'Standard anti-flicker detects 100 or 120 Hz and times release to limit the effect. Shutter lag can increase and burst intervals can vary. For other lights, test shutter speeds on location.',
      ),
      start: {
        mode: 'Tv',
        shutterSeconds: 1 / 250,
        shutterMode: 'efcs',
        antiFlicker: false,
        iso: 0,
      },
      demo: { mode: 'Tv', shutterSeconds: 1 / 250, shutterMode: 'efcs', antiFlicker: true, iso: 0 },
      goals: [
        { type: 'operation', action: 'flickerCheck' },
        set('shutterMode', 'efcs'),
        set('antiFlicker', true),
        range('shutterSeconds', 1 / 320, 1 / 200),
      ],
    },
  ],
}
