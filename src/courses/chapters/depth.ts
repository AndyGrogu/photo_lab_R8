import { local as l } from '../../i18n'
import { manual, max, min, range, set } from '../guide'
import type { Unit } from '../types'

export const depth: Unit = {
  id: 3,
  title: l('Av 与景深', 'Aperture and depth of field'),
  description: l(
    '从标尺到合影，练习决定哪一层清楚、哪一层退到背景。',
    'Go from distance charts to group portraits. Decide which planes stay sharp and which recede.',
  ),
  lessons: [
    {
      id: 19,
      scene: 'depth-row',
      manual: manual.av,
      title: l('只留下 3 米标尺', 'Single out the 3 m chart'),
      task: l(
        '用 Av 和 70 mm，让 3 米标尺清楚，11 米标尺明显虚化。',
        'Use Av at 70 mm to keep the 3 m chart sharp and visibly soften the 11 m chart.',
      ),
      concept: l(
        '光圈值越小，镜头开口越大。景深是焦点前后看起来足够清晰的范围。这里把焦外光点在 1500 像素宽照片中的直径称为背景弥散圈。',
        'A smaller f-number means a wider opening. Depth of field is the region that looks acceptably sharp. Here, background blur is the diameter of a defocused point in a 1500-pixel-wide image.',
      ),
      steps: [
        l(
          '在 Av 用主拨盘设 f/16，变焦环留在 70 mm。半按对准 3 米标尺，拍一张作为远处刻度的参照。',
          'Set f/16 with the Main dial in Av and keep the zoom ring at 70 mm. Half-press on the 3 m chart and take a reference shot for distant markings.',
        ),
        l(
          '用主拨盘开到 f/2.8，保持焦距与位置不动。',
          'Open to f/2.8 with the Main dial. Keep zoom and viewpoint fixed.',
        ),
        l(
          '仍对准 3 米拍一张。按回放键，用右上放大键依次检查前后标尺，两张在同样倍率下比较。',
          'Take another shot focused at 3 m. In playback, use the upper-right magnifier to inspect the near and far charts at matching magnification.',
        ),
      ],
      why: l(
        '70 mm、f/2.8 在这里的清晰范围约为 2.86–3.15 米。11 米处一个光点会铺开成直径约 18 像素的圆。',
        'At 70 mm and f/2.8 the sharp zone spans roughly 2.86–3.15 m. A point 11 m away spreads into a circle about 18 pixels wide.',
      ),
      start: { mode: 'Av', aperture: 16 },
      demo: { mode: 'Av', aperture: 2.8 },
      goals: [set('mode', 'Av'), min('focalLengthMm', 65), min('background', 14)],
    },
    {
      id: 20,
      scene: 'depth-row',
      manual: manual.av,
      title: l('把远近标尺一起拍清', 'Bring all the charts into focus'),
      task: l(
        '保持焦点在 3 米，让景深从 2 米之前延伸到 11 米之后。',
        'Keep focus at 3 m. Extend the sharp zone from before 2 m to beyond 11 m.',
      ),
      concept: l(
        '看景深近界和远界，可以判断两端物体是否都能接受。固定距离时，缩短焦距和收小光圈都能把范围扩大。',
        'The near and far limits tell you whether both ends fit. At a fixed distance, zooming out and stopping down both increase coverage.',
      ),
      steps: [
        l(
          '先在 70 mm、Av 下用主拨盘收小光圈。保持 3 米对焦拍一张，检查 11 米刻度能否辨认。',
          'In Av at 70 mm, stop down with the Main dial. Shoot focused at 3 m. Can you read the markings at 11 m?',
        ),
        l(
          '左手转变焦环退到 28 mm，右手转主拨盘设 f/8。机位不变，重新对 3 米合焦。',
          'Use your left hand to zoom back to 28 mm and your right to set f/8 on the Main dial. Keep your position and refocus at 3 m.',
        ),
        l(
          '仍对焦 3 米，拍后检查 2 米和 11 米的刻度。',
          'Stay focused at 3 m. Check the 2 m and 11 m markings after the shot.',
        ),
      ],
      why: l(
        '28 mm、f/8 的清晰范围估计约 1.6–24.9 米，已经包住两端。继续收小会延长曝光或抬高 ISO，对这排标尺帮助有限。',
        'At 28 mm and f/8 the estimated sharp range is about 1.6–24.9 m, enough for both ends. Stopping down further costs shutter speed or ISO with little benefit here.',
      ),
      start: { mode: 'Av', aperture: 2.8 },
      demo: { mode: 'Av', focalLengthMm: 28, aperture: 8 },
      goals: [max('nearM', 2), min('farM', 11), max('background', 1.2)],
    },
    {
      id: 21,
      scene: 'group',
      manual: manual.av,
      title: l('前后排都要清楚', 'Cover both rows'),
      task: l(
        '用 40–45 mm 拍合影，景深至少覆盖 3.6–6 米，为轻微前后移动留余量。',
        'Photograph the group at 40–45 mm and cover at least 3.6–6 m to allow for a little movement.',
      ),
      concept: l(
        '对焦框显示某个眼睛清楚，无法保证后排同样清楚。把最近和最远的人想成两道标尺，再选能包住它们的光圈。',
        'An AF box over one eye tells you little about the back row. Treat the nearest and farthest people as two charts and choose an aperture that covers both.',
      ),
      steps: [
        l(
          '模式转盘选 Av，镜头约 42 mm。点按屏幕中间人物的眼睛，把焦点放在前后排之间。',
          'Select Av and use about 42 mm. Tap the middle person’s eye on the screen to focus between the front and back rows.',
        ),
        l(
          '食指转主拨盘从 f/2.8 收至 f/5.6 左右。半按看快门是否仍适合拍人，再请大家短暂停稳。',
          'Turn the Main dial from f/2.8 to about f/5.6. Half-press to check that the shutter is still fast enough for people. Ask everyone to hold still briefly.',
        ),
        l(
          '拍摄后比较前排与后排，检查人物是否都在画内。',
          'Compare both rows after shooting and check that nobody is clipped.',
        ),
      ],
      why: l(
        '42 mm、f/5.6 对焦 4.5 米时能覆盖约 3.2–7.6 米。若光线减弱，先防止快门慢到让人物晃动。',
        'At 42 mm and f/5.6, focus at 4.5 m covers about 3.2–7.6 m. If the light drops, watch for a shutter speed too slow for people.',
      ),
      start: { mode: 'Av', aperture: 2.8 },
      demo: { mode: 'Av', aperture: 5.6 },
      goals: [range('focalLengthMm', 40, 45), max('nearM', 3.6), min('farM', 6)],
    },
    {
      id: 22,
      scene: 'food',
      manual: manual.av,
      title: l('斜拍时照顾杯沿', 'Keep both rims clear'),
      task: l(
        '保持斜俯视角，用三脚架让清晰区覆盖 0.60–0.71 米。',
        'Keep the oblique view and use a tripod to cover the 0.60–0.71 m zone.',
      ),
      concept: l(
        '斜拍圆杯时，前后杯沿离相机的距离不同。越靠近桌面，几厘米的差异越容易看出来。',
        'Looking down at an angle puts the two edges of a cup at different distances. Close to the table, a few centimetres can matter.',
      ),
      steps: [
        l(
          '把相机架在桌边，转盘选 Av。用 M-Fn 找到 ISO，拇指转速控转盘选 100，让杯面纹理少受噪点影响。',
          'Mount the camera by the table and select Av. Use M-Fn to find ISO and the Quick Control dial to set 100, keeping noise low in the foam.',
        ),
        l(
          '变焦环从 55 mm 退到约 40 mm，主拨盘收至 f/11。再轻触屏幕上的拉花中部，让清晰范围向前后杯沿延伸。',
          'Zoom back from 55 mm to about 40 mm and stop down to f/11 with the Main dial. Tap the centre of the latte art so the sharp range extends towards both rims.',
        ),
        l(
          '拍摄后沿杯沿看一圈，比较近端和远端。',
          'Shoot, then trace the rim and compare its near and far edges.',
        ),
      ],
      why: l(
        '40 mm 在这里把清晰区扩展到约 0.58–0.74 米。光圈收小后，三脚架允许相机花更多时间集光。',
        'At 40 mm the sharp zone reaches roughly 0.58–0.74 m here. A tripod gives the stopped-down lens time to collect light.',
      ),
      start: { mode: 'Av', aperture: 2.8 },
      demo: { mode: 'Av', aperture: 11, focalLengthMm: 40, iso: 100, tripod: true },
      goals: [set('tripod', true), max('nearM', 0.6), min('farM', 0.71)],
    },
    {
      id: 23,
      scene: 'flower',
      manual: manual.av,
      title: l('花蕊前后各一厘米', 'A centimetre either side'),
      task: l(
        '保持 70 mm 近摄，让 45–47 厘米范围内的花蕊细节落进景深。',
        'At 70 mm, include the 45–47 cm region around the flower centre in the sharp zone.',
      ),
      concept: l(
        '近摄时景深可能只有几毫米。收小光圈后背景仍可很柔和，因为主体离镜头很近，而背景相对较远。',
        'Close-up depth of field may be only a few millimetres. The background can stay very soft even after stopping down because the subject is much closer.',
      ),
      steps: [
        l(
          '在 70 mm、f/2.8，按 Q/SET 选定点自动对焦，选取花蕊有细小纹理的位置。',
          'At 70 mm and f/2.8 press Q/SET to choose Spot AF. Aim at fine texture in the flower centre.',
        ),
        l(
          '脚下站稳，避免前后晃动。在 Av 用主拨盘逐级收小至 f/11 左右，每次重新半按合焦。',
          'Keep your footing to avoid swaying. Use the Main dial in Av to stop down in stages towards f/11. Half-press to refocus each time.',
        ),
        l(
          '拍后用机背回放和放大键检查花蕊前后各约一厘米的结构。训练中的近、远界目标为 0.45 米和 0.47 米。',
          'Use playback and magnification to inspect structures about a centimetre either side of the centre. The exercise aims to cover 0.45 to 0.47 m.',
        ),
      ],
      why: l(
        'f/11 在这个距离刚好覆盖两厘米有余。真实镜头近摄时会有焦距变化，实拍请放大核实细节。',
        'At this distance f/11 covers just over two centimetres. A real lens may change effective focal length up close, so magnify the result to confirm.',
      ),
      start: { mode: 'Av', aperture: 2.8 },
      demo: { mode: 'Av', aperture: 11 },
      goals: [min('focalLengthMm', 68), max('nearM', 0.45), min('farM', 0.47)],
    },
    {
      id: 24,
      scene: 'dim-interior',
      manual: manual.av,
      title: l('借窗光争取一档', 'Buy a stop with window light'),
      task: l(
        '维持 ISO 400，把快门从约 1/30 秒提高到至少 1/60 秒，只用光圈调节。',
        'Keep ISO at 400. Use aperture to move from about 1/30 sec. to at least 1/60 sec.',
      ),
      concept: l(
        'f/4 开到 f/2.8，孔径面积约增一倍。同样光线、同样 ISO 下，Av 会把曝光时间大约减半。',
        'Opening from f/4 to f/2.8 approximately doubles the opening area. Under unchanged light at the same ISO, Av can halve exposure time.',
      ),
      steps: [
        l(
          '模式转盘选 Av，先在 f/4、ISO 400 下半按陶罐的轮廓，记住屏幕下方的快门读数。',
          'Choose Av. At f/4 and ISO 400, half-press on the outline of the vase. Note the shutter reading at the bottom of the screen.',
        ),
        l(
          '保持 ISO，松开快门。用食指转主拨盘到 f/2.8，默认 1/3 档步长需要三小格。',
          'Keep ISO fixed and release the shutter. Turn the Main dial to f/2.8 with your index finger. At the default third-stop increments this takes three clicks.',
        ),
        l('再次看快门，给窗边陶罐拍一张。', 'Read the new speed and photograph the vase.'),
      ],
      why: l(
        '开到 f/2.8 后，快门约为 1/60 秒。用较浅的景深换来更短的曝光，是常见的室内选择。',
        'At f/2.8 the shutter reaches about 1/60 sec. Trading some depth of field for speed is often useful indoors.',
      ),
      start: { mode: 'Av', aperture: 4, iso: 400 },
      demo: { mode: 'Av', aperture: 2.8, iso: 400 },
      goals: [set('mode', 'Av'), set('iso', 400), max('shutterSeconds', 1 / 60)],
    },
    {
      id: 25,
      scene: 'depth-row-overcast',
      manual: manual.av,
      title: l('阴天守住中间两块标尺', 'Two charts under cloud'),
      task: l(
        '阴天保留 3 米和 4.5 米标尺的清晰度，让 11 米标尺稍软。',
        'Keep the 3 m and 4.5 m charts clear under cloud and leave the 11 m chart a little soft.',
      ),
      concept: l(
        '不必每次都在全虚化和全清晰之间二选一。用景深远界挡住干扰，也能保留对叙事有用的次要物体。',
        'There is room between full isolation and deep focus. Use the far depth limit to retain a secondary subject while subduing distant clutter.',
      ),
      steps: [
        l(
          '留在阴天的原机位，把镜头变焦环转到约 40 mm，用屏幕选择 3 米标尺作为焦点。',
          'Stay in the same overcast light. Zoom to about 40 mm and touch the screen to put focus on the 3 m chart.',
        ),
        l(
          '在 Av 从 f/4 开始，转主拨盘逐档收小。每拍一张都用回放放大看 4.5 米标尺，找它刚能辨认的位置。',
          'Starting at f/4 in Av, use the Main dial to stop down one stop at a time. Magnify each shot in playback until you can read the 4.5 m chart.',
        ),
        l(
          '留下 4.5 米标尺可辨，11 米处仍然模糊的一张。若远处过清楚，开大光圈重试。',
          'Keep a frame where the markings at 4.5 m are legible and the 11 m chart remains soft. Open the aperture if the distant chart is too clear.',
        ),
      ],
      why: l(
        '40 mm、f/8 对焦 3 米，远界约 5.3 米。阴天使用自动 ISO 可以防止快门随光圈一起变得过慢。',
        'At 40 mm and f/8, focus at 3 m places the far limit near 5.3 m. Auto ISO can help keep the shutter from becoming too slow under cloud.',
      ),
      start: { mode: 'Av', aperture: 4 },
      demo: { mode: 'Av', focalLengthMm: 40, aperture: 8 },
      goals: [set('mode', 'Av'), range('farM', 4.5, 9), min('background', 1.4)],
    },
    {
      id: 26,
      scene: 'lake',
      manual: manual.mf,
      title: l('手动设定超焦距', 'Set the hyperfocal distance'),
      task: l(
        '用 35 mm、f/8 手动对焦，让清晰区从 3 米以内延伸到远山。',
        'With 35 mm and f/8, focus manually to cover from within 3 m to the distant mountains.',
      ),
      concept: l(
        '把焦点放在刚好能让无穷远可接受地清晰的位置，称为对焦到超焦距。这样近界大致在该距离的一半。',
        'The hyperfocal distance is the nearest focus setting that keeps infinity acceptably sharp. The near limit then falls around half that distance.',
      ),
      steps: [
        l(
          'RF28–70mm 先转到 35 mm。在 Av 用主拨盘设 f/8，把镜头左侧的对焦模式／控制选择器拨到 MF。',
          'Zoom the RF28–70mm to 35 mm. Set f/8 with the Main dial in Av and slide the lens’s left focus/control selector to MF.',
        ),
        l(
          '找距机身约 5.5 米、有纹理的参照物，放大取景，慢慢转镜头最前端的对焦环，让这处纹理清楚。',
          'Find a textured detail roughly 5.5 m from the camera. Magnify the view and turn the front focus ring slowly until that detail is sharp.',
        ),
        l(
          '恢复全画面拍一张，再放大检查约 3 米的近景与远山。若远山糊了，稍向远处调焦后复查近景。',
          'Return to the full frame and shoot. Magnify the foreground around 3 m and the far peaks. If the peaks are soft, shift focus slightly farther and recheck the foreground.',
        ),
      ],
      why: l(
        '按本系统约 0.029 mm 的容许弥散圈估算，超焦距约 5.32 米。示范略留余量。放大输出时要重新评估清晰度。',
        'Using the simulator’s 0.029 mm circle of confusion gives about 5.32 m. The example leaves a little margin. Check again for large prints.',
      ),
      start: { mode: 'Av', aperture: 8 },
      demo: { mode: 'Av', aperture: 8, af: 'mf', focusDistanceM: 5.5 },
      goals: [
        set('af', 'mf'),
        set('aperture', 8),
        range('focalLengthMm', 34, 36),
        max('nearM', 3),
        min('farM', 440),
      ],
    },
    {
      id: 27,
      scene: 'dusk',
      manual: manual.av,
      title: l('暮色里保留远山和近水', 'Near water and distant peaks'),
      task: l(
        '用 ISO 100 和三脚架拍日落，让景深覆盖 3 米到远山。',
        'Use a tripod and ISO 100 at sunset, with sharpness from 3 m out to the mountains.',
      ),
      concept: l(
        '风景里若主体静止，快门可以让步。先确定需要的景深，再检查曝光时间是否适合当前的支撑条件。',
        'A still landscape lets shutter speed take a lower priority. Decide how much depth is needed, then check whether the support suits the required exposure.',
      ),
      steps: [
        l(
          '天色变暗，把相机架稳。按 M-Fn 找到 ISO，转速控转盘定在 100，留住天空的细腻过渡。',
          'As light fades, mount the camera securely. Press M-Fn for ISO and turn the Quick Control dial to 100 for smoother sky gradients.',
        ),
        l(
          '在 Av 左手退到 28 mm，右手转主拨盘至 f/8，半按对准红帆。',
          'In Av zoom out to 28 mm with your left hand, use the Main dial for f/8 and half-press on the red sail.',
        ),
        l(
          '确认快门已慢到约 1/15 秒。稳住脚架曝光，回放时同时检查近岸与远山。',
          'Look for roughly 1/15 s. Keep the tripod steady through the exposure and check both the near shore and mountains in playback.',
        ),
      ],
      why: l(
        '示范的快门约为 1/15 秒，近界约 2.85 米。三脚架能压住机震，真实水面的波纹仍可能在曝光期间变柔。',
        'The example uses roughly 1/15 sec. and starts near 2.85 m. The tripod steadies the camera while real ripples could still soften during exposure.',
      ),
      start: { mode: 'Av', aperture: 2.8 },
      demo: { mode: 'Av', aperture: 8, focalLengthMm: 28, iso: 100, tripod: true },
      goals: [set('tripod', true), set('iso', 100), max('nearM', 3), min('farM', 440)],
    },
  ],
}
