import { local as l } from '../../i18n'
import { manual, max, place, range, set } from '../guide'
import type { Unit } from '../types'

export const bodyPractice: Unit = {
  id: 18,
  title: l('从机身按键到取景画面', 'From camera controls to composition'),
  description: l(
    '练熟 MENU、INFO、Q/SET、M-Fn 和机背右上三键。每次亲手操作，再用照片判断做对了什么。',
    'Work through MENU, INFO, Q/SET, M-Fn and the three upper rear buttons. Use each control yourself and judge the result in your picture.',
  ),
  lessons: [
    {
      id: 153,
      scene: 'lake',
      manual: manual.shootingInfo,
      title: l('从 MENU 调出九宫格', 'Find the 3×3 grid in MENU'),
      task: l(
        '用机身菜单打开 3×3 网格，把红帆船安排在左下交点附近。',
        'Turn on the 3×3 grid in the camera menu and put the boat near the lower-left crossing.',
      ),
      concept: l(
        '网格只叠在取景画面上，照片里没有这些线。横线能帮你检查岸线有没有倾斜，交点则帮你决定该给天空和湖面各留多少空间。',
        'The grid stays out of the saved photo. Use a horizontal line to check the shore for tilt, then a crossing to choose how much space to leave for the sky and water.',
      ),
      steps: [
        l(
          '机顶模式转盘选 Av。按机背左上 MENU，按 INFO 切到红色拍摄标签，用快门旁的主拨盘翻到第 9 页。',
          'Turn the mode dial to Av. Press MENU at the upper left of the back, use INFO to reach the red shooting tab and the Main dial near the shutter to reach page 9.',
        ),
        l(
          '用右拇指转速控转盘选第 3 项「拍摄信息显示」。按中央 Q/SET，速控转盘选第 4 项「显示网格线」。按 Q/SET，选 3×3 再确认。',
          'Use the thumb-operated Quick Control dial to select row 3, Shooting info. disp. Press Q/SET in the centre of the cross keys. Turn Quick Control to row 4, Grid display. Press Q/SET, select 3×3 and press Q/SET again.',
        ),
        l(
          '半按快门退出菜单。用 35 mm、f/8，把船移到左下交点，对准船身合焦再拍。',
          'Half-press to leave the menu. At 35 mm and f/8, line the boat up with the lower-left crossing. Focus on the hull and shoot.',
        ),
      ],
      why: l(
        '35 mm 能留下山湖环境，f/8 让远岸仍有轮廓。船放低后，大片天空有没有比原来更吸引人？用同一焦距拍一张居中照再比较。',
        'At 35 mm the mountains stay in view. At f/8 the distant shore keeps its shape. Does the extra sky help? Compare a centred frame at the same focal length.',
      ),
      start: { mode: 'Av', aperture: 8, iso: 100 },
      demo: { mode: 'Av', aperture: 8, iso: 100 },
      goals: [{ type: 'operation', action: 'gridThirds' }, place(0.333, 0.667, 0.075)],
    },
    {
      id: 154,
      scene: 'portrait',
      manual: manual.shootingInfo,
      title: l('借三分线估出黄金分割点', 'Estimate a golden-section point'),
      task: l(
        '用 MENU 打开 3×3，把近眼放在从左约 62%、从上约 38% 的位置。',
        'Enable 3×3 in MENU. Place the near eye about 62% from the left and 38% from the top.',
      ),
      concept: l(
        'R8 没有黄金分割网格。右上三分交点在宽 66.7%、高 33.3% 处。把交点往中心收一点，就能估出黄金分割位置。',
        'The R8 has no golden-section grid. The upper-right thirds crossing lies at 66.7% across and 33.3% down. Move a little inward from there to estimate the golden section.',
      ),
      steps: [
        l(
          '保持 Av。按机背左上 MENU，进红色拍摄 9 → 拍摄信息显示 → 显示网格线，选 3×3，按 Q/SET 确认。',
          'Stay in Av. Press MENU at upper left. Under red Shooting 9 open Shooting info. disp. → Grid display. Choose 3×3 and press Q/SET.',
        ),
        l(
          '半按回到取景。用 70 mm 和 f/2.8。找右上交点，向左、向下各挪约一格的 1/7，把近眼放在那里。',
          'Half-press to resume shooting. Use 70 mm at f/2.8. From the top-right crossing move about one seventh of a grid cell left and down. Put the near eye there.',
        ),
        l(
          '确认眼部小框跟在近眼上，保持机位拍摄。再把眼睛移回三分交点，比一比头顶和脸侧的留白。',
          'Check that the small eye frame follows the nearer eye. Hold your position and shoot. Take another at the thirds crossing and compare the space above and beside the face.',
        ),
      ],
      why: l(
        '两个位置只差约 5% 的画幅，肩膀和画框边缘的关系却会改变。70 mm 开大光圈能简化树影，让这点变化更容易看见。',
        'The shift is only about 5% of the frame, yet it changes how the shoulder meets the edge. A wide aperture at 70 mm softens the trees so the difference is easier to see.',
      ),
      start: { mode: 'Av', aperture: 2.8, iso: 100, subject: 'people' },
      demo: { mode: 'Av', aperture: 2.8, iso: 100, subject: 'people' },
      goals: [{ type: 'operation', action: 'gridThirds' }, place(0.618, 0.382, 0.036)],
    },
    {
      id: 155,
      scene: 'skyline',
      manual: manual.shootingInfo,
      title: l('用 6×4 找桥塔中轴', 'Centre the tower on a 6×4 grid'),
      task: l(
        '开启 6×4 网格，在脚架上把桥塔对准中央十字，保留两侧斜拉索。',
        'Enable the 6×4 grid. Work from a tripod and centre the tower while keeping the cables on both sides.',
      ),
      concept: l(
        '6 列 4 行都有偶数个格子，正中间恰好有一横一竖。拍对称建筑时，用中央竖线对塔身，再看左右边缘是否失衡。',
        'Six columns and four rows put a crossing exactly at the centre. Align the tower with the middle vertical, then compare both edges for balance.',
      ),
      steps: [
        l(
          '架稳相机，模式转盘放 Av。按 MENU 进红色拍摄 9 的「拍摄信息显示」，进入「显示网格线」。',
          'Mount the camera and select Av. Press MENU and open Shooting info. disp. on red Shooting 9, then Grid display.',
        ),
        l(
          '用拇指转速控转盘选 6×4，按 Q/SET 确认。半按退出，用中央两条线对准桥塔。',
          'Turn the Quick Control dial to 6×4 and press Q/SET. Half-press to return and align the tower with the two centre lines.',
        ),
        l(
          '保持 38 mm、ISO 100，主拨盘设 f/8。对塔身合焦，曝光约 2 秒，直到拍完再碰脚架。',
          'Keep 38 mm and ISO 100. Set f/8 with the Main dial. Focus on the tower and leave the tripod alone throughout the roughly two-second exposure.',
        ),
      ],
      why: l(
        '在 190 米外，桥塔与远楼都能落在可接受的清晰范围。脚架让你等车灯拉成线，同时看清固定结构有没有重影。',
        'At 190 m both the tower and the distant buildings can look sharp. The tripod lets headlights stretch into lines while keeping fixed structures free of double edges.',
      ),
      start: { mode: 'Av', aperture: 8, iso: 100 },
      demo: { mode: 'Av', aperture: 8, iso: 100, tripod: true },
      goals: [
        { type: 'operation', action: 'gridFine' },
        set('tripod', true),
        place(0.5, 0.5, 0.05),
      ],
    },
    {
      id: 156,
      scene: 'dusk',
      manual: manual.shootingInfo,
      title: l('让对角线穿过暮色里的帆', 'Run a diagonal through the sail'),
      task: l(
        '选 3×3 加对角线，把帆船放在左下至右上的斜线上，略偏中心左下。',
        'Select 3×3 with diagonals. Place the boat on the rising diagonal just below and left of centre.',
      ),
      concept: l(
        '一条斜线可以串起前后景。先在实景里找岸边、倒影和亮部的走向，网格只是检查这些元素能否顺着同一方向排列。',
        'A diagonal can connect near and distant elements. Look for a direction in the shoreline, reflections and highlights first. The grid helps check their alignment.',
      ),
      steps: [
        l(
          '在 Av 按机背 MENU。转主拨盘到红色拍摄 9，用速控转盘选拍摄信息显示 → 显示网格线，按 Q/SET 进入。',
          'In Av press MENU. Use the Main dial for red Shooting 9, the Quick Control dial for Shooting info. disp. → Grid display, and Q/SET to open it.',
        ),
        l(
          '选 3×3+对角线并确认。半按回取景，沿左下至右上那条线，找左下三分交点与画面中心的中点。',
          'Choose 3×3+diag and confirm. Half-press to return. Follow the rising diagonal halfway from the lower-left thirds crossing to the centre.',
        ),
        l(
          '把船放到这个中点，横线仍与远岸平行。用脚架、35 mm、f/8、ISO 100 拍一张。',
          'Put the boat at that midpoint while the horizontal grid lines stay level with the far shore. Shoot from a tripod at 35 mm, f/8 and ISO 100.',
        ),
      ],
      why: l(
        '这里约需 1/15 秒。脚架减少慢门的手震，画面动势来自斜向排列。关掉网格再看，视线能否从水面移向红帆？',
        'This light needs about 1/15 s. A tripod controls shake while the diagonal gives the image direction. Hide the grid and see if your gaze moves from the water towards the sail.',
      ),
      start: { mode: 'Av', aperture: 8, iso: 100, tripod: true },
      demo: { mode: 'Av', aperture: 8, iso: 100, tripod: true },
      goals: [{ type: 'operation', action: 'gridDiagonal' }, place(0.417, 0.583, 0.056)],
    },
    {
      id: 157,
      scene: 'snow-field',
      manual: manual.shootingInfo,
      title: l('用 INFO 看雪地的亮度分布', 'Read the snow with INFO'),
      task: l(
        '在取景时按 INFO 调出柱状图，给白雪加曝光，让雪保留纹理。',
        'Use INFO to show the live histogram. Add exposure for white snow that still shows texture.',
      ),
      concept: l(
        '亮度柱状图也叫直方图。左暗右亮，峰越高，落在那段亮度的像素越多。满眼白雪时，主峰偏右很自然。',
        'A brightness histogram runs from shadows on the left to highlights on the right. Higher peaks mean more pixels at that brightness. A right-heavy graph is natural for snow.',
      ),
      steps: [
        l(
          '转 Av，主拨盘设 f/8。松开快门，在屏幕右侧、十字键上方反复按 INFO，停在有柱状图的取景画面。',
          'Select Av and use the Main dial for f/8. Release the shutter button. Press INFO above the cross keys to the right of the screen until a histogram appears.',
        ),
        l(
          '真机若缺这一屏，进 MENU → 拍摄 9 → 拍摄信息显示 → 屏幕信息设置。选启用的画面，按 INFO 编辑，勾选柱状图并确定。',
          'If the camera skips it, go to MENU → Shooting 9 → Shooting info. disp. → Screen info. settings. Select an enabled screen, press INFO to edit, tick Histogram and confirm.',
        ),
        l(
          '半按测光后松开，用右拇指的速控转盘逐步加到约 +2 EV。观察亮峰右移，拍后放大检查雪纹。',
          'Half-press to meter, release, then move the Quick Control dial towards +2 EV in steps. Watch the bright peak shift right. Shoot and magnify the snow to check texture.',
        ),
      ],
      why: l(
        '这块雪比中灰亮约两档。补偿让它回到亮部。真机遇到阳光反射，若大块雪纹消失就回退 1/3 档，别死守 +2。',
        'This snow is about two stops brighter than middle grey. Compensation restores its brightness. If broad areas lose texture in direct sun, back off by a third of a stop and check again.',
      ),
      start: { mode: 'Av', aperture: 8, iso: 100 },
      demo: { mode: 'Av', aperture: 8, iso: 100, compensation: 2 },
      goals: [{ type: 'operation', action: 'info' }, range('compensation', 1.5, 2.5)],
    },
    {
      id: 158,
      scene: 'flower',
      manual: manual.quick,
      title: l('Q/SET 缩小花蕊的对焦范围', 'Narrow the AF area with Q/SET'),
      task: l(
        '用机背速控画面选「定点自动对焦」，让小框只覆盖花蕊。',
        'Choose Spot AF on the Quick Control screen and place the small frame on the flower centre.',
      ),
      concept: l(
        '定点自动对焦比单点覆盖的范围更小。花瓣比花蕊靠前时，缩小范围能减少对到花瓣的机会。点测光是另一项亮度设置。',
        'Spot AF covers a smaller area than 1-point AF. When a petal sits closer than the stamens, a smaller frame can exclude it. Spot metering controls a separate brightness reading.',
      ),
      steps: [
        l(
          '用 Av、70 mm、f/8，保持单次自动对焦。半按后松开，在机背屏幕右侧找到十字键，按中央 Q/SET 开速控。',
          'Use Av, 70 mm, f/8 and One-Shot AF. Half-press and release. Find the cross keys to the right of the rear screen and press the centre Q/SET button for Quick Control.',
        ),
        l(
          '在取景叠加的速控画面，用拇指速控转盘或上下键选「自动对焦区域」，用食指主拨盘或左右键选「定点自动对焦」。',
          'On the shooting overlay, use the Quick Control dial or up/down keys to highlight AF area. Use the Main dial or left/right keys to choose Spot AF.',
        ),
        l(
          '半按返回，让小框压住花蕊边缘的纹理。确认绿框再全按，回放放大看看前面的花瓣有没有抢焦。',
          'Half-press to return. Aim the small frame at texture along a stamen. Wait for green, shoot and magnify the picture to check whether focus landed on a petal.',
        ),
      ],
      why: l(
        '在 46 厘米处即使收到 f/8，容许的前后误差也很小。风吹花朵时，适当扩大区域或等待静止往往更容易合焦。',
        'At 46 cm even f/8 gives little room for focus error. If the flower moves in the wind, try a larger area or wait for a lull.',
      ),
      start: { mode: 'Av', af: 'oneShot', aperture: 8, afArea: 'whole' },
      demo: { mode: 'Av', af: 'oneShot', aperture: 8, afArea: 'spot' },
      goals: [
        { type: 'operation', action: 'quickAfArea' },
        set('afArea', 'spot'),
        place(0.5, 0.5, 0.08),
      ],
    },
    {
      id: 159,
      scene: 'bird',
      manual: manual.area,
      title: l('用 Q 把识别对象从人换成鸟', 'Switch from people to birds with Q'),
      task: l(
        '通过 Q/SET 把「检测的被摄体」改为动物，启用眼睛检测并对准鸟眼。',
        'Use Q/SET to change Subject to detect to Animals. Enable eye detection and focus on the bird’s eye.',
      ),
      concept: l(
        '对焦区域规定相机从哪里找，检测类别提示相机优先找谁。枝叶和鸟同时进入画面时，先选动物，再看小框是否落在眼睛上。',
        'The AF area tells the camera where to look. Subject detection tells it what to prioritise. With foliage and a bird in the frame, choose Animals and check the small frame on the eye.',
      ),
      steps: [
        l(
          '装 RF100–400mm，转到 400 mm。用 Tv 和快门后方的主拨盘设 1/640 秒，ISO 自动，保留伺服和整个区域。',
          'Mount the RF100–400mm and zoom to 400 mm. In Tv set 1/640 s with the Main dial behind the shutter. Keep Auto ISO, Servo and Whole area AF.',
        ),
        l(
          '按机背十字键中央 Q/SET，速控转盘选左列「检测的被摄体」，主拨盘从「人物」切到「动物」。',
          'Press Q/SET in the middle of the rear cross keys. Use the Quick Control dial to find Subject to detect in the left column. Turn the Main dial from People to Animals.',
        ),
        l(
          '确认「眼睛检测」为自动。半按检查鸟眼框，若落到枝条就重新对准鸟头开始追踪，再全按。',
          'Check that Eye detection is Auto. Half-press and watch the eye frame. If it lands on a branch, aim at the head and restart tracking before shooting.',
        ),
      ],
      why: l(
        '长焦会放大鸟头轻微的动作。1/640 秒给停栖姿态留些余量，ISO 自动补偿 400 mm 端最大 f/8 的进光限制。',
        'Long focal lengths magnify tiny head movements. At 1/640 s there is some margin for a perched bird. Auto ISO helps with the f/8 limit at 400 mm.',
      ),
      start: {
        mode: 'Tv',
        shutterSeconds: 1 / 640,
        iso: 0,
        af: 'servo',
        afArea: 'whole',
        subject: 'people',
      },
      demo: {
        mode: 'Tv',
        shutterSeconds: 1 / 640,
        iso: 0,
        af: 'servo',
        afArea: 'whole',
        subject: 'animals',
        eye: 'auto',
      },
      goals: [
        { type: 'operation', action: 'quickSubject' },
        set('subject', 'animals'),
        set('eye', 'auto'),
        set('af', 'servo'),
      ],
    },
    {
      id: 160,
      scene: 'depth-row',
      manual: manual.area,
      title: l('用最右侧按钮移动一个对焦点', 'Position a single AF point'),
      task: l(
        '按自动对焦点选择按钮，用十字键移动单点，再用删除键回中央。对准 3 米标尺拍一张。',
        'Press AF point selection, move the point with the cross keys and press Erase to centre it. Focus on the 3 m chart and shoot.',
      ),
      concept: l(
        '选点时，右下角的删除键会把对焦点移回中央。回放时按它才会出现删除照片的确认框。先确认自己在哪个画面。',
        'During point selection, Erase at the lower right recentres the AF point. During playback it opens the delete confirmation. Check which screen is active before pressing it.',
      ),
      steps: [
        l(
          '在 Av 设 70 mm、f/4。找到机背右上角的星号键，按它正下方带小方框的自动对焦点选择按钮。',
          'In Av use 70 mm at f/4. Find the star at the upper right of the back. Press AF point selection, marked with a small frame directly below the star.',
        ),
        l(
          '确认「单点自动对焦」。按住十字键向右移开，松手停住。选点期间按机背右下删除键回中央，再微调到 3 米标尺的明暗交界。',
          'Check for 1-point AF. Hold Right to move, then release. While selecting, press Erase at lower right to centre the frame. Nudge it onto a contrast edge of the 3 m chart.',
        ),
        l(
          '半按合焦并拍下。按十字键下方的三角回放键，再按右上放大键，比较相邻标尺的刻度。',
          'Half-press to focus and shoot. Press the triangular playback button below the cross keys, then the upper-right magnifier. Compare the marks on neighbouring charts.',
        ),
      ],
      why: l(
        '70 mm、f/4 会把前后标尺的清晰差别拉开。若需要切换区域，可先按对焦点选择键，再按快门旁的 M-Fn。',
        'At 70 mm and f/4 differences in sharpness stand out between the charts. To change the area type, press AF point selection followed by M-Fn near the shutter.',
      ),
      start: { mode: 'Av', aperture: 4, af: 'oneShot', afArea: 'point' },
      demo: { mode: 'Av', aperture: 4, af: 'oneShot', afArea: 'point' },
      goals: [
        { type: 'operation', action: 'afPoint' },
        set('afArea', 'point'),
        max('focusError', 0.08),
      ],
    },
    {
      id: 161,
      scene: 'food',
      manual: manual.grip,
      title: l('用 M-Fn 和拇指调 ISO', 'Set ISO with M-Fn and your thumb'),
      task: l(
        '通过 M-Fn 把 ISO 100 提到 800，让咖啡近拍的快门达到 1/100 秒或更快。',
        'Use M-Fn to raise ISO from 100 to 800. Reach 1/100 s or faster for the coffee close-up.',
      ),
      concept: l(
        '在默认静态照片设置下，M-Fn 会轮流调出成对的功能。看清当前显示的项目，再选食指主拨盘或拇指速控转盘来调。',
        'With the default still-photo controls, M-Fn cycles through pairs of functions. Read the pair before choosing between the Main dial under your index finger and the Quick Control dial under your thumb.',
      ),
      steps: [
        l(
          '在 Av、55 mm、f/4 下半按测光。记住 ISO 100 时约 1/15 秒，松开快门。',
          'Half-press in Av at 55 mm and f/4. Note the roughly 1/15 s reading at ISO 100, then release.',
        ),
        l(
          '按机顶快门旁的小按钮 M-Fn，反复按到「闪光曝光补偿／ISO」一组。用拇指转速控转盘至 ISO 800。',
          'Press the small M-Fn button next to the shutter repeatedly until the flash exposure compensation and ISO pair appears. Turn the Quick Control dial with your thumb to ISO 800.',
        ),
        l(
          '半按返回，检查快门接近 1/125 秒。对准拉花边缘，保持杯口构图不变再拍。',
          'Half-press to return. Look for about 1/125 s. Focus on the edge of the pattern and keep the cup rim in the same position as you shoot.',
        ),
      ],
      why: l(
        'ISO 升三档，Av 可把曝光时间缩到约八分之一。靠近杯子时，身体晃动很容易被放大，用少量噪点换较稳的边缘值得一试。',
        'Three stops of ISO let Av shorten the exposure to about one eighth. Close to the cup, even a small sway matters. A little extra noise can be a fair trade for a steadier edge.',
      ),
      start: { mode: 'Av', aperture: 4, iso: 100 },
      demo: { mode: 'Av', aperture: 4, iso: 800 },
      goals: [
        { type: 'operation', action: 'mfnIso' },
        set('iso', 800),
        max('shutterSeconds', 1 / 100),
      ],
    },
    {
      id: 162,
      scene: 'gondola',
      manual: manual.grip,
      title: l('用 M-Fn 和食指切换连拍', 'Choose a burst with M-Fn and your index finger'),
      task: l(
        '用 M-Fn 切到高速连拍，快门设 1/1000 秒或更快，拍下清楚的缆车。',
        'Use M-Fn to select High-speed continuous shooting. Set 1/1000 s or faster and capture the cabin sharply.',
      ),
      concept: l(
        '一秒拍几张由驱动模式决定，每张积累多久的运动由快门决定。缆车持续移动，连拍也需要足够短的曝光。',
        'Drive mode controls how many pictures you take per second. Shutter speed controls how much motion each picture records. The cabin keeps moving, even during a burst.',
      ),
      steps: [
        l(
          '模式转盘选 Tv，主拨盘设 1/1000 秒。按快门旁 M-Fn，切到显示「驱动模式／自动对焦操作」的组合。',
          'Choose Tv and use the Main dial for 1/1000 s. Press M-Fn next to the shutter until Drive mode and AF operation appear together.',
        ),
        l(
          '食指转主拨盘选高速连拍 H，别多转到 H+。拇指速控转盘控制同组的自动对焦操作，保持伺服。',
          'Turn the Main dial with your index finger to select High-speed continuous, H. Stop before H+. The Quick Control dial controls AF operation in this pair. Leave it at Servo.',
        ),
        l(
          '半按跟住缆车，接近中线前全按并短暂保持。松开后回放，比较相邻照片中车厢的位置和边缘。',
          'Half-press to track the cabin. Press fully and hold briefly just before the centre crossing. Release and compare the position and edges in adjacent shots.',
        ),
      ],
      why: l(
        '日光下可以同时得到短曝光和适中的 ISO。短连拍便于挑出最接近中线的一张，也给下一辆缆车留出观察时间。',
        'Daylight allows brief exposures at moderate ISO. A short burst gives you a choice near the centre while leaving time to watch the next cabin.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 1000, iso: 0, af: 'servo', drive: 'single' },
      demo: { mode: 'Tv', shutterSeconds: 1 / 1000, iso: 0, af: 'servo', drive: 'high' },
      goals: [
        { type: 'operation', action: 'mfnDrive' },
        set('drive', 'high'),
        max('shutterSeconds', 1 / 1000),
        max('motion', 1.5),
      ],
    },
    {
      id: 163,
      scene: 'backlit-portrait',
      manual: manual.aeLock,
      title: l('按星号保存脸上的光', 'Use the star to hold the face reading'),
      task: l(
        '用中央点测人偶面部，按机背星号锁曝光，再把脸移到右上三分点附近拍摄。',
        'Spot-meter the centred face. Press the rear star to lock exposure, then place the face near the top-right thirds crossing and shoot.',
      ),
      concept: l(
        '点测光的测量区在画面中央。脸移到画面右边，中央看到的明亮背景就会改变读数。星号锁住这一刻的曝光，随后仍可对焦。',
        'Spot metering reads the centre of the frame. When the face moves right, the bright background enters that spot and changes the reading. The star holds exposure while you focus again.',
      ),
      steps: [
        l(
          '用 Av、f/4、ISO 100 和点测光。让脸完整盖住中央测光区，半按，记住约 1/250 秒的读数。',
          'Use Av, f/4, ISO 100 and Spot metering. Fill the central spot with the face, half-press and note the reading of about 1/250 s.',
        ),
        l(
          '按机背右上角 AF-ON 右侧的星号键。确认取景画面出现星号，表示曝光已锁定。',
          'Press the star just to the right of AF-ON on the upper rear panel. Look for a star in the shooting display to confirm the exposure lock.',
        ),
        l(
          '趁锁定有效，把面部放到右上三分点附近，重新对脸合焦并全按。图标若消失，回到中央重新测光锁定。',
          'While the lock is active, put the face near the upper-right crossing, refocus on it and shoot. If the icon disappears, centre the face and lock again.',
        ),
      ],
      why: l(
        '默认点测光只半按不会锁曝光。实机按一次星号有约 8 秒操作时间。复拍时比较有无星号，重点看脸颊阴影。',
        'A half-press alone normally leaves spot metering live. A press of the star gives you about eight seconds on the camera. Repeat without the lock and compare the cheek shadows.',
      ),
      start: { mode: 'Av', aperture: 4, iso: 100, metering: 'spot' },
      demo: { mode: 'Av', aperture: 4, iso: 100, metering: 'spot' },
      demoMeterLock: true,
      goals: [
        { type: 'operation', action: 'aeLock' },
        set('metering', 'spot'),
        place(0.65, 0.365, 0.072),
      ],
    },
    {
      id: 164,
      scene: 'portrait',
      manual: manual.grip,
      title: l('拇指 AF-ON，食指释放快门', 'Start AF with your thumb'),
      task: l(
        '在单次自动对焦下先按 AF-ON 对准近眼，等人物表情自然再拍。',
        'Use AF-ON in One-Shot AF to focus on the near eye. Wait for a natural expression before shooting.',
      ),
      concept: l(
        '在创意拍摄区，出厂设置的 AF-ON 相当于半按快门。快门仍能启动对焦。若想完全分开对焦与拍摄，需要另行自定义按钮。',
        'In Creative Zone modes the default AF-ON action is equivalent to a half-press. The shutter still activates AF. Fully separating focus and release requires custom button assignments.',
      ),
      steps: [
        l(
          '模式转盘选 Av，70 mm 设 f/4。按机背 MENU 到 AF 1，选单次自动对焦、人物和自动眼睛检测，半按返回后松开。',
          'Choose Av and use 70 mm at f/4. In rear MENU → AF 1 set One-Shot AF, People and automatic eye detection. Half-press to return, then release.',
        ),
        l(
          '在机背右上找到星号左侧的 AF-ON。用拇指按住它，观察近眼的小框变绿，保持相机到人物的距离。',
          'Find AF-ON to the left of the star on the upper rear panel. Hold it with your thumb, watch the near-eye frame turn green and keep the same distance from the subject.',
        ),
        l(
          '食指平稳地按下快门。拍完按机背回放键，再按右上放大键看睫毛。若人物向前靠，下次要重新合焦。',
          'Press the shutter smoothly with your index finger. Use playback and the upper-right magnifier to inspect the lashes. Refocus if your subject leans forward.',
        ),
      ],
      why: l(
        '2.5 米处用 70 mm、f/4，清晰范围只有几十厘米。先确定焦点，食指就能专心把握表情。人物不断走动时应换伺服。',
        'At 2.5 m, 70 mm and f/4 give only a few tenths of a metre of depth. Finding focus first lets you time the expression. For a person walking towards you, switch to Servo.',
      ),
      start: { mode: 'Av', aperture: 4, iso: 100, af: 'servo', subject: 'people' },
      demo: { mode: 'Av', aperture: 4, iso: 100, af: 'oneShot', subject: 'people', eye: 'auto' },
      goals: [
        { type: 'operation', action: 'afOn' },
        set('af', 'oneShot'),
        set('subject', 'people'),
        set('eye', 'auto'),
      ],
    },
  ],
}
