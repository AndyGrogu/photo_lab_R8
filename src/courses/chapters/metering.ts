import { local as l } from '../../i18n'
import { manual, max, min, place, range, set } from '../guide'
import type { Unit } from '../types'

export const metering: Unit = {
  id: 6,
  title: l('读光与曝光补偿', 'Metering and compensation'),
  description: l(
    '以雪地、强逆光和日落练习四种测光，分清标尺读数与想要的亮度。',
    'Use four metering modes in snow, backlight and sunset. Compare suggested and intended brightness.',
  ),
  lessons: [
    {
      id: 46,
      scene: 'lake',
      manual: manual.compensation,
      title: l('先清掉上次的补偿', 'Clear yesterday’s compensation'),
      task: l(
        '用评价测光拍日光山湖，把遗留的曝光补偿恢复到零。',
        'Photograph the daylight lake using Evaluative metering. Clear the previous exposure compensation.',
      ),
      concept: l(
        '曝光补偿会修改相机追求的亮度。拍过特殊场景后，下一张一直偏亮或偏暗，先检查标尺上的补偿位置。',
        'Compensation shifts the brightness the camera aims for. If everything looks light or dark after a special scene, check where compensation sits on the scale.',
      ),
      steps: [
        l(
          '保持 Av。松开快门，反复按机背十字键左上方的 INFO，在带柱状图的取景画面看 +2 EV 如何把亮部推向右边。',
          'Stay in Av. Release the shutter and cycle INFO above and left of the rear cross keys until you see a histogram. Notice how +2 EV pushes highlights to the right.',
        ),
        l(
          '按 M-Fn 到「白平衡／测光模式」，转速控转盘选评价测光。半按返回后松开，再转速控转盘把曝光补偿归零。',
          'Press M-Fn for White balance and Metering mode. Turn the Quick Control dial to Evaluative. Half-press and release, then use the same dial to return compensation to zero.',
        ),
        l(
          '拍下红帆船。按机背三角回放键，再按 INFO 检查柱状图，放大看船帆和水面是否还有层次。',
          'Photograph the boat. Press the rear triangular playback button, then INFO to check the histogram. Magnify the sail and water to inspect highlight detail.',
        ),
      ],
      why: l(
        '直方图在右端堆积时应检查高光细节。水面少数亮点可以是纯白，大片船帆失去纹理才值得进一步减曝光。',
        'A pile-up at the right edge calls for a highlight check. A few white glints may be fine. A broad patch of lost sail texture is a reason to reduce exposure.',
      ),
      start: { mode: 'Av', aperture: 8, metering: 'spot', compensation: 2 },
      demo: { mode: 'Av', aperture: 8, metering: 'evaluative', compensation: 0 },
      goals: [set('metering', 'evaluative'), set('compensation', 0)],
    },
    {
      id: 47,
      scene: 'snow-field',
      manual: manual.compensation,
      title: l('为什么白雪拍成灰色', 'Why white snow turns grey'),
      task: l(
        '保留评价测光，在 Av 加正补偿，让雪看起来明亮而有层次。',
        'Keep Evaluative metering and add positive compensation in Av for bright snow with texture.',
      ),
      concept: l(
        '相机测量反射来的光。大片白雪本来就很亮，按中间调处理时会显灰。这个练习把白雪的目标亮度设在中灰以上约两档。',
        'The camera measures reflected light. A bright field of snow turns grey if rendered as a midtone. Here the intended snow tone is about two stops above middle grey.',
      ),
      steps: [
        l(
          '在 Av 的 f/8 下先试零补偿，按机背 INFO 切到亮度柱状图，观察雪地对应的亮峰。',
          'Try zero compensation in Av at f/8. Press rear INFO for the brightness histogram and find the peak that represents the snow.',
        ),
        l(
          '半按测光后松开，用右拇指转速控转盘先加一档。再向 +2 EV 靠近，看雪地从灰变白的过程。',
          'Half-press to meter and release. Turn the Quick Control dial with your thumb to add one stop. Approach +2 EV and watch the snow turn from grey to white.',
        ),
        l(
          '拍摄并检查最亮处有没有变成整片纯白。',
          'Shoot and check that bright areas retain some detail.',
        ),
      ],
      why: l(
        '在这块标定雪地，+2 EV 可把雪拉回目标亮度。真实雪景受云层、阳光和画面比例影响，不能固定套用。',
        'This calibrated field needs about +2 EV. In real snow the right amount varies with cloud, sun and how much of the frame is white.',
      ),
      start: { mode: 'Av', aperture: 8 },
      demo: { mode: 'Av', aperture: 8, compensation: 2 },
      goals: [
        set('mode', 'Av'),
        set('metering', 'evaluative'),
        range('compensation', 5 / 3, 7 / 3),
      ],
    },
    {
      id: 48,
      scene: 'snow-field',
      manual: manual.meter,
      title: l('点测光也会把雪拍灰', 'A spot meter can miss snow too'),
      task: l(
        '这次只测中央雪面，改用点测光并保留合适的亮度偏移。',
        'Meter the central snow with Spot metering and retain the necessary brightness adjustment.',
      ),
      concept: l(
        '点测光缩小取样区域，但不会替你识别白雪。中央测到的仍是白色表面，仍需指定它应该比中间调亮多少。',
        'Spot metering samples a small area. It cannot decide that the chosen patch is snow. You still choose how much brighter than a midtone it should appear.',
      ),
      steps: [
        l(
          '模式转盘选 P。按 MENU → 红色拍摄 3 → 测光模式，速控转盘选点测光，按十字键中央 Q/SET 确认。',
          'Select P. Open MENU → red Shooting 3 → Metering mode. Use the Quick Control dial for Spot and press Q/SET in the middle of the cross keys.',
        ),
        l(
          '半按返回，让画面正中的测光区全落在雪地上。转速控转盘从零向正补偿调，盯住雪纹。',
          'Half-press to return and fill the central spot with snow. Turn the Quick Control dial from zero towards positive compensation while watching the texture.',
        ),
        l(
          '拍后与上一课对比，寻找亮度相近的设置。',
          'Shoot and compare with lesson 47. Aim for a similar brightness.',
        ),
      ],
      why: l(
        '相同的白色表面占满测光区时，缩小区域并不会消除偏差。本练习仍约需 +2 EV。',
        'A smaller area still sees the same white surface. About +2 EV remains appropriate in this exercise.',
      ),
      start: { mode: 'P' },
      demo: { mode: 'P', metering: 'spot', compensation: 2 },
      goals: [set('mode', 'P'), set('metering', 'spot'), min('compensation', 5 / 3)],
    },
    {
      id: 49,
      scene: 'backlit-portrait',
      manual: manual.meter,
      title: l('只测逆光中的脸', 'Meter only the shaded face'),
      task: l(
        '不加补偿，用点测光让中央人偶面部获得正常亮度。',
        'Expose the centred mannequin face with Spot metering and zero compensation.',
      ),
      concept: l(
        '逆光时，大面积明亮背景可能压暗主体。R8 的点测光区在画面中央，约占画面的 3%。移动对焦点并不会把测光圈一起移走。',
        'A bright background can make the subject too dark. The R8 spot area is centred and covers about 3% of the frame. Moving the AF point does not move that meter area.',
      ),
      steps: [
        l(
          '保持 Av、f/4。在评价测光下把脸放中间，半按记下快门。先拍一张，看眼窝有多暗。',
          'Stay in Av at f/4. Centre the face in Evaluative metering and half-press to note the shutter speed. Take a reference frame and check the eye sockets.',
        ),
        l(
          '按快门旁 M-Fn 到测光组，用拇指速控转盘选点测光。半按回到取景，确保人偶面部盖住中央测光圈。',
          'Use M-Fn near the shutter for the metering pair. Turn the Quick Control dial to Spot. Half-press to return and fill the central spot with the mannequin’s face.',
        ),
        l(
          '补偿维持零，合焦后拍，比较脸部与亮背景。',
          'Keep compensation at zero. Focus and shoot, then compare face and background.',
        ),
      ],
      why: l(
        '此处中央的脸接近中间调，点测光能避开明亮背景。此解优先面部，允许部分背景变白。',
        'The centred face is close to a midtone here. The spot avoids the bright surround. This solution favours the face and allows some background clipping.',
      ),
      start: { mode: 'Av', aperture: 4 },
      demo: { mode: 'Av', aperture: 4, metering: 'spot' },
      goals: [set('metering', 'spot'), set('compensation', 0), place(0.5, 0.5, 0.055)],
    },
    {
      id: 50,
      scene: 'backlit-portrait',
      manual: manual.meter,
      title: l('用变焦改变局部测光', 'Change the partial reading by zooming'),
      task: l(
        '保持局部测光和零补偿，用变焦让人偶脸覆盖中央测光区域。',
        'Keep Partial metering and zero compensation. Zoom until the face covers the central metering area.',
      ),
      concept: l(
        '局部测光在 R8 上约覆盖中央 5.9% 的画面。相同位置，主体太小时会混入亮背景。改变取景范围也能改变读数。',
        'Partial metering covers roughly the central 5.9% on the R8. A small subject can leave bright background inside the sample. Framing changes the reading.',
      ),
      steps: [
        l(
          '在 Av 按 MENU → 拍摄 3 → 测光模式，确认「局部测光」。半按返回，在 35 mm 读中央脸部的亮度。',
          'In Av check Partial under MENU → Shooting 3 → Metering mode. Half-press to return and examine the centred face at 35 mm.',
        ),
        l(
          '机位不变，左手转变焦环到 70 mm，让脸尽量填满中央取样区。再半按一次，看快门如何变化。',
          'Stay in place and use your left hand to zoom to 70 mm. Fill the central sample with the face. Half-press again and compare shutter speeds.',
        ),
        l(
          '确认仍用局部测光，补偿为零后拍。',
          'Check Partial metering and zero compensation, then shoot.',
        ),
      ],
      why: l(
        '70 mm 让脸在画面上变大，中央取样更少碰到亮背景。换成身边真实人物时，仍要依据肤色再判断。',
        'At 70 mm the face appears larger and less bright background enters the sample. With an actual person, judge the result against their skin tone.',
      ),
      start: { mode: 'Av', focalLengthMm: 35, aperture: 5.6, metering: 'partial' },
      demo: { mode: 'Av', focalLengthMm: 70, aperture: 5.6, metering: 'partial' },
      goals: [set('metering', 'partial'), set('compensation', 0), range('focalLengthMm', 65, 70)],
    },
    {
      id: 51,
      scene: 'backlit-portrait',
      manual: manual.meter,
      title: l('中央重点还看了哪里', 'What centre weighting includes'),
      task: l(
        '用 100 mm 中央重点平均测光，保留中央人偶并补足面部亮度。',
        'At 100 mm use Centre-weighted average metering and restore brightness to the central mannequin.',
      ),
      concept: l(
        '中央重点平均测光看整个画面，并给中央更大权重。哪怕脸在中央，周围很亮时仍可能需要明显的正补偿。',
        'Centre-weighted averaging still includes the whole frame. Even with a central face, a very bright surround may call for substantial positive compensation.',
      ),
      steps: [
        l(
          '用 RF100–400mm 的 100 mm 端，在 Av 开到 f/5.6。按 M-Fn 到测光组，速控转盘选中央重点平均测光。',
          'Use the RF100–400mm at 100 mm and open to f/5.6 in Av. Press M-Fn for metering and select Center-weighted average with the Quick Control dial.',
        ),
        l(
          '半按退出再松开，让脸居中。先用速控转盘加到 +2 EV，再一小格一小格增加，观察脸颊是否恢复层次。',
          'Half-press and release, keeping the face centred. Use the Quick Control dial to add +2 EV, then add one click at a time and watch the shading on the cheeks.',
        ),
        l(
          '在面部亮度足够时拍，检查与点测光结果的区别。',
          'Shoot when the face is bright enough. Compare with the spot-metered result.',
        ),
      ],
      why: l(
        '本练习的取景和权重模型约需 +3 EV。真机中应以实拍直方图和面部为准，换构图后要重新测光。',
        'This framing and weighting model call for about +3 EV. On location check the histogram and face, and meter again after reframing.',
      ),
      start: { mode: 'Av', lens: 'tele', focalLengthMm: 100, aperture: 5.6 },
      demo: {
        mode: 'Av',
        lens: 'tele',
        focalLengthMm: 100,
        aperture: 5.6,
        metering: 'center',
        compensation: 3,
      },
      goals: [
        set('metering', 'center'),
        range('focalLengthMm', 100, 110),
        min('compensation', 2),
        place(0.5, 0.5, 0.07),
      ],
    },
    {
      id: 52,
      scene: 'backlit-portrait',
      manual: manual.aeLock,
      title: l('测好光再重新构图', 'Meter first, recompose second'),
      task: l(
        '让人偶移到左三分线，保持中央点测时的面部亮度。',
        'Move the face to the left third while keeping the brightness of the centred spot reading.',
      ),
      concept: l(
        'R8 的星号键可锁定自动曝光。点测光下仅仅半按快门，默认不会像评价测光配单次自动对焦那样锁住曝光。',
        'The R8 star button locks autoexposure. With Spot metering, half-press alone does not normally hold exposure the way Evaluative with One-Shot AF does.',
      ),
      steps: [
        l(
          '用 Av、ISO 100、f/4 和点测光。让人偶面部盖住中央测光区，半按并记下快门读数。',
          'Use Av, ISO 100, f/4 and Spot metering. Fill the central spot with the face, half-press and note the shutter speed.',
        ),
        l(
          '按机背右上 AF-ON 右侧的星号。确认屏幕左下角出现锁定标记，再改变构图。',
          'Press the star just right of AF-ON on the upper rear panel. Check the lock icon in the bottom left of the display before recomposing.',
        ),
        l(
          '把脸放到左三分线，重新对脸合焦，在星号消失前拍摄。若时间不够，先把脸移回中央再锁一次。',
          'Put the face on the left third, refocus on it and shoot before the star disappears. If the lock expires, return the face to the centre and lock again.',
        ),
      ],
      why: l(
        '示范用星号键锁定中央的读数，约为 f/4、1/250 秒、ISO 100。背景占比改变，主体实际收到的光没有改变。',
        'The example locks the centre reading with the star button, about f/4, 1/250 sec. and ISO 100. The background share changes but the light on the face stays the same.',
      ),
      start: { mode: 'Av', aperture: 4, iso: 100, metering: 'spot' },
      demo: { mode: 'Av', aperture: 4, iso: 100, metering: 'spot' },
      demoMeterLock: true,
      goals: [place(1 / 3, 0.5), max('iso', 200), range('aperture', 3.5, 4.5)],
    },
    {
      id: 53,
      scene: 'backlit-portrait',
      manual: manual.m,
      title: l('这次拍成剪影', 'Choose a silhouette'),
      task: l(
        '用手动曝光保住亮背景，让人偶面部比常规曝光暗约四档。',
        'Use manual exposure to hold the bright background and let the face fall about four stops below its usual tone.',
      ),
      concept: l(
        '曝光目标可以是人物轮廓。把背景作为亮度基准时，阴影中的脸自然会暗下来，轮廓是否分离比肤色更重要。',
        'A silhouette makes the outline the subject. Exposing for the background darkens the shaded face. Separation of the contour now matters more than skin tone.',
      ),
      steps: [
        l(
          '机顶转盘拨 M，确认 ISO 100。拇指转速控转盘把 f/4 收至 f/8，先让面部暗两档。',
          'Set the mode dial to M and check for ISO 100. Turn the Quick Control dial from f/4 to f/8 to darken the face by two stops.',
        ),
        l(
          '食指转快门旁的主拨盘，从 1/250 秒加快到约 1/1000 秒，再减少两档，让背景有层次。',
          'Turn the Main dial beside the shutter from 1/250 s to about 1/1000 s, reducing exposure by two more stops to restore detail in the background.',
        ),
        l(
          '让头部轮廓避开杂乱边缘，拍摄并看暗部。',
          'Set the outline clear of competing edges, then shoot and inspect the shadows.',
        ),
      ],
      why: l(
        '本场景明暗相差四档。示范按照亮背景曝光，课程评分也改用剪影目标，面部偏暗是有意的。',
        'The two planes differ by four stops. The example exposes for the bright one. This lesson grades for an intentionally dark face.',
      ),
      start: { mode: 'M', aperture: 4, shutterSeconds: 1 / 250, iso: 100 },
      demo: { mode: 'M', aperture: 8, shutterSeconds: 1 / 1000, iso: 100 },
      goals: [set('mode', 'M'), max('iso', 400), range('exposure', -4.5, -3.5)],
    },
    {
      id: 54,
      scene: 'dusk',
      manual: manual.m,
      title: l('M 加自动 ISO 的负补偿', 'Negative compensation in M'),
      task: l(
        '固定 f/5.6、1/125 秒，在 M 配自动 ISO 时把暮色压暗约 2/3 档。',
        'Hold f/5.6 and 1/125 sec. In M with Auto ISO, darken the sunset by roughly two thirds of a stop.',
      ),
      concept: l(
        '固定光圈和快门后，补偿可以通过自动 ISO 生效。若 ISO 也固定，三个变量都已确定，需直接改变其中一项。',
        'Once speed and aperture are fixed, compensation can act through Auto ISO. With all three values fixed you must change a setting directly.',
      ),
      steps: [
        l(
          '模式转盘选 M，主拨盘设 1/125 秒、速控转盘设 f/5.6。按 M-Fn 至 ISO 组，再用速控转盘切到自动。',
          'Select M. Use the Main dial for 1/125 s and the Quick Control dial for f/5.6. Press M-Fn for ISO and turn the Quick Control dial to Auto.',
        ),
        l(
          '半按退出，按 MENU → 拍摄 2 → 曝光补偿/AEB。按机背十字键左键两次至 −2/3 EV，按 Q/SET 确认，包围间隔留在零。',
          'Half-press to exit. Open MENU → Shooting 2 → Expo.comp./AEB. Press the left cross key twice to reach −2/3 EV and confirm with Q/SET. Keep bracketing at zero.',
        ),
        l(
          '重新半按，确认 ISO 降低。拍下日落帆影，重点看天空的颜色有没有加深、船身能否辨认。',
          'Half-press again and check that ISO drops. Shoot the boat at sunset and see whether the sky deepens while the hull stays recognisable.',
        ),
      ],
      why: l(
        '这里用 −2/3 EV 让暮色更浓。补偿改变了自动 ISO 的目标，快门和景深仍由你保持。',
        'At −2/3 EV the sunset looks deeper. Compensation changes the Auto ISO target while you retain control of motion and depth.',
      ),
      start: { mode: 'M', aperture: 5.6, shutterSeconds: 1 / 125, iso: 400 },
      demo: { mode: 'M', aperture: 5.6, shutterSeconds: 1 / 125, iso: 0, compensation: -2 / 3 },
      goals: [
        set('mode', 'M'),
        set('iso', 0),
        set('aperture', 5.6),
        set('shutterSeconds', 1 / 125),
        range('exposure', -1, -0.4),
      ],
    },
  ],
}
