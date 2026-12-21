import type { CameraState } from '../camera'
import { local as l, type Localized } from '../i18n'
import type { StudioLighting } from '../world/lighting'
import { min, range, set } from './guide'
import { standardShot } from './chapters/picture-styles'
import { light } from './chapters/lighting'
import type { Goal, Lesson, LessonShot } from './types'

export interface Experiment {
  before: Partial<CameraState>
  lighting?: Partial<StudioLighting>
  first?: Goal[]
  second?: Goal[]
  a: Localized
  b: Localized
  question: Localized
  choices: [Localized, Localized]
  correct: 0 | 1
  explain: Localized
  detail?: boolean
}

const studio = { mode: 'M', aperture: 4, shutterSeconds: 1 / 125, iso: 200 } as const
const motion = range('focalLengthMm', 145, 165)

export const experiments: Partial<Record<number, Experiment>> = {
  19: {
    before: { mode: 'Av', aperture: 16, focalLengthMm: 70 },
    second: [set('aperture', 2.8)],
    a: l('70 mm，Av、f/16，对准 3 米标尺。', 'At 70 mm, use Av and f/16. Focus on the 3 m scale.'),
    b: l('保持焦点和焦距，用 f/2.8 再拍。', 'Keep focus and focal length. Shoot at f/2.8.'),
    question: l(
      '对焦位置一样，为什么 B 的 11 米刻度更难读？',
      'Focus stayed put. Why is the 11 m scale less legible in B?',
    ),
    choices: [
      l('开大光圈缩小了景深', 'The wider aperture reduced depth of field'),
      l('相机改对焦到了远处', 'Focus moved to the distance'),
    ],
    correct: 0,
    detail: true,
    explain: l(
      '比较 3 米和 11 米两处。主体依旧清楚，远处细节的变化来自景深。',
      'Compare the 3 m and 11 m scales. The subject remains sharp as depth of field changes.',
    ),
  },
  28: {
    before: { mode: 'Tv', shutterSeconds: 1 / 100 },
    first: [motion, min('motion', 1.5)],
    second: [set('shutterSeconds', 1 / 1000)],
    a: l(
      'Tv、约 155 mm、1/100 秒，车厢居中。保留窗框拖影。',
      'Use Tv, about 155 mm and 1/100 s. Centre the cabin and keep the streaks.',
    ),
    b: l(
      '保持机位，在同一位置用 1/1000 秒拍清车厢。',
      'Hold the view. Freeze the cabin at the same spot at 1/1000 s.',
    ),
    question: l(
      'A 的钢索清楚，车窗横向发虚。优先检查什么？',
      'The cable is sharp in A but the window streaks sideways. What is the likely cause?',
    ),
    choices: [
      l('对焦距离太近', 'Focus too close'),
      l('曝光期间车厢移动', 'Cabin movement during exposure'),
    ],
    correct: 1,
    detail: true,
    explain: l(
      '看车窗竖边，再看静止钢索。同样横移速度下，1/1000 秒的拖影约为 1/100 秒的十分之一。',
      'Compare a vertical window edge with the still cable. At equal speeds, the shorter exposure cuts the trail to a tenth.',
    ),
  },
  49: {
    before: { mode: 'Av', aperture: 4, metering: 'evaluative', compensation: 0 },
    second: [set('mode', 'Av'), set('aperture', 4)],
    a: l(
      'Av、f/4、零补偿，脸居中。先用评价测光拍下暗脸。',
      'Centre the face in Av at f/4 with no compensation. Use evaluative metering.',
    ),
    b: l(
      '保持脸居中和零补偿，改用点测光。',
      'Keep the face centred and compensation at zero. Use spot metering.',
    ),
    question: l('为什么 B 的脸亮了？', 'Why did the face brighten in B?'),
    choices: [
      l('测光更多地参考了脸', 'The meter gave the face more weight'),
      l('背景光实际变暗了', 'The background light dimmed'),
    ],
    correct: 0,
    explain: l(
      '亮背景对中央点测光的影响较小。比较快门和面部亮度，再看窗外损失了哪些细节。',
      'A central spot gives the bright background less weight. Compare shutter speeds, the face and lost detail outside.',
    ),
  },
  73: {
    before: { mode: 'P', wb: 'white', focalLengthMm: 55 },
    second: [set('mode', 'P')],
    a: l('P、55 mm，自动白平衡选白色优先。', 'Use P, 55 mm and AWB White priority.'),
    b: l('改用氛围优先，保留杯壁暖色。', 'Use Ambience priority to retain the warm light.'),
    question: l('要让杯子更接近白色，会选哪张？', 'Which cup looks closer to neutral white?'),
    choices: [l('B · 氛围优先', 'B · Ambience priority'), l('A · 白色优先', 'A · White priority')],
    correct: 1,
    explain: l(
      '看白瓷，再看木桌。白色优先尽量校正暖光，氛围优先保留更多现场色。',
      'Look at the porcelain, then the table. White priority corrects more of the warm cast.',
    ),
  },
  77: {
    before: { mode: 'Av', aperture: 5.6, wb: 'auto' },
    first: [range('focalLengthMm', 28, 35)],
    second: [set('mode', 'Av'), set('aperture', 5.6)],
    a: l(
      '约 30 mm，船放低，Av、f/5.6、自动白平衡。',
      'At about 30 mm, place the boat low. Use Av, f/5.6 and AWB.',
    ),
    b: l('保持构图，换日光白平衡。', 'Keep the view and use Daylight WB.'),
    question: l('哪一项直接改变了云边的冷暖？', 'Which change affects warmth along the clouds?'),
    choices: [l('白平衡', 'White balance'), l('对焦距离', 'Focus distance')],
    correct: 0,
    explain: l(
      '日光预设固定了参照白点。看同一段云边颜色，同时比较两张的曝光。',
      'Daylight fixes the reference white. Compare the same cloud edge and both exposures.',
    ),
  },
  102: {
    before: { mode: 'Filter', filter: 'hdrStandard' },
    first: [range('focalLengthMm', 60, 70)],
    a: l('60–70 mm，先用 HDR 标准绘画拍花。', 'Use 60–70 mm and HDR art standard.'),
    b: l('原位改用 HDR 浓艳绘画。', 'Switch to HDR art vivid without moving.'),
    question: l(
      '判断色彩是否过强，优先看哪里？',
      'Where can excessive saturation be easiest to spot?',
    ),
    choices: [
      l('快门读数', 'Shutter speed'),
      l('相近花瓣的色彩边界', 'Colour differences between petals'),
    ],
    correct: 1,
    explain: l(
      '颜色增强时检查相邻的色调能否分开。失去细微色差后，花瓣容易看成一片。',
      'Check neighbouring hues. Petals can merge visually when subtle colour differences disappear.',
    ),
  },
  121: {
    before: { mode: 'Av', aperture: 4, iso: 100, compensation: 0 },
    second: [set('aperture', 4), set('iso', 100)],
    a: l('Av、f/4、ISO 100，零补偿。', 'Av, f/4, ISO 100 and zero compensation.'),
    b: l('使用半档步长，加 1/2 EV。', 'Set half-stop increments and add 1/2 EV.'),
    question: l(
      '固定 ISO 和光圈后，加补偿会怎样？',
      'At fixed ISO and aperture, what does positive compensation do?',
    ),
    choices: [l('延长曝光', 'Lengthens exposure'), l('缩短曝光', 'Shortens exposure')],
    correct: 0,
    explain: l(
      '核对两张的快门时间。Av 通过延长曝光让照片更亮。',
      'Compare shutter times. Av brightens the image by extending exposure.',
    ),
  },
  123: {
    before: { mode: 'M', aperture: 4, shutterSeconds: 1 / 60, iso: 200 },
    a: l('M、1/60 秒、f/4、ISO 200。', 'M, 1/60 s, f/4, ISO 200.'),
    b: l(
      '保持快门光圈，用整档步长升到 ISO 400。',
      'Hold shutter and aperture. Use whole stops and ISO 400.',
    ),
    question: l(
      'ISO 翻倍时，镜头进光量怎样变化？',
      'What happens to the light entering the lens when ISO doubles?',
    ),
    choices: [l('翻倍', 'Doubles'), l('保持不变', 'Stays the same')],
    correct: 1,
    explain: l(
      '快门、光圈和照明不变，记录的亮度提高了一档。对比杯壁阴影。',
      'Light, shutter and aperture are constant. Recorded brightness rises one stop. Compare shadows on the cup.',
    ),
  },
  128: {
    before: {
      mode: 'Av',
      displaySimulation: 'exposureDof',
      aperture: 8,
      compensation: -2 / 3,
      iso: 100,
    },
    first: [range('focalLengthMm', 55, 70)],
    second: [set('aperture', 8), set('compensation', -2 / 3), set('iso', 100)],
    a: l(
      'Av、f/8、ISO 100、−2/3 EV，显示模拟选曝光＋景深。',
      'Av, f/8, ISO 100, −2/3 EV. Simulate exposure and depth of field.',
    ),
    b: l(
      '保持参数，仅改为景深预览期间模拟曝光。',
      'Keep the settings. Simulate exposure only during depth-of-field preview.',
    ),
    question: l('两张照片景深相近，为什么？', 'Why is depth of field similar?'),
    choices: [
      l('只改变了取景显示', 'Only the preview changed'),
      l('镜头自动变焦', 'The lens zoomed automatically'),
    ],
    correct: 0,
    explain: l(
      '显示模拟控制取景屏的表现。最终照片按拍摄光圈、距离、焦距形成景深。',
      'Display simulation affects the preview. Aperture, distance and focal length determine the captured depth of field.',
    ),
  },
  132: {
    before: { mode: 'Tv', shutterSeconds: 1 / 500, iso: 0, hdr: 'off', focalLengthMm: 45 },
    second: [set('mode', 'Tv'), set('shutterSeconds', 1 / 500)],
    a: l(
      'Tv、45 mm、1/500 秒、自动 ISO，关闭 HDR。',
      'Use Tv, 45 mm, 1/500 s and Auto ISO. Turn HDR off.',
    ),
    b: l('保持速度，改用 HDR 动体优先。', 'Keep the speed and choose moving-subject HDR.'),
    question: l(
      '比较这两张时，哪两处最有用？',
      'Which pair of details helps evaluate this change?',
    ),
    choices: [
      l('只看照片尺寸', 'File dimensions alone'),
      l('水珠边缘与暗岩纹理', 'Droplet edges and rock shadows'),
    ],
    correct: 1,
    explain: l(
      '同时检查运动边缘和暗部层次，判断保留反差与阴影的取舍。',
      'Check moving edges alongside shadow detail to judge the balance of contrast and texture.',
    ),
  },
  135: {
    before: { mode: 'Av', aperture: 8, iso: 100, tripod: true, hdr: 'off' },
    second: [set('mode', 'Av'), set('aperture', 8), set('iso', 100)],
    a: l(
      '脚架、Av、f/8、ISO 100，先拍普通照片。',
      'Tripod, Av, f/8, ISO 100. Start with a normal exposure.',
    ),
    b: l(
      '开启 HDR 动态范围优先，范围 ±1 EV，关闭自动对齐。',
      'Set dynamic range HDR to ±1 EV and turn auto alignment off.',
    ),
    question: l(
      '检查合成风险，最值得放大哪里？',
      'Which area is most useful for checking merge artefacts?',
    ),
    choices: [l('移动的车灯', 'Moving headlights'), l('空白天空', 'Blank sky')],
    correct: 0,
    explain: l(
      '楼群是静态参照，车流会在多次曝光间移动。留意光轨是否断裂。',
      'Buildings serve as a stationary reference. Cars move between exposures. Check for broken trails.',
    ),
  },
  139: {
    before: studio,
    lighting: { azimuth: 45 },
    first: [light('azimuth', 40, 50)],
    second: [set('aperture', 4), set('iso', 200), set('shutterSeconds', 1 / 125)],
    a: l(
      'M、1/125 秒、f/4、ISO 200，先拍右前方 45° 的主灯。',
      'M, 1/125 s, f/4, ISO 200. Place the key 45° to camera right.',
    ),
    b: l(
      '主灯移至右侧 90°，仰角 10°，辅灯低 4.5 档。',
      'Move the key to 90° right, 10° elevation. Set fill 4.5 stops below.',
    ),
    question: l('脸部明暗分界如何移动？', 'How does the boundary of light shift?'),
    choices: [
      l('更接近脸的中线', 'Closer to the middle of the face'),
      l('阴影完全消失', 'Shadows disappear entirely'),
    ],
    correct: 0,
    explain: l(
      '从鼻影和较暗一侧的脸颊看光线方向。灯位决定阴影落点，辅灯影响阴影深浅。',
      'Read the nose shadow and far cheek. Key position sets shadow direction. Fill controls its depth.',
    ),
  },
  140: {
    before: studio,
    lighting: { fillStops: 4.5 },
    first: [light('azimuth', 85, 95), light('elevation', 5, 15), light('fillStops', 4.5)],
    a: l(
      '右侧主灯 90°、仰角 10°，辅灯低 4.5 档。',
      'Key 90° right, elevation 10°, fill 4.5 stops below.',
    ),
    b: l('只将辅灯提高到比主灯低 1–1.5 档。', 'Raise only the fill to 1–1.5 stops below the key.'),
    question: l('哪一处最能说明补光的作用？', 'Where is the effect of fill most visible?'),
    choices: [
      l('镜头焦距', 'Lens focal length'),
      l('背光面的眼窝', 'Eye socket on the shadow side'),
    ],
    correct: 1,
    explain: l(
      '固定主光后，辅灯把暗面抬起。对比眼睛附近还能看到多少细节。',
      'With the key fixed, fill lifts the dark side. Compare the detail around the eyes.',
    ),
  },
  142: {
    before: { mode: 'Av', aperture: 4, wb: 'kelvin', kelvin: 5200 },
    lighting: { kelvin: 3200 },
    first: [light('kelvin', 3200)],
    second: [light('kelvin', 3200)],
    a: l(
      '灯光 3200 K，相机白平衡保留 5200 K。',
      'Set the light to 3200 K. Leave camera WB at 5200 K.',
    ),
    b: l('不换灯，让相机白平衡接近 3200 K。', 'Keep the light. Move camera WB close to 3200 K.'),
    question: l(
      '要消除暖色偏，应调哪项？',
      'What can neutralise the warm cast with the same light?',
    ),
    choices: [l('降低相机白平衡 K 值', 'Reduce camera WB Kelvin'), l('提高 ISO', 'Raise ISO')],
    correct: 0,
    explain: l(
      '用白衣作参照。灯光不变，相机的白平衡更接近光源色温时白衣更中性。',
      'Check the shirt. Matching camera WB more closely to the source makes the fabric more neutral.',
    ),
  },
  192: {
    before: { mode: 'Av', aperture: 4, clarity: 0 },
    second: [set('mode', 'Av'), set('aperture', 4)],
    detail: true,
    a: l('Av、f/4、清晰度 0，合焦在冠顶圆珠。', 'Av, f/4, Clarity 0. Focus on the finial.'),
    b: l('保持 f/4，把清晰度设为 +2。', 'Keep f/4. Set Clarity to +2.'),
    question: l('冠缘更分明说明什么？', 'What makes the crown edge more distinct?'),
    choices: [l('景深扩大', 'More depth of field'), l('局部反差增强', 'Stronger local contrast')],
    correct: 1,
    explain: l(
      '清晰度改变边缘附近的反差。看前后虚化棋子，焦面的位置没有因此改变。',
      'Clarity changes contrast near edges. Check the blurred pieces on either side of the same focus plane.',
    ),
  },
  209: {
    before: { mode: 'A+', assistBrightness: 0 },
    a: l(
      'A+、创意辅助亮度 0，拍路桩旁的雪。',
      'Use A+ and Brightness 0 on the snow beside the post.',
    ),
    b: l('用创意辅助将亮度提高两格。', 'Raise Brightness two steps with Creative Assist.'),
    question: l('提亮之后先检查什么？', 'What should you check after brightening?'),
    choices: [l('雪地纹理', 'Texture in the snow'), l('焦点位置', 'Focus point')],
    correct: 0,
    explain: l(
      '让雪接近白色时仍应保留细节。亮部成片纯白就少加一格。',
      'Aim for bright snow with texture. Back off if highlights turn flat white.',
    ),
  },
  211: {
    before: { mode: 'A+', assistContrast: 0, assistBrightness: 0, focalLengthMm: 28 },
    a: l('A+、28 mm，反差和亮度都为 0。', 'Use A+ at 28 mm, Contrast and Brightness both 0.'),
    b: l('亮度不变，将反差减两格。', 'Keep Brightness. Lower Contrast two steps.'),
    question: l('降低反差后，明暗差距怎样变化？', 'What does lower contrast do to the tonal gap?'),
    choices: [l('扩大', 'Widens it'), l('缩小', 'Narrows it')],
    correct: 1,
    explain: l(
      '在拱廊里同时看暗柱和明亮格窗。反差调整会改变两者之间的亮度差。',
      'Compare the dark pillars with the bright window lattice. Contrast affects their separation.',
    ),
  },
  216: {
    before: { mode: 'A+', assistMono: 'blue', assistContrast: 2 },
    a: l(
      'A+、蓝色单色、反差 +2，拍纸鹤。',
      'Photograph the crane in A+ with blue monochrome and Contrast +2.',
    ),
    b: l(
      '在创意辅助按星号键复位，再拍。',
      'Reset Creative Assist with the star button and reshoot.',
    ),
    question: l('纸鹤的红色为什么回来了？', 'Why did the red return?'),
    choices: [
      l('单色已关闭', 'Monochrome was reset'),
      l('改变了测光范围', 'Metering area changed'),
    ],
    correct: 0,
    explain: l(
      '复位会取消单色并恢复反差等项目。查看 A、B 两张的折线和纸面。',
      'Reset clears monochrome and restores contrast. Compare the folds and paper in both frames.',
    ),
  },
  266: {
    before: { mode: 'Av', aperture: 8, iso: 100, isOn: false, tripod: false },
    first: [min('shutterSeconds', 1 / 20)],
    second: [set('isOn', false)],
    detail: true,
    a: l(
      '手持，关闭 IS。Av、f/8、ISO 100，保留这张机震样本。',
      'Handhold with IS off in Av at f/8 and ISO 100. Keep the shaken frame.',
    ),
    b: l(
      '仍然手持，开大光圈、提高 ISO，快门至少 1/60 秒。',
      'Stay handheld. Open the aperture and raise ISO for 1/60 s or faster.',
    ),
    question: l(
      '陶罐和背景一起拖影，优先排查什么？',
      'Both pot and background streak. Check what first?',
    ),
    choices: [l('主体运动', 'Subject movement'), l('手持时的机震', 'Camera shake')],
    correct: 1,
    explain: l(
      '静止物体也朝同一方向拖长是机震线索。比较快门时间和边缘。',
      'Streaks on stationary objects suggest camera shake. Compare edge detail and shutter times.',
    ),
  },
  267: {
    before: {
      mode: 'M',
      aperture: 8,
      iso: 100,
      shutterSeconds: 2,
      tripod: true,
      longExposureNR: 'off',
    },
    second: [set('mode', 'M'), set('aperture', 8), set('iso', 100)],
    a: l(
      '脚架、M、f/8、2 秒、ISO 100，关闭长时间曝光降噪。',
      'Tripod, M, f/8, 2 s, ISO 100. Disable long exposure NR.',
    ),
    b: l('保持曝光参数，打开长时间曝光降噪。', 'Keep the exposure and enable long exposure NR.'),
    question: l('B 的快门关了还要等待，主要原因是？', 'Why wait after the shutter closes in B?'),
    choices: [
      l('相机在处理长曝光噪点', 'Long exposure noise processing'),
      l('曝光还没结束', 'The shutter is still exposing'),
    ],
    correct: 0,
    explain: l(
      '两张的曝光时间相同。降噪处理会延长相机忙碌时间，拍下一张前要给它留时间。',
      'Both exposures last equally long. Allow extra time for noise processing before the next shot.',
    ),
  },
  268: {
    before: { mode: 'M', shutterSeconds: 1 / 250, aperture: 2.8, iso: 400, highIsoNR: 'off' },
    second: [set('mode', 'M'), set('iso', 6400)],
    detail: true,
    a: l(
      'M、1/250 秒、f/2.8、ISO 400，保留暗样本。',
      'Keep a dark sample in M at 1/250 s, f/2.8 and ISO 400.',
    ),
    b: l(
      '保持光圈快门，ISO 6400，高 ISO 降噪选标准。',
      'Keep aperture and shutter. Use ISO 6400 and Standard high ISO NR.',
    ),
    question: l('B 主要因为什么变亮？', 'What mainly brightened B?'),
    choices: [
      l('开启标准降噪', 'Standard noise reduction'),
      l('ISO 提高了四档', 'Four more stops of ISO'),
    ],
    correct: 1,
    explain: l(
      'ISO 400 到 6400 相差四档。降噪影响颗粒和纹理，无法补足原本缺少的亮度。',
      'ISO 400 to 6400 is four stops. Noise reduction affects grain and detail, not exposure.',
    ),
  },
  276: {
    before: { mode: 'Av', aperture: 5.6, compensation: 0 },
    first: [range('focalLengthMm', 38, 42)],
    second: [set('aperture', 5.6)],
    a: l('约 40 mm，Av、f/5.6，零补偿。', 'About 40 mm, Av, f/5.6 and zero compensation.'),
    b: l('保持桥塔位置，补偿约 −2/3 EV。', 'Hold the bridge position. Use about −2/3 EV.'),
    question: l('负补偿更有助于保留什么？', 'What does negative compensation help preserve?'),
    choices: [
      l('云边的亮色层次', 'Bright colour in the clouds'),
      l('桥下暗部亮度', 'Brightness beneath the bridge'),
    ],
    correct: 0,
    explain: l(
      '看右侧云边和横梁下方。保留亮部的代价是暗处更深。',
      'Compare cloud edges and the underside of the beam. Preserving highlights deepens shadows.',
    ),
  },
  277: {
    before: { mode: 'M', aperture: 8, iso: 100, shutterSeconds: 1 / 8, tripod: true },
    first: [range('focalLengthMm', 110, 135)],
    second: [set('aperture', 16)],
    a: l(
      '脚架、约 120 mm，M、f/8、1/8 秒、ISO 100。',
      'Tripod, about 120 mm, M, f/8, 1/8 s and ISO 100.',
    ),
    b: l('ISO 不变，改为 f/16 和 1/2 秒。', 'Hold ISO. Switch to f/16 and 1/2 s.'),
    question: l(
      '曝光相近时，为什么 B 的车灯线更长？',
      'At similar brightness, why are the trails longer in B?',
    ),
    choices: [l('ISO 更高', 'Higher ISO'), l('快门打开时间更长', 'Longer shutter time')],
    correct: 1,
    explain: l(
      '光圈收小两档，时间延长两档，车辆在曝光期间行驶得更远。',
      'Two stops less aperture and two stops more time allow cars to travel farther during the exposure.',
    ),
  },
  280: {
    before: {
      mode: 'M',
      aperture: 2.8,
      shutterSeconds: 30,
      iso: 200,
      tripod: true,
      focalLengthMm: 28,
    },
    detail: true,
    a: l('脚架、28 mm，M、f/2.8、30 秒、ISO 200。', 'Tripod, 28 mm, M, f/2.8, 30 s, ISO 200.'),
    b: l('保持 f/2.8，约 8 秒、ISO 800。', 'Keep f/2.8. Try 8 s and ISO 800.'),
    question: l(
      '石梁清楚但星点拉长，哪项调整更直接？',
      'The arch is sharp but stars streak. Which change helps directly?',
    ),
    choices: [l('缩短曝光时间', 'Use a shorter exposure'), l('只提高 ISO', 'Only raise ISO')],
    correct: 0,
    explain: l(
      '脚架固定了机位。缩短曝光减少星点在画面上的位移，提高 ISO 则帮助维持亮度。',
      'A tripod steadies the camera. Shorter exposures reduce star movement in the frame. Higher ISO helps retain brightness.',
    ),
  },
  281: {
    // User Def. 1
    before: standardShot(4, 70),
    a: l(
      'Av、70 mm、f/4、日光白平衡，先用标准拍人像。',
      'Av, 70 mm, f/4 and Daylight WB. Shoot a Standard portrait.',
    ),
    b: l(
      '保持光线和构图，改用用户定义 1 · Portra 400 UC。',
      'Keep the light and framing. Use User Def. 1 · Portra 400 UC.',
    ),
    question: l(
      '比较两种风格时为什么固定白平衡？',
      'Why lock white balance when comparing styles?',
    ),
    choices: [
      l('减少光源校正带来的色彩变化', 'To isolate changes from WB correction'),
      l('缩小景深', 'To reduce depth of field'),
    ],
    correct: 0,
    explain: l(
      '比较脸颊、衣物和背景。固定白平衡后，能更容易判断红黄与背景色的相对变化。',
      'Compare cheeks, clothes and background. A fixed WB makes the relative red, yellow and background changes easier to see.',
    ),
  },
  282: {
    before: standardShot(5.6, 40),
    a: l(
      'Av、40 mm、f/5.6、日光白平衡，标准风格拍湖景。',
      'Av, 40 mm, f/5.6 and Daylight WB. Use Standard for the lake.',
    ),
    b: l('保持构图，改用用户定义 2 · Velvia。', 'Keep framing. Use User Def. 2 · Velvia.'),
    question: l(
      '判断这款风格是否合适，应该比较什么？',
      'What helps you decide whether this style suits the scene?',
    ),
    choices: [
      l('只看快门有没有变', 'Shutter speed alone'),
      l('帆、树林和湖面的颜色层次', 'Colour separation in the sail, trees and lake'),
    ],
    correct: 1,
    explain: l(
      '观察红帆与绿色山坡，再看水面。不同颜色分别调整，艳丽程度和层次要一起看。',
      'Check the red sail against green slopes and water. Different hues shift separately. Compare detail along with intensity.',
    ),
  },
  283: {
    before: standardShot(4, 70),
    a: l(
      'Av、70 mm、f/4、日光白平衡，标准风格拍棋子。',
      'Av, 70 mm, f/4, Daylight WB. Use Standard on the chess pieces.',
    ),
    b: l('保持构图，改用用户定义 3 · HP5。', 'Keep framing. Use User Def. 3 · HP5.'),
    question: l(
      '拿掉颜色后，主体和背景靠什么分开？',
      'Without colour, what separates subject and background?',
    ),
    choices: [l('明暗和轮廓', 'Tones and edges'), l('色相差异', 'Differences in hue')],
    correct: 0,
    explain: l(
      '看白后冠顶与暗棋边缘。颜色不同的物体转为黑白后有可能具有相似的灰度。',
      'Inspect the white crown against dark pieces. Different hues may turn into very similar shades of grey.',
    ),
  },
}

function controlGoals(settings: Partial<CameraState>): Goal[] {
  return Object.entries(settings).map(([field, value]) =>
    field === 'focalLengthMm'
      ? range(field, Number(value), Number(value))
      : ({ type: 'control', field, value } as Goal),
  )
}

/** A is a reference, even when underexposure, shake or motion is intentional.
 * Keep its checks separate from the graded deliverable and from the canonical examples. */
export function stageLesson(lesson: Lesson, reference?: LessonShot): Lesson {
  const experiment = experiments[lesson.id]
  if (!experiment) return lesson
  if (reference) {
    const { pose, portrait, area, settings } = reference
    return {
      ...lesson,
      task: experiment.b,
      goals: [
        { type: 'sameView', pose, portrait, area, mm: settings.focalLengthMm },
        ...(experiment.second ?? []),
        ...lesson.goals,
      ],
    }
  }
  const goals: Goal[] = [
    ...controlGoals(experiment.before),
    ...(experiment.first ?? []),
    ...lesson.goals.filter((goal) => goal.type === 'place'),
    ...(lesson.id === 266 ? [range('focusError', 0, 0.1)] : [{ type: 'sharp' } as const]),
  ]
  const demo = { ...lesson.demo, ...experiment.before }
  const lights = experiment.lighting
  return {
    ...lesson,
    task: experiment.a,
    demo,
    goals,
    ...(lights && { demoLighting: { ...lesson.demoLighting, ...lights } }),
  }
}
