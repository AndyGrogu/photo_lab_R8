import { local as l } from '../../i18n'
import { manual, max, min, place, range, set } from '../guide'
import type { Unit } from '../types'

export const fieldScenes: Unit[] = [
  {
    id: 19,
    title: l('建筑与旅行', 'Architecture and travel'),
    description: l(
      '从水庭拱廊走到雪山缆车。让构图、明暗与快门选择反映你在现场看到的细节。',
      'From a courtyard to a mountain cable car, choose framing, exposure and timing to show what caught your eye.',
    ),
    lessons: [
      {
        id: 165,
        scene: 'arcade',
        manual: manual.av,
        title: l('拱廊尽头的倒影', 'A reflection between arches'),
        task: l(
          '用 Av 和 28–31 mm 对准喷泉顶饰，使它接近画面中央。景深要覆盖 3 米处的柱脚和 18 米处的远拱。',
          'Use Av at 28–31 mm. Centre the fountain finial and cover both the column bases at 3 m and the far arch at 18 m with depth of field.',
        ),
        concept: l(
          '靠在水庭一侧拍摄时，两排柱子的间距会显得不同。先横移机位找对称轴，再决定近处地砖需要保留多少纹理。',
          'Shooting from one side changes the apparent spacing of the columns. Find the axis by moving sideways before choosing how much detail to keep in the near paving.',
        ),
        steps: [
          l(
            '机顶模式转盘选 Av。转动 RF 28–70 的变焦环到 28 mm，先看两侧最近的柱子各露出多少。',
            'Select Av on the top mode dial. Turn the RF 28–70 zoom ring to 28 mm. Compare how much of the nearest column appears on either side.',
          ),
          l(
            '移动到两侧柱距接近的位置。用食指转快门旁的主拨盘至 f/8，把金色顶饰放到中央附近。',
            'Move until the gaps match. Use the Main dial near the shutter to set f/8 and put the gold finial close to centre.',
          ),
          l(
            '半按快门对准顶饰，确认快门读数稳定后拍摄。回放时检查近柱、远拱和水中倒影。',
            'Half-press on the finial and shoot when the speed settles. Review the near columns, the far opening and the reflection.',
          ),
        ],
        why: l(
          '28 mm、f/8 对焦约 10 米，能给近远两端留出余量。若倒影比柱子更吸引人，可以略微压低机位，观察水面占比。',
          'At 28 mm and f/8, focusing around 10 m gives margin at both ends. For a stronger reflection, lower the camera slightly and watch the share of water in the frame.',
        ),
        start: { mode: 'P', focalLengthMm: 50 },
        demo: { mode: 'Av', focalLengthMm: 28, aperture: 8, iso: 100 },
        goals: [
          set('mode', 'Av'),
          range('focalLengthMm', 28, 31),
          max('nearM', 3),
          min('farM', 18),
          place(0.5, 0.48, 0.045),
        ],
      },
      {
        id: 166,
        scene: 'lantern',
        manual: manual.wb,
        title: l('给灯纸留一点暖色', 'Keep a little warmth in the paper'),
        task: l(
          '用 M 档、1/125 秒或更快、ISO 不高于 2000。固定 K 白平衡在 3300 K 上下 200 K 内，福字放在左侧三分线附近。',
          'In M use 1/125 sec. or faster and ISO 2000 or less. Set K white balance within 200 K of 3300 K. Place the gold character near the left third.',
        ),
        concept: l(
          '纸灯笼既是光源也是被摄体。灯芯附近容易过亮，灯纸的细肋能帮助你分辨曝光和白平衡各自造成的变化。',
          'The lantern is both subject and light source. Inspect the fine ribs near the bright centre to tell exposure changes from colour shifts.',
        ),
        steps: [
          l(
            '机顶转盘选 M。食指主拨盘设 1/125 秒，拇指速控转盘设 f/2.8。按快门旁 M-Fn 找到第 3 组，拇指转速控转盘设 ISO 1600，半按退出。',
            'Set M. Choose 1/125 sec. with the Main dial and f/2.8 with the thumb-operated Quick Control dial. Press M-Fn beside the shutter until group 3 appears. Turn Quick Control to ISO 1600 and half-press to exit.',
          ),
          l(
            '按机背左上 MENU，主拨盘到拍摄 4，按 Q/SET 打开第 1 项白平衡。速控转盘选 K，主拨盘调到 3300 K，按 Q/SET。',
            'Press MENU at upper left on the back. Turn Main to Shoot 4. Press Q/SET for row 1, White balance. Select K with Quick Control, turn Main to 3300 K and press Q/SET.',
          ),
          l(
            '让福字中心落在从左约 35%、从上约 43% 的位置。对准字边半按再拍，放大灯纸上的横纹。',
            'Place the lettering about 35% across and 43% down. Half-press on its edge and shoot. Magnify the horizontal ribs in the paper.',
          ),
        ],
        why: l(
          'ISO 1600 让 f/2.8 在这条暗巷里仍可用 1/125 秒。3300 K 保留红纸和金字的区别。若黄白灯都变成橙色，可尝试下调 K 值。',
          'ISO 1600 allows 1/125 sec. at f/2.8 in the lane. At 3300 K the gold and red remain distinct. Try a lower K value if even the pale lights look orange.',
        ),
        start: { mode: 'P', wb: 'daylight' },
        demo: {
          mode: 'M',
          shutterSeconds: 1 / 125,
          aperture: 2.8,
          iso: 1600,
          wb: 'kelvin',
          kelvin: 3300,
        },
        goals: [
          set('mode', 'M'),
          max('shutterSeconds', 1 / 125),
          max('iso', 2000),
          set('wb', 'kelvin'),
          range('kelvin', 3100, 3500),
          place(0.35, 0.43, 0.088),
        ],
      },
      {
        id: 167,
        scene: 'bookshop',
        manual: manual.area,
        title: l('一盏台灯交代店主的工作', 'Tell the bookseller’s story'),
        task: l(
          '用 Q 速控切换到人物检测。以 45–55 mm、f/2.8–4.5 拍清右上方的近眼，快门至少 1/125 秒。保留左边的台灯。',
          'Switch to People in Quick Control. Use 45–55 mm at f/2.8–4.5 and 1/125 sec. or faster. Place the near eye high on the right and keep the desk lamp on the left.',
        ),
        concept: l(
          '书脊和台灯能说明职业，但它们的亮边也可能抢走焦点。先看对焦框落在哪只眼，再看前景如何与人物呼应。',
          'Book spines and the desk lamp suggest an occupation, but bright edges compete for focus. Check which eye has the AF frame, then balance it against the foreground.',
        ),
        steps: [
          l(
            '模式转盘选 Av，镜头转到 50 mm。食指主拨盘设 f/4。ISO 400 可让轻微转头也比较清楚。',
            'Select Av, zoom to 50 mm and use the Main dial for f/4. ISO 400 leaves enough speed for a slight turn of the head.',
          ),
          l(
            '按机背十字键中央的 Q/SET，在左列选「检测的被摄体」，用左右键切到人物。保持眼睛检测自动。',
            'Press Q/SET in the centre of the rear cross keys. Choose Subject to detect on the left and switch to People with left/right. Leave eye detection on Auto.',
          ),
          l(
            '近眼放在从左 61%、从上 35% 左右。半按确认小框贴着眼睛，检查台灯没有碰到头部，再拍摄。',
            'Set the near eye about 61% across and 35% down. Half-press to check the small frame on it. Leave space between the lamp and head, then shoot.',
          ),
        ],
        why: l(
          '50 mm 仍能带入书桌。示范以 f/4、ISO 400 获得约 1/125 秒，书背上的小字变软，灯罩的轮廓仍能辨认。',
          'A 50 mm frame includes the desk. At f/4 and ISO 400 the camera gives about 1/125 sec. Fine print softens while the lamp keeps its shape.',
        ),
        start: { mode: 'Av', focalLengthMm: 35, aperture: 8, iso: 100, subject: 'auto' },
        demo: { mode: 'Av', focalLengthMm: 50, aperture: 4, iso: 400, subject: 'people' },
        goals: [
          { type: 'operation', action: 'quickSubject' },
          set('subject', 'people'),
          range('focalLengthMm', 45, 55),
          range('aperture', 2.8, 4.5),
          max('shutterSeconds', 1 / 125),
          place(0.61, 0.35, 0.07),
        ],
      },
      {
        id: 168,
        scene: 'pagoda',
        manual: manual.av,
        title: l('在枫叶之间留出塔尖', 'Give the spire breathing room'),
        task: l(
          '以 42–48 mm、f/8–11 和 ISO 100–200 拍摄。把入口匾额放在画面中线偏右、靠近下三分线的位置。',
          'Use 42–48 mm, f/8–11 and ISO 100–200. Place the entrance plaque just right of centre, near the lower third.',
        ),
        concept: l(
          '把正门放在正中央会压缩塔尖上方的空间。选定一个靠下的细节作为对焦点，留意最上层屋檐和前景叶片的重叠。',
          'Centring the door crowds the spire. Focus on a lower detail and watch for overlapping leaves near the highest roof.',
        ),
        steps: [
          l(
            '机顶转盘选 Av。把镜头从 70 mm 转到约 45 mm，先找完整塔尖和两边最外侧的檐角。',
            'Select Av on top. Zoom out from 70 mm to about 45 mm to find the entire finial and both outer eaves.',
          ),
          l(
            '食指转主拨盘到 f/8。按快门后方 M-Fn 到第 3 组，拇指转速控转盘设 ISO 100。半按快门，若手持不稳可升至 ISO 200。',
            'Use the Main dial for f/8. Press M-Fn behind the shutter for group 3 and turn Quick Control to ISO 100. Half-press and try ISO 200 if you struggle to hold steady.',
          ),
          l(
            '把匾额中心放在从左 55%、从上 65% 附近，合焦拍摄。回看塔尖与画框之间是否还留有天空。',
            'Focus with the plaque about 55% across and 65% down. Shoot and check for a strip of sky above the spire.',
          ),
        ],
        why: l(
          '45 mm 比 70 mm 更容易同时容纳屋顶与台阶。缩到 f/8 有助于保留前方石灯的形状，近枝仍有轻微虚化。',
          'At 45 mm the roof and steps fit together more easily than at 70 mm. At f/8 the stone lanterns keep their shape and nearby branches retain a little softness.',
        ),
        start: { mode: 'Av', focalLengthMm: 70, aperture: 2.8, iso: 100 },
        demo: { mode: 'Av', focalLengthMm: 45, aperture: 8, iso: 100 },
        goals: [
          range('focalLengthMm', 42, 48),
          range('aperture', 8, 11),
          range('iso', 100, 200),
          place(0.55, 0.65, 0.064),
        ],
      },

      {
        id: 169,
        scene: 'windmill',
        manual: manual.m,
        title: l('风叶在转，轴心要稳', 'A turning sail and a steady hub'),
        task: l(
          '上三脚架，用 M 档、ISO 100 和 1/40 至 1/20 秒记录风叶运动。让转轴在画面中心稍偏左。',
          'Use a tripod, M and ISO 100. Record the turning sails at 1/40 to 1/20 sec. Place the hub a little left of centre.',
        ),
        concept: l(
          '风叶各处的转速相同，但叶尖在一次曝光中走过的路程比轴心附近长。用塔身的窗框作为相机晃动的参照。',
          'All parts of a sail rotate together, yet its tip travels much farther than the hub during an exposure. Check the windows on the tower for camera shake.',
        ),
        steps: [
          l(
            '固定机位，镜头设 50 mm。机顶转盘选 M，食指转主拨盘至 1/30 秒。按快门旁 M-Fn 到第 3 组，速控转盘设 ISO 100，半按退出。',
            'Mount the camera and set 50 mm. Select M on top. Turn Main to 1/30 sec. Press M-Fn beside the shutter for group 3, dial ISO 100 on Quick Control and half-press to exit.',
          ),
          l(
            '用拇指转速控转盘至 f/16。半按查看曝光标尺，确认读数接近零。',
            'Set f/16 with the thumb-operated Quick Control dial. Half-press and check that the exposure indicator sits near zero.',
          ),
          l(
            '把转轴放到从左 39%、从上 43% 附近，合焦拍摄。回看机身窗框旁的叶尖拖影，再用快门更快的照片对照。',
            'Frame the hub about 39% across and 43% down. Focus and shoot. Examine tip blur against a tower window and compare with a faster exposure.',
          ),
        ],
        why: l(
          '1/30 秒能在叶尖留下短弧，f/16 和 ISO 100 控制进光量。再延长快门，光圈可能无法继续缩小，实拍时可考虑减光镜。',
          'At 1/30 sec. the tips leave short arcs. At ISO 100, f/16 controls the light. If you run out of aperture at slower speeds, consider an ND filter in the field.',
        ),
        start: { mode: 'Tv', shutterSeconds: 1 / 1000, iso: 0 },
        demo: { mode: 'M', shutterSeconds: 1 / 30, aperture: 16, iso: 100, tripod: true },
        goals: [
          set('mode', 'M'),
          set('tripod', true),
          set('iso', 100),
          range('shutterSeconds', 1 / 40, 1 / 20),
          place(0.39, 0.43, 0.085),
        ],
      },
      {
        id: 170,
        scene: 'lighthouse',
        manual: manual.shootingInfo,
        title: l('检查灯室的高光', 'Check the lantern room highlights'),
        task: l(
          '用 INFO 调出柱状图。以 100–115 mm 把灯室安排在左上方，快门至少 1/125 秒，ISO 不超过 800。',
          'Show the histogram with INFO. Use 100–115 mm to frame the lantern room high on the left, at 1/125 sec. or faster and ISO 800 or less.',
        ),
        concept: l(
          '灯光只占很少像素。即使整幅画面的柱状图没有明显撞到右端，也要放大检查灯栏和浅色塔壁的交界。',
          'The lamp occupies very few pixels. Even if the overall histogram looks safe, magnify the railings and the pale wall around the light.',
        ),
        steps: [
          l(
            '装上 RF 100–400，转到 100 mm。机顶选 Av，主拨盘调到 f/8。按快门后方 M-Fn 到第 3 组，拇指转速控转盘设 ISO 400。',
            'Fit the RF 100–400 and zoom to 100 mm. Select Av on top, turn Main to f/8 and press M-Fn behind the shutter until group 3 appears. Turn Quick Control to ISO 400.',
          ),
          l(
            '轻按机背十字键左上方的 INFO，循环到显示柱状图的画面。灯室放在从左 39%、从上 24% 附近。',
            'Press INFO above and left of the rear cross keys until the histogram appears. Place the lantern room about 39% across and 24% down.',
          ),
          l(
            '半按对准灯栏，确认快门读数再拍。放大白色塔身，检查明暗交界是否还有层次。',
            'Half-press on a railing, check the shutter speed and shoot. Inspect the transition from light to shade on the white tower.',
          ),
        ],
        why: l(
          '示范在 f/8、ISO 400 时约为 1/125 秒。把亮灯放高可以留出岸石，ISO 400 也给手持长焦留了余量。',
          'The example gives about 1/125 sec. at f/8 and ISO 400. Placing the lamp high keeps the rocks in view, while ISO 400 provides a workable handheld speed.',
        ),
        start: { mode: 'Av', focalLengthMm: 155, aperture: 11, iso: 100 },
        demo: { mode: 'Av', focalLengthMm: 100, aperture: 8, iso: 400 },
        goals: [
          { type: 'operation', action: 'info' },
          range('focalLengthMm', 100, 115),
          max('shutterSeconds', 1 / 125),
          max('iso', 800),
          place(0.39, 0.24, 0.067),
        ],
      },
      {
        id: 171,
        scene: 'balloon',
        manual: manual.style,
        title: l('保留气球和沙丘的色阶', 'Preserve colour in the dunes'),
        task: l(
          '用中性照片风格、60–67 mm 和 ISO 100–200 拍摄。红色条纹气球放在中心偏左，给右边的蓝气球留出空间。',
          'Use Neutral Picture Style at 60–67 mm and ISO 100–200. Place the red striped balloon left of centre and leave room for the blue one on the right.',
        ),
        concept: l(
          '暖色天空、沙丘和红色织物的颜色接近。反差很强时，细小色阶可能难以分辨。可以用同一曝光比较两种照片风格。',
          'The warm sky, dunes and red fabric share similar colours. Strong contrast can hide subtle tonal steps. Compare two Picture Styles at the same exposure.',
        ),
        steps: [
          l(
            '模式转盘选 Av，主拨盘调到 f/5.6。镜头先留在 60 mm 附近，找出四个气球。',
            'Select Av and use the Main dial for f/5.6. Start near 60 mm to locate all four balloons.',
          ),
          l(
            '按机背左上 MENU，主拨盘到拍摄 4，速控转盘选第 5 项「照片风格」，用十字键选择「中性」，按中央 Q/SET 确认。',
            'Press MENU at upper left on the rear. Use Main for Shoot 4 and Quick Control for row 5, Picture Style. Pick Neutral with the cross keys and confirm with Q/SET.',
          ),
          l(
            '用 ISO 100，把主气球中心放在从左 38%、从上 46% 附近。半按合焦拍摄，比较织物缝线和沙丘阴影。',
            'At ISO 100 place the main envelope about 38% across and 46% down. Half-press, shoot and inspect the seams and dune shadows.',
          ),
        ],
        why: l(
          '65 mm 留下了最远的小气球。中性风格的对比度较低，适合观察这些颜色。已经过曝的红色通道仍需降低曝光重拍。',
          'At 65 mm the smallest distant balloon remains in view. Neutral lowers contrast for judging the colours. A clipped red channel still calls for a lower exposure and another shot.',
        ),
        start: { mode: 'Av', focalLengthMm: 35, style: 'landscape', iso: 100 },
        demo: { mode: 'Av', focalLengthMm: 65, aperture: 5.6, style: 'neutral', iso: 100 },
        goals: [
          set('style', 'neutral'),
          range('focalLengthMm', 60, 67),
          range('iso', 100, 200),
          place(0.38, 0.46, 0.064),
        ],
      },
      {
        id: 172,
        scene: 'tram',
        manual: manual.area,
        title: l('读清横穿街口的车号', 'Read the passing tram number'),
        task: l(
          '在 Q 速控中改用车辆检测。选择伺服 AF 和 1/800 秒或更快的快门，让车身徽章处的横向拖影小于 1 像素。',
          'Choose Vehicles in Quick Control. Use Servo AF and 1/800 sec. or faster. Keep lateral blur on the emblem below one pixel.',
        ),
        concept: l(
          'R8 可尝试识别火车。侧面的复古电车未必能被识别，实拍时留意追踪框，必要时改用手选对焦区域。训练场用车身徽章作为固定参照。',
          'The R8 can detect trains. A vintage tram seen side-on can be harder to recognise. Watch the tracking frame and select an AF area yourself if needed. This exercise uses the side emblem as a reference.',
        ),
        steps: [
          l(
            '模式转盘选 Tv，食指转主拨盘至 1/1000 秒。保持自动 ISO，用约 42 mm 给车头、车尾都留空间。',
            'Select Tv and turn the Main dial to 1/1000 sec. Keep Auto ISO and frame at about 42 mm to leave space at both ends.',
          ),
          l(
            '按机背中央 Q/SET，左列「检测的被摄体」改为车辆，自动对焦操作选伺服。先在画面左侧找到车身。',
            'Press rear Q/SET. Choose Vehicles under Subject to detect in the left column and set AF operation to Servo. Pick up the tram on the left.',
          ),
          l(
            '半按跟随徽章。当它接近画宽的 43%、画高的 60% 时全按。回放看 07 两个数字是否分得开。',
            'Half-press and follow the badge. Release around 43% across and 60% down the frame. Check that both digits in 07 remain distinct.',
          ),
        ],
        why: l(
          '车身横移约 5.5 米/秒。42 mm、1/1000 秒时，徽章在 1500 像素宽的参考画面上移动约半个像素。',
          'The tram moves across the frame at about 5.5 m/s. At 42 mm and 1/1000 sec. the badge shifts about half a pixel in the 1500-pixel reference image.',
        ),
        start: { mode: 'Tv', shutterSeconds: 1 / 60, af: 'oneShot', subject: 'auto' },
        demo: { mode: 'Tv', shutterSeconds: 1 / 1000, af: 'servo', subject: 'vehicles', iso: 0 },
        goals: [
          { type: 'operation', action: 'quickSubject' },
          set('subject', 'vehicles'),
          set('af', 'servo'),
          max('shutterSeconds', 1 / 800),
          max('motion', 1),
          place(0.43, 0.6, 0.089),
        ],
      },
      {
        id: 173,
        scene: 'gondola',
        manual: manual.iso,
        title: l('给雪山缆车预留去向', 'Leave room for the gondola'),
        task: l(
          '用 M-Fn 把 ISO 改为 320。使用 M 档、145–165 mm 和 1/800 秒或更快，让车厢位于左侧，钢索留在画内。',
          'Use M-Fn to change ISO to 320. In M at 145–165 mm and 1/800 sec. or faster, place the cabin on the left with the cables in the frame.',
        ),
        concept: l(
          '红车厢经过亮雪面和暗树林，画面亮度分布会改变。光照稳定时可以固定三项曝光参数，让车身亮度保持一致。',
          'As the red cabin passes snow and forest, the balance of bright and dark areas changes. In steady light, fixing all three exposure settings keeps the cabin consistent.',
        ),
        steps: [
          l(
            '机顶转盘选 M。食指用主拨盘选 1/800 秒，拇指用速控转盘调到 f/8。先在 100 mm 找到车厢。',
            'Choose M. Turn the Main dial to 1/800 sec. and the Quick Control dial to f/8. Locate the cabin at 100 mm first.',
          ),
          l(
            '按快门后方的 M-Fn，切换到 ISO 项目所在的第 3 组。拇指转动机顶后侧速控转盘至 ISO 320。',
            'Press M-Fn behind the shutter until group 3 with ISO appears. Turn the Quick Control dial at the rear of the top plate to ISO 320.',
          ),
          l(
            '推到约 155 mm，半按跟住前窗，窗心到画宽约 38%、画高约 50% 时拍。检查右侧余量和钢索位置。',
            'Zoom to about 155 mm. Half-press on the front window and shoot near 38% across and halfway down. Check space on the right and the cables above.',
          ),
        ],
        why: l(
          'f/8 和 1/800 秒配 ISO 320 适合这里的雪山日光。155 mm 能看到窗框细节，又能保留车顶与缆索的连接。',
          'At this light level, ISO 320 balances f/8 and 1/800 sec. A 155 mm view resolves the windows while retaining the connection to the cable.',
        ),
        start: { mode: 'M', focalLengthMm: 100, shutterSeconds: 1 / 250, aperture: 8, iso: 100 },
        demo: { mode: 'M', focalLengthMm: 155, shutterSeconds: 1 / 800, aperture: 8, iso: 320 },
        goals: [
          { type: 'operation', action: 'mfnIso' },
          set('mode', 'M'),
          set('iso', 320),
          range('focalLengthMm', 145, 165),
          max('shutterSeconds', 1 / 800),
          place(0.38, 0.5, 0.075),
        ],
      },
    ],
  },

  {
    id: 20,
    title: l('生态与动感', 'Wildlife and action'),
    description: l(
      '从蝴蝶触角到列车驾驶室，先确定应该清楚的部位，再选择自动对焦区域、快门和按下快门的时机。',
      'From butterfly antennae to a train cab, choose what must be sharp. Match the AF area, shutter speed and moment of release to that detail.',
    ),
    lessons: [
      {
        id: 174,
        scene: 'butterfly',
        manual: manual.area,
        title: l('在花穗之间对准蝶身', 'Focus between the lavender spikes'),
        task: l(
          '用 Q 速控选单点自动对焦。以 65–70 mm、f/8–11 和至少 1/200 秒拍清蝴蝶胸部。',
          'Choose 1-point AF in Quick Control. Use 65–70 mm at f/8–11 and 1/200 sec. or faster to resolve the thorax.',
        ),
        concept: l(
          '对焦距离约 41 厘米时，翼尖和触角可能分处不同的清晰范围。把对焦点放在两翅连接处，便于比较前后两侧的变化。',
          'At roughly 41 cm the wing tips and antennae can sit at different depths. Focus where the wings meet to compare detail on either side.',
        ),
        steps: [
          l(
            '机顶选 Av，镜头转到 70 mm。用主拨盘设 f/8，ISO 400。靠近时避免身体前后晃动。',
            'Select Av, zoom to 70 mm and use the Main dial for f/8. Set ISO 400. Keep your body from rocking as you move closer.',
          ),
          l(
            '按机背十字键中央的 Q/SET，选自动对焦区域。用主拨盘从全区域改为单点自动对焦。',
            'Press Q/SET in the centre of the rear cross keys. Select AF area and use the Main dial to change Whole area to 1-point AF.',
          ),
          l(
            '转动相机，把中央单点框对准橙翅之间的深色胸部。半按检查速度后拍摄，回看触角和两侧翅缘。',
            'Aim the central point at the dark thorax between the orange wings. Half-press to check speed, then shoot. Inspect the antennae and both wing edges.',
          ),
        ],
        why: l(
          'f/8 与 ISO 400 在这里约为 1/250 秒。若要同时拍清整片翅膀，可让相机感光面尽量与翅面平行，再试 f/11。',
          'Here f/8 and ISO 400 give about 1/250 sec. To cover more of a wing, align the sensor plane with it and try f/11.',
        ),
        start: { mode: 'Av', af: 'oneShot', afArea: 'whole', aperture: 2.8, iso: 100 },
        demo: { mode: 'Av', af: 'oneShot', afArea: 'point', aperture: 8, iso: 400 },
        goals: [
          { type: 'operation', action: 'quickAfArea' },
          set('afArea', 'point'),
          range('focalLengthMm', 65, 70),
          range('aperture', 8, 11),
          max('shutterSeconds', 1 / 200),
          place(0.5, 0.5, 0.065),
        ],
      },
      {
        id: 175,
        scene: 'cat',
        manual: manual.area,
        title: l('从屋瓦移到猫眼', 'From roof tiles to blue eyes'),
        task: l(
          '从 Q 速控改用动物检测，眼睛检测设为自动。采用 150–180 mm 和至少 1/500 秒，把近眼放在左上区域。',
          'Select Animals in Quick Control with eye detection on Auto. Use 150–180 mm and 1/500 sec. or faster. Keep the near eye in the upper left.',
        ),
        concept: l(
          '胡须和瓦片边缘反差强，容易吸引视线。检查眼部小框是否落在眼睛上，再通过放大照片确认虹膜边缘。',
          'Whiskers and roof tiles have strong edges. Check the small frame over the eye, then magnify the picture to inspect the iris.',
        ),
        steps: [
          l(
            '机顶模式转盘选 M。用食指主拨盘设 1/500 秒，拇指速控转盘设 f/8，ISO 自动。',
            'Select M on the mode dial. Turn the Main dial to 1/500 sec. and the Quick Control dial to f/8. Use Auto ISO.',
          ),
          l(
            '按机背 Q/SET，左列第 3 格「检测的被摄体」选动物。半按退出。机背 MENU → AF 1 第 5 项核对眼睛检测为自动，变焦到 165 mm。',
            'Press rear Q/SET. In row 3 on the left choose Animals. Half-press to exit. In MENU → AF 1, row 5, check Eye detection is Auto. Zoom to 165 mm.',
          ),
          l(
            '把近眼放在从左约 40%、从上约 37% 处，半按看焦框，再拍。回放时比较眼睛与鼻尖的清晰度。',
            'Set the near eye about 40% across and 37% down. Half-press to check focus, then shoot. Compare the eye with the nose on playback.',
          ),
        ],
        why: l(
          '这只猫保持静止，1/500 秒为实拍中突然转头留出余量。f/8 稍微扩大清晰范围，自动 ISO 会按环境光调节。',
          'The simulated cat sits still. At 1/500 sec. you have margin for a real pet turning its head. At f/8 there is a little more depth, and Auto ISO follows the light.',
        ),
        start: { mode: 'M', subject: 'auto', shutterSeconds: 1 / 125, aperture: 8, iso: 0 },
        demo: {
          mode: 'M',
          subject: 'animals',
          eye: 'auto',
          shutterSeconds: 1 / 500,
          aperture: 8,
          iso: 0,
        },
        goals: [
          { type: 'operation', action: 'quickSubject' },
          set('subject', 'animals'),
          set('eye', 'auto'),
          range('focalLengthMm', 150, 180),
          max('shutterSeconds', 1 / 500),
          place(0.4, 0.37, 0.084),
        ],
      },
      {
        id: 176,
        scene: 'crane',
        manual: manual.area,
        title: l('为鹤喙保留视线空间', 'Leave space beyond the bill'),
        task: l(
          '开启动物检测，以 270–310 mm、至少 1/500 秒和 ISO 1600 以内拍摄。让鹤眼落在画宽约 45%、画高约 20% 的位置。',
          'Choose Animals at 270–310 mm, 1/500 sec. or faster and ISO 1600 or less. Place the eye about 45% across and 20% down.',
        ),
        concept: l(
          '水鸟的姿态由头、喙、腿一起构成。长焦下只看眼部小框，很容易忽略画框下沿的水面。',
          'The head, bill and legs all contribute to a wading bird’s pose. Watching only the eye box through a long lens can hide a tight crop at the waterline.',
        ),
        steps: [
          l(
            '用长焦镜头的 100 mm 端找到鹤，再推到约 285 mm。机顶选 Tv，主拨盘调至 1/640 秒。',
            'Locate the crane at 100 mm and then zoom to about 285 mm. Select Tv on top and use the Main dial for 1/640 sec.',
          ),
          l(
            '机背 Q/SET 左列第 3 格选动物，半按退出。按快门旁 M-Fn 到第 3 组，速控转盘选自动 ISO。对准头部半按，避开前面的芦苇。',
            'Press rear Q/SET and choose Animals on the left, row 3. Half-press to exit. Find group 3 with M-Fn beside the shutter. Turn Quick Control to Auto ISO. Half-press on the head, clear of the reeds.',
          ),
          l(
            '把眼睛放在中线稍左、画面上方约五分之一处。看一遍喙尖、脚和水面后拍摄，回放检查白羽纹理。',
            'Keep the eye just left of centre and a fifth of the way down. Check the bill tip, legs and water before shooting. Inspect the white feathers on playback.',
          ),
        ],
        why: l(
          '285 mm 比 400 mm 多留一些水面。1/640 秒适合练习捕捉缓慢变化的姿态，鸟起飞时需要重新判断速度。',
          'At 285 mm there is more space for water than at 400 mm. Try 1/640 sec. for a slowly changing pose and reassess speed if the bird takes flight.',
        ),
        start: { mode: 'Tv', focalLengthMm: 100, shutterSeconds: 1 / 100, subject: 'auto' },
        demo: {
          mode: 'Tv',
          focalLengthMm: 285,
          shutterSeconds: 1 / 640,
          subject: 'animals',
          iso: 0,
        },
        goals: [
          set('subject', 'animals'),
          range('focalLengthMm', 270, 310),
          max('shutterSeconds', 1 / 500),
          max('iso', 1600),
          place(0.45, 0.2, 0.071),
        ],
      },
      {
        id: 177,
        scene: 'reef',
        manual: manual.af,
        title: l('跟住珊瑚前的鱼眼', 'Follow an eye past the coral'),
        task: l(
          '关闭主体检测，改用伺服与单点 AF。用 1/500 秒或更快、ISO 3200 以内拍摄，横向拖影控制在 1.3 像素以内。',
          'Turn off subject detection. Use Servo and 1-point AF at 1/500 sec. or faster, ISO 3200 or less. Keep lateral blur within 1.3 pixels.',
        ),
        concept: l(
          '佳能列出的动物识别对象包括狗、猫、鸟和马。拍鱼时可以自己选定跟踪位置，以眼睛旁的深色条纹为参照。',
          'Canon lists dogs, cats, birds and horses for animal detection. For a fish, choose the focus point yourself and use the dark stripe beside the eye as a reference.',
        ),
        steps: [
          l(
            '机顶模式转盘选 Tv，用食指主拨盘调到 1/500 秒。镜头保持 70 mm 和自动 ISO。',
            'Select Tv and use the Main dial for 1/500 sec. Keep the lens at 70 mm and use Auto ISO.',
          ),
          l(
            '按机背 Q/SET，将检测的被摄体设为无。选伺服、单点自动对焦，先把小框放在鱼头经过的位置。',
            'Press rear Q/SET and set Subject to detect to None. Choose Servo and 1-point AF. Position the frame where the head will pass.',
          ),
          l(
            '鱼游近小框时半按，跟着眼睛平稳移动，在两簇珊瑚之间拍摄。放大检查鱼眼和尾鳍。',
            'Half-press as the fish reaches the point. Follow the eye smoothly and shoot between coral branches. Inspect the eye and tail fin.',
          ),
        ],
        why: l(
          '示范约为 f/2.8、ISO 1600。鱼眼在 1/500 秒内横移约 1 个参考像素，尾鳍摆动较快，仍可能略有模糊。',
          'The example is about f/2.8 and ISO 1600. At 1/500 sec. the eye crosses about one reference pixel. The faster tail tip may still soften.',
        ),
        start: { mode: 'Tv', af: 'oneShot', subject: 'auto', shutterSeconds: 1 / 60 },
        demo: {
          mode: 'Tv',
          af: 'servo',
          subject: 'none',
          afArea: 'point',
          shutterSeconds: 1 / 500,
          iso: 0,
        },
        goals: [
          set('af', 'servo'),
          set('subject', 'none'),
          set('afArea', 'point'),
          max('shutterSeconds', 1 / 500),
          max('iso', 3200),
          max('motion', 1.3),
        ],
      },

      {
        id: 178,
        scene: 'tennis',
        manual: manual.shutter,
        title: l('过网一瞬看清球缝', 'Resolve the seam above the net'),
        task: l(
          '选电子快门、单拍和 1/8000 秒或更快。使用 230–270 mm，让球在网带上方通过，运动拖影不超过 2.5 像素。',
          'Choose electronic shutter, single shooting and 1/8000 sec. or faster. Use 230–270 mm and keep motion blur within 2.5 pixels as the ball clears the tape.',
        ),
        concept: l(
          '网球在这里横移约 13 米/秒。放大球体也会放大拖影。真机的电子快门可能使快速运动的球形变，模拟器此处评估曝光期间的位移。',
          'The ball travels across the frame at about 13 m/s. Magnifying it also magnifies motion blur. Electronic readout can distort fast subjects on the real camera. Here the simulator judges travel during exposure.',
        ),
        steps: [
          l(
            '机顶模式转盘选 Tv。按机背左上 MENU，在拍摄菜单的「快门模式」选电子。保持单拍。',
            'Turn the top mode dial to Tv. Press MENU at the upper left of the rear and choose Electronic under Shutter mode in the shooting menu. Keep Single shooting.',
          ),
          l(
            '转动快门旁的主拨盘到 1/8000 秒，保留自动 ISO。变焦环调至 250 mm，把网带放在画面下部。',
            'Turn the Main dial by the shutter to 1/8000 sec. Keep Auto ISO. Zoom to 250 mm with the net tape low in the frame.',
          ),
          l(
            '先半按对焦。练习从暂停开始，点播放可用 0.05× 观察过网路线。球在中央、仍高于网带时拍下，检查球缝。点倍速可切回 1× 再试。',
            'Half-press to focus. Practice starts paused. Press Play at 0.05×. Shoot with the ball centred above the tape and inspect its seam. Tap the speed to retry at 1×.',
          ),
        ],
        why: l(
          '在 250 mm 和约 9 米距离下，1/8000 秒把横向和下落位移合计压到约 2 个参考像素。改用 1/2000 秒会放大约四倍。慢放时快门仍按真实球速计算。',
          'At 250 mm and about 9 m, 1/8000 sec. limits the combined sideways and downward motion to about two reference pixels. At 1/2000 sec. it travels four times farther. Slow preview preserves the real exposure time.',
        ),
        start: { mode: 'Tv', shutterMode: 'efcs', shutterSeconds: 1 / 1000 },
        demo: {
          mode: 'Tv',
          shutterMode: 'electronic',
          drive: 'single',
          shutterSeconds: 1 / 8000,
          iso: 0,
        },
        goals: [
          set('shutterMode', 'electronic'),
          set('drive', 'single'),
          max('shutterSeconds', 1 / 8000),
          range('focalLengthMm', 230, 270),
          max('motion', 2.5),
          place(0.5, 0.456, 0.115),
        ],
      },
      {
        id: 179,
        scene: 'hoop',
        manual: manual.drive,
        title: l('球心穿过篮圈的那一帧', 'Catch the ball in the rim'),
        task: l(
          '用 M-Fn 切换至高速连拍。保留 130–140 mm，以 1/1600 秒或更快，在篮球进入篮圈时拍下。',
          'Switch to High-speed continuous with M-Fn. Keep 130–140 mm and shoot at 1/1600 sec. or faster as the ball enters the rim.',
        ),
        concept: l(
          '篮球落向篮圈时，最容易读懂的是球心经过圈口的那一瞬。取景位置保持不动，就能用篮圈作为每次尝试的时间参照。',
          'The clearest moment is when the centre of the descending ball crosses the rim. Keep the same composition so the rim gives you a repeatable timing cue.',
        ),
        steps: [
          l(
            '用 135 mm 保持起始取景。模式转盘选 Tv，主拨盘设 1/1600 秒，留在自动 ISO。',
            'Keep the starting view at 135 mm. Select Tv and use the Main dial for 1/1600 sec. Leave ISO on Auto.',
          ),
          l(
            '按快门后方 M-Fn 切到第 2 组。食指转动主拨盘，选「高速连拍」，看清图标后半按回到取景。',
            'Cycle M-Fn behind the shutter to group 2. Turn the Main dial with your index finger to High-speed continuous. Check the icon and half-press to return.',
          ),
          l(
            '练习从暂停开始。点播放，用 0.2× 观察球路，球接近篮圈时连拍。找出球心约在从左 57%、从上 64% 的那张，检查球边。点「复位机位」可以重来。',
            'Practice starts paused. Press Play at 0.2× and begin a burst as the ball nears the rim. Find it about 57% across and 64% down and check its edge. Use Reset view to retry.',
          ),
        ],
        why: l(
          '球在约 0.11 秒后入圈。0.2× 慢放给你约 0.56 秒反应，连拍间隔仍按真机速度计算。连拍能增加候选帧，单张的清晰度取决于快门速度。',
          'The ball reaches the rim after about 0.11 sec. Preview at 0.2× gives you 0.56 sec. to react. Burst intervals still use camera time. A burst gives more frames, while shutter speed controls blur within each.',
        ),
        start: { mode: 'Tv', drive: 'single', shutterSeconds: 1 / 250 },
        demo: { mode: 'Tv', drive: 'high', shutterSeconds: 1 / 1600, iso: 0 },
        demoTime: 0.113,
        goals: [
          { type: 'operation', action: 'mfnDrive' },
          set('drive', 'high'),
          range('focalLengthMm', 130, 140),
          max('shutterSeconds', 1 / 1600),
          place(0.566, 0.641, 0.075),
        ],
      },
      {
        id: 180,
        scene: 'regatta',
        manual: manual.area,
        title: l('浪花之间锁定帆号', 'Hold the sail number above the wake'),
        task: l(
          '从 Q 速控切换到灵活区域自动对焦 1。用伺服、100–110 mm 和至少 1/1000 秒，让 24 号帆的数字靠近左上方。',
          'Switch to Flexible Zone AF 1 in Quick Control. Use Servo, 100–110 mm and 1/1000 sec. or faster. Place sail number 24 towards the upper left.',
        ),
        concept: l(
          '帆、浮标和水面高光在不同距离。让灵活区域覆盖帆面，避开左下方的浮标。船身移动时，区域内的对焦点仍有跟随空间。',
          'The sail, buoy and highlights sit at different distances. Cover the sail with a flexible zone and exclude the buoy at lower left. The AF points then have room to follow the moving boat.',
        ),
        steps: [
          l(
            '在 RF 100–400 的短端取景。机顶选 Tv，食指主拨盘调到 1/1250 秒，自动 ISO。',
            'Start at the short end of the RF 100–400. Choose Tv on top, set 1/1250 sec. with the Main dial and leave ISO on Auto.',
          ),
          l(
            '按机背中央 Q/SET，用十字键选自动对焦区域，改成灵活区域自动对焦 1。自动对焦操作选伺服。',
            'Press rear Q/SET and use the cross keys to select AF area. Change to Flexible Zone AF 1 and choose Servo for AF operation.',
          ),
          l(
            '半按跟住 24，数字在画宽约 43%、画高约 30% 时拍。确认桅杆顶部入画，再检查浪花边缘。',
            'Half-press to follow 24. Shoot with the number about 43% across and 30% down. Check that the masthead fits, then inspect the spray.',
          ),
        ],
        why: l(
          '100 mm 能同时收进浮标和第二条帆船。在 1/1250 秒下，主帆横移不到一个参考像素，水面高光也容易分辨。',
          'At 100 mm the buoy and second boat fit together. At 1/1250 sec. the main sail moves less than a reference pixel and reflections remain distinct.',
        ),
        start: { mode: 'Tv', af: 'oneShot', afArea: 'whole', shutterSeconds: 1 / 160 },
        demo: { mode: 'Tv', af: 'servo', afArea: 'zone1', shutterSeconds: 1 / 1250, iso: 0 },
        goals: [
          { type: 'operation', action: 'quickAfArea' },
          set('afArea', 'zone1'),
          set('af', 'servo'),
          range('focalLengthMm', 100, 110),
          max('shutterSeconds', 1 / 1000),
          place(0.43, 0.3, 0.08),
        ],
      },
      {
        id: 181,
        scene: 'viaduct',
        manual: 'UG-02_BasicShooting_0110.html',
        title: l('让桥墩从车窗后划过', 'Pan past the bridge piers'),
        task: l(
          '使用 SCN 摇摄和灵活区域自动对焦 1。用 60–70 mm 跟住驾驶室，让车头靠近中央偏左，横向残余拖影控制在 2 像素以内。',
          'Use SCN Panning and Flexible Zone AF 1. Follow the cab at 60–70 mm, keeping it just left of centre with no more than two pixels of residual lateral blur.',
        ),
        concept: l(
          '桥墩本身静止，跟车时会在画面里向反方向移动。比较桥墩和驾驶室边缘，能分清主动摇摄和整幅失焦。',
          'The piers are fixed but sweep the opposite way as you follow the train. Compare their edges with the cab to distinguish a deliberate pan from missed focus.',
        ),
        steps: [
          l(
            '机顶转盘选 SCN。按机背中央 Q/SET，用主拨盘选摇摄。再从速控把自动对焦区域设为灵活区域 1。',
            'Turn the top dial to SCN. Press rear Q/SET and use the Main dial for Panning. Reopen Quick Control and select Flexible Zone AF 1.',
          ),
          l(
            '转到 70 mm。车头进入对焦区时半按，腰部向右匀速转动，尽量让驾驶室停在画宽约 43% 的位置。',
            'Zoom to 70 mm. Half-press when the cab enters the zone and turn smoothly to the right from the waist. Keep the cab about 43% across.',
          ),
          l(
            '驾驶室经过中央一带时全按，保持同速跟随一小段。先看车窗，再放大桥栏杆检查方向。',
            'Press fully near the centre and continue the pan briefly. Inspect the windscreen, then magnify the bridge railings to check the direction of blur.',
          ),
        ],
        why: l(
          '示范用模拟器的辅助摇摄匹配列车横向速度。真机的主体模糊补偿与镜头兼容性有关，仍需平稳跟随。',
          'The example uses the simulator’s assisted pan to match the train. Subject blur correction on a real R8 depends on lens compatibility. Smooth follow-through still matters.',
        ),
        start: { mode: 'SCN', scn: 'sports', focalLengthMm: 35 },
        demo: { mode: 'SCN', scn: 'panning', focalLengthMm: 70, afArea: 'zone1' },
        goals: [
          set('scn', 'panning'),
          set('afArea', 'zone1'),
          range('focalLengthMm', 60, 70),
          max('motion', 2),
          place(0.43, 0.5, 0.093),
        ],
      },
      {
        id: 182,
        scene: 'kites',
        manual: manual.grip,
        title: l('把三只风筝留在雪峰上方', 'Keep three kites above the peaks'),
        task: l(
          '用机背 AF-ON 启动对焦。用 100–110 mm、至少 1/500 秒和 ISO 800 以内，让红色风筝的中骨接近中央。自行选曝光模式。',
          'Start focus with rear AF-ON. Keep the red kite spine near centre at 100–110 mm and 1/500 sec. or faster, ISO 800 or below. Choose your exposure mode.',
        ),
        concept: l(
          '三只风筝分处不同距离。中间风筝决定焦点，另外两只决定取景边界。等飘带和山脊分开时再拍，轮廓更容易读。',
          'The kites sit at different distances. Use the middle kite to set focus and the other two to judge the edges. Wait for separation between the ribbons and the ridge.',
        ),
        steps: [
          l(
            '在 RF 100–400 上从 100 mm 取景。看两侧小风筝是否完整，再用机顶模式转盘选择便于控制快门的模式。',
            'Frame at 100 mm on the RF 100–400. Check both small kites and use the top mode dial to select a mode that lets you control speed.',
          ),
          l(
            '把主风筝放在中央略偏左。用拇指按机背右上方 AF-ON，留意木条交点上的对焦框。',
            'Place the main kite just left of centre. Press AF-ON at the upper right of the back with your thumb and watch the frame on the crossed spars.',
          ),
          l(
            '确认快门和 ISO 达标，等飘带舒展再拍。放大查看竹骨和飘带末端，检查两边小风筝是否仍在画内。',
            'Check speed and ISO, then shoot as the ribbons stretch out. Inspect the spars and ribbon tips. Check both smaller kites at the edges.',
          ),
        ],
        why: l(
          '示范用 Tv、1/1000 秒和自动 ISO。100 mm 留有横向空间。若想兼顾几只风筝的清晰度，可改用 M、f/8、1/500 秒和自动 ISO。',
          'The example uses Tv at 1/1000 sec. and Auto ISO. At 100 mm there is room for movement. Try M at f/8, 1/500 sec. and Auto ISO for more depth across the kites.',
        ),
        start: { mode: 'Tv', shutterSeconds: 1 / 125, focalLengthMm: 160 },
        demo: { mode: 'Tv', shutterSeconds: 1 / 1000, focalLengthMm: 100, iso: 0 },
        goals: [
          { type: 'operation', action: 'afOn' },
          range('focalLengthMm', 100, 110),
          max('shutterSeconds', 1 / 500),
          max('iso', 800),
          place(0.47, 0.51, 0.072),
        ],
      },
    ],
  },
]
