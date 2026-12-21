import { local as l } from '../../i18n'
import { manual, max, min, range, set } from '../guide'
import type { Unit } from '../types'

export const exposure: Unit = {
  id: 5,
  title: l('M 挡与曝光三要素', 'Manual exposure and ISO'),
  description: l(
    '先读曝光标尺，再决定用多少光、拍多久，以及何时让 ISO 接手。',
    'Read the meter, decide how much light and time you need, then choose when ISO can help.',
  ),
  lessons: [
    {
      id: 37,
      scene: 'lake',
      manual: manual.m,
      title: l('两个拨盘，一条标尺', 'Two dials and one meter'),
      task: l(
        '在 M 挡固定 ISO 100、f/8，自己调快门让红帆获得正常曝光。',
        'Use M, ISO 100 and f/8. Set the shutter yourself for a balanced exposure on the boat.',
      ),
      concept: l(
        'R8 的 M 挡默认由主拨盘控制快门，速控转盘控制光圈。固定 ISO 后，标尺显示与测光建议的差距。+1 EV 表示多一档，−1 EV 表示少一档。',
        'In M use the Main dial for shutter speed and Quick Control dial for aperture. At fixed ISO the meter shows deviation from its reading. +1 EV means one stop brighter and −1 EV one stop darker.',
      ),
      steps: [
        l(
          '机顶模式转盘选 M。确认 ISO 100，右拇指转机顶后侧速控转盘设 f/8，留住湖面和远岸的细节。',
          'Turn the mode dial to M and check for ISO 100. Set f/8 with the Quick Control dial near the back under your thumb to keep detail in the lake and distant shore.',
        ),
        l(
          '半按读屏幕下方的曝光标尺。指针偏左，食指转快门旁的主拨盘放慢快门。偏右则加快。',
          'Half-press to read the exposure scale at the bottom. If the indicator sits left, slow the shutter with the Main dial under your index finger. Speed it up if the indicator sits right.',
        ),
        l(
          '让指示接近零，拍摄后查看红帆和水面高光。',
          'Bring the mark near zero. Shoot and check the sail and bright reflections.',
        ),
      ],
      why: l(
        '此处约为 EV 13，ISO 100、f/8 配 1/125 秒很接近测光建议。均匀日光适合先练准标尺。',
        'Here the light is about EV 13 at ISO 100. Using f/8 with 1/125 sec. comes close to the reading. Even daylight is good for learning the scale.',
      ),
      start: { mode: 'M', iso: 100, aperture: 4, shutterSeconds: 1 / 1000 },
      demo: { mode: 'M', iso: 100, aperture: 8, shutterSeconds: 1 / 125 },
      goals: [set('mode', 'M'), set('iso', 100), set('aperture', 8)],
    },
    {
      id: 38,
      scene: 'tram',
      manual: manual.m,
      title: l('等量曝光交换两档', 'Trade two stops'),
      task: l(
        '从 f/5.6、1/125 秒开始，ISO 100 不变，加快快门定格电车并恢复亮度。',
        'Start at f/5.6 and 1/125 sec. Keep ISO 100, speed up the shutter to stop the tram and restore brightness.',
      ),
      concept: l(
        '一档意味着光量减半或加倍。快门加快两档，光量只余四分之一。把光圈开大两档可以补回来。',
        'One stop halves or doubles light. A shutter two stops faster admits a quarter as much. Opening the lens two stops restores the light.',
      ),
      steps: [
        l(
          '在 M 固定 ISO 100。食指转主拨盘从 1/125 秒经过 1/250 秒到 1/500 秒，把电车的拖影缩到原来的约四分之一。',
          'Keep ISO at 100 in M. Turn the Main dial through 1/125, 1/250 and 1/500 s. This reduces the tram’s travel during exposure to about a quarter.',
        ),
        l(
          '拇指转速控转盘从 f/5.6 经过 f/4 到 f/2.8，补回两档。半按看曝光标尺是否接近原来的位置。',
          'Use the Quick Control dial under your thumb to go from f/5.6 through f/4 to f/2.8, restoring two stops. Half-press to compare the meter with the original reading.',
        ),
        l(
          '在电车接近中央时拍，检查亮度和拖影。',
          'Shoot near the centre of the frame and check brightness and trail length.',
        ),
      ],
      why: l(
        'f/2.8、1/500 秒和起点接收的光量接近，动作更清楚，远背景更软。镜头已到最大光圈，再加快快门就需要提高 ISO。',
        'At f/2.8 and 1/500 sec. the exposure stays close to the starting value. Motion is clearer and the far background softer. The lens is wide open, so a faster shutter would require more ISO.',
      ),
      start: { mode: 'M', aperture: 5.6, shutterSeconds: 1 / 125, iso: 100 },
      demo: { mode: 'M', aperture: 2.8, shutterSeconds: 1 / 500, iso: 100 },
      goals: [
        set('mode', 'M'),
        set('iso', 100),
        max('shutterSeconds', 1 / 500),
        max('motion', 2.6),
      ],
    },
    {
      id: 39,
      scene: 'dim-interior',
      manual: manual.iso,
      title: l('只用 ISO 补三档', 'Recover three stops with ISO'),
      task: l(
        '锁定 f/2.8 和 1/125 秒，把偏暗的陶罐提回合适亮度，手动选 ISO。',
        'Keep f/2.8 and 1/125 sec. Choose a fixed ISO to restore brightness to the dark vase.',
      ),
      concept: l(
        'ISO 每翻倍，记录亮度约增加一档。光圈和快门不变时，传感器收到的光子数没有增加，暗部原本微弱的信号和噪声都会被放大。',
        'Doubling ISO raises recorded brightness about one stop. With aperture and time unchanged the sensor collects no more photons. Weak shadow signals and their noise both become more visible.',
      ),
      steps: [
        l(
          '在 M 用主拨盘设 1/125 秒、速控转盘设 f/2.8。半按看 ISO 100 时标尺离零多远，随后松开。',
          'In M use the Main dial for 1/125 s and the Quick Control dial for f/2.8. Half-press at ISO 100, note how far the meter is from zero and release.',
        ),
        l(
          '按机顶快门旁的 M-Fn 至第 3 组，出现 ISO 时用速控转盘依次试 200、400、800，每翻倍就多一档。',
          'Press M-Fn near the shutter to reach the third pair. With ISO visible, use the Quick Control dial to try 200, 400 and 800. Each doubling adds one stop.',
        ),
        l(
          '找出接近零的固定 ISO 后拍摄，放大暗处。',
          'Choose the fixed ISO nearest zero, shoot and inspect the shadows.',
        ),
      ],
      why: l(
        '这里约差三档。ISO 100 连续翻倍三次得到 800，可以保持快门与景深不变。',
        'The starting exposure is about three stops low. Doubling ISO 100 three times gives 800 without changing motion or depth of field.',
      ),
      start: { mode: 'M', shutterSeconds: 1 / 125, aperture: 2.8, iso: 100 },
      demo: { mode: 'M', shutterSeconds: 1 / 125, aperture: 2.8, iso: 800 },
      goals: [
        set('mode', 'M'),
        set('shutterSeconds', 1 / 125),
        set('aperture', 2.8),
        set('iso', 800),
      ],
    },
    {
      id: 40,
      scene: 'dim-interior-evening',
      manual: manual.m,
      title: l('M 挡也能自动曝光', 'Automatic brightness in M'),
      task: l(
        '室内光线再暗两档，保持 f/2.8、1/125 秒，改用自动 ISO。',
        'The room is two stops darker. Retain f/2.8 and 1/125 sec. and switch to Auto ISO.',
      ),
      concept: l(
        'M 固定的是快门和光圈。把 ISO 交给相机，就能在明暗变化时继续维持相同的动作表现和景深。',
        'M fixes speed and aperture. Giving ISO to the camera lets you preserve motion rendering and depth as the light changes.',
      ),
      steps: [
        l(
          '沿用上张 M、1/125 秒、f/2.8、ISO 800。对准灯下同一只陶罐半按，观察较暗的室内光让指针向左偏。',
          'Keep M, 1/125 s, f/2.8 and ISO 800. Half-press on the same vase under the lamp. Watch the indicator shift left in the dimmer light.',
        ),
        l(
          '按 M-Fn 调出 ISO，用拇指转速控转盘从 800 经过低感光度到 AUTO。保留快门和光圈。',
          'Use M-Fn for ISO, then turn the Quick Control dial from 800 past the low values to Auto. Keep the shutter and aperture fixed.',
        ),
        l(
          '半按读出相机所选 ISO，再拍照核对。',
          'Half-press to read the selected ISO. Shoot and verify it.',
        ),
      ],
      why: l(
        '同样的快门与光圈，暗两档约需四倍 ISO。相机现在会选到约 ISO 3200。',
        'With those dials fixed, two stops less light call for around four times the ISO. The camera now selects about ISO 3200.',
      ),
      start: { mode: 'M', shutterSeconds: 1 / 125, aperture: 2.8, iso: 800 },
      demo: { mode: 'M', shutterSeconds: 1 / 125, aperture: 2.8, iso: 0 },
      goals: [
        set('mode', 'M'),
        set('iso', 0),
        set('shutterSeconds', 1 / 125),
        set('aperture', 2.8),
      ],
    },
    {
      id: 41,
      scene: 'dim-interior-evening',
      manual: manual.iso,
      title: l('给噪点拍一张样本', 'Make a grain reference'),
      task: l(
        '用 f/4、1/125 秒和固定 ISO 6400 记录钨丝灯静物，为下一课保留对照。',
        'Photograph the tungsten still life at f/4, 1/125 sec. and fixed ISO 6400 as a comparison for the next lesson.',
      ),
      concept: l(
        '观察噪点，最好让两张照片的构图、亮度和光圈一致。留意平滑墙面与陶罐阴影，纹理繁密的地方容易掩盖颗粒。',
        'To study noise, keep framing, brightness and aperture constant. Inspect a smooth wall and the shaded side of the vase. Busy detail can hide grain.',
      ),
      steps: [
        l(
          '在 M 转主拨盘到 1/125 秒、速控转盘到 f/4。让罐口和背后的暗墙同时进入画面，记住构图。',
          'In M use the Main dial for 1/125 s and the Quick Control dial for f/4. Include the vase rim and the dark wall behind it. Remember this framing.',
        ),
        l(
          '按 M-Fn 到 ISO 组，拇指转速控转盘设 6400。半按确认焦点在罐口的明暗交界。',
          'Press M-Fn to reach ISO and use the Quick Control dial for 6400. Half-press to check focus on a contrast edge at the rim.',
        ),
        l(
          '拍摄并记住暗处的一小块区域，下一课还看这里。',
          'Shoot and pick a small patch in shadow to inspect again next lesson.',
        ),
      ],
      why: l(
        '短时间内收到的光很少，ISO 6400 让画面回到可用亮度。模拟的颗粒适合比较趋势，不能代替真机噪声测试。',
        'Little light arrives during the short exposure. ISO 6400 restores useful brightness. The simulated grain shows a trend and is not a sensor measurement.',
      ),
      start: { mode: 'M', aperture: 4, shutterSeconds: 1 / 125, iso: 800 },
      demo: { mode: 'M', aperture: 4, shutterSeconds: 1 / 125, iso: 6400 },
      goals: [set('iso', 6400), set('shutterSeconds', 1 / 125), set('aperture', 4)],
    },
    {
      id: 42,
      scene: 'dim-interior-evening',
      manual: manual.m,
      title: l('用时间换干净暗部', 'Trade time for cleaner shadows'),
      task: l(
        '保持 f/4，把 ISO 6400 降到 100，延长曝光，重拍同一静物。',
        'Keep f/4, reduce ISO 6400 to 100, then extend the exposure for the same still life.',
      ),
      concept: l(
        '从 6400 降到 100 相差六档。静物允许把时间拉长约 64 倍，收集更多光。运动中的人通常不适合这样拍。',
        'ISO 6400 to 100 spans six stops. A still subject lets you expose about 64 times longer and collect more light. A moving person rarely allows this.',
      ),
      steps: [
        l(
          '装上脚架，保留 M、f/4 和上次的构图。按 M-Fn 调出 ISO，速控转盘从 6400 降至 100，少了六档。',
          'Mount a tripod and keep M, f/4 and the same framing. Use M-Fn to reach ISO and turn the Quick Control dial from 6400 to 100, a six-stop change.',
        ),
        l(
          '半按退出再松开。食指转主拨盘从 1/125 秒向慢调约六档，读到半秒时停下，相当于 1/2 秒。',
          'Half-press and release. Turn the Main dial to lengthen the exposure by about six stops from 1/125 s. Stop at half a second, equivalent to 1/2 s.',
        ),
        l(
          '拍完对照上一课相同的阴影，比较颗粒与轮廓。',
          'Compare grain and edges in the same shadow patch from lesson 41.',
        ),
      ],
      why: l(
        '半秒和 f/4 在此处接近标准曝光。比上一张多收了约 62.5 倍的光，亮度接近，暗部更平滑。',
        'Half a second at f/4 gives nearly the same brightness here, with about 62.5 times the light and smoother shadows.',
      ),
      start: { mode: 'M', aperture: 4, shutterSeconds: 1 / 125, iso: 6400 },
      demo: { mode: 'M', aperture: 4, shutterSeconds: 0.5, iso: 100, tripod: true },
      goals: [
        set('tripod', true),
        set('iso', 100),
        set('aperture', 4),
        range('shutterSeconds', 0.4, 0.6),
      ],
    },
    {
      id: 43,
      scene: 'reef',
      manual: manual.iso,
      title: l('自动 ISO 的天花板', 'Set the Auto ISO ceiling'),
      task: l(
        '保持 1/500 秒和 f/2.8，把自动 ISO 上限从 400 调到 1600，定格珊瑚间的镰鱼。',
        'Preserve 1/500 sec. and f/2.8. Raise the Auto ISO limit from 400 to 1600 and freeze the swimming fish.',
      ),
      concept: l(
        '设置上限可以控制最高感光度，但当快门、光圈都已固定，上限太低就会直接造成欠曝。',
        'An Auto ISO ceiling limits sensitivity. With shutter and aperture fixed, a ceiling that is too low causes underexposure.',
      ),
      steps: [
        l(
          '在 M、1/500 秒、f/2.8 下半按测光。ISO 明明是 AUTO，却停在 400，镰鱼仍很暗。先查自动范围。',
          'Half-press in M at 1/500 s and f/2.8. Auto ISO stops at 400 and the fish is still dark. Check the automatic range first.',
        ),
        l(
          '按机背 MENU → 红色拍摄 2 → ISO 感光度设置 → 自动范围。把上限提高至 1600，确认后保留 ISO 自动。',
          'Press rear MENU → red Shooting 2 → ISO speed settings → Auto range. Raise the maximum to 1600, confirm and leave Auto ISO selected.',
        ),
        l(
          '等镰鱼通过中央拍摄，核实亮度和运动量。',
          'Shoot the centre crossing and check brightness and motion.',
        ),
      ],
      why: l(
        '这个组合约需 ISO 1530，相机可选到邻近的 1600。条件再暗时还得让出快门速度或提高上限。',
        'The combination needs about ISO 1530, close to the available 1600. In dimmer light you would need more time or a higher ceiling.',
      ),
      start: { mode: 'M', shutterSeconds: 1 / 500, aperture: 2.8, iso: 0, autoIsoMax: 400 },
      demo: { mode: 'M', shutterSeconds: 1 / 500, aperture: 2.8, iso: 0, autoIsoMax: 1600 },
      goals: [
        set('mode', 'M'),
        set('iso', 0),
        set('autoIsoMax', 1600),
        set('shutterSeconds', 1 / 500),
        max('motion', 1.2),
      ],
    },
    {
      id: 44,
      scene: 'stars',
      manual: manual.m,
      title: l('十秒星夜试片', 'A ten-second night test'),
      task: l(
        '用三脚架、28 mm、f/2.8 拍一张约十秒的星夜，ISO 控制在 800 以内。',
        'With a tripod, 28 mm and f/2.8, make an exposure near ten seconds at ISO 800 or below.',
      ),
      concept: l(
        '快门显示中的双撇表示秒数。星夜先用十秒试片，检查湖上红帆的轮廓和暗部。真机拍星还应放大检查星点和地球自转的影响。',
        'The double prime denotes seconds. Start with ten seconds and check the boat outline and shadows. On location, magnify the stars to check focus and drift from Earth’s rotation.',
      ),
      steps: [
        l(
          '架好相机，模式转盘选 M，镜头退至 28 mm。拇指转速控转盘开到 f/2.8，给暗天空尽量多的光。',
          'Mount a tripod, select M and zoom out to 28 mm. Use the Quick Control dial under your thumb to open to f/2.8 for the dark sky.',
        ),
        l(
          '用快门旁的主拨盘从 1/10 秒向慢转，直到出现带秒号的 10″。两者的曝光时间相差一百倍。',
          'Turn the Main dial beside the shutter from 1/10 s towards slower speeds until you see 10″ with the seconds mark. The two durations differ by a factor of one hundred.',
        ),
        l(
          '从 ISO 640 试拍。按机背回放键，反复按十字键上方的 INFO，看亮度柱状图，左边对应山影等暗部。',
          'Try ISO 640. Press playback, then cycle INFO above the cross keys to the brightness histogram. The left side contains dark tones such as the mountains.',
        ),
      ],
      why: l(
        '星夜直方图偏左很自然，不必把山峰硬移到中央。本课对焦湖上主体，实拍星空时再放大校准星点。',
        'A night histogram naturally leans left. There is no need to force the peak to centre. The example focuses on the boat. Magnify stars to refine focus for actual sky photography.',
      ),
      start: { mode: 'M', aperture: 2.8, shutterSeconds: 1 / 10, iso: 640 },
      demo: { mode: 'M', aperture: 2.8, shutterSeconds: 10, iso: 640, tripod: true },
      goals: [
        set('tripod', true),
        set('aperture', 2.8),
        range('focalLengthMm', 28, 30),
        range('shutterSeconds', 8, 13),
        max('iso', 800),
      ],
    },
    {
      id: 45,
      scene: 'portrait',
      manual: manual.m,
      title: l('独立配平人像曝光', 'Balance a portrait by hand'),
      task: l(
        '用 M 挡拍近眼清楚、背景柔和的人像，快门至少 1/250 秒，ISO 不超过 400。',
        'In M, keep the near eye sharp and background soft at 1/250 sec. or faster, with ISO no higher than 400.',
      ),
      concept: l(
        '先按题材决定不能牺牲的条件。人像先留住表情，再决定背景需要多柔，最后让 ISO 补齐差值。',
        'Decide what the subject cannot afford to lose. Preserve the expression, choose background softness, then use ISO for any remaining gap.',
      ),
      steps: [
        l(
          '模式转盘拨 M。先估人物会不会晃动，转主拨盘把 1/60 秒加快到 1/250 秒附近。',
          'Select M. Consider how much the person might move and turn the Main dial from 1/60 s towards 1/250 s.',
        ),
        l(
          '拇指转速控转盘逐渐开大光圈。背景枝叶不再抢眼时，半按看曝光指针。',
          'Turn the Quick Control dial to open the aperture gradually. Once the branches recede, half-press to check the meter.',
        ),
        l(
          '用 M-Fn 找 ISO，速控转盘调整到接近标准曝光。重新半按确认近眼，等表情合适再拍。',
          'Use M-Fn for ISO and the Quick Control dial to bring the reading near standard exposure. Half-press again on the near eye and wait for the expression.',
        ),
      ],
      why: l(
        '70 mm、f/4、1/250 秒、ISO 100 接近目标。改用 f/2.8 和 1/500 秒也能得到相近亮度和更软的背景。',
        '70 mm, f/4, 1/250 sec. and ISO 100 are close. At f/2.8 and 1/500 sec. you can get similar brightness with more separation.',
      ),
      start: { mode: 'M', shutterSeconds: 1 / 60, aperture: 11, iso: 800 },
      demo: { mode: 'M', shutterSeconds: 1 / 250, aperture: 4, iso: 100 },
      goals: [
        set('mode', 'M'),
        max('shutterSeconds', 1 / 250),
        min('background', 10),
        max('iso', 400),
      ],
    },
  ],
}
