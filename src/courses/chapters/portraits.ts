import { local as l } from '../../i18n'
import { manual, max, place, range, set } from '../guide'
import { light } from './lighting'
import type { Unit } from '../types'

export const portraits: Unit = {
  id: 16,
  title: l('常亮灯人像布光', 'Continuous portrait lighting'),
  description: l(
    '从两颊的明暗到发丝的亮边，逐步控制灯位、光比与色温，再完成一张有明确用途的人像。',
    'Study cheek shadows and hair highlights. Set direction, fill and colour temperature, then make a portrait for a brief.',
  ),
  lessons: [
    {
      id: 137,
      scene: 'studio-portrait',
      manual: manual.av,
      title: l('正面柔光从哪里来', 'Soft light from the front'),
      task: l(
        '用正面主灯和较亮的辅灯拍一张明暗均匀的人像。观察眼窝、鼻影和下巴，保持近眼清楚。',
        'Use a frontal key and bright fill for an even portrait. Watch the eyes, nose shadow and chin while keeping the near eye sharp.',
      ),
      concept: l(
        '主灯决定主要阴影的方向，辅灯提亮暗处。灯靠近镜头轴线时，脸上可见的侧影缩短。阴影边缘的柔和程度还取决于光源相对人物的大小。',
        'The key sets the main shadow direction. Fill lifts shadows. Bringing the key near the lens axis shortens visible side shadows. Edge softness also depends on how large the source appears to the sitter.',
      ),
      steps: [
        l(
          '机顶转到 Av，用主拨盘设 f/4。先给人物安排一扇大窗或柔光灯。常亮灯在相机外调节（模拟器用取景器上方「布光」）。',
          'Set Av and use the Main dial for f/4. Start with a large window or a diffused lamp. Adjust the light independently of the camera (Lighting above the simulator view).',
        ),
        l(
          '让主灯接近镜头正前方，水平角约 0°、仰角约 15°，略高于眼睛。用大面积光源让鼻影的边缘柔和。',
          'Keep the key near the camera axis, about 0° across and 15° up, just above the eyes. Use a large light source to soften the edge of the nose shadow.',
        ),
        l(
          '让辅灯比主灯低一档，关闭轮廓灯。确认近眼合焦，拍后比较两颊。',
          'Keep fill one stop below the key and the rim off. Focus on the near eye, shoot and compare both cheeks.',
        ),
      ],
      why: l(
        '正面灯位减小两颊亮度差，大光源让阴影过渡变柔。实拍可让人物面向大窗，人站窗边拍，拿白色反光板给下巴补光。',
        'Frontal placement reduces differences between cheeks. A large source softens shadow transitions. Have the subject face a window, stand beside it and use a white reflector to fill under the chin.',
      ),
      start: { mode: 'Av', aperture: 4 },
      demo: { mode: 'Av', aperture: 4 },
      demoLighting: { azimuth: 0, elevation: 15, fillStops: 1, rim: false },
      goals: [
        light('azimuth', -10, 10),
        light('elevation', 10, 20),
        light('fillStops', 0.5, 1.5),
        { type: 'rim', on: false },
      ],
    },
    {
      id: 138,
      scene: 'studio-portrait',
      manual: manual.area,
      title: l('向左移灯，读懂鼻影', 'Move the key left and read the nose shadow'),
      task: l(
        '把主灯移到相机左前方约 45°。让鼻影斜向侧下方，用人物和自动眼睛检测确认对焦位置。',
        'Move the key about 45° to camera left for a diagonal nose shadow. Use People and automatic eye detection to check focus.',
      ),
      concept: l(
        '从摄影者方向看，向左移为负角，向右移为正角。水平角影响阴影向哪边偏，仰角影响它向下延伸多远。先试一次只改一个角度。',
        'From behind the camera, negative angles go left and positive angles go right. Azimuth steers the shadow sideways. Elevation changes how far it falls. Try one angle at a time.',
      ),
      steps: [
        l(
          '在 Av 保持 f/4，机身和人物方向不动。把灯移到摄影者左前方约 45°，对应水平角 −45°。',
          'Stay in Av at f/4 and keep the camera and head orientation fixed. Move the light about 45° to the photographer’s left, a horizontal angle of −45°.',
        ),
        l(
          '仰角从 15° 提到约 30°。留意靠暗侧的眼睛下方是否还有细节。',
          'Raise elevation from 15° to about 30°. Inspect detail under the eye on the darker side.',
        ),
        l(
          '按机背 MENU → AF 1，检测的被摄体选人物，眼睛检测设自动。半按对准近眼，拍后与上一课比较鼻影。',
          'Open rear MENU → AF 1. Choose People for Subject to detect and Auto for Eye detection. Half-press on the near eye and shoot. Compare the nose shadow with the previous lesson.',
        ),
      ],
      why: l(
        '示范从相机左前方照亮面部，辅灯低两档。保留一点侧影能表现颧骨和鼻梁的形状。人物转头后应重新看阴影。',
        'A key from camera left with fill two stops lower gives the cheekbone and bridge of the nose some shape. Recheck the shadow whenever the sitter turns.',
      ),
      start: { mode: 'Av', aperture: 4, subject: 'auto', eye: 'off' },
      startLighting: { azimuth: 0, elevation: 15 },
      demo: { mode: 'Av', aperture: 4, subject: 'people', eye: 'auto' },
      demoLighting: { azimuth: -45, elevation: 30, fillStops: 2 },
      goals: [
        light('azimuth', -55, -35),
        light('elevation', 25, 35),
        set('subject', 'people'),
        set('eye', 'auto'),
      ],
    },
    {
      id: 139,
      scene: 'studio-portrait',
      manual: manual.m,
      title: l('让光线分开左右脸', 'Divide the face with side light'),
      task: l(
        '从相机右侧接近 90° 打光，压低辅灯，拍出接近分割光的明暗交界。保持 M 挡判断改变来自哪里。',
        'Light from near 90° on camera right. Reduce fill to approach split lighting. Stay in M so you can tell what changed.',
      ),
      concept: l(
        '分割光的目标是让面部一侧明显亮于另一侧。真正的分界随头部朝向、脸型与光源大小改变。灯位读数只能提供起点。',
        'Split lighting leaves one side of the face noticeably brighter. The dividing line depends on head angle, face shape and source size. The angle is a starting point.',
      ),
      steps: [
        l(
          '转 M，用主拨盘设 1/125 秒、速控转盘设 f/4，ISO 200。先拍一张右前方 45° 的参照。',
          'Choose M. Set 1/125 s on the Main dial, f/4 on the Quick Control dial and ISO 200. Take a reference with the light 45° to camera right.',
        ),
        l(
          '主灯沿弧线移到右侧约 +90°，仰角降到约 10°。让灯到人物的距离基本不变，单独看鼻梁两侧的变化。',
          'Move the key in an arc to about +90° on the right and lower the elevation to about 10°. Keep its distance to the face similar so you can isolate the change across the nose.',
        ),
        l(
          '让辅灯低 4–5 档，轮廓灯保持关闭。拍摄后检查两眼之间的明暗交界。',
          'Lower fill to 4–5 stops below the key. Leave the rim off and inspect the transition between the eyes after capture.',
        ),
      ],
      why: l(
        '接近水平的侧光使左右差异明显。示范减少了正面补光，刻意保留深色区域。若需要看清暗侧纹理，下一课会单独处理它。',
        'A low side light separates the two sides. The example keeps deep shade by reducing frontal fill. The next lesson restores detail there separately.',
      ),
      start: { mode: 'M', aperture: 4, shutterSeconds: 1 / 125, iso: 200 },
      demo: { mode: 'M', aperture: 4, shutterSeconds: 1 / 125, iso: 200 },
      demoLighting: { azimuth: 90, elevation: 10, fillStops: 4.5, rim: false },
      goals: [
        set('mode', 'M'),
        light('azimuth', 80, 100),
        light('elevation', 5, 20),
        light('fillStops', 4, 5),
        { type: 'rim', on: false },
      ],
    },
    {
      id: 140,
      scene: 'studio-portrait',
      manual: manual.m,
      title: l('只用辅灯找回暗部', 'Restore shadows with fill alone'),
      task: l(
        '保留上一课的侧光和固定曝光。只调辅灯，把它与主灯的差距缩到 1–1.5 档，让暗侧眼睛重新可辨。',
        'Keep the side key and manual exposure from the last lesson. Move fill to 1–1.5 stops below the key so the shaded eye is easier to see.',
      ),
      concept: l(
        '辅灯低一档约为主灯强度的一半，低两档约为四分之一。档数越大，辅灯越弱。两颊的实际亮度还受脸部朝向、反射和环境光影响。',
        'One stop below the key means about half its intensity. Two stops below means a quarter. A larger gap means weaker fill. Face angle, reflection and ambient light also shape the two cheeks.',
      ),
      steps: [
        l(
          '主灯仍在右侧 +90°、仰角 10°。模式转盘保持 M，先拍一张辅灯低 4.5 档的参照，记住暗侧眼窝。',
          'Leave the key at +90° right and 10° up. Keep the mode dial in M and shoot a reference with the fill 4.5 stops down. Look at the darker eye socket.',
        ),
        l(
          '单独加强辅灯，让它从低 4.5 档变为低 1.5 档。实拍也可把白反光板移近。保留 f/4、1/125 秒和 ISO 200。',
          'Raise only the fill from 4.5 stops below the key to 1.5 stops below. Moving a white reflector closer can also help. Keep f/4, 1/125 s and ISO 200.',
        ),
        l(
          '重拍同一构图。先比较暗侧眼窝，再看亮侧脸颊和鼻梁。',
          'Reshoot the same composition. Compare the shaded eye socket first, then the lit cheek and nose.',
        ),
      ],
      why: l(
        '从低 4.5 档到低 1.5 档，辅灯本身变亮约八倍。脸上每一点接收到的光不同，暗侧和亮侧不会一起变亮八倍。',
        'Closing the gap by three stops makes the fill itself eight times stronger. Each part of the face receives a different mix of light, so the cheeks respond differently.',
      ),
      start: { mode: 'M', aperture: 4, shutterSeconds: 1 / 125, iso: 200 },
      startLighting: { azimuth: 90, elevation: 10, fillStops: 4.5 },
      demo: { mode: 'M', aperture: 4, shutterSeconds: 1 / 125, iso: 200 },
      demoLighting: { azimuth: 90, elevation: 10, fillStops: 1.5 },
      goals: [
        light('azimuth', 85, 95),
        light('elevation', 5, 15),
        light('fillStops', 1, 1.5),
        light('ev100', 10),
        set('aperture', 4),
        set('shutterSeconds', 1 / 125),
        set('iso', 200),
      ],
    },
    {
      id: 141,
      scene: 'studio-portrait',
      manual: manual.area,
      title: l('用一条亮边分离头发', 'Separate the hair with a rim light'),
      task: l(
        '用左后方的轮廓灯把头发和肩膀从背景中分出来。主灯留在右前方，近眼放在画面偏左上。',
        'Use the rear-left rim to separate hair and shoulder from the background. Keep the key at front right and place the near eye toward the upper left.',
      ),
      concept: l(
        '轮廓灯从后方擦过人物边缘。最值得观察的是头发、肩线与背景相接的地方。亮边太宽或直射镜头时，面部对比也可能受影响。',
        'A rim light grazes the outline from behind. Inspect the boundary between hair, shoulder and background. A broad rim or stray light into the lens can reduce contrast.',
      ),
      steps: [
        l(
          '转变焦环至 55–70 mm，保持 Av、f/4。先让轮廓灯关闭，半按对眼，拍下头发与背景交界的参照。',
          'Zoom to 55–70 mm and keep Av at f/4. Start with the rim light off, half-press on the eye and make a reference of the hair against the background.',
        ),
        l(
          '保持右前方主灯与曝光不变，打开轮廓灯，看画面左边的发丝和肩线。',
          'Keep the key at front right and leave exposure alone. Turn on the rim. Watch the hair and shoulder on frame left.',
        ),
        l(
          '让近眼靠近左上三分交点后重新合焦。按机背三角回放键，再按星号下方的放大键，检查亮边里有无发丝细节。',
          'Place the near eye close to the upper-left crossing and refocus. Press the triangular playback button, then the magnifier below the star. Look for strands inside the bright outline.',
        ),
      ],
      why: l(
        '示范保留 +45° 的主灯，左后方增加一道轮廓光。两盏灯承担不同任务，一盏塑造面部，另一盏交代人物边缘。',
        'The example keeps the key at +45° and adds a rim from behind on the left. The key models the face and the rim defines the outline.',
      ),
      start: { mode: 'Av', aperture: 4, subject: 'people', focalLengthMm: 60 },
      demo: { mode: 'Av', aperture: 4, subject: 'people', focalLengthMm: 60 },
      demoLighting: { azimuth: 45, rim: true },
      goals: [
        { type: 'rim', on: true },
        light('azimuth', 30, 55),
        range('focalLengthMm', 55, 70),
        place(0.38, 0.37, 0.1),
      ],
    },
    {
      id: 142,
      scene: 'studio-portrait',
      manual: manual.wb,
      title: l('暖光下的两处 K 值', 'Two Kelvin settings under warm light'),
      task: l(
        '把灯光改为 3000–3400 K，再用相机 K 白平衡校正。让两个读数相差不超过 100 K，比较肤色变化。',
        'Set the light to 3000–3400 K. Use Kelvin WB on the camera to bring the two readings within 100 K and compare skin tones.',
      ),
      concept: l(
        '光源色温描述照到人物身上的光。相机的 K 值告诉白平衡要校正哪一种光。把光源调低会让光变暖，在同一光源下调低相机 K 值则会把画面往冷色修正。',
        'Light temperature describes the illumination on the sitter. Camera Kelvin tells white balance which light to correct for. Lowering the source value warms the light. Lowering camera Kelvin under fixed light cools the picture.',
      ),
      steps: [
        l(
          '先换成约 3200 K 的暖色灯，灯位保持不变。相机白平衡仍设 5200 K，先拍一张观察白衣偏黄的程度。',
          'Switch to a warm lamp around 3200 K without moving it. Keep camera white balance at 5200 K. Shoot a reference and notice the yellow tint on pale clothes.',
        ),
        l(
          '按机背 MENU → 拍摄 4 → 白平衡，选色温 K。食指转主拨盘逐步降到光源读数附近，不再改灯位或曝光。',
          'Press rear MENU → Shooting 4 → White balance and choose K. Use the Main dial to reduce the setting towards the lamp reading without changing light position or exposure.',
        ),
        l(
          '再拍一张，比较皮肤与浅色衣物。最后试着让相机高出 200 K，看暖意如何回来。',
          'Reshoot and compare skin and pale clothing. Finally try camera WB 200 K higher to see warmth return.',
        ),
      ],
      why: l(
        '示范把灯和相机都设为 3200 K，便于观察校正方向。真实灯具还可能偏绿或偏洋红，匹配色温后仍应检查中性参照。',
        'Matching both settings at 3200 K makes the direction of correction easy to see. Real lamps can also have green or magenta casts. Check a neutral reference after matching Kelvin.',
      ),
      start: { mode: 'Av', aperture: 4, wb: 'kelvin', kelvin: 5200 },
      demo: { mode: 'Av', aperture: 4, wb: 'kelvin', kelvin: 3200 },
      demoLighting: { kelvin: 3200 },
      goals: [
        light('kelvin', 3000, 3400),
        set('wb', 'kelvin'),
        { type: 'wbMatch', tolerance: 100 },
      ],
    },
    {
      id: 143,
      scene: 'studio-portrait',
      manual: manual.m,
      title: l('固定机身，给主灯加两档', 'Keep the camera fixed and add two stops'),
      task: l(
        '保留 M、1/250 秒、f/4 和 ISO 100，只调主灯亮度，让原来暗两档的人像回到标准曝光附近。',
        'Keep M, 1/250 sec., f/4 and ISO 100. Use key brightness alone to bring a portrait about two stops dark back near standard exposure.',
      ),
      concept: l(
        '固定快门、光圈与 ISO 后，场景光线改变会直接反映在照片上。本练习用主灯 EV 表示照到主体的基准光量，增加一级代表光量约翻倍。',
        'With speed, aperture and ISO fixed, a change of light changes the picture directly. Here key EV represents the reference illumination at the subject. One extra EV roughly doubles it.',
      ),
      steps: [
        l(
          '在 M 用主拨盘设 1/250 秒、速控转盘设 f/4。用 M-Fn 和速控转盘把 ISO 固定在 100。半按看标尺差几档。',
          'In M set 1/250 s on the Main dial and f/4 on the Quick Control dial. Use M-Fn and the Quick Control dial for ISO 100. Half-press to see how many stops are missing.',
        ),
        l(
          '只加主灯亮度，保持辅灯相对差值。训练从 EV 10 升到 11、12。每次松开快门再半按，观察读数向零移动。',
          'Increase key brightness and keep the fill difference fixed. In the exercise go from EV 10 through 11 to 12. Release and half-press again each time to see the reading move towards zero.',
        ),
        l(
          '标尺回到零附近时拍摄。查看额头高光和眼窝阴影，确认快门、光圈与 ISO 都没变。',
          'Shoot near the middle of the scale. Inspect forehead highlights and eye shadows. Check that shutter, aperture and ISO stayed fixed.',
        ),
      ],
      why: l(
        'ISO 100 时，f/4 配 1/250 秒对应约 EV 12。示范提高两档主灯亮度，辅灯保持相对差值。实际人脸的反射率不同，还要结合直方图判断。',
        'At ISO 100, f/4 and 1/250 sec. correspond to about EV 12. The example raises the key two stops with the fill gap unchanged. Real skin reflectance varies, so inspect the histogram too.',
      ),
      start: { mode: 'M', aperture: 4, shutterSeconds: 1 / 250, iso: 100 },
      demo: { mode: 'M', aperture: 4, shutterSeconds: 1 / 250, iso: 100 },
      demoLighting: { ev100: 12 },
      goals: [
        light('ev100', 12),
        set('mode', 'M'),
        set('aperture', 4),
        set('shutterSeconds', 1 / 250),
        set('iso', 100),
      ],
    },
    {
      id: 144,
      scene: 'studio-portrait',
      manual: manual.area,
      title: l('交付一张有留白的人像', 'Deliver a portrait with room for type'),
      task: l(
        '给左侧标题留白，近眼靠右上交点。用右侧斜光、较弱辅灯与一道轮廓光表现层次。快门至少 1/160 秒，ISO 不超过 400。',
        'Leave room on the left for type. Place the near eye near the upper right. Use a key from the right, restrained fill and a rim. Shoot at 1/160 sec. or faster with ISO no higher than 400.',
      ),
      concept: l(
        '先决定照片用途，再决定从哪边打光。用主灯控制阴影方向，辅灯保留需要的暗部细节，轮廓灯分开头发与背景。最后检查留白能否放下标题。',
        'Choose the use of the picture first. Direct the shadow with the key, recover needed detail with fill, then separate hair with a rim. Check whether the planned title fits the empty space.',
      ),
      steps: [
        l(
          '变焦环转到 55–70 mm。按 Q/SET 把检测的被摄体设成人物。让近眼靠右上交点，注意肩线，左侧留给标题。',
          'Zoom to 55–70 mm. Press Q/SET and set Subject to detect to People. Place the near eye at the upper-right crossing, check the shoulder line and leave the left side for a title.',
        ),
        l(
          '把主灯放到右侧约 +60°、仰角约 30°，辅灯低约三档。开启轮廓灯，再调整主灯亮度。',
          'Move the key to about +60° on the right and around 30° elevation. Set fill about three stops lower. Add the rim, then refine key brightness.',
        ),
        l(
          '可在 M 用主拨盘保住 1/200 秒，速控转盘试 f/3.5。半按读出自动 ISO，对近眼合焦拍摄，回放检查发丝和标题区。',
          'One option in M is to keep 1/200 s with the Main dial and try f/3.5 with the Quick Control dial. Half-press to read Auto ISO and focus on the near eye. Shoot and check hair and title space.',
        ),
      ],
      why: l(
        '示范用 EV 11、M、f/3.5、1/200 秒和自动 ISO。相机在这里选到约 ISO 125。改用 Tv 先定快门也可达标，最后应按人物表情和光影选片。',
        'The example uses EV 11, M, f/3.5, 1/200 sec. and Auto ISO, which selects about 125 here. Setting speed first in Tv can work too. Choose the final portrait by expression and light.',
      ),
      start: { mode: 'Av', aperture: 8, focalLengthMm: 50 },
      startLighting: { azimuth: 0, elevation: 15, fillStops: 1 },
      demo: {
        mode: 'M',
        focalLengthMm: 65,
        aperture: 3.5,
        shutterSeconds: 1 / 200,
        iso: 0,
        subject: 'people',
        eye: 'auto',
      },
      demoLighting: { azimuth: 60, elevation: 30, fillStops: 3, rim: true, ev100: 11 },
      goals: [
        place(0.63, 0.37, 0.095),
        range('focalLengthMm', 55, 70),
        light('azimuth', 45, 75),
        light('elevation', 20, 40),
        light('fillStops', 2.5, 3.5),
        { type: 'rim', on: true },
        max('shutterSeconds', 1 / 160),
        max('iso', 400),
      ],
    },
  ],
}
