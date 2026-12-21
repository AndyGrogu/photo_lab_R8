import { local as l } from '../../i18n'
import { manual, max, min, place, range, set } from '../guide'
import type { Unit } from '../types'

export const fieldwork: Unit = {
  id: 12,
  title: l('九项实拍委托', 'Nine field assignments'),
  description: l(
    '按交付目标自行选模式。先独立拍一张，再看示范，最后用第二种方案达到同样要求。',
    'Choose your own mode. Shoot before revealing the example, then find a second solution that meets the same brief.',
  ),
  lessons: [
    {
      id: 105,
      scene: 'portrait',
      manual: manual.area,
      title: l('专栏人物的横幅照片', 'An editorial portrait with copy space'),
      task: l(
        '给左侧标题留空间，近眼落在右上交点，背景虚化。快门至少 1/250 秒，ISO 不超过 400。',
        'Leave title space on the left. Set the near eye near the upper right third, soften the background and use at least 1/250 sec. at ISO 400 or below.',
      ),
      concept: l(
        '编辑需要的留白是画面的一部分。先明确文字会放在哪里，再决定眼睛位置和背景清晰度。',
        'An editor’s copy space is part of the composition. Decide where type will sit before choosing eye position and background definition.',
      ),
      steps: [
        l(
          '先转变焦环找能把近眼放在右上方的视角。左侧留一块明暗较均匀、不会穿过文字的背景。',
          'Use the zoom ring to find a view with the near eye in the upper right. Reserve an even area on the left without edges crossing the future text.',
        ),
        l(
          '若用 Av，主拨盘开大光圈让背景退后。半按看速度能否达到 1/250 秒，太慢就用 M-Fn 在允许范围内提高 ISO。',
          'In Av, open the aperture with the Main dial to soften the background. Half-press to check for at least 1/250 s. If needed use M-Fn to raise ISO within the limit.',
        ),
        l(
          '重新对近眼合焦拍摄。想象叠上标题后检查画面。',
          'Refocus on the nearer eye and shoot. Imagine the headline over the picture.',
        ),
      ],
      why: l(
        '示范用 Av、70 mm、f/4、ISO 100 取得约 1/250 秒。用 f/2.8 配更快快门也能保留文字区。',
        'The example uses Av, 70 mm, f/4 and ISO 100 for roughly 1/250 sec. A wider f/2.8 with a faster shutter also keeps the copy area quiet.',
      ),
      start: { mode: 'P', focalLengthMm: 35 },
      demo: { mode: 'Av', aperture: 4, iso: 100, subject: 'people', focalLengthMm: 70 },
      goals: [
        place(0.65, 0.35, 0.08),
        min('background', 11),
        max('shutterSeconds', 1 / 250),
        max('iso', 400),
      ],
    },
    {
      id: 106,
      scene: 'group',
      manual: manual.av,
      title: l('合影只给你一次机会', 'A one-take group portrait'),
      task: l(
        '在 35–45 mm 拍清两排朋友。覆盖 3.6–6 米，快门至少 1/160 秒，ISO 不高于 400。',
        'Use 35–45 mm for two rows. Cover 3.6–6 m at 1/160 sec. or faster and ISO 400 or less.',
      ),
      concept: l(
        '即使有三脚架，人物仍会轻微晃动。光圈收得越小，越要留意快门速度和 ISO 的变化。',
        'People can sway even when the camera is on a tripod. As the aperture closes, watch what happens to speed and ISO.',
      ),
      steps: [
        l(
          '让两排靠近，变焦环从 70 mm 退到约 42 mm。沿四边检查最外侧的人，给伸出的手臂留空隙。',
          'Bring the rows closer together and zoom out from 70 mm to about 42 mm. Scan all four edges, allowing room for arms at either end.',
        ),
        l(
          '轻触两排之间的人脸放置焦点。Av 用主拨盘试 f/5.6，半按看快门，必要时提高 ISO，避免大家微动的影响。',
          'Tap a face between the rows to place focus. Try f/5.6 with the Main dial in Av. Half-press to read shutter speed and raise ISO if needed for slight movements.',
        ),
        l(
          '检查快门和 ISO，拍后逐张脸确认清晰度。',
          'Check speed and ISO. Review each face after the shot.',
        ),
      ],
      why: l(
        '42 mm、f/5.6、ISO 100 在这里约有 1/250 秒。若需 f/8 的余量，可把 ISO 提高一档。',
        '42 mm, f/5.6 and ISO 100 give around 1/250 sec. here. Raise ISO one stop if you want the extra margin of f/8.',
      ),
      start: { mode: 'P', focalLengthMm: 70 },
      demo: { mode: 'Av', focalLengthMm: 42, aperture: 5.6, iso: 100, subject: 'people' },
      goals: [
        range('focalLengthMm', 35, 45),
        max('nearM', 3.6),
        min('farM', 6),
        max('shutterSeconds', 1 / 160),
        max('iso', 400),
      ],
    },
    {
      id: 107,
      scene: 'food',
      manual: manual.wb,
      title: l('咖啡店的菜单主图', 'A menu photograph for the café'),
      task: l(
        '用 3400–3600 K 准确表现奶泡，清晰范围覆盖 0.60–0.71 米，ISO 不高于 200。',
        'Use 3400–3600 K for the foam. Cover 0.60–0.71 m at ISO 200 or below.',
      ),
      concept: l(
        '同一份菜单上的照片需要一致的色彩。锁定色温后，先解决商品细节，再决定可用的曝光时间。',
        'A menu series needs consistent colour. Lock the temperature, determine what must be sharp and then decide how much exposure time is available.',
      ),
      steps: [
        l(
          '先用 MENU → 拍摄 4 → 白平衡选 K。转主拨盘校正奶泡的白色，保持咖啡与木桌的暖色差别。',
          'Choose K under MENU → Shooting 4 → White balance. Use the Main dial to neutralise the foam while preserving the difference between the warm coffee and table.',
        ),
        l(
          '试着把变焦环退到约 40 mm，再在 Av 收小光圈。对准拉花，检查前后杯沿是否都进入清晰范围。',
          'Try zooming out to about 40 mm and stopping down in Av. Focus on the latte art and check that both the front and back of the rim look sharp.',
        ),
        l(
          '降低感光度。需要时用三脚架，拍后放大检查前后杯沿。',
          'Lower ISO, adding a tripod if needed. Inspect both rims at high magnification.',
        ),
      ],
      why: l(
        '示范用 40 mm、f/11、ISO 100 和约半秒的曝光。也可改用 35 mm 及较大的光圈来缩短时间。',
        'The example uses 40 mm, f/11, ISO 100 and about half a second. Try 35 mm and a wider opening for less exposure time.',
      ),
      start: { mode: 'P', wb: 'daylight', iso: 1600 },
      demo: {
        mode: 'Av',
        focalLengthMm: 40,
        aperture: 11,
        iso: 100,
        wb: 'kelvin',
        kelvin: 3500,
        tripod: true,
      },
      goals: [
        set('wb', 'kelvin'),
        range('kelvin', 3400, 3600),
        max('nearM', 0.6),
        min('farM', 0.71),
        max('iso', 200),
      ],
    },
    {
      id: 108,
      scene: 'race',
      manual: manual.tv,
      title: l('赛车特写的取舍', 'Choose a trackside close-up'),
      task: l(
        '在 155–175 mm 取景，车身拖影不超过 2 像素，ISO 不超过 1600。',
        'Frame at 155–175 mm. Keep the body trail within 2 px and ISO at or below 1600.',
      ),
      concept: l(
        '长焦让车身更大，也把横向位移放大。把焦距推到最远会消耗快门与感光度余量，还可能截断主体。',
        'Longer framing enlarges both the car and its sideways travel. Maximum zoom can exhaust speed and ISO headroom and cut off the subject.',
      ),
      steps: [
        l(
          '用 RF100–400mm 先在 100 mm 找赛车路线，再转环到约 160 mm，给车头、车尾同时留空间。',
          'Use the RF100–400mm at 100 mm to find the racing line. Zoom towards 160 mm, leaving space for both ends of the car.',
        ),
        l(
          '按机背 Q/SET 选伺服和车辆。切回取景，在 Tv 用主拨盘按拖影要求缩短快门，半按查 ISO 是否超限。',
          'Use rear Q/SET for Servo and Vehicles. Return to shooting. In Tv, shorten the exposure with the Main dial to meet the blur target. Half-press to check the ISO limit.',
        ),
        l(
          '车辆居中时拍摄，检查边缘文字与轮廓。',
          'Release near the centre and check edge detail and outlines.',
        ),
      ],
      why: l(
        '160 mm、1/3200 秒时横向位移约 1.7 像素，最大光圈附近约需 ISO 1000。稍缩短焦距能降低对速度的要求，也给车头留出空间。',
        'At 160 mm and 1/3200 sec. travel is roughly 1.7 px. At full aperture the scene needs about ISO 1000. Less zoom relaxes the speed requirement and leaves room ahead.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 500 },
      demo: {
        mode: 'Tv',
        focalLengthMm: 160,
        shutterSeconds: 1 / 3200,
        af: 'servo',
        subject: 'vehicles',
      },
      goals: [
        range('focalLengthMm', 155, 175),
        max('motion', 2),
        max('iso', 1600),
        place(0.5, 0.5, 0.15),
      ],
    },
    {
      id: 109,
      scene: 'bird',
      manual: manual.area,
      title: l('水边手持鸟类肖像', 'A handheld bird portrait'),
      task: l(
        '在原地手持拍摄。鸟眼靠右上，背景弥散圈至少 32 像素，快门至少 1/640 秒，ISO 不超过 1600。',
        'Shoot handheld from the current position. Place the eye upper right, with at least 32 px of background blur, 1/640 sec. or faster and ISO no higher than 1600.',
      ),
      concept: l(
        '水边芦苇容易抢走视线。让鸟眼清晰、背景柔和，同时留出足够的快门速度应对鸟的摆头。',
        'Reeds can compete for attention. Keep the eye sharp and the backdrop soft while allowing enough shutter speed for a sudden head turn.',
      ),
      steps: [
        l(
          '留在离鸟约 8 米的观察点，左手托稳长焦镜头，转变焦环直到枝叶明显变软。',
          'Stay at the observation point about 8 m from the bird. Cradle the long lens and turn the zoom ring until distant foliage softens.',
        ),
        l(
          '进 MENU → AF 1，选动物和自动眼睛检测。让鸟眼落在右上方，半按确认追踪框没有跟到枝条。',
          'Open MENU → AF 1 and choose Animals with Auto eye detection. Put the eye in the upper right and half-press to check that the frame has stayed off the branches.',
        ),
        l(
          '兼顾快门和 ISO，等待停栖的瞬间拍摄。',
          'Balance speed against ISO and release during a pause.',
        ),
      ],
      why: l(
        '400 mm、f/8 和 1/800 秒配自动 ISO，约需 ISO 1250。较短焦距也能达标，关键是留住眼睛和背景的清晰差。',
        'At 400 mm, f/8 and 1/800 sec., Auto ISO gives around 1250. A shorter setting can also work if enough separation remains.',
      ),
      start: { mode: 'P', focalLengthMm: 180 },
      demo: {
        mode: 'M',
        focalLengthMm: 400,
        aperture: 8,
        shutterSeconds: 1 / 800,
        subject: 'animals',
        eye: 'auto',
      },
      goals: [
        set('tripod', false),
        range('distance', 7.5, 8.5),
        place(0.63, 0.38, 0.1),
        min('background', 32),
        max('shutterSeconds', 1 / 640),
        max('iso', 1600),
      ],
    },
    {
      id: 110,
      scene: 'neon',
      manual: manual.tv,
      title: l('冷色夜街的短光轨', 'Cool night streets, short trails'),
      task: l(
        '用偏冷的 3200–3600 K，让车灯拉出 90–180 像素的光轨，ISO 控制在 500 以内。',
        'Use a cool 3200–3600 K setting, leave a 90–180 px light trail and stay at ISO 500 or below.',
      ),
      concept: l(
        '灯光的颜色和拖影长度共同决定夜景气氛。固定白平衡后，只改快门和焦距就能比较轨迹变化。',
        'Light colour and trail length together set the mood. Fix white balance so you can compare speed and zoom without a colour shift.',
      ),
      steps: [
        l(
          '按 MENU → 拍摄 4 → 白平衡，选择 K。主拨盘调到略低于现场光源的色温，保留暖色车灯与冷色路面的对比。',
          'In MENU → Shooting 4 → White balance select K. Use the Main dial to choose a setting a little below the light source’s temperature for warm lights against a cool road.',
        ),
        l(
          '架稳相机，保持 Tv。主拨盘从 1/250 秒向慢转，想象车灯在这段时间里能横移多少，先用 1/8 秒试拍。',
          'Mount the camera and keep Tv. Turn the Main dial towards slower speeds from 1/250 s. Picture how far the lamps will travel and try 1/8 s first.',
        ),
        l(
          '拍摄后查看轨迹长度。太长就加快快门，太短则放慢。',
          'Inspect the trail. Shorten exposure if too long and extend it if too short.',
        ),
      ],
      why: l(
        '45 mm、1/8 秒预计留下约 157 像素的运动轨迹。3400 K 稍偏冷，仍能保留暖色车灯的区别。',
        'At 45 mm and 1/8 sec. the trail is about 157 px. A setting of 3400 K cools the scene while retaining warmer lights.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 250 },
      demo: { mode: 'Tv', shutterSeconds: 1 / 8, wb: 'kelvin', kelvin: 3400, tripod: true },
      goals: [
        set('wb', 'kelvin'),
        range('kelvin', 3200, 3600),
        range('motion', 90, 180),
        max('iso', 500),
      ],
    },
    {
      id: 111,
      scene: 'backlit-portrait',
      manual: manual.aeLock,
      title: l('强逆光人物的第二张', 'A second backlit portrait'),
      task: l(
        '让脸靠近右三分线，面部正常曝光。背景弥散圈至少 10 像素，ISO 不超过 400。',
        'Move the face toward the right third and retain a normal facial exposure. Aim for at least 10 px of background blur and ISO 400 or below.',
      ),
      concept: l(
        '测光、对焦和构图可以分开完成。先决定哪一处最重要，再选能在重新构图时保留它的控制方式。',
        'Metering, focusing and composition can happen separately. Choose the important tone first, then decide how to preserve it while recomposing.',
      ),
      steps: [
        l(
          '按 M-Fn 找测光模式，速控转盘选点测光。把人偶面部移至正中，半按，记住快门、光圈和 ISO 的组合。',
          'Use M-Fn for metering and the Quick Control dial for Spot. Centre the face, half-press and remember the shutter speed, aperture and ISO together.',
        ),
        l(
          '在 M 固定这三项，或在自动曝光时按机背 AF-ON 右侧的星号锁住读数。再把脸移向右三分线。',
          'Fix those three values in M, or in autoexposure press the star just right of AF-ON to hold the reading. Then put the face near the right third.',
        ),
        l(
          '对新位置重新合焦。查看面部和背景的细节差异。',
          'Refocus at the new position. Inspect the difference in detail between face and background.',
        ),
      ],
      why: l(
        '示范把 M 挡定在 ISO 100、f/4、1/250 秒。也可用中央点测加星号锁曝光，重构图后仍要检查焦点。',
        'The example uses M at ISO 100, f/4 and 1/250 sec. A centred spot reading and AE lock are also valid. Recheck focus after recomposing.',
      ),
      start: { mode: 'P', metering: 'evaluative' },
      demo: { mode: 'M', aperture: 4, iso: 100, shutterSeconds: 1 / 250 },
      goals: [place(0.66, 0.45, 0.09), min('background', 10), max('iso', 400)],
    },
    {
      id: 112,
      scene: 'stars',
      manual: manual.m,
      title: l('十秒以内的夜间长曝光', 'A night exposure under ten seconds'),
      task: l(
        '架稳相机，十秒内记录星夜湖岸。让景深覆盖 8 米至远山，ISO 不超过 1600。',
        'Mount the camera and stay within ten seconds. Cover 8 m to the mountains and hold ISO to 1600 or lower.',
      ),
      concept: l(
        '夜景要同时考虑时间上限和景深下限。先找最省光的合格光圈，再估算 ISO。若不够，可以缩短焦距扩大清晰范围。',
        'You have a time limit and a minimum depth requirement. Find the widest opening that still covers the scene, then estimate ISO. Zooming out can increase depth.',
      ),
      steps: [
        l(
          '架好相机，变焦环留在广角端附近。机顶选 M，用主拨盘找到带秒号的曝光时间，给星点移动留出限制。',
          'Mount the camera and keep the zoom near its wide end. In M find the speeds marked in whole seconds with the Main dial. Set a time limit to reduce star movement.',
        ),
        l(
          '以湖上主体为焦点，拇指转速控转盘选择光圈，兼顾进光量与远山的清晰度。',
          'Focus on the subject on the lake and set aperture with the Quick Control dial, balancing light against the need to keep the distant peaks clear.',
        ),
        l(
          '在十秒内配平曝光，回放时检查暗部有无层次。',
          'Balance exposure within ten seconds. Review the shadows for separation.',
        ),
      ],
      why: l(
        '35 mm、f/4、8 秒、ISO 1600 达到目标。换到 28 mm 可以再开大一些光圈，给 ISO 留出余量。',
        '35 mm, f/4, 8 seconds and ISO 1600 meet the brief. With 28 mm you can open a little wider to reduce ISO.',
      ),
      start: { mode: 'M', aperture: 8, iso: 400, shutterSeconds: 1 },
      demo: {
        mode: 'M',
        focalLengthMm: 35,
        aperture: 4,
        iso: 1600,
        shutterSeconds: 8,
        tripod: true,
      },
      goals: [
        set('tripod', true),
        max('shutterSeconds', 10),
        max('nearM', 8),
        min('farM', 440),
        max('iso', 1600),
      ],
    },
    {
      id: 113,
      scene: 'dusk',
      manual: manual.compensation,
      title: l('湖畔委托 · 暮色中的红帆', 'Lakeside assignment · A sail at dusk'),
      task: l(
        '回到第一课的湖畔。把红帆安排在右下交点，保留从 4 米到远山的细节，ISO 不超过 200，暮色比常规曝光暗半档到一档。',
        'Return to the lake. Place the sail near the lower-right third, retain detail from 4 m to the mountains and stay at ISO 200 or below. Aim half to one stop darker than standard.',
      ),
      concept: l(
        '先写下想要的画面，再把它拆成位置、清晰范围和亮度。评分只衡量本次委托中可量化的条件，最后的色彩与情绪由你选择。',
        'Describe the photograph first, then separate position, depth and brightness. The score measures the stated constraints. The final colour and mood remain your choice.',
      ),
      steps: [
        l(
          '回到熟悉的湖面。在 Av 按 MENU → 拍摄 9 → 拍摄信息显示 → 显示网格线选 3×3，给天空留空间，让红帆落在右下交点。',
          'Back at the lake, use Av and MENU → Shooting 9 → Shooting info. disp. → Grid display → 3×3. Leave room for sky with the sail at the lower-right crossing.',
        ),
        l(
          '转变焦环纳入近水，主拨盘收小光圈照顾远山。架稳相机，降低 ISO，再转速控转盘略减曝光保留暮色。',
          'Zoom out for foreground water and stop down with the Main dial to keep the mountains sharp. Mount the camera, lower ISO and use the Quick Control dial for a little negative compensation.',
        ),
        l(
          '保留暮色，拍摄后与第一课并排看。再换一种曝光模式试拍。',
          'Keep the dusk tone. Compare with lesson 1 and try a second exposure mode.',
        ),
      ],
      why: l(
        '示范用 Av、28 mm、f/8、ISO 100、−2/3 EV 和日光白平衡保留晚霞。M 挡固定约 1/25 秒也可达标。请选出更符合你意图的一张。',
        'The example uses Av, 28 mm, f/8, ISO 100, −2/3 EV and Daylight WB. M at about 1/25 sec. also works. Pick the frame that better expresses what you intended.',
      ),
      start: { mode: 'A+', focalLengthMm: 50 },
      demo: {
        mode: 'Av',
        focalLengthMm: 28,
        aperture: 8,
        iso: 100,
        compensation: -2 / 3,
        wb: 'daylight',
        tripod: true,
      },
      goals: [
        place(2 / 3, 2 / 3, 0.075),
        max('nearM', 4),
        min('farM', 440),
        max('iso', 200),
        range('exposure', -1, -0.5),
      ],
    },
  ],
}
