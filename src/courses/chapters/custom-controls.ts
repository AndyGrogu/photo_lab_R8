import { local as l } from '../../i18n'
import { manual, max, range, set } from '../guide'
import type { Unit } from '../types'

export const customControls: Unit = {
  id: 23,
  title: l('把 R8 调到顺手 · C.Fn3', 'Set up the R8 for your hands · C.Fn3'),
  description: l(
    '让快门、AF-ON、拨盘和镜头控制环各管一件事。每课从出厂分工开始。实机练习前先记下原有分配。',
    'Divide the work between shutter, AF-ON, dials and the lens ring. Each lesson starts from factory assignments. Record your own settings before practising on the camera.',
  ),
  lessons: [
    {
      id: 201,
      scene: 'chess',
      manual: manual.customFunctions,
      title: l('半按只读光，拇指对焦', 'Meter with your finger, focus with your thumb'),
      task: l(
        '把快门半按改为「开始测光」，亲自半按读出快门速度。再用 AF-ON 对准白后冠顶，拍清金色圆珠。',
        'Assign Metering start to the shutter half-press. Half-press to read the speed, then use AF-ON to focus on the gold bead of the white queen.',
      ),
      concept: l(
        '出厂时，半按快门同时启动测光和对焦。把两件事拆开后，食指可以反复检查曝光，焦点由拇指决定。先用不动的棋子练清楚这两个动作。',
        'A factory half-press starts both metering and autofocus. Separate them so your index finger can check exposure repeatedly while your thumb controls focus. A stationary chess piece makes the difference easy to see.',
      ),
      steps: [
        l(
          '左肩切静止图像，右肩选 Av。用 70 mm、f/4、ISO 400 和单次自动对焦。按机背左上 MENU，按 INFO 到自定义功能，主拨盘翻到第 3 页。',
          'Select stills on the left shoulder and Av on the right. Use 70 mm, f/4, ISO 400 and One-Shot. Press rear MENU at upper left, press INFO for Custom Functions and turn Main to page 3.',
        ),
        l(
          '速控转盘选第 4 项「自定义按钮」。按 Q/SET，选静止图像栏的快门按钮半按，改为「开始测光」并确认。按 MENU 退回取景。',
          'Use Quick Control for row 4, Customize buttons. Press Q/SET. In the stills column choose shutter half-press, assign Metering start and confirm. Use MENU to return to shooting.',
        ),
        l(
          '食指只半按快门，观察曝光读数。松开后，把小框对准冠顶。拇指按机背右上、星号左边的 AF-ON，合焦后食指全按。',
          'Half-press and read the exposure. Release and aim the small frame at the crown. Press AF-ON to the left of the star at upper right on the back. Once focused, press the shutter fully.',
        ),
      ],
      why: l(
        '约 76 厘米近拍时，f/4 的景深很浅，焦点落在后排会很明显。保持机位，松开 AF-ON 再半按，观察焦点能否留在冠顶。',
        'At about 76 cm, f/4 leaves little depth. A jump to the back row shows clearly. Keep still, release AF-ON and half-press again. Does focus stay on the crown?',
      ),
      start: { mode: 'Av', aperture: 4, iso: 400, af: 'oneShot', afArea: 'point' },
      demo: { mode: 'Av', aperture: 4, iso: 400, af: 'oneShot', afArea: 'point' },
      goals: [
        { type: 'operation', action: 'halfMeter' },
        set('af', 'oneShot'),
        range('aperture', 3.5, 4.5),
      ],
    },
    {
      id: 202,
      scene: 'race',
      manual: manual.customFunctions,
      title: l('赛车入画，拇指先跟住', 'Track the car before you release'),
      task: l(
        '把半按快门留给测光。用 AF-ON 启动伺服追焦，以 1/2000 秒或更快的快门拍清横穿的赛车。',
        'Leave the half-press for metering. Use AF-ON to start Servo tracking and freeze the crossing car at 1/2000 s or faster.',
      ),
      concept: l(
        '拍静物可以合焦后松开 AF-ON。伺服追焦时，拇指要一直按住，食指只在想拍的瞬间动作。若先松拇指，车仍在画内，焦点却可能留在上一刻的距离。',
        'For a still subject you can release AF-ON once focused. For Servo keep your thumb down while your index finger chooses the instant to shoot. Lifting your thumb early can leave the focus distance behind the car.',
      ),
      steps: [
        l(
          '在 Tv 用主拨盘设 1/2500 秒，保持 135 mm、自动 ISO。机背 Q/SET 选伺服自动对焦、整个区域和车辆检测。',
          'In Tv set 1/2500 s with Main. Keep 135 mm and Auto ISO. Use rear Q/SET to choose Servo AF, Whole area and Vehicles.',
        ),
        l(
          '按 MENU → 自定义功能 3 → 自定义按钮。静止图像栏里，半按快门选「开始测光」，AF-ON 确认是「测光和自动对焦启动」。按 MENU 返回。',
          'Open MENU → Custom Functions 3 → Customize buttons. For stills assign Metering start to shutter half-press. Check AF-ON is Metering and AF start. Return with MENU.',
        ),
        l(
          '车头进入画面就用拇指按住 AF-ON，让蓝框跟住车。食指全按拍下，车经过后松开拇指。放大检查车身编号和边缘。',
          'As the nose enters, hold AF-ON with your thumb and follow the blue frame. Press fully with your index finger. Release your thumb after the pass. Magnify the number and edges.',
        ),
      ],
      why: l(
        '赛车横移约 18 米/秒，1/2500 秒内只前进约 7 毫米。追焦照顾距离变化，快门控制运动拖影。若车身边缘仍向一边拖长，先试更快一档。',
        'At 18 m/s the car travels about 7 mm in 1/2500 s. Tracking handles changes in distance. Shutter speed limits the trail. If the edge still streaks in one direction, try one stop faster.',
      ),
      start: {
        mode: 'Tv',
        shutterSeconds: 1 / 2500,
        iso: 0,
        af: 'servo',
        afArea: 'whole',
        subject: 'vehicles',
      },
      demo: {
        mode: 'Tv',
        shutterSeconds: 1 / 2500,
        iso: 0,
        af: 'servo',
        afArea: 'whole',
        subject: 'vehicles',
      },
      goals: [
        { type: 'operation', action: 'backFocus' },
        set('af', 'servo'),
        set('subject', 'vehicles'),
        max('shutterSeconds', 1 / 2000),
        max('motion', 2.6),
      ],
    },
    {
      id: 203,
      scene: 'cat',
      manual: manual.customFunctions,
      title: l('用十字键右键切到动物', 'Switch to Animals with the right cross key'),
      task: l(
        '把机背十字键右键分配给「直接选择检测的被摄体」，从人物切到动物。对准猫的近眼，以至少 1/500 秒拍摄。',
        'Assign direct subject selection to the right cross key. Switch from People to Animals. Focus on the cat’s near eye at 1/500 s or faster.',
      ),
      concept: l(
        '外拍时，人物和宠物可能轮流进入画面。指定一个按键切换识别对象，就能把视线留在取景器里。按钮分配和当前检测对象是两项设置。',
        'People and pets can take turns entering the picture. A dedicated selector lets you keep looking through the finder. Assigning the button and choosing the active subject are separate steps.',
      ),
      steps: [
        l(
          '在 Tv 用 165 mm、1/800 秒和自动 ISO。按机背 MENU，转到自定义功能 3 第 4 项「自定义按钮」，按 Q/SET。',
          'Try Tv at 165 mm and 1/800 s with Auto ISO. Press rear MENU, open Custom Functions 3, row 4, Customize buttons, and press Q/SET.',
        ),
        l(
          '在静止图像栏选十字键的右按钮。找到「直接选择检测的被摄体」，按 Q/SET 保存。半按快门退出菜单，再松开。',
          'In the stills column choose the right cross key. Assign Direct select of sub to detect. Confirm with Q/SET, half-press to exit and release.',
        ),
        l(
          '取景时按 Q/SET 右边的十字键，切到动物。确认眼睛检测为自动，对准近眼半按并拍摄。放大检查眼睛反光和胡须。',
          'While shooting, use the key just right of Q/SET to select Animals. Check Auto eye detection. Half-press on the near eye and shoot. Magnify the catchlight and whiskers.',
        ),
      ],
      why: l(
        '165 mm 可以在几米外保留猫脸和一部分屋顶。1/800 秒给突然转头留出余量。若小框跑到耳朵上，先换角度让眼睛露出来。',
        'At 165 mm you can include the face and a little roof from several metres away. Try 1/800 s for a sudden turn. If AF lands on an ear, change your angle to reveal the eye.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 800, iso: 0, subject: 'people', eye: 'auto' },
      demo: { mode: 'Tv', shutterSeconds: 1 / 800, iso: 0, subject: 'animals', eye: 'auto' },
      goals: [
        { type: 'operation', action: 'rightSubject' },
        set('subject', 'animals'),
        set('eye', 'auto'),
        max('shutterSeconds', 1 / 500),
      ],
    },
    {
      id: 204,
      scene: 'guitar',
      manual: manual.customFunctions,
      title: l('把景深预览交给 M-Fn', 'Preview depth of field with M-Fn'),
      task: l(
        '把 M-Fn 设成景深预览。对准第十二品，从 f/2.8 收至 f/11。按住新分配的按钮，看清晰范围再拍。',
        'Assign depth-of-field preview to M-Fn. Focus on the twelfth fret, stop down from f/2.8 to f/11 and hold your new preview button before shooting.',
      ),
      concept: l(
        '显示模拟只选「曝光」时，取景亮度能反映曝光，前后清晰范围仍可能与成片有差异。按住景深预览键，光圈收至设定值，先看琴弦，再看相邻品丝。',
        'With Display simulation set to Exposure, preview brightness reflects exposure but depth can differ from the picture. Hold the assigned button to stop down. Check the strings and adjacent frets.',
      ),
      steps: [
        l(
          '架好三脚架，在 Av 设 70 mm、f/2.8、ISO 400。机背 MENU → 拍摄 9 → 显示模拟只选「曝光」。先给第十二品的双圆点对焦。',
          'Mount the camera and try Av at 70 mm, f/2.8 and ISO 400. In rear MENU → Shooting 9 → Display simulation choose Exposure. Focus on the two dots at the twelfth fret.',
        ),
        l(
          '按 MENU → 自定义功能 3 → 自定义按钮。静止图像栏选多功能按钮 M-Fn，指定「景深预览」，按 Q/SET。半按退回取景。',
          'Open MENU → Custom Functions 3 → Customize buttons. Under stills choose Multi-function button, M-Fn. Assign Depth-of-field preview, press Q/SET and half-press to exit.',
        ),
        l(
          '食指转主拨盘到 f/11。按住快门与主拨盘之间的 M-Fn，再松开。比较前后品丝，拍照后放大核对。要调回成组功能，重新指定「转盘功能设置」。',
          'Turn Main to f/11. Hold and release M-Fn between the shutter and Main. Compare nearby frets, shoot and magnify to check. To restore the paired controls, reassign Dial function settings.',
        ),
      ],
      why: l(
        '70 mm 拍这么近，收小光圈后清晰带仍有限。f/11 比 f/2.8 少四档光，相同 ISO 下曝光约延长到 16 倍。脚架能让前后两次构图保持一致。',
        'Even stopped down, 70 mm gives limited depth this close. At f/11 you lose four stops from f/2.8. The exposure grows about sixteen times longer at fixed ISO. A tripod keeps both views aligned.',
      ),
      start: { mode: 'Av', aperture: 2.8, iso: 400, tripod: true, displaySimulation: 'exposure' },
      demo: { mode: 'Av', aperture: 11, iso: 400, tripod: true, displaySimulation: 'exposure' },
      goals: [
        { type: 'operation', action: 'dofButton' },
        set('displaySimulation', 'exposure'),
        range('aperture', 10, 13),
        set('tripod', true),
      ],
    },
    {
      id: 205,
      scene: 'waterfall',
      manual: manual.customFunctions,
      title: l('交换两只拨盘，拉长水帘', 'Swap the dials and lengthen the cascade'),
      task: l(
        '启用拍摄期间的拨盘交换。在 M 用食指主拨盘收至 f/16，拇指速控转盘放慢至 1/2 秒，保住岩石的亮度。',
        'Swap the shooting dials. In M use Main to stop down to f/16 and Quick Control to slow to 1/2 s. Keep the rocks at the same brightness.',
      ),
      concept: l(
        'C.Fn3 第 1 项改变转动方向，第 3 项交换两只拨盘的工作。原来习惯 Av 用食指调光圈的人，可以借第 3 项在手动曝光时沿用这一习惯。',
        'Row 1 of C.Fn3 reverses dial direction. Row 3 swaps the jobs of the two dials. Use row 3 if you like setting aperture with your index finger in Av and want the same movement in M.',
      ),
      steps: [
        l(
          '架稳相机，保留 35 mm。机顶选 M，先按出厂分工用主拨盘设 1/8 秒、速控转盘设 f/8，ISO 固定 100。记住岩石和水帘的样子。',
          'Mount the camera at 35 mm. Choose M. With default assignments, set 1/8 s on Main and f/8 on Quick Control. Fix ISO 100 and note the rocks and water.',
        ),
        l(
          '按机背左上 MENU，转到自定义功能 3。打开第 3 项「拍摄期间切换主拨盘／速控转盘」，选启用，按 Q/SET。半按回到取景。',
          'Press rear MENU at upper left. Open Custom Functions 3, row 3, Switch Main/Quick Control when shooting. Enable it, press Q/SET and half-press to return.',
        ),
        l(
          '先转快门后方的主拨盘，确认变的是光圈，收到 f/16。再转机顶靠后的速控转盘，把快门放慢到 1/2 秒。对准水帘拍摄，放大看石沿。',
          'Turn Main behind the shutter. Check that aperture changes and set f/16. Use the top rear Quick Control dial for 1/2 s. Focus at the cascade, shoot and inspect a rock edge.',
        ),
      ],
      why: l(
        'f/8 到 f/16 减少两档光。1/8 秒到 1/2 秒又补回两档。岩石的亮度应当接近，水流在曝光期间走过的路却约长到四倍。',
        'Going from f/8 to f/16 costs two stops. Going from 1/8 to 1/2 s restores them. The rocks should look similarly bright while the water travels about four times as far.',
      ),
      start: { mode: 'M', aperture: 8, shutterSeconds: 1 / 8, iso: 100, tripod: true },
      demo: { mode: 'M', aperture: 16, shutterSeconds: 1 / 2, iso: 100, tripod: true },
      goals: [
        { type: 'operation', action: 'swapDials' },
        set('mode', 'M'),
        set('iso', 100),
        set('tripod', true),
        range('aperture', 14, 18),
        range('shutterSeconds', 0.4, 0.65),
      ],
    },
    {
      id: 206,
      scene: 'street',
      manual: manual.customFunctions,
      title: l('拇指加 ISO，街角等人来', 'Raise ISO with your thumb at the crossing'),
      task: l(
        '在 Av 把速控转盘直接分配给 ISO，从 100 升到 400 左右。在 f/5.6 附近，让快门达到 1/200 秒或更快。',
        'In Av assign ISO directly to Quick Control. Raise ISO 100 to about 400. Aim for 1/200 s or faster near f/5.6.',
      ),
      concept: l(
        '在 Av 保持光圈，ISO 提高会让相机选更快的快门。速控转盘原本调曝光补偿。重新分配后，转它时要看 ISO 数字，想改补偿可进曝光补偿/AEB。',
        'In Av with aperture fixed, raising ISO gives the camera room to choose a faster shutter. Quick Control normally adjusts compensation. After reassignment watch ISO, and use Expo.comp./AEB for compensation.',
      ),
      steps: [
        l(
          '先确认 C.Fn3 第 3 项已关闭。用 Av、45 mm、f/5.6、ISO 100 取景。等行人走到店门旁，半按记下约 1/60 秒的读数。',
          'Check that C.Fn3 row 3 is disabled. Frame at 45 mm in Av with f/5.6 and ISO 100. Half-press on the pedestrian near the shop. Look for a reading near 1/60 s.',
        ),
        l(
          '按 MENU → 自定义功能 3 → 第 5 项「自定义转盘」。选速控转盘，再选「设置 ISO 感光度」，按 Q/SET。半按快门退出。',
          'Open MENU → Custom Functions 3 → row 5, Customize dials. Choose Quick Control dial, then Set ISO speed. Confirm with Q/SET and half-press to exit.',
        ),
        l(
          '保持光圈不动。右拇指直接转机顶后侧的速控转盘，经过 ISO 200 到 400。重新半按检查快门，等脚步与背景分开再拍。',
          'Keep the aperture fixed. With your right thumb turn Quick Control at the rear of the top plate through ISO 200 to 400. Half-press to check the speed. Shoot with the feet clear of the background.',
        ),
      ],
      why: l(
        '光线不变，ISO 连翻两次可把约 1/60 秒缩至 1/250 秒。45 mm 和 f/5.6 留住街角的环境，较快快门给行人迈步留一点余量。',
        'With steady light, doubling ISO twice takes about 1/60 to 1/250 s. A 45 mm view at f/5.6 keeps the street recognisable while the quicker shutter gives a walking subject some margin.',
      ),
      start: { mode: 'Av', aperture: 5.6, iso: 100 },
      demo: { mode: 'Av', aperture: 5.6, iso: 400 },
      goals: [
        { type: 'operation', action: 'dialIso' },
        set('mode', 'Av'),
        range('iso', 320, 500),
        range('aperture', 5, 6.3),
        max('shutterSeconds', 1 / 200),
      ],
    },
    {
      id: 207,
      scene: 'bird',
      manual: manual.customFunctions,
      title: l('用 RF 控制环补足鸟眼曝光', 'Set ISO on the RF ring for a kingfisher'),
      task: l(
        '把 RF100–400mm 的控制环分配为直接设置 ISO。保持 400 mm、f/8 和 1/800 秒，转环让测光标记接近零，拍清鸟眼。',
        'Assign direct ISO to the RF100–400mm control ring. Keep 400 mm, f/8 and 1/800 s. Turn the ring to bring the meter near zero and make a sharp picture of the eye.',
      ),
      concept: l(
        '这支镜头有独立的变焦环、对焦环和控制环。控制环可直接改参数，也可要求按住测光按钮时才生效。前者便于快速调整，后者可减少误触。',
        'This lens has separate zoom, focus and control rings. Its control ring can work directly or only while a metering button is held. The first is quick. The second helps avoid accidental changes.',
      ),
      steps: [
        l(
          '左手托住 RF100–400mm，变焦环转至 400 mm。机顶选 M，设 1/800 秒、f/8 和 ISO 400。对鸟眼半按，看看测光标记偏向哪边。',
          'Support the RF100–400mm and zoom to 400 mm. Set M, 1/800 s, f/8 and ISO 400. Half-press on the bird’s eye and check which side of zero the meter indicates.',
        ),
        l(
          '机背 MENU → 自定义功能 3 → 自定义转盘 → 控制环。选「设置 ISO 感光度」，找不带「按住测光按钮」字样的选项。按 Q/SET 确认并退出。',
          'Use rear MENU → Custom Functions 3 → Customize dials → Control ring. Choose Set ISO speed, the entry without the metering-button condition. Press Q/SET and exit.',
        ),
        l(
          '松开快门，左手转有段落感的控制环。先试 ISO 1250。焦距应保持 400 mm。半按确认眼部小框，拍后放大检查眼边和羽毛。',
          'Release the shutter button and turn the click-stop control ring with your left hand. Try ISO 1250. Check that focal length stays at 400 mm. Half-press on the eye, shoot and magnify the feathers.',
        ),
      ],
      why: l(
        '在 400 mm 端，f/8 已是最大光圈。要保住 1/800 秒，示范光线下从 ISO 400 加约 1⅔ 档就能接近正常亮度。转环时左手仍要托住镜筒。',
        'At 400 mm the lens is already wide open at f/8. To keep 1/800 s in this light, ISO 400 needs about 1⅔ stops more. Keep supporting the barrel as you turn the ring.',
      ),
      start: {
        mode: 'M',
        aperture: 8,
        shutterSeconds: 1 / 800,
        iso: 400,
        subject: 'animals',
        eye: 'auto',
      },
      demo: {
        mode: 'M',
        aperture: 8,
        shutterSeconds: 1 / 800,
        iso: 1250,
        subject: 'animals',
        eye: 'auto',
      },
      goals: [
        { type: 'operation', action: 'ringIso' },
        set('mode', 'M'),
        range('focalLengthMm', 400, 400),
        set('aperture', 8),
        set('shutterSeconds', 1 / 800),
        range('iso', 1000, 1600),
      ],
    },
    {
      id: 208,
      scene: 'tea',
      manual: manual.customFunctions,
      title: l('恢复按键后，用一张照片验收', 'Restore the controls and verify them with a shot'),
      task: l(
        '先改一次 M-Fn 分配，再清除按钮和转盘自定义设置。用恢复后的 M-Fn 把 ISO 从 100 调至 400，拍摄窗前的茶。',
        'Change the M-Fn assignment, then clear the custom button and dial settings. Use the restored M-Fn to raise ISO 100 to 400 and photograph the tea by the window.',
      ),
      concept: l(
        '「清除自定义设置」会一起恢复自定义按钮和自定义转盘。另一个「清除全部自定义功能(C.Fn)」会保留这些分配。实机若有要保留的设置，只练习查看入口和单项恢复。',
        'Clear customized settings restores both button and dial assignments. Clear all Custom Func. (C.Fn) leaves them in place. If your real camera has assignments to keep, inspect the menu and practise restoring one item.',
      ),
      steps: [
        l(
          '选 Av、50 mm、f/4、ISO 100。按 MENU → 自定义功能 3 → 第 4 项自定义按钮，把静止图像的 M-Fn 改成景深预览。回取景按住一次，确认功能已变。',
          'Set Av, 50 mm, f/4 and ISO 100. In MENU → Custom Functions 3 → row 4, Customize buttons, assign Depth-of-field preview to M-Fn for stills. Hold it in shooting view to check the change.',
        ),
        l(
          '在本课练习机上回到自定义功能 3，选第 6 项「清除自定义设置」，选确定并按 Q/SET。半按回到取景，再松开。',
          'On the practice camera, return to Custom Functions 3. In row 6 choose Clear customized settings, select OK and press Q/SET. Half-press to return, then release.',
        ),
        l(
          '再按快门后方 M-Fn，确认又能切换成组功能。到闪光曝光补偿／ISO 组，转速控转盘至 400。对准茶汤合焦拍摄，回放按 INFO 核对 ISO。',
          'Press M-Fn behind the shutter and check that the paired controls return. Find flash exposure compensation and ISO. Turn Quick Control to 400. Focus on the tea, shoot and verify ISO with INFO in playback.',
        ),
      ],
      why: l(
        '同样是 f/4，窗前从 ISO 100 提到 400，快门约从 1/30 秒变到 1/125 秒。读数改变可以验证按钮恢复。拍摄期间交换拨盘另有开关，检查第 3 项是否符合习惯。',
        'At f/4 here ISO 100 to 400 takes about 1/30 s to 1/125 s. The change verifies the restored button. Dial swapping during shooting has its own switch, so check row 3 separately.',
      ),
      start: { mode: 'Av', aperture: 4, iso: 100 },
      demo: { mode: 'Av', aperture: 4, iso: 400 },
      goals: [
        { type: 'operation', action: 'resetControls' },
        set('iso', 400),
        range('aperture', 3.5, 4.5),
      ],
    },
  ],
}
