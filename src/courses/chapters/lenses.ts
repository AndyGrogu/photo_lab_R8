import { local as l } from '../../i18n'
import { manual, max, min, place, range, set } from '../guide'
import type { Unit } from '../types'

export const lenses: Unit = {
  id: 2,
  title: l('两支镜头与机位', 'Two lenses, different viewpoints'),
  description: l(
    '用变焦、走位和防抖控制画面，看清焦距、距离与透视的关系。',
    'Control framing with zoom, position and IS. Separate focal length from camera distance.',
  ),
  lessons: [
    {
      id: 10,
      scene: 'lake',
      manual: manual.grip,
      title: l('28 mm 给前景留位置', 'Room for the foreground at 28 mm'),
      task: l(
        '用标准变焦的广角端，让红帆落到画面中上部，多留一点水面。',
        'Use the wide end of the standard zoom and put the boat above centre to include more water.',
      ),
      concept: l(
        '广角容纳更多周围环境，也更容易在边角带进杂物。先决定多出来的画面要用来表现什么。',
        'A wide view includes more surroundings and makes it easy to pick up distractions. Decide what the extra area should show.',
      ),
      steps: [
        l(
          '模式转盘选 P。左手托镜头，把变焦环从 70 mm 转回 28 mm 附近。观察船的两旁多出了什么。',
          'Choose P on the mode dial. Cradle the lens and turn the zoom ring from 70 mm back towards 28 mm. Notice what appears on either side of the boat.',
        ),
        l(
          '轻轻压低镜头，让船升到上三分线附近。',
          'Tilt down gently so the boat rises to the upper third.',
        ),
        l(
          '沿画框四边找突兀的杂物。轻触屏幕上的船身，半按确认合焦后再拍，看看水面多留一点有没有帮助。',
          'Scan the edges for distractions. Tap the hull, half-press to confirm focus and shoot. Decide whether the extra water improves the frame.',
        ),
      ],
      why: l(
        '水面占比较大时，船下方的空间会强化距离感。也可反向仰拍，比较天空成为主角时的区别。',
        'More water below the boat gives a sense of distance. Try tilting up afterwards and compare a version dominated by sky.',
      ),
      start: { mode: 'P', focalLengthMm: 70 },
      demo: { mode: 'P', focalLengthMm: 28 },
      goals: [range('focalLengthMm', 28, 30), place(0.5, 0.35)],
    },
    {
      id: 11,
      scene: 'street',
      manual: manual.grip,
      title: l('走近拍摄的 35 mm', 'Step closer with 35 mm'),
      task: l(
        '走到距行人约 3.5 米的位置，用 35 mm 左右把人和街角放进同一画面。',
        'Move to about 3.5 m from the pedestrian and use roughly 35 mm for an environmental frame.',
      ),
      concept: l(
        '走近时，近处人物在画面中变大的速度比远处建筑快。这个变化来自机位。记住人物在画面里占多高，下一课要复现。',
        'As you approach, a nearby person grows in the picture faster than the distant buildings. This comes from viewpoint. Remember the person’s height in the frame for the next lesson.',
      ),
      steps: [
        l(
          '把标准镜头的变焦环转到 35 mm 刻线，保持 P。记住行人头顶到脚底占画面多高。',
          'Turn the standard zoom to the 35 mm mark and keep P selected. Note how much of the frame the pedestrian fills from head to toe.',
        ),
        l(
          '先松开快门，沿镜头指向小步靠近到约 3.5 米，再半按重新合焦。观察近处的人与远处的房子谁变大得快。',
          'Release the shutter, move closer in small steps along the same sightline and half-press again at about 3.5 m. Which grows faster, the person or the houses?',
        ),
        l(
          '让人脸在中央偏上，给脚下留空。记下背景建筑相对人物的大小。',
          'Centre the face horizontally above the midline. Leave room below the feet and note the scale of the buildings.',
        ),
      ],
      why: l(
        '35 mm 与 3.5 米的组合为下一课提供了对照，两次拍摄都让人占据近似的画面高度。',
        'The 35 mm and 3.5 m pairing gives the next lesson a reference. Both pictures will show the person at a similar size.',
      ),
      start: { mode: 'P', focalLengthMm: 45 },
      demo: { mode: 'P', focalLengthMm: 35 },
      demoDistanceM: 3.5,
      goals: [range('focalLengthMm', 33, 37), range('distance', 3.2, 3.8), place(0.5, 0.27, 0.1)],
    },
    {
      id: 12,
      scene: 'street',
      manual: manual.grip,
      title: l('后退再用 70 mm', 'Back up and use 70 mm'),
      task: l(
        '退到约 7 米，用 70 mm 保持与上一张接近的人物大小。',
        'Back up to roughly 7 m and use 70 mm to match the previous subject size.',
      ),
      concept: l(
        '焦距和拍摄距离同时翻倍，人物的画面尺寸大致不变。更远的机位缩小了远近物体的相对距离差，背景看起来更大。',
        'Doubling both focal length and shooting distance keeps the subject about the same size. From farther back the relative distance difference is smaller, so the background looks larger.',
      ),
      steps: [
        l(
          '先确认身后有空地。选一个离行人约 7 米、与原机位在同一条线上的位置，把相机举到上节课的高度。',
          'Check for space behind you. Choose a spot about 7 m from the pedestrian on the same line and raise the camera to the same height as before.',
        ),
        l(
          '左手转变焦环到 70 mm。半按重新对准行人，比较人物高度与上一张是否接近。',
          'Use your left hand to zoom to 70 mm. Half-press on the pedestrian again and check whether the person’s height in the frame matches your previous shot.',
        ),
        l(
          '保持脸部在中央偏上，拍摄后与第 11 课的背景大小对照。',
          'Keep the face centred above the midline. Compare the background scale with lesson 11.',
        ),
      ],
      why: l(
        '要改变透视，先换机位，再用变焦恢复主体尺寸。只在同一点变焦，得到的是更窄的视场。',
        'Choose the viewpoint for perspective, then zoom to restore the subject size. Zooming from a fixed point simply narrows the field.',
      ),
      start: { mode: 'P', focalLengthMm: 35 },
      demo: { mode: 'P', focalLengthMm: 70 },
      demoDistanceM: 7,
      goals: [range('focalLengthMm', 67, 70), range('distance', 6.6, 7.4), place(0.5, 0.27, 0.1)],
    },
    {
      id: 13,
      scene: 'portrait',
      manual: manual.av,
      title: l('恒定大光圈的价值', 'A constant maximum aperture'),
      task: l(
        '从 28 mm 变到 70 mm，保持 f/2.8，拍出清晰的近眼和柔和的远景。',
        'Zoom from 28 to 70 mm at f/2.8. Keep the near eye sharp and soften the distance.',
      ),
      concept: l(
        'RF28-70mm F2.8 IS STM 的最大光圈在变焦时始终是 f/2.8。Av 是光圈优先，你选光圈，相机配快门。',
        'The RF28-70mm F2.8 IS STM opens to f/2.8 across its zoom range. In Av you select the aperture and the camera supplies the shutter speed.',
      ),
      steps: [
        l(
          '模式转盘放 Av，先用 28 mm。食指转快门旁的主拨盘，把 f/8 开至 f/2.8。',
          'Select Av and start at 28 mm. Turn the Main dial beside the shutter with your index finger to open from f/8 to f/2.8.',
        ),
        l(
          '只用左手转变焦环到 70 mm，右手别动拨盘。看屏幕下方的 f/2.8 是否保持不变。',
          'Move only the zoom ring with your left hand to reach 70 mm. Leave the dials untouched. Check that f/2.8 stays on the lower display.',
        ),
        l(
          '重选近眼合焦，在成片看眼睛和远景的清晰差异。',
          'Refocus on the near eye and compare its detail with the background.',
        ),
      ],
      why: l(
        '同机位下，长端的大光圈把背景细节化开。若人物轻微前后晃动，要在拍摄前重新确认焦点。',
        'From this position the long end at full aperture softens distant detail. Check focus again if the person sways.',
      ),
      start: { mode: 'Av', aperture: 8, focalLengthMm: 28 },
      demo: { mode: 'Av', aperture: 2.8, focalLengthMm: 70 },
      goals: [set('mode', 'Av'), set('aperture', 2.8), min('background', 16)],
    },
    {
      id: 14,
      scene: 'bird',
      manual: manual.mount,
      title: l('换上 RF 100–400mm', 'Mount the RF 100–400mm'),
      task: l(
        '换长焦，先用 100 mm 和 f/5.6 在芦苇间找到翠鸟。',
        'Fit the telephoto and locate the kingfisher among the reeds at 100 mm and f/5.6.',
      ),
      concept: l(
        '长焦找鸟有个顺序。先把整个枝头带进来，以枝杈为参照找到鸟，最后才拧向 400 mm。直接用最窄视角容易迷失方向。',
        'Find a bird at the wide end first. Include the whole branch, use a fork in it to locate the bird, then zoom towards 400 mm. The narrowest view makes it easy to lose your bearings.',
      ),
      steps: [
        l(
          '电源拨到 OFF。按住卡口旁的镜头释放按钮，转下原镜头，盖好后盖。将 RF100–400mm 与机身红点对齐，旋至卡紧。',
          'Switch to OFF. Hold the lens release beside the mount, twist off the old lens and fit its rear cap. Align the red marks on the RF100–400mm and body and twist until it clicks.',
        ),
        l(
          '镜头开关拨到 AF，开机。先转变焦环到 100 mm，在 Av 用主拨盘开到 f/5.6。',
          'Set the lens switch to AF and power on. Start with the zoom ring at 100 mm. In Av use the Main dial to open to f/5.6.',
        ),
        l('找到鸟眼，把鸟放在取景中央再拍。', 'Locate the eye, centre the bird and shoot.'),
      ],
      why: l(
        '100 mm 先记录栖息环境，下一步再缩小范围。镜头名字中的两个 f 数值分别说明广端和长端的最大光圈。',
        'Start with a habitat picture at 100 mm. The two f-numbers on this lens describe the maximum aperture at each end.',
      ),
      start: { mode: 'Av', lens: 'standard', focalLengthMm: 70, aperture: 2.8 },
      demo: { mode: 'Av', lens: 'tele', focalLengthMm: 100, aperture: 5.6 },
      goals: [set('lens', 'tele'), range('focalLengthMm', 100, 110), set('aperture', 5.6)],
    },
    {
      id: 15,
      scene: 'bird',
      manual: manual.av,
      title: l('400 mm 时为什么只剩 f/8', 'Why f/8 at 400 mm?'),
      task: l(
        '从 100 mm 拉到 400 mm，在最大光圈下拍清鸟眼。',
        'Zoom from 100 to 400 mm. Photograph the eye at the widest available aperture.',
      ),
      concept: l(
        '长焦端最大光圈为 f/8，相对 f/5.6 少约一档光。在亮度不变时，需要更长的快门时间或更高的 ISO。',
        'At the long end the maximum is f/8, about one stop less light than f/5.6. Keeping the same brightness means a longer exposure or higher ISO.',
      ),
      steps: [
        l(
          '在 100 mm 用 Av 和主拨盘开到 f/5.6，ISO 保持自动。把鸟放在中央，左手慢慢转变焦环。',
          'At 100 mm use Av and the Main dial to select f/5.6. Keep Auto ISO. Centre the bird and turn the zoom ring slowly with your left hand.',
        ),
        l(
          '到 400 mm 时看光圈读数，再向更小的 f 数值转主拨盘。注意读数停在 f/8。',
          'At 400 mm check the aperture and try turning the Main dial towards a lower f-number. Notice that it stops at f/8.',
        ),
        l(
          '对鸟眼合焦，拍后比较本课和上一课的 ISO。',
          'Focus on the eye. Compare the recorded ISO with lesson 14.',
        ),
      ],
      why: l(
        '在 400 mm 不能选择 f/5.6。鸟占画面更大，即便用了 f/8，远处芦苇也可以明显虚化。',
        'At 400 mm, f/5.6 is unavailable. The bird fills more of the frame and distant reeds can still be visibly soft at f/8.',
      ),
      start: { mode: 'Av', focalLengthMm: 100, aperture: 5.6 },
      demo: { mode: 'Av', focalLengthMm: 400, aperture: 8 },
      goals: [range('focalLengthMm', 380, 400), set('aperture', 8), min('background', 25)],
    },
    {
      id: 16,
      scene: 'flower',
      manual: 'UG-02_BasicShooting_0120.html',
      title: l('对不上焦先看距离', 'Too close to focus?'),
      task: l(
        '换回标准镜头，在距花蕊约 46 厘米处用 70 mm 对焦。',
        'Return to the standard zoom. Focus at 70 mm from about 46 cm away.',
      ),
      concept: l(
        '最近对焦距离从机身焦平面标记算起。RF 100–400mm 在 200 mm 时约需 0.88 米，标准镜头在 70 mm 端约需 0.35 米。',
        'Minimum focus distance is measured from the focal plane mark on the body. The telephoto at 200 mm needs about 0.88 m. The standard zoom at 70 mm needs about 0.35 m.',
      ),
      steps: [
        l(
          '在 200 mm 半按对准花心。即使框压准花蕊，约 46 厘米也比这支长焦的最近对焦距离短。',
          'At 200 mm half-press on the centre of the flower. Even with the frame placed correctly, about 46 cm is closer than this lens can focus.',
        ),
        l(
          '关机换回 RF28–70mm，镜头左侧开关拨 AF。开机把变焦环转至 70 mm，保持离花约 46 厘米。',
          'Power off and mount the RF28–70mm. Set the left lens switch to AF. Switch on and zoom to 70 mm. Stay about 46 cm from the flower.',
        ),
        l(
          '选花蕊纹理重新合焦，确认后拍。',
          'Aim at a textured part of the flower centre, refocus and shoot.',
        ),
      ],
      why: l(
        '够不到最近对焦距离时，增加快门速度无济于事。换镜或退后，让镜头有能力真正合焦。',
        'A faster shutter cannot solve a minimum-distance problem. Change the lens or back up until it can focus.',
      ),
      start: { mode: 'Av', lens: 'tele', focalLengthMm: 200, aperture: 8 },
      demo: { mode: 'Av', lens: 'standard', focalLengthMm: 70, aperture: 8 },
      goals: [set('lens', 'standard'), min('focalLengthMm', 65), range('distance', 0.4, 0.55)],
    },
    {
      id: 17,
      scene: 'bird',
      manual: manual.tv,
      title: l('没有防抖时的起点', 'A baseline without IS'),
      task: l(
        '关闭防抖，手持 400 mm，选 1/500 秒或更快的快门。',
        'Handhold 400 mm with IS off. Use 1/500 sec. or faster.',
      ),
      concept: l(
        '全画幅上常用焦距倒数作手持快门的起点。400 mm 可从 1/400 秒附近试起，手势、放大率和被摄体运动都会改变需要的速度。',
        'On full frame, the reciprocal of focal length is a starting point for handholding. At 400 mm try around 1/400 sec. Handling, enlargement and subject motion all matter.',
      ),
      steps: [
        l(
          '机顶模式转盘选 Tv。把 RF100–400mm 拉到长端，镜筒侧面的 STABILIZER 开关拨 OFF，手持取景。',
          'Set the top mode dial to Tv. Zoom the RF100–400mm to its long end, switch STABILIZER off on the barrel and work handheld.',
        ),
        l(
          '食指转快门旁的主拨盘，把 1/100 秒加快到至少 1/500 秒。让自动 ISO 应付少进来的光。',
          'Turn the Main dial near the shutter from 1/100 s to at least 1/500 s. Let Auto ISO handle the loss of light.',
        ),
        l(
          '双肘贴近身体，轻压快门。按回放和右上放大键，找鸟眼边缘有没有成双的轮廓。',
          'Tuck your elbows in and squeeze the shutter gently. Use playback and the upper-right magnifier to check for doubled edges around the eye.',
        ),
      ],
      why: l(
        '1/500 秒给 400 mm 稍留余地。遇到起飞的鸟，还要按照动作速度进一步缩短曝光。',
        'At 400 mm, 1/500 sec. gives a little margin. A bird taking off may call for a much faster exposure.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 100, isOn: false },
      demo: { mode: 'Tv', shutterSeconds: 1 / 500, isOn: false },
      goals: [
        set('isOn', false),
        set('tripod', false),
        min('focalLengthMm', 380),
        max('shutterSeconds', 1 / 500),
      ],
    },
    {
      id: 18,
      scene: 'bird',
      manual: manual.grip,
      title: l('用 IS 换低感光度', 'Trade IS for lower ISO'),
      task: l(
        '在 400 mm 用镜头 IS 辅助手持，以 1/80–1/125 秒拍栖息的鸟，ISO 不超过 250。',
        'With lens IS at 400 mm, handhold at 1/80–1/125 sec. and keep ISO at 250 or below for a perched bird.',
      ),
      concept: l(
        'R8 静态摄影依靠镜头光学防抖。这支长焦在 400 mm 的标称补偿为 5.5 档，实际效果受握持方式影响。鸟动起来仍会模糊。',
        'For stills the R8 relies on lens stabilization. This lens is rated at 5.5 stops at 400 mm. Actual results depend on handling and a moving bird can still blur.',
      ),
      steps: [
        l(
          '仍用 400 mm 手持。镜筒侧面 STABILIZER 拨到 ON，半按快门，给取景画面一点时间稳定下来。',
          'Stay handheld at 400 mm. Set STABILIZER on the lens barrel to ON. Half-press and give the view a moment to settle.',
        ),
        l(
          '松开快门，在 Tv 用主拨盘从 1/500 秒放慢到约 1/100 秒。留意 ISO 怎么变化。',
          'Release the button and use the Main dial in Tv to slow from 1/500 s to about 1/100 s. Watch what happens to ISO.',
        ),
        l(
          '等鸟停住，稳住按下快门，和上课照片比较 ISO。',
          'Wait for a still moment, press gently and compare ISO with the previous image.',
        ),
      ],
      why: l(
        '把 1/500 秒延长到 1/100 秒，可多收约五倍的光。静止主体允许用这份余量降低 ISO。',
        'Changing 1/500 to 1/100 sec. collects about five times the light. For a still subject you can spend that margin on a lower ISO.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 500, isOn: false },
      demo: { mode: 'Tv', shutterSeconds: 1 / 100, isOn: true },
      goals: [
        set('isOn', true),
        set('tripod', false),
        min('focalLengthMm', 380),
        range('shutterSeconds', 1 / 125, 1 / 80),
        max('iso', 250),
      ],
    },
  ],
}
