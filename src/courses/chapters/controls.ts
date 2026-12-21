import { local as l } from '../../i18n'
import { manual, max, min, place, range, set } from '../guide'
import type { Unit } from '../types'

export const controls: Unit = {
  id: 14,
  title: l('拨盘、包围曝光与预览', 'Dials, brackets and preview'),
  description: l(
    '让每格拨盘适合自己的习惯。拍一组有计划的明暗变化，再练习曝光前检查景深。',
    'Choose the size of each dial step. Plan a set of brighter and darker exposures, then check depth before shooting.',
  ),
  lessons: [
    {
      id: 121,
      scene: 'portrait',
      manual: manual.customFunctions,
      title: l('一格提亮半档', 'Half a stop in one click'),
      task: l(
        '用 Av 拍逆光人像。将曝光等级增量设为半级，向正方向补偿一格来提亮脸部。',
        'In Av, choose half-stop exposure increments and add half a stop of compensation for the rim-lit face.',
      ),
      concept: l(
        '增量决定转一格拨盘改多少。半级设置下，两格就是一档。快门、光圈、曝光补偿和自动包围曝光的步长都会改变。',
        'An increment is the change per click. In half stops, two clicks make a stop. This choice affects shutter speed, aperture, compensation and AEB.',
      ),
      steps: [
        l(
          '保留 Av、f/4 和 ISO 100，先用零补偿拍一张。',
          'Stay at Av, f/4 and ISO 100. Take a baseline shot at zero compensation.',
        ),
        l(
          '按机背左上 MENU，用 INFO 切到橙色自定义功能，主拨盘选第 1 页。首项「曝光等级增量」设为 1/2 级，按 Q/SET。',
          'Press MENU at the upper left of the back. Use INFO for orange Custom Functions and the Main dial for page 1. Set the first item, Exposure level increments, to 1/2-stop and press Q/SET.',
        ),
        l(
          '半按返回并松开，拇指转速控转盘向正补偿调一格。确认读数 +0.5 EV，重拍比较脸颊和发丝亮边。',
          'Half-press and release. Turn the Quick Control dial one click towards positive compensation. Check for +0.5 EV and reshoot to compare cheeks and hair highlights.',
        ),
      ],
      why: l(
        '示范中快门从约 1/250 秒延长到 1/180 秒，脸部更亮。若发丝已失去细节，试试下节的三分之一档。',
        'The example lengthens exposure from about 1/250 to 1/180 sec. for a brighter face. If hair highlights lose detail, try the smaller steps in the next lesson.',
      ),
      start: { mode: 'Av', aperture: 4, iso: 100 },
      demo: { mode: 'Av', aperture: 4, iso: 100, exposureStep: 'half', compensation: 0.5 },
      goals: [
        set('mode', 'Av'),
        set('exposureStep', 'half'),
        set('compensation', 0.5),
        range('exposure', 0.25, 0.75),
      ],
    },
    {
      id: 122,
      scene: 'tram',
      manual: manual.customFunctions,
      title: l('在两档快门之间细调', 'Fine-tune the shutter between stops'),
      task: l(
        '用 Tv 恢复 1/3 级增量，在 1/125 与 1/250 秒之间选快门。让电车经过中央时留下 4–6 像素的短拖影。',
        'Reset Tv to one-third increments and choose a speed between 1/125 and 1/250 sec. Aim for a short 4–6 px trail at the centre crossing.',
      ),
      concept: l(
        '1/125 秒到 1/250 秒相差一档。半级时中间有 1/180 秒，三分之一档时有 1/160 和 1/200 秒。相机显示的是取整后的常用数值。',
        'From 1/125 to 1/250 sec. is one stop. Half stops offer 1/180 in between. Third stops offer 1/160 and 1/200. Camera displays use rounded values.',
      ),
      steps: [
        l(
          '在 Tv 及半级增量下，食指转主拨盘从 1/125 秒向快拨一格，记住 1/180 秒。',
          'In Tv with half stops selected, turn the Main dial one click faster from 1/125 s. Note the intermediate 1/180 s.',
        ),
        l(
          '进 MENU → 自定义功能 1 → 曝光等级增量，选 1/3 级并确认。半按退出，回到 1/125 秒，再向快拨一格或两格。',
          'Open MENU → Custom Functions 1 → Exposure level increments. Confirm 1/3-stop. Half-press to exit, return to 1/125 s and try one or two faster clicks.',
        ),
        l(
          '保持约 70 mm，在电车经过中央时拍摄。对比两种中间速度的拖影。',
          'Stay near 70 mm. Shoot at the centre crossing and compare the trails from the two intermediate speeds.',
        ),
      ],
      why: l(
        '示范选 1/160 秒，电车经过画面中央时移动约 5.6 像素。1/200 秒保留约 4.5 像素，两种都符合要求。',
        'At 1/160 sec. the tram travels about 5.6 px across the frame. At 1/200 sec. it travels about 4.5 px. Both meet the brief.',
      ),
      start: { mode: 'Tv', focalLengthMm: 70, exposureStep: 'half', shutterSeconds: 1 / 125 },
      demo: { mode: 'Tv', focalLengthMm: 70, exposureStep: 'third', shutterSeconds: 1 / 160 },
      goals: [
        set('mode', 'Tv'),
        set('exposureStep', 'third'),
        range('shutterSeconds', 1 / 200, 1 / 160),
        range('motion', 4, 6),
        place(0.5, 0.5, 0.1),
      ],
    },
    {
      id: 123,
      scene: 'food',
      manual: manual.customFunctions,
      title: l('手动 ISO 每格调一档', 'Move manual ISO in whole stops'),
      task: l(
        '保持 M、f/4、1/60 秒，把手动 ISO 的增量改成整级。从 ISO 200 提升一档，保留奶泡细节。',
        'Keep M, f/4 and 1/60 sec. Switch manual ISO to whole stops, then go one stop above ISO 200 while retaining foam texture.',
      ),
      concept: l(
        '手动 ISO 有独立的增量选项。ISO 翻倍时，光圈和快门相同的照片约亮一档，镜头收集的光量保持相同。',
        'Manual ISO has its own increment setting. Doubling ISO brightens a photo about one stop at fixed shutter and aperture. The lens collects the same light.',
      ),
      steps: [
        l(
          '把模式转盘选到 M，主拨盘设 1/60 秒，速控转盘设 f/4。先用 ISO 200 拍一张，记住杯壁阴影的亮度。',
          'Set the mode dial to M, the Main dial to 1/60 s and the Quick Control dial to f/4. Take a frame at ISO 200 and note the shadows on the cup.',
        ),
        l(
          '按机背 MENU → 自定义功能 1，第 2 项「ISO 感光度设置增量」选 1 级，按 Q/SET 确认。',
          'Press rear MENU → Custom Functions 1. Choose row 2, ISO speed setting increments, select 1-stop and press Q/SET.',
        ),
        l(
          '半按返回。用 M-Fn 找 ISO，转速控转盘升一格。拍后按回放及 INFO，比较两张亮度柱状图的右端。',
          'Half-press to return. Press M-Fn for ISO and turn the Quick Control dial one click higher. Shoot, then use playback and INFO to compare the right edge of both histograms.',
        ),
      ],
      why: l(
        '整级下从 200 直接到 400，跳过 250 和 320。示范在这杯咖啡的光线下接近标准亮度，快门和景深与第一张相同。',
        'Full stops go straight from 200 to 400, skipping 250 and 320. At this table the example is near standard brightness with the same speed and depth as the first shot.',
      ),
      start: { mode: 'M', aperture: 4, shutterSeconds: 1 / 60, iso: 200 },
      demo: { mode: 'M', aperture: 4, shutterSeconds: 1 / 60, iso: 400, isoStep: 'full' },
      goals: [
        set('mode', 'M'),
        set('isoStep', 'full'),
        set('iso', 400),
        set('aperture', 4),
        set('shutterSeconds', 1 / 60),
      ],
    },
    {
      id: 124,
      scene: 'food',
      manual: manual.customFunctions,
      title: l('整级设置下的 ISO 640', 'Why Auto ISO can still pick 640'),
      task: l(
        '保留手动 ISO 整级设置。将 M 挡快门加快到 1/100 秒，保持 f/4，让自动 ISO 选到 640。',
        'Leave manual ISO in whole stops. In M, shorten exposure to 1/100 sec. at f/4 and let Auto ISO select 640.',
      ),
      concept: l(
        'R8 在手选 ISO 设为整级时，自动 ISO 仍按 1/3 级变化。因此照片信息里可能出现手动列表暂时没有的数值。',
        'On the R8, Auto ISO still works in thirds when the manual ISO dial uses whole stops. A picture can record a value missing from the current manual list.',
      ),
      steps: [
        l(
          '保留 1 级设置。按 M-Fn 到 ISO，用拇指转速控转盘一格，看 400 的下一项直接变成 800，再退回 400。',
          'Keep whole stops. Press M-Fn for ISO and turn the Quick Control dial one click. Notice the jump from 400 to 800 and return to 400.',
        ),
        l(
          '半按退出，M 的光圈保持 f/4。食指转主拨盘把 1/60 秒改成 1/100 秒，观察杯子暗了多少。',
          'Half-press to exit and keep f/4 in M. Turn the Main dial with your index finger from 1/60 s to 1/100 s. Notice how much the cup darkens.',
        ),
        l(
          '再按 M-Fn 找 ISO，速控转盘切 AUTO。半按读数，拍后用回放和 INFO 核对实际 ISO。',
          'Find ISO with M-Fn again and turn the Quick Control dial to Auto. Half-press to read, then shoot and verify the recorded ISO with playback and INFO.',
        ),
      ],
      why: l(
        '在这处光线下，f/4、1/100 秒需要约 ISO 625。自动系统选取接近的 640，能把亮度维持在上一课附近。',
        'At this light level f/4 and 1/100 sec. call for about ISO 625. Auto ISO selects the nearby 640, keeping brightness close to the previous exercise.',
      ),
      start: { mode: 'M', aperture: 4, shutterSeconds: 1 / 60, iso: 400, isoStep: 'full' },
      demo: { mode: 'M', aperture: 4, shutterSeconds: 1 / 100, iso: 0, isoStep: 'full' },
      goals: [
        set('mode', 'M'),
        set('isoStep', 'full'),
        set('iso', 0),
        set('aperture', 4),
        set('shutterSeconds', 1 / 100),
        range('iso', 640, 640),
      ],
    },
    {
      id: 125,
      scene: 'dusk',
      manual: manual.aeb,
      title: l('留下三种暮色', 'Bracket three versions of dusk'),
      task: l(
        '架稳相机。用单拍和自动包围曝光（AEB），按标准、暗一档、亮一档的顺序拍下湖面。',
        'Use a tripod and single shooting with Auto Exposure Bracketing (AEB). Make a metered lake view, then one stop darker and one stop brighter.',
      ),
      concept: l(
        'AEB 会在基准曝光两侧按计划改变亮度，留下独立照片。比较天边高光和船身暗部，再选一张最合适的。评分按每张的计划亮度计算。',
        'AEB varies brightness around a base exposure and saves separate pictures. Compare sky highlights with hull shadows before picking a favourite. Each frame is judged against its planned brightness.',
      ),
      steps: [
        l(
          '架稳相机，设 Av、f/8、ISO 100、单拍。按 MENU → 自定义功能 1，在第 5、6 项确认顺序 0 → − → ＋ 和数量 3 张。',
          'Mount the camera. Set Av, f/8, ISO 100 and single shooting. In MENU → Custom Functions 1 check rows 5 and 6 for the 0 → − → + order and three shots.',
        ),
        l(
          '回到红色拍摄 2 → 曝光补偿/AEB。主拨盘把两侧标记拉到 ±1 EV，中央标记留在零，按 Q/SET 确认。',
          'Return to red Shooting 2 → Expo.comp./AEB. Turn the Main dial to spread the outside markers to ±1 EV. Keep the centre mark at zero and confirm with Q/SET.',
        ),
        l(
          '单拍全按三次，每次回到取景再拍下一张。按回放和 INFO 比较快门与柱状图。结束后转回 AEB 零间隔。',
          'Press fully three times, returning to the shooting view between frames. Use playback and INFO to compare speeds and histograms. Reset the AEB spread to zero afterwards.',
        ),
      ],
      why: l(
        '光圈和 ISO 固定，示范基准约 1/15 秒。更暗的照片用约 1/30 秒，更亮的用约 1/8 秒。相同机位便于比较暗部细节。',
        'With aperture and ISO fixed, the base is about 1/15 sec. The darker frame uses about 1/30 and the brighter one about 1/8. A fixed camera makes shadow comparisons easier.',
      ),
      start: { mode: 'Av', aperture: 8, iso: 100 },
      demo: {
        mode: 'Av',
        aperture: 8,
        iso: 100,
        tripod: true,
        drive: 'single',
        aebCount: 3,
        aebOrder: '0-+',
        aeb: 1,
      },
      goals: [
        set('tripod', true),
        set('drive', 'single'),
        set('aebCount', 3),
        set('aebOrder', '0-+'),
        set('aeb', 1),
        range('bracketError', -0.35, 0.35),
      ],
    },
    {
      id: 126,
      scene: 'snow-field',
      manual: manual.customFunctions,
      title: l('五张雪景从暗到亮', 'Five snow exposures from dark to light'),
      task: l(
        '给雪地加两档补偿。设五张包围曝光、半档间隔、从暗到亮，用低速连拍比较树梢的积雪。',
        'Apply two stops of compensation to the snow. Use low-speed continuous drive for five exposures in half stops, darkest first. Compare snow on the treetops.',
      ),
      concept: l(
        '曝光补偿会移动整组的中心。五张间隔半档，从中心到两端各相差一档。本场景把白雪测成中灰，整组先往亮处移动两档。',
        'Compensation moves the centre of the whole bracket. Five frames half a stop apart reach one stop on each side. This meter reads snow as grey, so first shift the set two stops brighter.',
      ),
      steps: [
        l(
          '在 Av 按 MENU → 自定义功能 1。设曝光等级增量 1/2 级、包围曝光顺序 − → 0 → ＋、拍摄数量 5 张。',
          'In Av open MENU → Custom Functions 1. Set half-stop exposure increments, bracketing sequence − → 0 → + and five bracketed shots.',
        ),
        l(
          '拍摄 2 → 曝光补偿/AEB，十字键左右移基准至 +2 EV，主拨盘设间隔 0.5 EV。确认后按 Q/SET 把驱动改为低速连拍。',
          'In Shooting 2 → Expo.comp./AEB use left/right to move the centre to +2 EV and the Main dial for 0.5 EV steps. Confirm, return to shooting and use Q/SET to select low-speed continuous.',
        ),
        l(
          '保持全按拍完整组。找雪仍白、树枝上的积雪还有层次的一张。拍完把补偿和包围曝光归零，恢复原有增量。',
          'Hold the shutter fully down for the set. Pick white snow that keeps texture on the branches. Reset compensation and AEB to zero and restore your usual increments.',
        ),
      ],
      why: l(
        '相对最初的读数，五张分别提高 1、1.5、2、2.5、3 档。最先拍的是最暗一张。比较最后两张，看更亮的天空是否让树梢积雪也失去纹理。',
        'The five shots add 1, 1.5, 2, 2.5 and 3 stops to the first meter reading. The darkest comes first. Check the last two to see whether brightening the sky also costs texture on the branches.',
      ),
      start: { mode: 'Av', aperture: 8, iso: 100 },
      demo: {
        mode: 'Av',
        aperture: 8,
        iso: 100,
        drive: 'low',
        exposureStep: 'half',
        compensation: 2,
        aebCount: 5,
        aebOrder: '-0+',
        aeb: 0.5,
      },
      goals: [
        set('exposureStep', 'half'),
        set('compensation', 2),
        set('drive', 'low'),
        set('aebCount', 5),
        set('aebOrder', '-0+'),
        set('aeb', 0.5),
        range('bracketError', -0.35, 0.35),
      ],
    },
    {
      id: 127,
      scene: 'depth-row',
      manual: manual.preview,
      title: l('按住景深预览检查第二块标尺', 'Preview depth on the next chart'),
      task: l(
        '显示模拟选「曝光」，对焦 3 米。用景深预览判断何时能看清 4.5 米标尺，7 米仍在清晰区外。',
        'Set Display simulation to Exposure and focus at 3 m. Use depth-of-field preview to bring the 4.5 m chart into acceptable focus while keeping the 7 m chart soft.',
      ),
      concept: l(
        '取景时镜头可能开着较大的光圈。按住分配了景深预览的按钮，会把镜头收至设定光圈，让你在拍摄前检查前后景。',
        'The lens may stay open while you compose. Holding a button assigned to depth-of-field preview stops the lens down to your chosen aperture so you can inspect near and far details before shooting.',
      ),
      steps: [
        l(
          '真机在静止图像的 MENU → 自定义功能 3 → 自定义按钮，选一个可分配的按钮，指定「景深预览」并按 Q/SET 确认。',
          'For stills on the camera, open MENU → Custom Functions 3 → Customize buttons. Choose an available button, assign Depth-of-field preview and confirm with Q/SET.',
        ),
        l(
          '按 MENU → 拍摄 9 → 显示模拟，选「曝光」。用 50 mm 对准 3 米标尺，在 Av 转主拨盘从 f/2.8 收至 f/11。',
          'Choose Exposure under MENU → Shooting 9 → Display simulation. At 50 mm focus on the 3 m chart. In Av use the Main dial to stop down from f/2.8 to f/11.',
        ),
        l(
          '反复按住、松开已分配的预览按钮（模拟器按住 V），观察 4.5 米的刻度。再拍一张，对照 7 米处的模糊程度。',
          'Hold and release your assigned preview button (hold V in the simulator) to inspect the marks at 4.5 m. Shoot and compare the blur at 7 m.',
        ),
      ],
      why: l(
        '50 mm、f/11 对焦 3 米，远界约 4.8 米。用 7 米标尺做对照，能看清清晰度是逐渐下降的。评分检查设置和成片范围。',
        'At 50 mm and f/11 focused at 3 m, the far limit is about 4.8 m. The 7 m reference shows how sharpness fades gradually. Settings and depth in the finished image are graded.',
      ),
      start: { mode: 'Av', aperture: 2.8, focalLengthMm: 50 },
      demo: { mode: 'Av', aperture: 11, focalLengthMm: 50, displaySimulation: 'exposure' },
      goals: [
        set('displaySimulation', 'exposure'),
        range('focalLengthMm', 45, 55),
        range('farM', 4.5, 6.9),
        max('focusError', 0.15),
      ],
    },
    {
      id: 128,
      scene: 'flower',
      manual: manual.preview,
      title: l('预览之后再按快门', 'Check the picture before you shoot'),
      task: l(
        '用「仅景深预览期间曝光」拍花蕊。保留花瓣亮部，把主体放在左上交点附近，成片稍暗，背景仍柔和。',
        'Use Exposure only during DOF preview for the flower. Keep bright petals detailed, place the centre near the upper-left third and make a slightly dark frame with a soft background.',
      ),
      concept: l(
        '这个选项平时用标准亮度显示，便于找焦。按住景深预览时，才能一起判断计划的明暗和清晰范围。切换显示方式不会直接改变成片曝光。',
        'This option normally shows a standard brightness to aid focusing. Hold depth preview to check the intended brightness and depth together. Display settings alone leave the captured exposure unchanged.',
      ),
      steps: [
        l(
          '按 MENU → 红色拍摄 9 → 显示模拟，选「曝光＋景深」。用 55–70 mm 把花蕊放到左上三分交点。',
          'In MENU → red Shooting 9 → Display simulation choose Exposure+DOF. At 55–70 mm place the flower centre near the upper-left thirds crossing.',
        ),
        l(
          '在 Av 设 f/8、ISO 100、−2/3 EV，合焦拍 A。再把显示模拟改为「仅景深预览期间曝光」，按住预览键检查亮边和背景。',
          'In Av set f/8, ISO 100 and −2/3 EV and shoot A. Switch to Exposure only during DOF preview. Hold depth preview and check bright edges and the background.',
        ),
        l(
          '松开预览键，保持拍摄参数和构图，重新合焦拍 B。按回放和 INFO 比较两张的柱状图与景深。',
          'Release preview and refocus. Keep the settings and composition for B. Press playback and INFO to compare histograms and depth.',
        ),
      ],
      why: l(
        '60 mm 收至 f/8 能多保留一些花蕊细节，近摄时背景仍然柔和。减约两小格曝光为花瓣高光留出余量。两种显示方式会改变取景体验，相同参数下的照片应很接近。',
        'At 60 mm, f/8 gives the flower extra depth while the close view keeps the background soft. Two clicks of negative compensation protect petal highlights. The displays look different, yet the two photos should be very similar.',
      ),
      start: { mode: 'Av', aperture: 2.8, focalLengthMm: 55, iso: 100 },
      demo: {
        mode: 'Av',
        aperture: 8,
        focalLengthMm: 60,
        iso: 100,
        compensation: -2 / 3,
        displaySimulation: 'dofOnly',
      },
      goals: [
        set('displaySimulation', 'dofOnly'),
        range('focalLengthMm', 55, 70),
        range('aperture', 7.1, 11),
        min('background', 10),
        range('exposure', -1, -0.4),
        place(0.36, 0.38, 0.1),
      ],
    },
  ],
}
