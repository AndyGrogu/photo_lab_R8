import { local as l } from '../../i18n'
import { manual, max, min, place, range, set } from '../guide'
import type { Unit } from '../types'

export const colour: Unit = {
  id: 9,
  title: l('白平衡与照片风格', 'White balance and Picture Style'),
  description: l(
    '先辨光源，再决定要校正多少色偏。用颜色、明暗和纹理组织画面。',
    'Read the light, choose how much colour to retain and shape the image with tone and texture.',
  ),
  lessons: [
    {
      id: 73,
      scene: 'food',
      manual: manual.wb,
      title: l('让咖啡馆保留暖意', 'Keep the café warm'),
      task: l(
        '选择自动白平衡的氛围优先，在 50–60 mm 拍一张带暖意的咖啡。',
        'Choose Auto white balance with ambience priority. Make a warm café picture at 50–60 mm.',
      ),
      concept: l(
        '白平衡决定相机怎样理解白色。钨丝灯或类似暖光下，自动白平衡的氛围优先会留下少量暖色。',
        'White balance determines what the camera treats as white. Under tungsten or similar warm light, ambience priority can retain some of the warmth.',
      ),
      steps: [
        l(
          '在 P、55 mm 先拍一张白色优先的咖啡，留意浅色奶泡和瓷杯受灯光影响的程度。',
          'In P at 55 mm take a reference shot at White priority. Notice the light on the pale foam and porcelain.',
        ),
        l(
          '按机背左上 MENU，主拨盘到拍摄 4。第 1 项「白平衡」按 Q/SET。选最左边 AWB，按星号下方的对焦点选择键，十字键选氛围优先并确认。',
          'Press MENU at top left. Turn Main to Shoot 4. Open White balance on row 1 with Q/SET. Choose AWB on the left. Press AF point selection below the star and confirm Ambience priority.',
        ),
        l(
          '保持 50–60 mm 拍摄，记住奶泡与杯壁的颜色。',
          'Shoot at 50–60 mm. Note the colour of the foam and cup.',
        ),
      ],
      why: l(
        '这杯咖啡的暖调能让人感到室内灯光的存在。下一课只改白平衡，看相同场景如何变化。',
        'A little warmth conveys the indoor lighting. In the next lesson change only white balance to see its effect.',
      ),
      start: { mode: 'P', wb: 'white' },
      demo: { mode: 'P', wb: 'auto' },
      goals: [set('wb', 'auto'), range('focalLengthMm', 50, 60)],
    },
    {
      id: 74,
      scene: 'food',
      manual: manual.wb,
      title: l('同一杯咖啡做商品照', 'Make the same drink a product shot'),
      task: l(
        '把自动白平衡改成白色优先，减少暖色偏移，保留上一课的取景。',
        'Switch Auto WB to white priority. Reduce the warm cast and keep the previous framing.',
      ),
      concept: l(
        '白色优先会尽量减小暖光引起的偏色。不同类型的灯混在一起时，白平衡无法让每一处同时恢复中性。',
        'White priority aims to reduce a warm cast. Under mixed lighting one setting cannot neutralize every part of the frame.',
      ),
      steps: [
        l(
          '沿用 P 和 55 mm，把杯沿与画框的距离调回上一张，先让瓷杯在两次取景里一样大。',
          'Stay in P at 55 mm. Match the space around the rim so the cup fills the same amount of the frame as before.',
        ),
        l(
          '按机背 MENU 进拍摄 4 的白平衡。选自动白平衡后按星号下方的对焦点选择键，改为白色优先，按 Q/SET 确认。',
          'Press rear MENU and open White balance on Shooting 4. Select AWB, press AF point selection below the star, choose White priority and confirm with Q/SET.',
        ),
        l(
          '再拍咖啡，比较同一区域的白色和木桌暖色。',
          'Photograph the coffee again. Compare the same whites and the warm tabletop.',
        ),
      ],
      why: l(
        '维持机位和曝光有助于看清颜色变化。菜单产品照通常更重视食物和器皿颜色的一致性。',
        'Holding perspective and exposure steady makes the colour change easier to judge. Menu pictures often need consistent food and tableware colours.',
      ),
      start: { mode: 'P', wb: 'auto' },
      demo: { mode: 'P', wb: 'white' },
      goals: [set('wb', 'white'), range('focalLengthMm', 50, 60), range('distance', 0.6, 0.7)],
    },
    {
      id: 75,
      scene: 'dim-interior-evening',
      manual: manual.wb,
      title: l('纠正灯下橙黄色偏', 'Tame orange lamp light'),
      task: l(
        '把日光白平衡改为钨丝灯，避免罐体白色部分发橙。',
        'Change Daylight WB to Tungsten to reduce orange on the pale part of the vase.',
      ),
      concept: l(
        '选白平衡预设就是告诉相机当前光源类型。日光预设约 5200 K，钨丝灯约 3200 K，在灯泡下切换会产生明显变化。',
        'A preset tells the camera what illuminates the scene. Daylight is about 5200 K and Tungsten about 3200 K. Under a lamp the difference is easy to see.',
      ),
      steps: [
        l(
          '保持 P 且白平衡用日光。让受灯照亮的陶罐与墙面同时入画，选一处浅色釉面作比较。',
          'Start in P at Daylight white balance. Frame the lit vase and wall together and pick a pale patch of glaze as a reference.',
        ),
        l(
          '按快门旁 M-Fn 到第一组「白平衡／测光模式」。食指转主拨盘，选灯泡图标的钨丝灯。',
          'Press M-Fn beside the shutter for the first pair, White balance and Metering mode. Turn the Main dial with your index finger to the bulb symbol for Tungsten.',
        ),
        l(
          '把焦点放到陶罐，拍摄后检查偏色是否减轻。',
          'Focus on the vase. Shoot and check whether the cast is reduced.',
        ),
      ],
      why: l(
        '本场景为约 3000 K 的暖光，3200 K 预设很接近。需要更细地调整时可以使用 K 值。',
        'The simulated lamp is about 3000 K. Tungsten at 3200 K is close. Use a Kelvin setting for finer adjustments.',
      ),
      start: { mode: 'P', wb: 'daylight' },
      demo: { mode: 'P', wb: 'tungsten' },
      goals: [set('wb', 'tungsten'), place(0.5, 0.5, 0.15)],
    },
    {
      id: 76,
      scene: 'dim-interior-evening',
      manual: manual.wb,
      title: l('自己输入开尔文数值', 'Dial in a Kelvin value'),
      task: l(
        '用 K 把灯光场景调到接近中性的 2900–3100 K，照片风格设为中性。',
        'Set 2900–3100 K for a near-neutral lamp scene and choose Neutral Picture Style.',
      ),
      concept: l(
        'R8 的色温可约从 2500 K 调到 10000 K，每步 100 K。同一光源下，提高相机的设定值会让成片偏暖，降低则偏冷。',
        'The R8 offers roughly 2500–10000 K in 100 K steps. Under fixed light a higher camera setting warms the picture and a lower setting cools it.',
      ),
      steps: [
        l(
          '按 MENU → 红色拍摄 4。第 5 项照片风格选中性，减少额外反差。第 1 项白平衡选色温 K。',
          'Press MENU and open red Shooting 4. At row 5 set Picture Style to Neutral for less contrast. At row 1 set White balance to Color temperature, K.',
        ),
        l(
          '在色温项上用食指转主拨盘。从 4000 K 开始，每次降低 100 K，观察墙面和釉面怎样从橙黄转向中性。',
          'With K selected, use the Main dial under your index finger. Start at 4000 K, reduce by 100 K at a time and watch the wall and glaze move from orange towards neutral.',
        ),
        l(
          '在约 3000 K 拍下所见，检查阴影是否过蓝。',
          'Shoot near 3000 K. Check that shadows have not turned too blue.',
        ),
      ],
      why: l(
        '和光源接近的 K 值让画面较中性。真实混合光中还可能有绿或洋红偏色，单独调 K 解决不了所有颜色问题。',
        'Matching the illuminant gives a near-neutral result. Real mixed light can also introduce green or magenta casts that Kelvin alone cannot remove.',
      ),
      start: { mode: 'P', wb: 'kelvin', kelvin: 4000 },
      demo: { mode: 'P', wb: 'kelvin', kelvin: 3000, style: 'neutral' },
      goals: [set('wb', 'kelvin'), range('kelvin', 2900, 3100), set('style', 'neutral')],
    },
    {
      id: 77,
      scene: 'dusk',
      manual: manual.wb,
      title: l('日落不必校成白昼', 'Let sunset stay warm'),
      task: l(
        '固定日光白平衡，用 28–35 mm 让船偏下，给日落天空留位置。',
        'Fix daylight WB and use 28–35 mm. Keep the boat low to leave space for the sunset sky.',
      ),
      concept: l(
        '日落的偏暖本身就是题材。固定日光预设能在连续拍摄中保留光线逐渐变化的感觉。',
        'Warm light can be the subject. A fixed daylight setting preserves changes in illumination across a sunset sequence.',
      ),
      steps: [
        l(
          'Av、f/5.6，先退到约 30 mm，把船放在下三分线上。用自动白平衡拍 A，找一块云边作参照。',
          'In Av, use f/5.6 and about 30 mm. Place the boat near the lower third. Shoot A at Auto WB and pick a cloud edge.',
        ),
        l(
          '按机顶 M-Fn 调出白平衡，主拨盘转到太阳图标的日光。保持焦距和构图不变。',
          'Press M-Fn on top to reach White balance. Turn the Main dial to Daylight, marked by a sun. Keep the same framing and focal length.',
        ),
        l(
          '在原位拍 B，对照同一片云边，观察天空的暖色。',
          'Shoot B without moving. Compare the same cloud edge and the warmth of the sky.',
        ),
      ],
      why: l(
        '相机按约 5200 K 解读约 4100 K 的光，红橙色会更明显。拍组照时保持这个设置有助于颜色连贯。',
        'Reading roughly 4100 K light with a 5200 K setting emphasises orange and red. Keeping it fixed supports continuity across a series.',
      ),
      start: { mode: 'Av', aperture: 5.6, wb: 'auto' },
      demo: { mode: 'Av', aperture: 5.6, wb: 'daylight', focalLengthMm: 30 },
      goals: [set('wb', 'daylight'), range('focalLengthMm', 28, 35), place(0.5, 2 / 3, 0.09)],
    },
    {
      id: 78,
      scene: 'flower',
      manual: manual.style,
      title: l('日光下记录花色', 'Record flower colour in daylight'),
      task: l(
        '在 5200 K 日光下选可靠设置风格和日光白平衡，保住花蕊细节。',
        'Choose Faithful and Daylight WB under 5200 K light. Retain detail around the flower centre.',
      ),
      concept: l(
        '佳能的可靠设置以约 5200 K 日光下的被摄体颜色为参考，反差较低。白平衡处理光源偏色，照片风格还会改变反差与饱和度。',
        'Canon’s Faithful style uses subject colour under roughly 5200 K daylight as a reference and gives lower contrast. WB addresses lighting colour. Picture Style also affects contrast and saturation.',
      ),
      steps: [
        l(
          '在 Av 用食指转主拨盘到 f/8。先对准花蕊，收一点光圈让相邻花瓣也保留纹理。',
          'In Av turn the Main dial to f/8. Focus on the centre, using the smaller aperture to hold texture on adjacent petals.',
        ),
        l(
          '按机背 MENU 到拍摄 4，把白平衡设为日光，照片风格从风光改为可靠设置，避免过度强调周围绿叶。',
          'Use rear MENU → Shooting 4. Set White balance to Daylight and switch Picture Style from Landscape to Faithful to avoid emphasising the green leaves.',
        ),
        l(
          '拍下花蕊，观察亮色花瓣的层次。',
          'Shoot the flower centre and inspect tonal steps in bright petals.',
        ),
      ],
      why: l(
        '受控光线适合观察风格差异。模拟器便于练习选择，实物色彩校准仍需在现场使用标准色卡。',
        'Controlled lighting makes style differences easier to see. Practise the choice here and use a physical colour target for actual calibration.',
      ),
      start: { mode: 'Av', aperture: 2.8, wb: 'auto', style: 'landscape' },
      demo: { mode: 'Av', aperture: 8, wb: 'daylight', style: 'faithful' },
      goals: [set('wb', 'daylight'), set('style', 'faithful'), range('aperture', 7.1, 11)],
    },
    {
      id: 79,
      scene: 'portrait',
      manual: manual.style,
      title: l('人像风格控制肤色', 'Use Portrait style for skin'),
      task: l(
        '从风光风格切换到人像，使用自动白平衡，保留柔和背景。',
        'Switch from Landscape to Portrait with Auto WB and retain a soft background.',
      ),
      concept: l(
        '风光倾向于突出蓝和绿，人像更注重肤色的平顺。两者都会改变呈现方式，但无法挽救已经失焦的眼睛。',
        'Landscape emphasises blues and greens. Portrait favours smoother skin tones. Changing the rendering cannot recover an out-of-focus eye.',
      ),
      steps: [
        l(
          '在 Av 拉至 70 mm，主拨盘把光圈从 f/11 开至 f/4，先把人物和身后枝叶分开。',
          'In Av zoom to 70 mm and use the Main dial to open from f/11 to f/4, separating the face from the leaves.',
        ),
        l(
          '按 MENU → 拍摄 4，将白平衡改成自动的氛围优先。同页照片风格选人像，按 Q/SET 确认。',
          'Open MENU → Shooting 4. Set White balance to Auto with Ambience priority. On the same page choose Portrait under Picture Style and press Q/SET.',
        ),
        l(
          '对近眼合焦，观察面部与身后绿色之间的平衡。',
          'Focus on the near eye and compare the face with the greens behind.',
        ),
      ],
      why: l(
        '镜头与光圈控制背景清晰度，照片风格控制颜色表达。分开考虑，拍摄时就不容易调错项目。',
        'The lens and aperture control background definition. Picture Style controls presentation. Solving these separately keeps the adjustments purposeful.',
      ),
      start: { mode: 'Av', aperture: 11, style: 'landscape', wb: 'cloudy' },
      demo: { mode: 'Av', aperture: 4, style: 'portrait', wb: 'auto' },
      goals: [set('style', 'portrait'), set('wb', 'auto'), min('background', 10)],
    },
    {
      id: 80,
      scene: 'street',
      manual: manual.style,
      title: l('拿掉色彩再看明暗', 'Look at tone without colour'),
      task: l(
        '用单色照片风格和 35–50 mm 拍街角，把人物放在左三分线。',
        'Use Monochrome Picture Style at 35–50 mm and place the walker on the left third.',
      ),
      concept: l(
        '相近亮度的不同颜色转成黑白后可能连在一起。只保存单色 JPEG 或 HEIF 时，无法从该文件恢复原来的颜色。',
        'Different colours of similar brightness can merge in monochrome. A monochrome JPEG or HEIF alone cannot restore the original colour.',
      ),
      steps: [
        l(
          '模式转盘选 P。按快门旁 M-Fn 至「照片风格／自动对焦区域」组，食指转主拨盘选单色。',
          'Turn the mode dial to P. Press M-Fn beside the shutter for Picture Style and AF area. Use the Main dial under your index finger to choose Monochrome.',
        ),
        l(
          '半按返回，变焦到约 40 mm。让人物靠左，找一块亮度和衣服差别较大的墙面作背景。',
          'Half-press to return and zoom to about 40 mm. Place the pedestrian towards the left against a patch of wall that contrasts with the clothing.',
        ),
        l(
          '拍后检查轮廓能否从街景中分离出来。',
          'Review the outline and see whether it separates from the street.',
        ),
      ],
      why: l(
        '先去掉色彩，可以把注意力放在亮度节奏上。若衣服与背景并在一起，实拍时可换机位等候不同的衬底。',
        'Removing colour directs attention to tonal rhythm. If clothing merges with the background, change position or wait for another backdrop.',
      ),
      start: { mode: 'P', style: 'standard' },
      demo: { mode: 'P', style: 'monochrome', focalLengthMm: 40 },
      goals: [set('style', 'monochrome'), range('focalLengthMm', 35, 50), place(1 / 3, 0.5, 0.1)],
    },
    {
      id: 81,
      scene: 'depth-row-overcast',
      manual: manual.style,
      title: l('纹理先靠合焦', 'Real detail starts at focus'),
      task: l(
        '用精致细节风格、阴天白平衡和较低 ISO，清楚记录中央刻度。',
        'Photograph the central scale with Fine Detail, Cloudy WB and low ISO.',
      ),
      concept: l(
        '精致细节适合观察细线和纹理。锐化能增强边缘反差，却不能补回对错位置或抖动丢掉的信息。',
        'Fine Detail suits thin lines and texture. Sharpening increases edge contrast but cannot recover information lost to missed focus or shake.',
      ),
      steps: [
        l(
          '在 Av 用主拨盘设 f/5.6。按 M-Fn 找 ISO，速控转盘从 1600 降到 100，半按检查快门有没有慢过手持能力。',
          'In Av set f/5.6 with the Main dial. Press M-Fn for ISO and turn the Quick Control dial from 1600 to 100. Half-press to check whether you can hold that speed steadily.',
        ),
        l(
          '进 MENU → 拍摄 4，白平衡选阴天，照片风格选精致细节。对比时保留相同的取景倍率。',
          'Open MENU → Shooting 4. Choose Cloudy white balance and Fine Detail Picture Style. Keep the same magnification for comparisons.',
        ),
        l(
          '稳住机位，对 3 米刻度合焦拍摄，检查细线。',
          'Steady the camera, focus on the 3 m markings and inspect the lines.',
        ),
      ],
      why: l(
        '用低 ISO 降低噪点影响，再利用防抖保持刻度清楚。若图像仍软，应先检查对焦距离和机震。',
        'Low ISO keeps noise down and stabilization helps the lines stay clear. If they still look soft, check focus distance and shake first.',
      ),
      start: { mode: 'Av', aperture: 5.6, iso: 1600 },
      demo: { mode: 'Av', aperture: 5.6, iso: 100, wb: 'cloudy', style: 'fineDetail' },
      goals: [set('style', 'fineDetail'), set('wb', 'cloudy'), max('iso', 200)],
    },
  ],
}
