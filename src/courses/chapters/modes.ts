import { local as l } from '../../i18n'
import { manual, max, min, range, set } from '../guide'
import type { Unit } from '../types'

export const modes: Unit = {
  id: 8,
  title: l('用好 R8 的拍摄模式', 'Get more from the mode dial'),
  description: l(
    '从程序偏移到灵活优先，试用 B 门定时器，为常用题材建立自己的 C1 和 C2。',
    'Try program shift, Flexible-priority and the bulb timer. Build two custom starting points.',
  ),
  lessons: [
    {
      id: 64,
      scene: 'regatta',
      manual: manual.p,
      title: l('P 挡的隐藏选择', 'The other pairs in P'),
      task: l(
        '留在 P 和 ISO 100，用程序偏移加快快门，让赛船拖影不超过 2 像素。',
        'Remain in P at ISO 100 and shift the program to hold the trail within 2 px.',
      ),
      concept: l(
        '程序偏移可以替换一组等量曝光的快门和光圈。真机在测光定时结束后会取消偏移，使用闪光灯时不能进行程序偏移。',
        'Program shift trades speed and aperture while retaining exposure. On the R8 the shift clears when metering expires. It is unavailable with flash.',
      ),
      steps: [
        l(
          '机顶模式转盘选 P。按 M-Fn 到 ISO，速控转盘设 100。半按对准赛船，记下当前快门和光圈。',
          'Select P on the mode dial. Press M-Fn for ISO and use the Quick Control dial for 100. Half-press on the sailboat and note the current shutter speed and aperture.',
        ),
        l(
          '趁测光读数还在，食指转快门旁的主拨盘向更快的快门偏移，观察 f 数值变小。读数消失就重新半按。',
          'While the meter is active, turn the Main dial beside the shutter towards faster speeds and watch the f-number fall. Half-press again if the display times out.',
        ),
        l(
          '向快门更快的方向至少拨两格，试着在约 1/500 秒时拍下横穿画面的赛船。',
          'Shift at least two clicks faster and photograph the sailboat crossing the frame at about 1/500 sec.',
        ),
      ],
      why: l(
        '示范向快门更快的方向偏移约一档半，曝光基本不变。程序偏移会在测光定时结束后取消，遇到一连串动作想固定快门可用 Tv。',
        'The example shifts about a stop and a half towards a faster shutter with similar brightness. Program shift cancels when the metering timer expires. Try Tv to hold one speed through a sequence.',
      ),
      start: { mode: 'P', iso: 100 },
      demo: { mode: 'P', iso: 100, programShift: 5 },
      goals: [set('mode', 'P'), set('iso', 100), min('programShift', 2), max('motion', 2)],
    },
    {
      id: 65,
      scene: 'portrait',
      manual: manual.fv,
      title: l('Fv 先接管光圈', 'Choose just the aperture in Fv'),
      task: l(
        '转到 Fv，只固定 f/2.8，快门和 ISO 都交给相机。',
        'Switch to Fv. Set only f/2.8 and leave both shutter and ISO automatic.',
      ),
      concept: l(
        'Fv 灵活优先允许快门、光圈、ISO 独立选 AUTO。真机自动选择的参数下方有线条，转速控转盘选项目，主拨盘改值。',
        'Fv lets you set shutter, aperture and ISO to AUTO independently. The R8 underlines automatic values. Use the Quick Control dial to select a field and the Main dial to change it.',
      ),
      steps: [
        l(
          '模式转盘拨 Fv。先让快门、光圈、ISO 都处于 AUTO。真机在取景时用数值下方的横线标出自动项。',
          'Turn the mode dial to Fv. Start with shutter, aperture and ISO all on Auto. The camera underlines the automatic values in the shooting display.',
        ),
        l(
          '先用拇指的速控转盘选中光圈，再用食指的主拨盘调到 f/2.8，观察身后的枝叶逐渐变柔。',
          'First select aperture with the Quick Control dial under your thumb. Then set f/2.8 using the Main dial under your index finger and watch the foliage soften.',
        ),
        l(
          '确认快门和 ISO 仍是 AUTO，对近眼拍摄。',
          'Check that shutter and ISO remain on AUTO. Focus on the near eye and shoot.',
        ),
      ],
      why: l(
        '这时 Fv 的曝光逻辑与 Av 相近。下次若动作变快，不用离开 Fv 就能改为控制快门。',
        'Fv now behaves much like Av. If the action speeds up, you can take control of the shutter without leaving Fv.',
      ),
      start: { mode: 'Fv' },
      demo: { mode: 'Fv', aperture: 2.8, shutterSeconds: 0, iso: 0 },
      goals: [set('mode', 'Fv'), set('aperture', 2.8), set('shutterSeconds', 0), set('iso', 0)],
    },
    {
      id: 66,
      scene: 'race',
      manual: manual.fv,
      title: l('一次按键交还光圈', 'Hand the aperture back'),
      task: l(
        '在 Fv 把光圈恢复成 AUTO，改为控制快门，定住赛车。',
        'In Fv return aperture to AUTO and take over shutter speed to freeze the car.',
      ),
      concept: l(
        '在 Fv 选择某个曝光项目后，按一次删除键可让它恢复自动。选中曝光补偿时，同一操作将补偿归零。',
        'Select an exposure parameter in Fv and press Erase once to return it to automatic. With compensation selected, the same action resets it to zero.',
      ),
      steps: [
        l(
          '保持 Fv 取景，用速控转盘选光圈。短按机背十字键右下角的垃圾桶键，确认光圈回到 AUTO。',
          'Stay in the Fv shooting view. Use the Quick Control dial to select aperture. Tap the erase button below and right of the cross keys and check that aperture returns to Auto.',
        ),
        l(
          '速控转盘改选快门，主拨盘设约 1/2500 秒，让横穿赛道的车身少拖影。ISO 留在自动。',
          'Use the Quick Control dial to select shutter speed. Set about 1/2500 s with the Main dial to reduce sideways blur on the car. Keep Auto ISO.',
        ),
        l(
          '拍横穿赛道的车辆，检查拖影是否缩短。',
          'Shoot a crossing and check the reduced motion trail.',
        ),
      ],
      why: l(
        '现在相机能在镜头允许范围内调整光圈和 ISO。若仍欠曝，检查镜头最大光圈和 ISO 上限。',
        'The camera can now vary aperture and ISO within their limits. If still dark, check the maximum aperture and ISO ceiling.',
      ),
      start: { mode: 'Fv', aperture: 11 },
      demo: { mode: 'Fv', aperture: 0, shutterSeconds: 1 / 2500, iso: 0 },
      goals: [
        set('mode', 'Fv'),
        set('aperture', 0),
        set('iso', 0),
        max('shutterSeconds', 1 / 2000),
        max('motion', 3),
      ],
    },
    {
      id: 67,
      scene: 'food',
      manual: manual.fv,
      title: l('只剩 ISO 自动', 'Leave just ISO on Auto'),
      task: l(
        '在 Fv 固定 1/125 秒和 f/5.6，保留自动 ISO，给拉花拍一张。',
        'In Fv set 1/125 sec. and f/5.6. Let ISO float and photograph the foam.',
      ),
      concept: l(
        '快门和光圈都指定之后，Fv 仍能用自动 ISO 适应光线。这种组合适合同时关心景深和手持稳定性的拍摄。',
        'With speed and aperture fixed, Fv can still adapt through Auto ISO. This is useful when both depth and handheld stability matter.',
      ),
      steps: [
        l(
          '在 Fv 用右拇指的速控转盘选快门。用食指主拨盘设 1/125 秒，减轻贴近咖啡取景时的手震。',
          'In Fv select shutter speed with the thumb-operated Quick Control dial. Set 1/125 s with the Main dial under your index finger to reduce shake close to the coffee.',
        ),
        l(
          '拇指切到光圈，食指设 f/5.6 多留一点杯沿景深。检查只有 ISO 仍由相机决定。',
          'Use your thumb to move to aperture and your index finger to set f/5.6 for extra depth around the rim. Check that only ISO is automatic.',
        ),
        l(
          '点拉花对焦，拍完读出相机选定的感光度。',
          'Focus on the foam, shoot and read the recorded ISO.',
        ),
      ],
      why: l(
        '这间咖啡馆约需 ISO 1600。若不愿提高 ISO，可改用三脚架、把快门交回自动。',
        'The café needs roughly ISO 1600 here. For lower ISO, mount the camera and return shutter speed to automatic.',
      ),
      start: { mode: 'Fv', shutterSeconds: 1 / 125, aperture: 0 },
      demo: { mode: 'Fv', shutterSeconds: 1 / 125, aperture: 5.6, iso: 0 },
      goals: [
        set('mode', 'Fv'),
        set('shutterSeconds', 1 / 125),
        set('aperture', 5.6),
        set('iso', 0),
      ],
    },
    {
      id: 68,
      scene: 'street',
      manual: manual.fv,
      title: l('一键找回全自动组合', 'Reset all Fv exposure choices'),
      task: l(
        '清除 Fv 旧参数，让快门、光圈和 ISO 全部自动，补偿回到零。',
        'Clear the old Fv settings. Restore automatic speed, aperture and ISO with zero compensation.',
      ),
      concept: l(
        '真机在 Fv 拍摄界面长按删除键，可重置曝光三项和补偿。在回放中删除键的作用不同，按之前先认清当前界面。',
        'In the Fv shooting display, holding Erase resets the three exposure values and compensation. In playback that button has a different purpose, so check the display first.',
      ),
      steps: [
        l(
          '保持 Fv 的取景画面，先找到固定的 1/2000 秒、f/11 和 −1 EV。这样的组合很容易把街角拍暗。',
          'Stay on the Fv shooting screen. Find the fixed 1/2000 s, f/11 and −1 EV settings. That combination can easily leave a street corner dark.',
        ),
        l(
          '在取景状态长按机背十字键右下方的垃圾桶键，等三个曝光项目都回到 AUTO。别在照片回放中试。',
          'While shooting, hold the erase button below and right of the cross keys until all three exposure settings return to Auto. Avoid doing this in playback.',
        ),
        l(
          '确认三项自动、补偿为零，再给街角拍一张。',
          'Check all three AUTO indicators and zero compensation, then photograph the corner.',
        ),
      ],
      why: l(
        '全部自动时，Fv 提供近似 P 的起点。保留这个习惯可以避免上一场景的极端参数带到下一张。',
        'With all three automatic, Fv gives a P-like starting point. This helps prevent an extreme setting from following you to the next scene.',
      ),
      start: { mode: 'Fv', shutterSeconds: 1 / 2000, aperture: 11, iso: 0, compensation: -1 },
      demo: { mode: 'Fv', aperture: 0, shutterSeconds: 0, iso: 0, compensation: 0 },
      goals: [
        set('mode', 'Fv'),
        set('shutterSeconds', 0),
        set('aperture', 0),
        set('iso', 0),
        set('compensation', 0),
      ],
    },
    {
      id: 69,
      scene: 'stars',
      manual: manual.bulb,
      title: l('越过 30 秒的 B 门', 'Go beyond thirty seconds'),
      task: l(
        '用 B 门定时器、ISO 100 和 f/2.8 为星夜湖畔拍一张约 64 秒的照片。',
        'Use the bulb timer, ISO 100 and f/2.8 for a roughly 64-second lakeside exposure.',
      ),
      concept: l(
        '普通快门档最长 30 秒。B 门默认持续按住快门才曝光，启用定时器后可以预设时长，减少长按时的振动。',
        'The ordinary timed scale ends at 30 seconds. Bulb normally keeps exposing while you hold the shutter. A preset bulb timer avoids the need to keep your finger there.',
      ),
      steps: [
        l(
          '先架稳相机，机顶模式转盘选 B，主拨盘设 f/2.8。按快门旁 M-Fn 到 ISO，拇指转速控转盘设 100。',
          'Mount a tripod, set the mode dial to B and use the Main dial for f/2.8. Press M-Fn near the shutter to find ISO and use the Quick Control dial for 100.',
        ),
        l(
          '按 MENU → 拍摄 7 → B 门定时器。真机选「启用」后按 INFO，逐项按 Q/SET 调整为 0 时 1 分 4 秒，选确定。',
          'Open MENU → Shooting 7 → Bulb timer. On the camera select Enable and press INFO. Use Q/SET to edit the fields to 0 h 1 min 4 s and choose OK.',
        ),
        l(
          '半按对准湖上主体。全按一次并松开，让定时器结束曝光。中途再全按并松开会提早停止。',
          'Half-press on the subject on the lake. Press fully once and release. Let the timer end the exposure. Another full press and release stops it early.',
        ),
      ],
      why: l(
        '本场景约为 EV −3。ISO 100、f/2.8 约需 63 秒。真实星点会随时间移动，本课专练湖景测光和定时操作。',
        'At about EV −3, ISO 100 and f/2.8 need roughly 63 seconds. Real stars move during that time. This drill targets exposure and timer operation for the lake.',
      ),
      start: { mode: 'M', shutterSeconds: 30, aperture: 2.8, iso: 100 },
      demo: { mode: 'B', shutterSeconds: 64, aperture: 2.8, iso: 100, tripod: true },
      goals: [
        set('mode', 'B'),
        set('tripod', true),
        set('iso', 100),
        set('aperture', 2.8),
        range('shutterSeconds', 60, 68),
      ],
    },
    {
      id: 70,
      scene: 'stars',
      manual: manual.bulb,
      title: l('B 门里的 AUTO 例外', 'The Auto ISO exception in Bulb'),
      task: l(
        '在 B 门选择自动 ISO，缩短曝光，让湖畔亮度接近上一张。',
        'Select Auto ISO in Bulb and shorten the exposure to match the previous lakeside frame.',
      ),
      concept: l(
        'EOS R8 在 B 门使用 ISO 自动时会采用 ISO 400。超过、不到指定的曝光量都要由摄影者自行调整时间或光圈。',
        'On the EOS R8, Auto ISO in Bulb uses ISO 400. You are responsible for adjusting time or aperture when the exposure misses your target.',
      ),
      steps: [
        l(
          '脚架不动，保留 B 和 f/2.8。按 M-Fn 至 ISO 组，拇指转速控转盘将 100 换成 AUTO。',
          'Leave the tripod, B and f/2.8 unchanged. Press M-Fn to find ISO and turn the Quick Control dial from 100 to Auto.',
        ),
        l(
          '按 MENU → 拍摄 7 → B 门定时器。将上次的 1 分 4 秒缩短到 0 分 16 秒，确认分钟位已归零。',
          'Open MENU → Shooting 7 → Bulb timer. Shorten the previous 1 min 4 s to 0 min 16 s. Make sure the minutes field is back at zero.',
        ),
        l(
          '全按一次并松开。曝光结束后按三角回放键，用 INFO 切换至拍摄信息，确认实际 ISO 为 400。',
          'Press fully once and release. When exposure ends, press the triangular playback button and use INFO to check for ISO 400 in the shooting details.',
        ),
      ],
      why: l(
        '从 ISO 100 到 400 多两档，时长缩为四分之一即可得到相近亮度。这个 AUTO 不会跟着夜空明暗继续变化。',
        'Going from ISO 100 to 400 gains two stops, so a quarter of the duration gives similar brightness. This AUTO setting will not follow further changes in the sky.',
      ),
      start: { mode: 'B', shutterSeconds: 64, aperture: 2.8, iso: 100, tripod: true },
      demo: { mode: 'B', shutterSeconds: 16, aperture: 2.8, iso: 0, tripod: true },
      goals: [
        set('mode', 'B'),
        set('iso', 0),
        range('iso', 400, 400),
        range('shutterSeconds', 14, 18),
        set('tripod', true),
      ],
    },
    {
      id: 71,
      scene: 'portrait',
      manual: manual.custom,
      title: l('把人像起点存进 C1', 'Register a portrait setup in C1'),
      task: l(
        '在模拟机身把 Av 人像组合注册到 C1，再用 C1 拍一张浅景深人像。',
        'Register an Av portrait setup in the simulated C1 slot. Recall C1 and make a shallow-focus portrait.',
      ),
      concept: l(
        'C1 和 C2 调用已注册的拍摄设置。注册前确认槽位内是否有要保留的配置。焦距和机位仍需自己选择。',
        'C1 and C2 recall registered shooting settings. Check the slot for settings worth keeping before registering. Zoom and viewpoint are still yours to set.',
      ),
      steps: [
        l(
          '先在 Av 用主拨盘开到 f/2.8。进 MENU → AF 1，检测的被摄体选人物，眼睛检测设自动。',
          'Start in Av and open to f/2.8 with the Main dial. In MENU → AF 1 choose People for Subject to detect and Auto for Eye detection.',
        ),
        l(
          '先确认可覆盖 C1。按 MENU，切到黄色设置 5 → 自定义拍摄模式 → 注册设置，选 C1 并确定。',
          'Check that you can overwrite C1. Press MENU, open yellow Set-up 5 → Custom shooting mode → Register settings, choose C1 and confirm.',
        ),
        l(
          '机顶转到 C1，检查是否调回 Av 和 f/2.8。变焦环手动拉到 70 mm，半按确认近眼再拍。',
          'Turn the mode dial to C1. Check for Av and f/2.8. Turn the zoom ring to 70 mm yourself and half-press on the near eye before shooting.',
        ),
      ],
      why: l(
        '把常用的光圈与识别对象一起保存，切回人像时能少改几项。本课使用临时槽位，示范不会替你注册。真机注册前先确认原设置能否覆盖。',
        'Recalling aperture and subject priority together saves time. This lesson uses a temporary slot. The example does not register it for you. Check before replacing settings on a real camera.',
      ),
      start: { mode: 'Av', aperture: 8, subject: 'auto' },
      demo: { mode: 'C1', customMode: 'Av', aperture: 2.8, subject: 'people', eye: 'auto' },
      goals: [
        set('mode', 'C1'),
        set('customMode', 'Av'),
        set('subject', 'people'),
        set('eye', 'auto'),
        min('background', 15),
      ],
    },
    {
      id: 72,
      scene: 'race',
      manual: manual.custom,
      title: l('用 C2 随时切回运动', 'Recall an action setup with C2'),
      task: l(
        '在模拟机身注册 Tv、伺服和车辆检测，用 C2 抓清赛车。',
        'Register Tv, Servo and Vehicles in the simulated body. Recall C2 to freeze the car.',
      ),
      concept: l(
        '自定义槽位适合保存经常一起改变的一组参数。人像和高速车辆对快门及追踪对象要求差异大，很适合分开放置。',
        'Custom slots help when several choices change together. Portraits and fast vehicles call for different speeds and tracking priorities, making them a useful pair.',
      ),
      steps: [
        l(
          '模式转盘回到 Tv，主拨盘选 1/2500 秒。按机背 Q/SET 选伺服自动对焦，再把检测的被摄体改成车辆。',
          'Turn to Tv and use the Main dial for 1/2500 s. Press rear Q/SET to select Servo AF and set Subject to detect to Vehicles.',
        ),
        l(
          '确认可覆盖 C2 后，按 MENU → 黄色设置 5 → 自定义拍摄模式 → 注册设置，选 C2 并确定。',
          'Check that C2 can be overwritten. Choose MENU → yellow Set-up 5 → Custom shooting mode → Register settings. Select C2 and confirm.',
        ),
        l(
          '从 Tv 转到 C2。核对 1/2500 秒、伺服和车辆检测，等车入画就半按追踪，再全按。',
          'Turn from Tv to C2. Verify 1/2500 s, Servo and Vehicles. Half-press to track as the car enters and press fully.',
        ),
      ],
      why: l(
        '高快门、自动 ISO 和车辆优先让你把时间花在预判位置上。换到另一处赛道仍要检查当前光线。',
        'A fast shutter, Auto ISO and vehicle priority free you to anticipate the pass. Recheck light when moving to another part of the track.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 125, af: 'oneShot' },
      demo: {
        mode: 'C2',
        customMode: 'Tv',
        shutterSeconds: 1 / 2500,
        af: 'servo',
        subject: 'vehicles',
      },
      goals: [
        set('mode', 'C2'),
        set('customMode', 'Tv'),
        set('af', 'servo'),
        set('subject', 'vehicles'),
        max('motion', 2.5),
      ],
    },
  ],
}
