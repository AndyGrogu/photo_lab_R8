import { local as l, type Localized } from '../i18n'

export interface GlossaryEntry {
  term: Localized
  definition: Localized
  practice: Localized
  lesson: number
}

export const glossary: readonly GlossaryEntry[] = [
  {
    term: l('曝光三要素', 'Exposure triangle'),
    definition: l(
      '光圈控制进光开口，快门控制进光时间，ISO 影响记录亮度。三者还分别影响景深、动感和噪点。',
      'Aperture sets the opening, shutter speed sets time, and ISO affects recorded brightness. They also influence depth, motion and noise.',
    ),
    practice: l(
      'M 和 ISO 100，主拨盘将 1/125 秒改为 1/500 秒，速控转盘将 f/8 开至 f/4。比亮度和拖影。',
      'In M at ISO 100 go from 1/125 to 1/500 s with the Main dial and f/8 to f/4 with Quick Control. Compare brightness and blur.',
    ),
    lesson: 38,
  },
  {
    term: l('光圈', 'Aperture'),
    definition: l(
      '镜头中控制光线通过的开口。开得越大，单位时间收集的光越多，同样构图下清晰范围通常越浅。',
      'The opening controlling light through a lens. Widening it admits more light per second and usually gives shallower focus at the same framing.',
    ),
    practice: l(
      '在 Av 对准 3 米标尺，食指转主拨盘从 f/16 开到 f/2.8，回放比较最远的刻度。',
      'In Av focus on the 3 m chart. Turn the Main dial from f/16 to f/2.8 and compare the distant marks in playback.',
    ),
    lesson: 19,
  },
  {
    term: l('光圈值（f 值）', 'F-number'),
    definition: l(
      '焦距除以入瞳直径。数字越小，开口相对越大。f/2.8 比 f/4 多进约一档光。',
      'Focal length divided by entrance pupil diameter. A smaller number means a wider relative opening. f/2.8 admits about one stop more light than f/4.',
    ),
    practice: l(
      '在 Av 固定 ISO，转主拨盘把 f/4 改为 f/2.8，再半按看快门时间是否减半。',
      'In Av fix ISO and turn the Main dial from f/4 to f/2.8. Half-press again to see if exposure time halves.',
    ),
    lesson: 24,
  },
  {
    term: l('快门速度', 'Shutter speed'),
    definition: l(
      '单张照片的曝光时间。1/1000 秒比 1/100 秒短十倍，可减少运动拖影。',
      'How long a frame is exposed. At 1/1000 sec. the exposure lasts a tenth as long as 1/100 sec., reducing motion blur.',
    ),
    practice: l(
      '用 Tv 的主拨盘分别设 1/100 和 1/1000 秒，在缆车经过中央时各拍一张。',
      'In Tv use the Main dial for 1/100 and 1/1000 s. Compare two passes of the cabin near the centre.',
    ),
    lesson: 28,
  },
  {
    term: l('感光度（ISO）', 'ISO speed'),
    definition: l(
      '决定相机怎样把收到的光转成照片亮度。光圈和快门固定时，ISO 翻倍，成片约亮一档，进光量不变。',
      'How the camera turns captured light into brightness. At fixed aperture and time, doubling ISO brightens the image about one stop without collecting more light.',
    ),
    practice: l(
      '在 M 按快门旁 M-Fn 到 ISO，拇指转速控转盘依次选 200、400、800，其他参数不动。',
      'In M press M-Fn by the shutter until ISO appears. Turn the Quick Control dial to 200, 400 and 800 without changing anything else.',
    ),
    lesson: 39,
  },
  {
    term: l('一档与曝光值（EV）', 'Stops and EV'),
    definition: l(
      '相差 1 EV 就相差一档。曝光补偿加一档，相机以亮一档为目标。三分之一档设置下，三小格等于一档。',
      'One EV of difference is one stop. Adding +1 EV of compensation targets a one-stop brighter result. Three clicks at one-third intervals make a stop.',
    ),
    practice: l(
      '在 Av、默认 1/3 级下，把速控转盘向负方向拨三格。按机背 INFO 看柱状图左移。',
      'In Av with third stops, turn the Quick Control dial three clicks towards minus. Use rear INFO to watch the histogram move left.',
    ),
    lesson: 46,
  },
  {
    term: l('测光', 'Metering'),
    definition: l(
      '相机测量反射光，估计合适的曝光。R8 点测光只看中央小块区域，移动对焦点不会移动测光区。',
      'A reflected-light reading used to suggest exposure. R8 spot metering samples a small central patch even when the AF point moves.',
    ),
    practice: l(
      '让逆光脸部居中。按 MENU → 拍摄 3 → 测光模式，比较评价测光和点测光下的脸。',
      'Centre a backlit face. In MENU → Shooting 3 → Metering mode compare Evaluative with Spot on the face.',
    ),
    lesson: 49,
  },
  {
    term: l('曝光补偿', 'Exposure compensation'),
    definition: l(
      '给自动曝光指定亮度偏移。正值更亮，负值更暗。M 挡配自动 ISO 也能使用。自动包围曝光（AEB）时补偿会移动整组的中心。',
      'A brightness adjustment to automatic exposure. Positive brightens and negative darkens. It works in M with Auto ISO. During Auto Exposure Bracketing (AEB), compensation shifts the whole set.',
    ),
    practice: l(
      'Av 拍雪地，半按测光后用拇指速控转盘从 0 调到 +2 EV，复查树梢积雪的纹理。',
      'In Av half-press on snow. Turn the Quick Control dial from zero towards +2 EV and check texture on the branches.',
    ),
    lesson: 47,
  },
  {
    term: l('自动曝光锁（AE 锁）', 'AE lock'),
    definition: l(
      '保留当前测得的曝光，以便重新构图。R8 默认用星号键锁定自动曝光。',
      'Holds the current exposure while you recompose. The R8 uses the star button for AE lock by default.',
    ),
    practice: l(
      '先把脸放正中点测，按机背 AF-ON 右侧星号，等锁定图标出现再把脸移到画面左侧。',
      'Spot-meter the centred face. Press the star to the right of AF-ON, check the lock icon and move the face left in the frame.',
    ),
    lesson: 52,
  },
  {
    term: l('程序自动曝光（P）', 'Program AE (P)'),
    definition: l(
      '相机搭配快门与光圈，你仍能控制 ISO、对焦和测光。程序偏移可换用亮度相近的组合。',
      'The camera pairs speed and aperture. You can select ISO, AF and metering, or shift to a different pair at similar brightness.',
    ),
    practice: l(
      '模式转盘选 P，按 Q/SET 选单次自动对焦。半按快门读机身给出的速度和光圈。',
      'Choose P on the mode dial. Use Q/SET for One-Shot AF. Half-press and read the speed and aperture the camera chose.',
    ),
    lesson: 4,
  },
  {
    term: l('光圈优先（Av）', 'Aperture priority (Av)'),
    definition: l(
      '你选光圈，相机配快门。适合先决定背景要多柔和，或合影要拍清几排人。',
      'You choose aperture and the camera sets speed. Use it to decide how soft the background should be or how many rows must stay clear.',
    ),
    practice: l(
      '在 Av 对准中间人物，主拨盘从 f/2.8 收到 f/5.6，回放放大看后排的眼睛。',
      'In Av focus on the middle face. Turn the Main dial from f/2.8 to f/5.6 and magnify eyes in the back row.',
    ),
    lesson: 21,
  },
  {
    term: l('快门优先（Tv）', 'Shutter priority (Tv)'),
    definition: l(
      '你选曝光时间，相机配光圈。时间短可凝固动作，时间长能留下轨迹。',
      'You set exposure time and the camera sets aperture. Short times freeze movement. Longer times reveal trails.',
    ),
    practice: l(
      '架稳机身，模式转盘选 Tv，用主拨盘设 1/30 秒，等车灯横穿中央时全按。',
      'Mount a tripod, turn the mode dial to Tv and use the Main dial for 1/30 s. Shoot as the headlights crosses the centre.',
    ),
    lesson: 30,
  },
  {
    term: l('手动曝光（M）', 'Manual exposure (M)'),
    definition: l(
      '你指定快门和光圈。固定 ISO 时自己配平亮度，使用自动 ISO 时相机仍会调整感光度。',
      'You set speed and aperture. With fixed ISO you balance brightness yourself. Auto ISO lets the camera adjust sensitivity.',
    ),
    practice: l(
      'M 固定 ISO，用食指主拨盘调快门，拇指速控转盘调光圈，半按看曝光指针。',
      'In M fix ISO. Set shutter with the Main dial under your index finger and aperture with the Quick Control dial under your thumb. Half-press to meter.',
    ),
    lesson: 37,
  },
  {
    term: l('灵活优先（Fv）', 'Flexible priority (Fv)'),
    definition: l(
      '快门、光圈和 ISO 可以分别交给相机，也能随时接管任一项。',
      'Speed, aperture and ISO can each be automatic or set by you, independently.',
    ),
    practice: l(
      '用速控转盘选光圈、主拨盘改值。取景时短按机背垃圾桶键，让该项回到自动。',
      'Select aperture with the Quick Control dial and set it with the Main dial. In the shooting view tap Erase to return that item to Auto.',
    ),
    lesson: 65,
  },
  {
    term: l('B 门', 'Bulb (B)'),
    definition: l(
      '通常按住快门持续曝光，松开结束。也能用 B 门定时器指定很长的曝光时间。',
      'Normally the shutter stays open while you hold the button. The bulb timer can set a long duration in advance.',
    ),
    practice: l(
      '架稳相机，拨 B。在 MENU → 拍摄 7 → B 门定时器设 1 分 4 秒，全按一次后松开。',
      'Mount a tripod and turn to B. In MENU → Shooting 7 → Bulb timer set 1 min 4 s. Press fully once and release.',
    ),
    lesson: 69,
  },
  {
    term: l('焦距', 'Focal length'),
    definition: l(
      '镜头上以毫米表示的光学参数。在同一画幅和机位下，焦距越长，主体通常越大，能拍进的范围越窄。',
      'A lens property measured in millimetres. At a fixed sensor size and viewpoint, a longer lens frames less and shows the subject larger.',
    ),
    practice: l(
      '左手只转镜头变焦环，从 28 mm 转到 70 mm，站位不变，比较红帆的大小。',
      'Turn only the zoom ring from 28 to 70 mm with your left hand. Stay put and compare the size of the sail.',
    ),
    lesson: 3,
  },
  {
    term: l('等效焦距', '35 mm equivalent focal length'),
    definition: l(
      '用全画幅上能取得相同视角的焦距作比较。R8 全画幅拍照时 50 mm 就等效 50 mm，裁切只改变取景范围。',
      'A comparison based on the focal length giving the same view on full frame. On an uncropped R8, 50 mm is equivalent to 50 mm. Cropping changes coverage.',
    ),
    practice: l(
      '在 P 按 MENU → 拍摄 1 → 静止图像裁切／长宽比。比较 40 mm 配 1.6× 裁切与全画幅 64 mm 的取景。',
      'In P open MENU → Shooting 1 → Still img cropping/aspect ratio. Compare 40 mm with 1.6× crop against 64 mm full-frame.',
    ),
    lesson: 3,
  },
  {
    term: l('视角', 'Angle of view'),
    definition: l(
      '镜头和画幅共同决定能看到多宽的角度。横向、纵向和对角线视角各不相同。',
      'The angular extent recorded by a lens and sensor together. Horizontal, vertical and diagonal coverage differ.',
    ),
    practice: l(
      '固定湖畔机位，将变焦环从 70 mm 转回 28 mm，观察两岸多出了什么。',
      'Keep the lakeside position and zoom from 70 mm back to 28 mm. Look for new details on both shores.',
    ),
    lesson: 10,
  },
  {
    term: l('透视', 'Perspective'),
    definition: l(
      '近处与远处物体在照片中的大小和位置关系。改变机位会改变透视。',
      'The apparent size and position of nearby objects relative to distant ones. Moving the camera changes perspective.',
    ),
    practice: l(
      '用 35 mm 在 3.5 米处拍行人，再到 7 米处换 70 mm 拍，比较人物身后的建筑大小。',
      'Photograph a pedestrian from 3.5 m at 35 mm and from 7 m at 70 mm. Compare the size of buildings behind them.',
    ),
    lesson: 11,
  },
  {
    term: l('焦平面标记', 'Focal plane mark'),
    definition: l(
      '机身顶部带横线的圆形标记指示感光元件平面的位置。镜头对焦距离从这里量到主体。',
      'A circle crossed by a line on top of the body marks the sensor plane. Focus distance is measured from there to the subject.',
    ),
    practice: l(
      '在机顶找穿过小圆圈的短线。量一量从这里到花心的距离，再和从镜头前端量出的数值比较。',
      'Find the short line through a circle on the top plate. Measure from there to the flower and compare with a measurement from the lens front.',
    ),
    lesson: 16,
  },
  {
    term: l('最近对焦距离', 'Minimum focus distance'),
    definition: l(
      '镜头能合焦的最短拍摄距离。变焦或切换 AF 和 MF 时，这个距离可能变化。',
      'The shortest subject distance at which a lens can focus. It may vary with zoom and with AF or MF.',
    ),
    practice: l(
      '距花心约 46 厘米，分别用长焦镜头的 200 mm 和标准镜头的 70 mm 半按，看看哪支能合焦。',
      'At about 46 cm from the flower half-press with the telephoto at 200 mm and the standard zoom at 70 mm. Which can focus?',
    ),
    lesson: 16,
  },
  {
    term: l('景深（DOF）', 'Depth of field (DOF)'),
    definition: l(
      '焦点前后看起来足够清晰的范围。拍摄距离、光圈、焦距和观看标准都会影响它。',
      'The region around the focused distance that looks sharp enough. Distance, aperture, focal length and viewing criteria all matter.',
    ),
    practice: l(
      '用 Av 对焦 3 米，转变焦环退到 28 mm，主拨盘收至 f/8，查看 2 米和 11 米两端。',
      'In Av focus at 3 m, zoom out to 28 mm and turn the Main dial to f/8. Compare the 2 m and 11 m charts.',
    ),
    lesson: 20,
  },
  {
    term: l('弥散圈', 'Circle of confusion'),
    definition: l(
      '一个没对准焦的物点在感光元件上形成的模糊光斑。直径越小，那个点看起来越清楚。',
      'The blur spot made by a defocused point on the sensor. A smaller diameter makes it look sharper.',
    ),
    practice: l(
      '保持 70 mm，在 Av 转主拨盘收小光圈。放大回放，看焦外小光斑怎样变小。',
      'Stay at 70 mm and stop down with the Main dial in Av. Magnify playback to compare the size of defocused points.',
    ),
    lesson: 19,
  },
  {
    term: l('超焦距', 'Hyperfocal distance'),
    definition: l(
      '在指定焦距、光圈和清晰标准下，让无穷远也足够清楚的最近对焦位置。此时近界约在该距离的一半。',
      'The closest focus setting that keeps infinity acceptably sharp for a lens, aperture and viewing criterion. The near limit is then roughly half that distance.',
    ),
    practice: l(
      '35 mm、f/8，镜身拨 MF，转对焦环让约 5.5 米处的物体清楚，再查看近岸和远山。',
      'At 35 mm and f/8 set the lens to MF. Turn the focus ring to sharpen a detail about 5.5 m away and inspect both shore and mountains.',
    ),
    lesson: 26,
  },
  {
    term: l('背景虚化与散景', 'Background blur and bokeh'),
    definition: l(
      '背景虚化描述焦外细节有多模糊，散景还关注光斑的形状、边缘和过渡是否悦目。',
      'Background blur describes loss of detail. Bokeh also concerns how highlights, edges and transitions look outside focus.',
    ),
    practice: l(
      '在 Av、70 mm 用主拨盘开至 f/2.8。对近眼合焦，观察人物身后光斑的边缘和过渡。',
      'In Av at 70 mm turn the Main dial to f/2.8. Focus on the near eye and inspect the shape and edges of highlights behind the face.',
    ),
    lesson: 13,
  },
  {
    term: l('运动模糊', 'Motion blur'),
    definition: l(
      '曝光期间物体的影像在感光元件上移动，留下模糊轨迹。它取决于运动方向、速度和曝光时间。',
      'An image moving across the sensor during exposure leaves a trail. Its length depends on direction, speed and time.',
    ),
    practice: l(
      '用 Tv 和主拨盘分别设 1/200、1/2500 秒，机身不跟车转，比较横穿赛车的轮廓。',
      'Use Tv and the Main dial for 1/200 and 1/2500 s. Hold the camera still and compare the crossing car’s outline.',
    ),
    lesson: 32,
  },
  {
    term: l('镜头防抖（IS）', 'Optical stabilization (IS)'),
    definition: l(
      '镜头移动内部光学组件减轻相机抖动造成的模糊。主体自己在动时仍需合适的快门速度。',
      'Moving optics reduce blur from camera shake. Subject movement still calls for a suitable shutter speed.',
    ),
    practice: l(
      '手持 400 mm、1/100 秒，把镜头侧面 STABILIZER 在 ON 和 OFF 间切换，各拍几张静止枝条。',
      'Handhold at 400 mm and 1/100 s. Take several shots of a still branch with the lens STABILIZER switch in each position.',
    ),
    lesson: 18,
  },
  {
    term: l('自动对焦区域（AF 区域）', 'AF area'),
    definition: l(
      '相机寻找焦点的范围。小点便于指定细节，较大的区域更容易容纳移动主体。',
      'Where the camera looks for focus. A small point selects detail. A larger area leaves room for motion.',
    ),
    practice: l(
      '按十字键中央 Q/SET，选自动对焦区域，主拨盘改成单点，半按返回后对准陶罐边缘。',
      'Press Q/SET at the centre of the cross keys. Select AF area and turn the Main dial to 1-point AF. Return and aim at the pot rim.',
    ),
    lesson: 7,
  },
  {
    term: l('单次自动对焦', 'One-Shot AF'),
    definition: l(
      '半按完成一次合焦，保持半按时锁住对焦距离。适合与相机距离稳定的主体。',
      'A half-press acquires focus once. Holding it locks that distance, useful when the subject stays at the same distance.',
    ),
    practice: l(
      '机背 Q/SET → 自动对焦操作选单次。对静止标尺半按快门，见绿框后全按。',
      'Press rear Q/SET and set AF operation to One-Shot. Half-press on the still chart and press fully after the green frame appears.',
    ),
    lesson: 4,
  },
  {
    term: l('伺服自动对焦', 'Servo AF'),
    definition: l(
      '保持半按时不断更新对焦距离，适合迎面靠近或逐渐远离的主体。',
      'Continuously updates focus during a half-press as a subject approaches or moves away.',
    ),
    practice: l(
      '机背 Q/SET 选伺服，动物靠近时持续半按，让蓝框跟住头部。',
      'Use rear Q/SET for Servo. Maintain a half-press as the animal approaches and keep the blue frame on its head.',
    ),
    lesson: 116,
  },
  {
    term: l('追焦与主体追踪', 'Focus tracking'),
    definition: l(
      '追踪让对焦框跟住画面里的目标，伺服负责更新距离。转动相机跟随主体还能稳定它在画面中的位置。',
      'Tracking follows a chosen subject in the frame. Servo updates distance. Turning with the subject helps hold its position in the picture.',
    ),
    practice: l(
      '按 Q/SET 选择「检测的被摄体」，主拨盘转到车辆。半按确认框跟住车身再拍。',
      'Press Q/SET, select Subject to detect and turn the Main dial to Vehicles. Half-press and wait for the frame to follow the car.',
    ),
    lesson: 59,
  },
  {
    term: l('眼睛检测', 'Eye detection'),
    definition: l(
      '在识别到的人或动物上优先寻找眼睛。受遮挡或距离太远时，仍要确认框落在哪里。',
      'Prioritizes eyes on a detected person or animal. Verify the frame when an eye is obscured or distant.',
    ),
    practice: l(
      '按 MENU → AF 1，检测对象选动物，眼睛检测选自动，半按检查小框是否压准鸟眼。',
      'In MENU → AF 1 choose Animals with automatic eye detection. Half-press to see whether the small frame lands on the bird’s eye.',
    ),
    lesson: 60,
  },
  {
    term: l('手动对焦（MF）', 'Manual focus (MF)'),
    definition: l(
      '由你设定对焦距离。改变机位或主体移动后，要自己重新确认清晰度。',
      'You set the focus distance. Recheck sharpness whenever the camera or subject moves.',
    ),
    practice: l(
      '镜筒拨到 MF。按 MENU → AF 5 → 对焦向导，选开。轻触标尺，转对焦环让三角重合变绿。',
      'Set the lens to MF. In Av, open MENU → AF 5 → Focus guide → On. Tap the chart and turn the focus ring until the arrows meet in green.',
    ),
    lesson: 56,
  },
  {
    term: l('连拍速度（fps）', 'Burst rate (fps)'),
    definition: l(
      '每秒能记录的照片张数。连拍越快，帧间间隔越短。每张照片里的拖影仍取决于曝光时间。',
      'The number of still frames per second. A faster burst shortens the gap between frames. Exposure time still governs blur within each one.',
    ),
    practice: l(
      '在 Tv 按 M-Fn 到驱动组，主拨盘选高速连拍+。跟住电车短暂全按，放大检查一张的边缘。',
      'In Tv press M-Fn for drive and choose High-speed continuous + with the Main dial. Hold briefly on the tram and magnify one frame.',
    ),
    lesson: 62,
  },
  {
    term: l('三分法', 'Rule of thirds'),
    definition: l(
      '把画面横竖各分三等份，让主体或地平线靠近分割线，尝试在另一侧保留空间。',
      'Divide the frame into thirds both ways. Try placing a subject or horizon on a line and leaving space to one side.',
    ),
    practice: l(
      '在 P 按机背左上 MENU → 拍摄 9 → 拍摄信息显示 → 显示网格线，选 3×3。让近眼靠左上交点。',
      'In P press upper-left MENU → Shooting 9 → Shooting info. disp. → Grid display. Select 3×3 and place the near eye at the upper-left crossing.',
    ),
    lesson: 8,
  },
  {
    term: l('亮度直方图', 'Luminance histogram'),
    definition: l(
      '横向从暗到亮，纵向表示每档亮度有多少像素。两端堆积时要检查是否有细节变成纯黑或纯白。',
      'Brightness runs from dark to light. Height shows how many pixels have each brightness. At the edges, check for detail clipped to black or white.',
    ),
    practice: l(
      '按十字键左上方 INFO 切到柱状图，在 Av 转速控转盘加补偿，观察亮峰往哪边移。',
      'Press INFO above and left of the cross keys for the histogram. In Av add compensation with the Quick Control dial and watch the peak move.',
    ),
    lesson: 46,
  },
  {
    term: l('动态范围', 'Dynamic range'),
    definition: l(
      '从能分辨细节的暗部到能保留细节的亮部之间的亮度跨度。场景反差太大时，单次曝光可能无法兼顾两端。',
      'The span from usable shadow detail to retained highlights. A high-contrast scene may exceed what one exposure can record.',
    ),
    practice: l(
      '逆光人像用 Av 分别照顾脸和天空。按回放与 INFO 检查柱状图两端，放大看失去细节的位置。',
      'In Av expose once for a backlit face and once for the sky. Press playback and INFO, check both histogram edges and magnify lost detail.',
    ),
    lesson: 49,
  },
  {
    term: l('噪点', 'Image noise'),
    definition: l(
      '照片中随机起伏的明暗或颜色。收光少又要提亮时，暗部和平滑区域往往更容易看到颗粒。',
      'Random brightness or colour variations. Grain is easier to see in smooth shadows when little light was collected and the image must be brightened.',
    ),
    practice: l(
      '按 M-Fn 用速控转盘设 ISO 6400，拍暗墙。对照第 42 课的低 ISO 长曝光，放大同一块阴影。',
      'Use M-Fn and the Quick Control dial for ISO 6400 and shoot a dim wall. Magnify the same shadow in lesson 42’s low-ISO long exposure.',
    ),
    lesson: 41,
  },
  {
    term: l('白平衡（WB）', 'White balance (WB)'),
    definition: l(
      '根据光源调整颜色，让白色看起来更中性，或保留现场的冷暖气氛。',
      'Adjusts colours for the light source. You can neutralize whites or keep the warmth or coolness of the scene.',
    ),
    practice: l(
      'MENU → 拍摄 4 → 白平衡，在自动白平衡里比较氛围优先与白色优先下的奶泡。',
      'In MENU → Shooting 4 → White balance compare the foam in Auto with Ambience priority and White priority.',
    ),
    lesson: 73,
  },
  {
    term: l('色温（K）', 'Colour temperature (K)'),
    definition: l(
      '描述光色冷暖的数值，单位为开尔文。同一光源下，提高相机白平衡的 K 设定，照片会偏暖。',
      'A Kelvin measure of a light source’s colour. With the light unchanged, raising the camera’s Kelvin setting makes the image warmer.',
    ),
    practice: l(
      'MENU → 拍摄 4 → 白平衡选 K。转主拨盘换到 3000 K 和 4000 K，比较同一灯下的墙面。',
      'Select K under MENU → Shooting 4 → White balance. Use the Main dial for 3000 K and 4000 K and compare a wall under the same lamp.',
    ),
    lesson: 76,
  },
]
