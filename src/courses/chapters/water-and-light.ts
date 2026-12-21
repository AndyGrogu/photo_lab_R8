import { local as l } from '../../i18n'
import { manual, max, min, place, range, set } from '../guide'
import type { Unit } from '../types'

export const waterAndLight: Unit = {
  id: 15,
  title: l('飞瀑与蓝调江城', 'Water and city light'),
  description: l(
    '用相同机位拍两种时间尺度。看飞瀑变成水丝、车灯变成光轨，再判断什么时候值得用 HDR。',
    'Explore two time scales from one position. Turn spray into silky water and traffic into light trails, then decide when HDR helps.',
  ),
  lessons: [
    {
      id: 129,
      scene: 'waterfall',
      manual: manual.tv,
      title: l('把水花停在空中', 'Suspend the spray'),
      task: l(
        '用 Tv、自动 ISO 和 30–40 mm 拍清瀑布中的水花。选择至少 1/800 秒，ISO 控制在 2500 以内。',
        'In Tv with Auto ISO and 30–40 mm, photograph the spray at 1/800 sec. or faster. Keep ISO at 2500 or below.',
      ),
      concept: l(
        '瀑布位置固定，水却不断穿过画面。对焦距离可以保持不变。用水滴看运动，用旁边的石头判断机身是否稳定。',
        'The waterfall stays in one place while water moves through it. Focus distance can remain constant. Read motion in the drops and steadiness in the rock.',
      ),
      steps: [
        l(
          '站在原机位，用变焦环定在约 35 mm。把一小块岩石留在水帘边上，作为检查手震的固定参照。',
          'Stay in position and use the zoom ring for about 35 mm. Include a rock beside the falling water as a fixed reference for camera shake.',
        ),
        l(
          '机顶模式转盘拨 Tv，半按看 1/60 秒时的水流。松开快门，食指转主拨盘到 1/1000 秒，保留自动 ISO。',
          'Set Tv on the mode dial and half-press at 1/60 s. Release and turn the Main dial to 1/1000 s with your index finger. Keep Auto ISO.',
        ),
        l(
          '半按读出光圈和 ISO，拍后放大比较水花和岩石边缘。',
          'Half-press to check aperture and ISO. Magnify the spray and rock edges after capture.',
        ),
      ],
      why: l(
        '林下光线约 EV 9。1/1000 秒已需要 f/2.8 和约 ISO 1600。若继续加快快门，感光度会先上升，随后可能触及自动上限。',
        'Under this canopy at about EV 9, 1/1000 sec. calls for f/2.8 and roughly ISO 1600. Faster speeds push ISO higher until it reaches its automatic limit.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 60, iso: 0 },
      demo: { mode: 'Tv', shutterSeconds: 1 / 1000, iso: 0, focalLengthMm: 35 },
      goals: [
        set('mode', 'Tv'),
        set('iso', 0),
        range('focalLengthMm', 30, 40),
        max('shutterSeconds', 1 / 800),
        max('iso', 2500),
      ],
    },
    {
      id: 130,
      scene: 'waterfall',
      manual: manual.m,
      title: l('让水连成半秒的丝线', 'Half a second of silky water'),
      task: l(
        '保留上一课的取景，架起三脚架。用 M 和 ISO 100 曝光约半秒，使水流连贯、石头仍清晰。',
        'Keep the same view on a tripod. In M at ISO 100, expose for about half a second to smooth the flow while retaining crisp rocks.',
      ),
      concept: l(
        '从 1/1000 秒延长到半秒，曝光时间增加到原来的 500 倍，相当于约九档。ISO 1600 降到 100 抵消四档亮度，f/2.8 收到 f/16 再抵消约五档。',
        'Moving from 1/1000 to half a second multiplies the exposure time by 500, about nine stops. ISO 1600 down to 100 offsets four stops of brightness. Closing f/2.8 to f/16 offsets about five more.',
      ),
      steps: [
        l(
          '把机身固定在三脚架上，保留 35 mm。模式转盘从 Tv 转到 M，再用 M-Fn 和速控转盘固定 ISO 100。',
          'Mount the body on a tripod and keep 35 mm. Turn the mode dial from Tv to M. Use M-Fn and the Quick Control dial to lock ISO at 100.',
        ),
        l(
          '半按退出后松开。食指主拨盘选半秒，拇指速控转盘收小到 f/16。再半按检查曝光标尺是否接近零。',
          'Half-press and release. Set half a second on the Main dial and f/16 on the Quick Control dial. Half-press again and check that the meter is near zero.',
        ),
        l(
          '拍完和上一课比较同一块岩石，再看它前面的白色水流。',
          'Compare one rock with the previous shot. Next, inspect the white water passing in front.',
        ),
      ],
      why: l(
        '在这处瀑布，f/16 与半秒刚好配平。日光下如果 ISO 已最低、光圈已很小仍过亮，可以缩短时间，实拍也可用减光镜。',
        'Here f/16 balances half a second. In brighter light, if minimum ISO and a small aperture still overexpose, shorten the exposure or fit a neutral-density filter in the field.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 1000, focalLengthMm: 35 },
      demo: {
        mode: 'M',
        tripod: true,
        iso: 100,
        aperture: 16,
        shutterSeconds: 0.5,
        focalLengthMm: 35,
      },
      goals: [
        set('mode', 'M'),
        set('tripod', true),
        set('iso', 100),
        range('focalLengthMm', 30, 40),
        range('shutterSeconds', 0.4, 0.6),
      ],
    },
    {
      id: 131,
      scene: 'waterfall',
      manual: manual.wb,
      title: l('用白水判断林下色偏', 'Read the colour of white water'),
      task: l(
        '拍一张 28–32 mm 的环境照。用 K 值减轻水流的偏蓝，保留前方约 3 米到对岸 16 米的细节。',
        'Make a 28–32 mm environmental frame. Use Kelvin WB to reduce a blue cast in the water and keep detail from about 3 m to the opposite bank at 16 m.',
      ),
      concept: l(
        '林荫下的光常同时来自天空和树叶反射。K 值主要调蓝与琥珀色的平衡。判断白色时选有纹理的水流，避开已经纯白的亮点。',
        'Under trees, skylight mixes with light reflected by leaves. Kelvin mainly shifts the blue–amber balance. Judge textured water, away from clipped white glints.',
      ),
      steps: [
        l(
          '脚架不动，变焦环退至 28 mm。机顶 Av 用主拨盘设 f/8，保留 ISO 100，留一片受光均匀的白水。',
          'Keep the tripod in place and zoom to 28 mm. In Av use the Main dial for f/8 and leave ISO at 100. Include a patch of evenly lit white water.',
        ),
        l(
          '在机背 MENU → 拍摄 4 → 白平衡选 K，食指转主拨盘至 4300 K，按 Q/SET 确认。拍下偏冷的参照。',
          'In rear MENU → Shooting 4 → White balance choose K. Turn the Main dial to 4300 K, press Q/SET and take a cool reference frame.',
        ),
        l(
          '向 5900 K 调整，等白水接近中性再拍。检查近处石头和对岸。',
          'Move toward 5900 K until the water looks neutral. Shoot and check the near rocks and far bank.',
        ),
      ],
      why: l(
        '示范用 5900 K 对应这处林下光源。28 mm、f/8 对焦 8 米时，清晰范围从约 2.4 米延伸到远方。别处的林荫需重新判断颜色。',
        'The example matches this light at 5900 K. At 28 mm and f/8, focusing at 8 m gives a near limit around 2.4 m with distant detail retained. Reassess colour under different trees.',
      ),
      start: {
        mode: 'Av',
        aperture: 4,
        iso: 100,
        wb: 'kelvin',
        kelvin: 4300,
        tripod: true,
        focalLengthMm: 45,
      },
      demo: {
        mode: 'Av',
        aperture: 8,
        iso: 100,
        wb: 'kelvin',
        kelvin: 5900,
        tripod: true,
        focalLengthMm: 28,
      },
      goals: [
        set('wb', 'kelvin'),
        range('kelvin', 5600, 6200),
        range('focalLengthMm', 28, 32),
        max('nearM', 3),
        min('farM', 16),
      ],
    },
    {
      id: 132,
      scene: 'waterfall',
      manual: manual.hdr,
      title: l('流水中的 HDR 选择', 'Choose HDR for moving water'),
      task: l(
        '用 HDR 模式拍摄里的「移动被摄体」兼顾白水和石缝。取 40–50 mm 的局部，快门不慢于 1/500 秒。',
        'Choose Moving subjects under HDR mode shooting to examine white water and shaded rock. Frame a detail at 40–50 mm and use 1/500 sec. or faster.',
      ),
      concept: l(
        '明暗反差大时，先判断画面里什么在动。水花每一刻的位置都不同。在 R8 的 HDR 移动被摄体模式下，ISO 最低为 800，取景器不模拟最终曝光。',
        'Before using HDR, identify movement in the scene. Spray changes from instant to instant. On the R8, Moving subjects HDR starts at ISO 800 and disables exposure simulation.',
      ),
      steps: [
        l(
          '用 45 mm 把白水和暗岩都放进画面。Tv 用主拨盘设 1/500 秒，保持 ISO 自动，先拍一张关闭 HDR 的参照。',
          'At 45 mm include white water and dark rock. In Tv use the Main dial for 1/500 s and keep Auto ISO. Make a reference exposure with HDR off.',
        ),
        l(
          '按 MENU，主拨盘翻到红色拍摄 2，选 HDR 模式 → HDR 模式拍摄，速控转盘选「移动被摄体」并确认。',
          'Press MENU and use the Main dial for red Shooting 2. Open HDR mode → HDR Mode shooting, select Moving subjects with the Quick Control dial and confirm.',
        ),
        l(
          '沿用相同速度再拍一张。按回放键先比较水珠边缘，再看石缝有没有多出细节。练完关闭 HDR。',
          'Shoot again at the same speed. Press playback to compare droplet edges first, then look for extra detail in rock crevices. Turn HDR off when finished.',
        ),
      ],
      why: l(
        '在示范亮度下，1/500 秒、f/2.8 和 ISO 800 已足够。高速快门帮助保留水滴形状。调子是否自然，要看成片再判断。',
        'At this light level 1/500 sec., f/2.8 and ISO 800 work together. A fast exposure holds droplet shapes. Judge whether the tone looks natural from the recorded image.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 500, focalLengthMm: 45 },
      demo: { mode: 'Tv', hdr: 'moving', shutterSeconds: 1 / 500, focalLengthMm: 45, iso: 0 },
      goals: [
        set('hdr', 'moving'),
        set('iso', 0),
        range('focalLengthMm', 40, 50),
        max('shutterSeconds', 1 / 500),
        range('iso', 800, 2500),
      ],
    },
    {
      id: 133,
      scene: 'skyline',
      manual: manual.tv,
      title: l('桥面上短短的光痕', 'Short traces on the bridge'),
      task: l(
        '在桥塔居中的构图下用 Tv 拍一张短光痕。把曝光时间留在 1/10 到 1/6 秒之间，ISO 不超过 500。',
        'Centre the bridge tower in Tv and make short headlight traces. Use 1/10 to 1/6 sec. and ISO 500 or lower.',
      ),
      concept: l(
        '拍车轨时先给自己留一个固定参照。桥塔的边缘应该清楚，桥面上灯光的长度反映车辆在一次曝光中移动的距离。',
        'Use a fixed reference for traffic trails. Tower edges should be sharp. Light streaks show how far vehicles moved during one exposure.',
      ),
      steps: [
        l(
          '架好机身。转变焦环到约 38 mm，半按对准画面中部的桥塔。记住一根斜拉索与桥面相交的位置。',
          'Mount a tripod. Zoom to about 38 mm and half-press on the tower near the centre. Pick a spot where one cable meets the deck.',
        ),
        l(
          '选择 Tv，先用 M-Fn 和速控转盘固定 ISO 400。半按退出后用主拨盘设 1/8 秒，检查光圈还有余地。',
          'Choose Tv. Use M-Fn and the Quick Control dial to fix ISO at 400. Half-press to return, use the Main dial for 1/8 s and check that the aperture is within range.',
        ),
        l(
          '观察红白两路车流，拍摄后记住一段灯迹相对桥塔的长度。',
          'Look for both traffic directions. In playback, compare the length of a trace with the width of the tower.',
        ),
      ],
      why: l(
        '这里约 EV 5，1/8 秒、ISO 400 可配到约 f/4。短曝光仍能区分相邻灯组。下一课会在同一视角延长时间。',
        'At about EV 5, 1/8 sec. and ISO 400 give roughly f/4. Adjacent groups of lights are still distinct. The next exercise lengthens time from this viewpoint.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 60, iso: 400, focalLengthMm: 38 },
      demo: { mode: 'Tv', shutterSeconds: 1 / 8, iso: 400, focalLengthMm: 38, tripod: true },
      goals: [
        set('mode', 'Tv'),
        set('tripod', true),
        range('shutterSeconds', 1 / 10, 1 / 6),
        max('iso', 500),
        place(0.5, 0.5, 0.12),
      ],
    },
    {
      id: 134,
      scene: 'skyline',
      manual: manual.timer,
      title: l('四秒连起两道车流', 'Join two streams of light in four seconds'),
      task: l(
        '从原机位拍出连续的红白光轨。用三脚架、两秒自拍和 ISO 100，曝光约四秒，保留桥塔边缘。',
        'From the same position connect the red and white trails. Use a tripod, the two-second self-timer and ISO 100. Expose for about four seconds with crisp tower edges.',
      ),
      concept: l(
        '自拍延迟决定何时开始，快门时间决定记录多久。让相机先等两秒，手离开机身后再曝光四秒，能减轻按压造成的抖动。',
        'The timer determines when exposure starts. Shutter time determines how long it lasts. A two-second wait before a four-second exposure lets the camera settle.',
      ),
      steps: [
        l(
          '沿用同一脚架位置和 38 mm。模式转盘选 M，按 M-Fn 调出 ISO，速控转盘从 400 降到 100。',
          'Keep the tripod and 38 mm framing. Select M, press M-Fn to find ISO and turn the Quick Control dial from 400 to 100.',
        ),
        l(
          '回到取景，主拨盘设 4″，速控转盘设 f/11。按机背 Q/SET，选驱动模式里的 2 秒自拍，让振动先停下。',
          'Return to shooting. Set 4″ on the Main dial and f/11 on the Quick Control dial. Press rear Q/SET and select the 2-sec. self-timer in Drive mode to let vibrations settle.',
        ),
        l(
          '全按后松手。把桥面红白线与上一课的短光痕放在一起比较。',
          'Press fully and take your hand away. Compare the two lines on the bridge with the short traces from the previous lesson.',
        ),
      ],
      why: l(
        '从 1/8 秒到 4 秒，时间增加 32 倍。ISO 从 400 降到 100，光圈从 f/4 收到 f/11，抵消约五档亮度变化。',
        'Four seconds is 32 times as long as 1/8 sec. Moving from ISO 400 to 100 and f/4 to f/11 offsets about five stops of brightness.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 8, iso: 400, tripod: true },
      demo: {
        mode: 'M',
        tripod: true,
        focalLengthMm: 38,
        shutterSeconds: 4,
        aperture: 11,
        iso: 100,
        drive: 'timer2',
      },
      goals: [
        set('tripod', true),
        set('drive', 'timer2'),
        set('iso', 100),
        range('focalLengthMm', 35, 40),
        range('shutterSeconds', 3.2, 5),
      ],
    },
    {
      id: 135,
      scene: 'skyline',
      manual: manual.hdr,
      title: l('合成前先分清静与动', 'Separate still and moving details in HDR'),
      task: l(
        '用三脚架和 HDR「动态范围」拍桥塔，设 ±1 EV、关闭自动图像对齐。比较固定灯光与移动车灯。',
        'Photograph the tower with Dynamic range HDR on a tripod. Choose ±1 EV and turn Auto image align off. Compare fixed lamps with moving headlights.',
      ),
      concept: l(
        '动态范围模式把三次不同曝光合成一张。固定建筑适合比较明暗层次，车灯在三次曝光间不断移动，可能出现重影或断线。',
        'Dynamic range HDR combines three different exposures. Buildings are useful for comparing tones. Headlights move between exposures and may leave ghosting or gaps.',
      ),
      steps: [
        l(
          '把三脚架架稳。Av 用主拨盘设 f/8，固定 ISO 100。对桥塔半按合焦，先拍一张普通照片作基准。',
          'Set up a steady tripod. In Av use the Main dial for f/8 and fix ISO at 100. Half-press on the tower and take an ordinary reference shot.',
        ),
        l(
          '按 MENU → 拍摄 2 → HDR 模式，HDR 模式拍摄选「动态范围」。把动态范围设为 ±1 EV，脚架上关闭自动图像对齐。',
          'Use MENU → Shooting 2 → HDR mode. Under HDR Mode shooting choose Dynamic range. Set it to ±1 EV and disable Auto Image Align on the tripod.',
        ),
        l(
          '拍摄期间保持相机不动。对照普通照片，先看塔顶与楼群，再看光轨是否自然。',
          'Keep the camera still during capture. Compare the tower top and buildings first, then judge how the trails look.',
        ),
      ],
      why: l(
        '示范基准约 2 秒，较暗和较亮的源画面约 1 秒和 4 秒。三脚架有助于对齐建筑，城市里移动的物体仍会换位置。',
        'The example has a base near 2 seconds, with darker and lighter sources around 1 and 4 seconds. The tripod keeps buildings aligned while moving traffic changes position.',
      ),
      start: { mode: 'Av', aperture: 8, iso: 100 },
      demo: {
        mode: 'Av',
        aperture: 8,
        iso: 100,
        tripod: true,
        hdr: 'range',
        hdrRange: 1,
        hdrAlign: false,
      },
      goals: [
        set('tripod', true),
        set('hdr', 'range'),
        set('hdrRange', 1),
        set('hdrAlign', false),
        max('iso', 200),
        range('shutterSeconds', 1, 4),
      ],
    },
    {
      id: 136,
      scene: 'skyline',
      manual: manual.wb,
      title: l('蓝调时刻的城市封面', 'A blue-hour city cover'),
      task: l(
        '在 28–35 mm 给江面留空间，让桥塔靠左上交点。用 3500–4000 K、低 ISO 和至少 1.6 秒的曝光，成片比测光暗约半档到一档。',
        'At 28–35 mm make room for the river with the tower near the upper left third. Choose 3500–4000 K, low ISO and at least 1.6 seconds. Aim half to one stop darker than metered.',
      ),
      concept: l(
        '天光偏冷、城市灯光偏暖，混合光下很难让每盏灯都中性。先决定天空要什么颜色，用曝光控制亮度，再判断车轨在画面中是否抢眼。',
        'Cool skylight and warm city lamps resist a single neutral balance. Choose the sky colour first. Adjust brightness separately, then judge how much attention the trails attract.',
      ),
      steps: [
        l(
          '在 MENU → 拍摄 2 关闭 HDR 并清零 AEB。架稳机身，变焦环到约 32 mm。让桥塔靠左上交点，水面留在下方。',
          'Turn off HDR and reset AEB in MENU → Shooting 2. Use a tripod and zoom to about 32 mm. Place the tower near the upper-left crossing with water below.',
        ),
        l(
          '拍摄 4 → 白平衡选 K，先试 3700 K。M 用主拨盘设 2.5 秒、速控转盘设 f/11，固定 ISO 100，留住偏暗的蓝调。',
          'In Shooting 4 → White balance choose K and start with 3700 K. In M set 2.5 s on the Main dial and f/11 on the Quick Control dial. Fix ISO at 100 for a darker blue hour.',
        ),
        l(
          '回放检查塔顶、天空和水面反光。保持曝光不变，再用自动白平衡比较一次。',
          'Inspect tower lights, sky and reflections. Repeat with Auto WB while holding exposure constant.',
        ),
      ],
      why: l(
        '示范用 M、32 mm、f/11、2.5 秒和 ISO 100，比标准亮度低约 0.6 档。3700 K 保留冷暖反差。Av 配负补偿也能达到相近效果。',
        'The example uses M, 32 mm, f/11, 2.5 sec. and ISO 100, about 0.6 stop below standard. At 3700 K the warm and cool colours stay distinct. Av with negative compensation can work too.',
      ),
      start: { mode: 'Av', iso: 100, aperture: 8, focalLengthMm: 38 },
      demo: {
        mode: 'M',
        focalLengthMm: 32,
        aperture: 11,
        iso: 100,
        shutterSeconds: 2.5,
        tripod: true,
        wb: 'kelvin',
        kelvin: 3700,
      },
      goals: [
        set('wb', 'kelvin'),
        range('kelvin', 3500, 4000),
        range('focalLengthMm', 28, 35),
        place(0.36, 0.4, 0.1),
        min('shutterSeconds', 1.6),
        max('iso', 200),
        range('exposure', -1, -0.45),
      ],
    },
  ],
}
