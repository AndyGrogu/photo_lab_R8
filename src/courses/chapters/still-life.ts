import { local as l } from '../../i18n'
import { manual, range, max, place, set } from '../guide'
import type { Unit } from '../types'

export const stillLife: Unit = {
  id: 21,
  title: l('在家练静物和布光', 'Still life and lighting at home'),
  description: l(
    '先看一枚键帽，再看一桌物品。练习近摄对焦、反光控制和布光，每一课都能换成家里的物品再拍。',
    'From a single key to a tabletop arrangement, practise close focus, reflections and lighting. Try each shot again with an object at home.',
  ),
  lessons: [
    {
      id: 183,
      scene: 'keyboard',
      manual: manual.area,
      title: l('把焦点留在 W 键', 'Hold focus on the W key'),
      task: l(
        '用 70 mm、f/2.8 拍清 W。通过 Q 设置单点自动对焦，看看前后两排键帽的变化。',
        'Keep W sharp at 70 mm and f/2.8. Select 1-point AF through Q and compare the rows either side.',
      ),
      concept: l(
        '焦平面很薄时，取景框里只有一小片区域清楚。靠近到镜头最近对焦距离附近，站位变化几厘米就会看出差别。',
        'At close range a thin slice looks sharp. Near the minimum focus distance, even a few centimetres of camera movement make a visible difference.',
      ),
      steps: [
        l(
          '机顶模式转盘选 Av，变焦环转到 70 mm。用食指转快门后面的主拨盘，调到 f/2.8。',
          'Select Av on the top dial. Zoom to 70 mm. Turn the Main dial behind the shutter with your index finger to f/2.8.',
        ),
        l(
          '按机背十字键中央 Q/SET。选左上「自动对焦区域」，主拨盘选单个空心方框。下一格「自动对焦操作」选 ONE SHOT。',
          'Press Q/SET in the middle of the rear cross keys. In the top-left AF area box, choose the single hollow square. Choose ONE SHOT one row down.',
        ),
        l(
          '半按快门回到取景，轻触 W 字母的深色边缘，再完全按下。按机背十字键左下方的蓝色回放键，放大查看。',
          'Half-press to return to live view. Touch an edge of the W and press the shutter fully. Use the blue playback button to inspect the lettering.',
        ),
      ],
      why: l(
        '这个位置约 0.36 米，已经靠近 70 mm 端 0.35 米的最近对焦距离。单点能避开旁边的白键边缘，f/2.8 让数字排和下一排字母变柔。',
        'At about 0.36 m you are close to the 0.35 m limit at 70 mm. One small point avoids a neighbouring key edge. At f/2.8 the number row and the next letters soften.',
      ),
      start: { mode: 'Av', aperture: 8, focalLengthMm: 60, af: 'servo', afArea: 'whole' },
      demo: { mode: 'Av', aperture: 2.8, focalLengthMm: 70, af: 'oneShot', afArea: 'point' },
      goals: [
        { type: 'operation', action: 'quickAfArea' },
        set('afArea', 'point'),
        set('af', 'oneShot'),
        range('focalLengthMm', 70, 70),
        range('aperture', 2.8, 2.8),
        place(0.5, 0.5, 0.12),
      ],
    },
    {
      id: 184,
      scene: 'watch',
      manual: manual.timer,
      title: l('腕表刻度与长焦支撑', 'A steady telephoto watch study'),
      task: l(
        '用 RF100–400 的长端拍表针，架稳机位并设两秒自拍。让表针轴心清晰，ISO 不高于 200。',
        'Use the long end of the RF100–400 for the hands. Support the camera, set a two-second timer and keep the pivot sharp at ISO 200 or lower.',
      ),
      concept: l(
        '金属刻度容易留下双重边缘。先消除按下快门时的晃动，再检查是不是对焦偏了。',
        'Shaken metal indices often show a double edge. Remove motion from pressing the shutter before diagnosing a focus error.',
      ),
      steps: [
        l(
          '保持约 1.12 米的距离。转动长焦镜头的变焦环到 340 mm，固定三脚架。机顶选 Av，主拨盘转到 f/11。',
          'Stay about 1.12 m away. Turn the telephoto zoom ring to 340 mm and mount the camera on a tripod. Set Av and turn Main to f/11.',
        ),
        l(
          '用快门旁的 M-Fn 找到 ISO，拇指转速控转盘到 100。按 Q/SET，左列「驱动模式」选带 2 的定时器图标。',
          'Use M-Fn near the shutter to find ISO. Set 100 with the thumb dial. In Q, choose the timer marked 2 under Drive on the left.',
        ),
        l(
          '在表针轴心半按快门，完全按下后松手。倒计时期间别碰相机，回放比较轴心与远端表带。',
          'Half-press on the pivot, then press fully and let go. Leave the camera untouched during the countdown. Compare the pin and the far strap.',
        ),
      ],
      why: l(
        '长焦会放大细微抖动。表针不动，低 ISO 配合较慢快门能保住暗色表盘的纹理。f/11 比最大光圈多留一些景深。',
        'Long lenses reveal small shakes. As the hands stay still, a slow exposure at low ISO keeps texture in the dark dial. At f/11 there is more depth than wide open.',
      ),
      start: { mode: 'Av', aperture: 8, iso: 3200, focalLengthMm: 240, tripod: false },
      demo: {
        mode: 'Av',
        aperture: 11,
        iso: 100,
        focalLengthMm: 340,
        tripod: true,
        drive: 'timer2',
      },
      goals: [
        set('lens', 'tele'),
        range('focalLengthMm', 300, 400),
        range('aperture', 10, 13),
        set('tripod', true),
        set('drive', 'timer2'),
        max('iso', 200),
      ],
    },
    {
      id: 185,
      scene: 'ceramics',
      manual: manual.av,
      title: l('在青釉瓶肩留一道亮边', 'Shape a celadon highlight'),
      task: l(
        '从相机左侧给瓷瓶打光，留下瓶肩的亮带。用中等光圈兼顾旁边的碗口。',
        'Light the vase from camera left and trace the shoulder with a highlight. Keep detail on the neighbouring rims with a moderate aperture.',
      ),
      concept: l(
        '瓷器表面同时有颜色和光源的倒影。正面补光太多时瓶子会显平，换主灯角度比一味降低曝光更有用。',
        'Glaze shows both the ceramic colour and the reflected light. Too much frontal fill flattens the form. Move the key before reducing exposure.',
      ),
      steps: [
        l(
          '机顶选 Av，食指转主拨盘至 f/8。镜头保持在 58 mm 附近，避免广角贴近带来的夸张透视。',
          'Choose Av and turn the Main dial to f/8. Keep the lens near 58 mm so you can work from a comfortable distance.',
        ),
        l(
          '在取景画面上方打开「布光」，把主灯移到左侧约 −70°、仰角约 45°。让辅灯比主灯低 2 至 3 级。',
          'Open Lighting above the view. Move the key left to about −70° and raise it to 45°. Keep the fill two to three stops below it.',
        ),
        l(
          '按机背 AF-ON 对准瓶肩，检查釉面从亮到暗的过渡，再拍摄。以左侧碗口作第二处验焦点。',
          'Press rear AF-ON on the shoulder. Inspect the transition across the glaze, shoot and check the bowl rim as a second point.',
        ),
      ],
      why: l(
        '侧光能让瓶肩的一侧比另一侧亮，眼睛因而能读出弧度。f/8 让碗口也有纹理，仍能将背后的格栅稍微柔化。',
        'Side light describes the curve through a gradient. At f/8 the rims retain texture while the distant lattice softens.',
      ),
      start: { mode: 'Av', aperture: 2.8 },
      startLighting: { azimuth: 0, elevation: 15, fillStops: 0 },
      demo: { mode: 'Av', aperture: 8 },
      demoLighting: { azimuth: -70, elevation: 45, fillStops: 2.5 },
      goals: [
        { type: 'lighting', field: 'azimuth', min: -85, max: -55 },
        { type: 'lighting', field: 'elevation', min: 35, max: 55 },
        { type: 'lighting', field: 'fillStops', min: 2, max: 3 },
        range('aperture', 7.1, 11),
      ],
    },
    {
      id: 186,
      scene: 'tea',
      manual: manual.wb,
      title: l('用白瓷校准茶汤的颜色', 'Balance amber tea against porcelain'),
      task: l(
        '以杯沿为参考，把色温调到接近 4400 K。留住茶色，并拍清杯口。',
        'Use the rim as a reference, dial in a temperature close to 4400 K and preserve the amber colour with a sharp lip.',
      ),
      concept: l(
        '白平衡告诉相机怎样的光应当看起来中性。同一杯茶，不同的色温设置会让周围的青瓷和桌面一同改变。',
        'White balance identifies the light that should look neutral. As the setting changes, the teapot and table change colour together with the tea.',
      ),
      steps: [
        l(
          '按机背左上 MENU。主拨盘翻到红色拍摄 4，按 Q/SET 打开第 1 项「白平衡」。转速控转盘选最右边的 K。',
          'Press MENU at the top left of the back. Turn Main to red Shoot 4. Press Q/SET on row 1 for White balance. Turn Quick Control to K at the far right.',
        ),
        l(
          '食指转快门后面的主拨盘，每格 100 K。观察白瓷杯沿，蓝色或黄色偏色减弱时应在 4400 K 左右。按 Q/SET 确认，半按快门退出。',
          'Turn Main behind the shutter in 100 K steps. Watch the blue or yellow cast fade near 4400 K. Press Q/SET and half-press to return.',
        ),
        l(
          '模式转盘在 Av，主拨盘收至 f/5.6。对准杯中茶汤表面半按对焦，再完全按下。',
          'With the dial in Av, turn Main to f/5.6. Half-press at the surface of the tea, then press fully.',
        ),
      ],
      why: l(
        '白色杯沿能帮助判断偏色。茶汤仍呈橙褐色时，说明你保留了主体本身的颜色。若想营造暖调，可以再提高约 300 K 比较。',
        'The rim gives a colour reference while the tea should stay amber. For a warmer interpretation, make another exposure about 300 K higher.',
      ),
      start: { mode: 'Av', aperture: 2.8, wb: 'shade' },
      demo: { mode: 'Av', aperture: 5.6, wb: 'kelvin', kelvin: 4400 },
      goals: [{ type: 'wbMatch', tolerance: 100 }, range('aperture', 5.6, 8)],
    },
    {
      id: 187,
      scene: 'fruits',
      manual: manual.shootingInfo,
      title: l('给橙红果肉保留层次', 'Preserve texture in the red channel'),
      task: l(
        '在机背菜单把柱状图从亮度改为 RGB。用 f/8 左右拍下柑橘，给亮部留约 1/3 级余量。',
        'Switch the histogram from Brightness to RGB in MENU. Photograph the citrus around f/8 and leave about a third of a stop of headroom.',
      ),
      concept: l(
        '红色通道可能比亮度图更早到达右端。看红色曲线是否挤在右边，再决定是否需要减曝光。',
        'The red channel can hit the right edge while the brightness plot still looks safe. Check the red curve before reducing exposure.',
      ),
      steps: [
        l(
          '机背左上 MENU → 红色拍摄 9 → 第 3 项拍摄信息显示。进入第 5 项显示柱状图，选亮度/RGB → RGB，按 Q/SET。',
          'Rear MENU → red Shoot 9 → row 3 Shooting info. disp. Open row 5 Histogram disp., choose Brightness/RGB → RGB and press Q/SET.',
        ),
        l(
          '半按快门退出。用十字键左上方 INFO 切到带图表的画面。观察红色、绿色和蓝色的右端。',
          'Half-press to exit. Use INFO above the cross keys to show the graphs. Inspect the right edge of all three channels.',
        ),
        l(
          '机顶 Av 下主拨盘选 f/8，拇指转速控转盘至 −1/3 EV。拍下切面，回放放大看果肉纹路。',
          'In Av, turn Main to f/8. Move the thumb dial to −1/3 EV. Shoot and magnify the pulp in playback.',
        ),
      ],
      why: l(
        '切片几乎在同一平面，f/8 足以兼顾前后边缘。轻微负补偿是这次练习的保护量，现场若红色通道还有空间就不必固定减曝光。',
        'The slices lie nearly flat, so f/8 holds their edges together. A small negative correction is a margin for this exercise. Skip it when the red channel already has room.',
      ),
      start: { mode: 'Av', aperture: 2.8, compensation: 1 },
      demo: { mode: 'Av', aperture: 8, compensation: -1 / 3 },
      goals: [
        { type: 'operation', action: 'rgbHistogram' },
        range('aperture', 7.1, 10),
        range('compensation', -0.4, -0.3),
      ],
    },
    {
      id: 188,
      scene: 'perfume',
      manual: manual.af,
      title: l('玻璃瓶的轮廓和小字', 'Separate glass edges from type'),
      task: l(
        '打开轮廓灯，用单次对焦拍清香水瓶标签。把主灯放在相机右侧，减少直射反光。',
        'Add a rim light and use One-Shot AF on the label. Move the key to camera right to keep glare away from the print.',
      ),
      concept: l(
        '拍透明物体时，反光能勾出边界，也可能覆盖主体。把灯移到侧面，先把反光放到合适的位置。',
        'Reflections can outline glass or cover the subject. Start by moving the light to put each reflection where it helps.',
      ),
      steps: [
        l(
          '打开取景上方「布光」。开启轮廓灯，主灯水平角调到右侧约 55°。观察左右两道高光。',
          'Open Lighting above the finder. Enable the rim and move the key about 55° right. Watch both edges.',
        ),
        l(
          '按机背 Q/SET，左列第 2 项选 ONE SHOT。第 1 项选单点自动对焦，用中央方框对准标签。',
          'Press Q/SET. Choose ONE SHOT in the second left slot and 1-point AF in the first. Place the centre square over the label.',
        ),
        l(
          'Av 下用快门旁的主拨盘设 f/8。半按锁定焦点后按到底，回放检查最小的一行字。',
          'In Av set f/8 with Main next to the shutter. Half-press to lock focus, press fully and review the finest line of print.',
        ),
      ],
      why: l(
        '标签在玻璃表面，后方的瓶盖与瓶身并不在同一焦平面。单点能让小字优先清晰，轮廓灯则负责让边界可见。',
        'The label and cap are at different distances. A small AF point prioritises the fine print while the rim defines the bottle.',
      ),
      start: { mode: 'Av', aperture: 2.8, af: 'servo', afArea: 'whole' },
      startLighting: { rim: false, azimuth: 0 },
      demo: { mode: 'Av', aperture: 8, af: 'oneShot', afArea: 'point' },
      demoLighting: { rim: true, azimuth: 55 },
      goals: [
        { type: 'rim', on: true },
        { type: 'lighting', field: 'azimuth', min: 40, max: 75 },
        set('af', 'oneShot'),
        set('afArea', 'point'),
        range('aperture', 7.1, 11),
      ],
    },
    {
      id: 189,
      scene: 'guitar',
      manual: manual.preview,
      title: l('弦上的清晰范围', 'A narrow band across the strings'),
      task: l(
        '让第十二品的双圆点成为视线中心。用接近 70 mm 的长焦端、f/2.8 和曝光与景深模拟拍摄。',
        'Draw attention to the double inlay at the twelfth fret. Use the long end near 70 mm, f/2.8 and exposure plus depth-of-field simulation.',
      ),
      concept: l(
        '斜向的琴弦贯穿不同物距，能直接看出清晰范围从哪里开始、在哪里结束。缩小光圈时，先观察清晰带的宽度。',
        'The angled strings cross a range of distances. Watch where sharpness starts and ends, then compare the width as you stop down.',
      ),
      steps: [
        l(
          '机顶选 Av。机背 MENU → 红色拍摄 9 → 第 1 项显示模拟，选曝光与景深，按 Q/SET。',
          'Set Av. Open rear MENU → red Shoot 9 → Display simulation in row 1. Choose exposure plus depth of field and confirm.',
        ),
        l(
          '变焦环转到 70 mm，机身稳在约 0.64 米。对准两个浅色圆点之间，先用主拨盘设 f/11 看前后品丝。',
          'Zoom to 70 mm and hold about 0.64 m away. Aim between the two light dots. Turn Main to f/11 and inspect the neighbouring frets.',
        ),
        l(
          '保持机位和焦点，主拨盘回到 f/2.8。看清晰带变窄后，半按对焦并按到底。',
          'Leave the viewpoint and focus target unchanged. Turn Main to f/2.8, watch the band narrow and press the shutter in two stages.',
        ),
      ],
      why: l(
        '近摄、长焦端和大光圈共同压薄景深。两张图的物体大小一致时，前后弦线虚化的区别才容易看出来。',
        'Close range, a long focal length and a wide aperture combine for shallow focus. Keep the same framing to judge which parts of the strings turn soft.',
      ),
      start: { mode: 'Av', displaySimulation: 'exposure', aperture: 11, focalLengthMm: 55 },
      demo: { mode: 'Av', displaySimulation: 'exposureDof', aperture: 2.8, focalLengthMm: 70 },
      goals: [
        set('displaySimulation', 'exposureDof'),
        range('focalLengthMm', 65, 70),
        range('aperture', 2.8, 2.8),
        place(0.5, 0.5, 0.12),
      ],
    },
    {
      id: 190,
      scene: 'terrarium',
      manual: manual.area,
      title: l('越过玻璃找菌盖', 'Focus past the glass'),
      task: l(
        '用定点自动对焦和 ONE SHOT 选中最大的红伞菌盖。让前景金属条留在清晰范围以外。',
        'Use Spot AF and One-Shot on the largest red mushroom cap. Let the foreground frame fall outside the sharp zone.',
      ),
      concept: l(
        '玻璃前的亮线可能比里面的目标更容易被识别。对焦区域小，取景位置就需要更仔细。',
        'Bright edges in front of glass make easy AF targets. A smaller area helps if you can place it precisely.',
      ),
      steps: [
        l(
          '机顶选 Av，主拨盘到 f/4。按机背 Q/SET，在左上 AF 区域选方框中有小方框的定点图标。',
          'Set Av and f/4 with the Main dial. In rear Q/SET, select the little square inside a larger one in AF area at top left.',
        ),
        l(
          '下移到自动对焦操作，主拨盘转到 ONE SHOT。半按快门退回取景，把中心小框放在菌盖白点附近。',
          'Move down to AF operation and turn Main to ONE SHOT. Half-press to return and aim the small central box near a white spot on the cap.',
        ),
        l(
          '按机背右上 AF-ON，检查小框是否合焦。完全按下快门，回放时比较玻璃边框与菌盖的锐度。',
          'Press AF-ON on the upper right of the back. Confirm focus, press fully and compare the cap and frame in playback.',
        ),
      ],
      why: l(
        '定点减少框内竞争的反光边缘。若反光仍叠在细节上，稍向侧面移机位往往比反复对焦更快。',
        'Spot AF reduces competing edges in the box. When glare covers the detail, a small sideways move may help more than refocusing.',
      ),
      start: { mode: 'Av', afArea: 'whole', af: 'servo', aperture: 11 },
      demo: { mode: 'Av', afArea: 'spot', af: 'oneShot', aperture: 4 },
      goals: [
        set('afArea', 'spot'),
        set('af', 'oneShot'),
        { type: 'operation', action: 'afOn' },
        range('aperture', 3.5, 4.5),
        place(0.5, 0.5, 0.06),
      ],
    },
    {
      id: 191,
      scene: 'bouquet',
      manual: manual.compensation,
      title: l('给窗前花束提亮一点', 'Lift flowers against a bright window'),
      task: l(
        '保持中间橙色花心清晰，长焦端取景，增加约 1/3 级曝光补偿。比较窗框与花瓣的亮度。',
        'Keep the central orange bloom sharp, frame with a telephoto and add about one third of a stop. Compare the petals with the bright window.',
      ),
      concept: l(
        '透明背景与花朵亮度相差很大，未必能同时保住细节。决定先照顾花瓣，再查看窗户是否太抢眼。',
        'The background and flowers can exceed the available range. Prioritise the petals and then see whether the window draws too much attention.',
      ),
      steps: [
        l(
          '使用 RF100–400，在约 2.35 米处转到 160 mm。选择机顶 Av，让橙色大花位于取景框内侧。',
          'Use the RF100–400 at 160 mm from around 2.35 m. Set Av and keep the orange bloom away from the edges.',
        ),
        l(
          '食指转主拨盘到 f/8。半按快门测光，右手拇指转动速控转盘，把曝光补偿标记移到 +1/3。',
          'Turn Main to f/8. Half-press to meter. Use your thumb on Quick Control to move the compensation mark to +1/3.',
        ),
        l(
          '轻触橙色花心对焦，拍摄后放大看花瓣纹理。若窗侧亮部太白，移动到背景稍暗的角度再试。',
          'Tap the orange centre to focus and shoot. Inspect petal detail. If the bright side of the frame dominates, move to include a darker part of the background.',
        ),
      ],
      why: l(
        '加三分之一级可以轻微提亮背光面。长焦把窗框裁得更简洁，f/8 给花心和相邻花瓣留出清晰余量。',
        'A third of a stop lifts the shaded side gently. A narrow angle simplifies the window and f/8 gives the centre and nearby petals some depth.',
      ),
      start: { mode: 'Av', focalLengthMm: 110, aperture: 11, compensation: -1 },
      demo: { mode: 'Av', focalLengthMm: 160, aperture: 8, compensation: 1 / 3 },
      goals: [
        set('mode', 'Av'),
        range('focalLengthMm', 150, 180),
        range('aperture', 7.1, 9),
        range('compensation', 0.3, 0.4),
        place(0.5, 0.5, 0.14),
      ],
    },
    {
      id: 192,
      scene: 'chess',
      manual: 'UG-04_Shooting-1_0260.html',
      title: l('棋后冠缘与局部反差', 'Local contrast on the queen’s crown'),
      task: l(
        '拍清白后冠顶，清晰度设为 +2。回放时观察亮边和暗色棋子之间的分界。',
        'Capture the white queen’s crown with Clarity at +2. Inspect the boundary against the darker pieces in playback.',
      ),
      concept: l(
        '清晰度调节边缘附近的反差。它在照片记录时起作用，无法把明显失焦的棋子重新变清楚。',
        'Clarity changes local edge contrast as the still image is recorded. It cannot recover a heavily defocused piece.',
      ),
      steps: [
        l(
          '机顶选 Av，转主拨盘到 f/4。先用默认清晰度试拍一张，保持机位。',
          'Set Av and turn Main to f/4. Take a control picture at default Clarity and keep the camera still.',
        ),
        l(
          '按机背 MENU，主拨盘到红色拍摄 4，速控转盘选第 6 项「清晰度」。按 Q/SET，调整到 +2，再确认。',
          'Press rear MENU. Turn Main to red Shoot 4 and Quick Control to row 6 Clarity. Press Q/SET, choose +2 and confirm.',
        ),
        l(
          '半按快门退出。对准冠顶金色圆珠拍摄，回放放大到相同倍率，对比两张图的边界。',
          'Half-press to exit. Shoot the gold beads on the crown and compare matching details at the same playback magnification.',
        ),
      ],
      why: l(
        'f/4 让前后棋子更柔和，+2 能让冠缘更分明。拍照时取景屏看不到这项处理，最终以两张成片为准。',
        'At f/4 the other rows soften. A small increase in Clarity defines the rim. Use the recorded files for this comparison as the still preview omits the processing.',
      ),
      start: { mode: 'Av', aperture: 4, clarity: 0 },
      demo: { mode: 'Av', aperture: 4, clarity: 2 },
      goals: [set('clarity', 2), range('aperture', 3.5, 4.5), place(0.5, 0.5, 0.12)],
    },
    {
      id: 193,
      scene: 'workbench',
      manual: 'UG-04_Shooting-1_0150.html',
      title: l('台灯下的黄铜齿轮', 'Brass under a pulsing lamp'),
      task: l(
        '在 120 Hz 模拟光源下，选择电子前帘，开启防闪烁拍摄，快门至少 1/500 秒。',
        'Use electronic first-curtain with anti-flicker under the simulated 120 Hz lamp at 1/500 s or faster.',
      ),
      concept: l(
        '快门时间很短时，不同照片可能只取到一个亮度周期中的一部分。灯光忽明忽暗，连续几张就可能曝光不同。',
        'A short exposure samples only part of a light cycle. Successive frames may capture different points in the cycle.',
      ),
      steps: [
        l(
          '机顶模式转盘到 Tv，转动主拨盘设 1/500 秒。这是为了看清闪烁影响，普通静物可以用更慢的速度。',
          'Set Tv and turn Main to 1/500 s. This fast speed exposes flicker. A routine still life can use a slower shutter.',
        ),
        l(
          '按机背 MENU，转主拨盘到拍摄 7。第 5 项快门模式选电子前帘。回到拍摄 3，第 1 项防闪烁拍摄选开。',
          'Rear MENU → Shoot 7. In row 5 Shutter mode choose electronic first-curtain. Return to Shoot 3 and enable anti-flicker in row 1.',
        ),
        l(
          '半按回到取景，检查 Flicker! 提示。对准黄铜齿轮拍摄，再关闭该功能试拍几张比较。',
          'Half-press to return and check the Flicker! indication. Frame the brass gear. Compare several releases with and without the feature.',
        ),
      ],
      why: l(
        '1/500 秒比 120 Hz 的一个周期短。防闪烁可调整释放时机，减少明暗差，也可能带来很短的延迟。实际 LED 驱动频率并不都在检测范围内。',
        'At 1/500 s the exposure is shorter than a 120 Hz period. Anti-flicker can delay release briefly for more consistent brightness. Some real LED drivers operate outside its detection range.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 60, shutterMode: 'electronic', antiFlicker: false },
      demo: { mode: 'Tv', shutterSeconds: 1 / 500, shutterMode: 'efcs', antiFlicker: true },
      goals: [
        set('mode', 'Tv'),
        set('shutterMode', 'efcs'),
        set('antiFlicker', true),
        max('shutterSeconds', 1 / 500),
      ],
    },
    {
      id: 194,
      scene: 'paper-cranes',
      manual: manual.shootingInfo,
      title: l('让纸鹤飞进留白', 'Give the crane room to fly'),
      task: l(
        '在机身上打开带对角线的九宫格。朱红纸鹤面朝左，把它放在偏右的位置，在前方留出空间。',
        'Turn on the grid with diagonals using the camera. Leave space in front of the left-facing red crane by placing it right of centre.',
      ),
      concept: l(
        '画面里最亮或最饱和的物体很容易先被看到。决定它的位置后，再检查背景里有没有别的纸鹤或线条与它相切。',
        'Bright, saturated objects tend to draw the eye first. Once placed, inspect for tangencies with the other cranes and background lines.',
      ),
      steps: [
        l(
          '在机顶选 Av。按机背左上 MENU，主拨盘到拍摄 9，第 3 项拍摄信息显示 → 第 4 项显示网格线。',
          'Set Av on top. Press rear MENU, turn Main to Shoot 9, choose row 3 Shooting info. disp. and row 4 Grid display.',
        ),
        l(
          '用速控转盘选 3×3+对角，按 Q/SET。半按快门退出。镜头在 45 mm 左右，主拨盘转到 f/4。',
          'Choose 3×3+diag with Quick Control and confirm with Q/SET. Half-press to exit. Use about 45 mm and turn Main to f/4.',
        ),
        l(
          '轻轻向左转相机，直到红鹤来到画面约六成宽、略低于中心的位置。检查翅尖之间的空隙，拍下这张。',
          'Pan slightly left until the red crane sits about three fifths across, just below the centre. Check the gaps between wingtips and shoot.',
        ),
      ],
      why: l(
        '这次把红鹤放到右边，左侧就能交代它面向的空间。用对角线检查视线的方向，再看相邻纸鹤是否抢走了注意力。',
        'The rightward placement gives the bird room to face into. Use the diagonals to follow its direction and check whether another bird competes with it.',
      ),
      start: { mode: 'Av', aperture: 11, focalLengthMm: 45 },
      demo: { mode: 'Av', aperture: 4, focalLengthMm: 45 },
      goals: [
        { type: 'operation', action: 'gridDiagonal' },
        range('focalLengthMm', 40, 52),
        range('aperture', 3.5, 5.6),
        place(0.62, 0.555, 0.055),
      ],
    },
  ],
}
