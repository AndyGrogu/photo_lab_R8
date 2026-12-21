import { local as l } from '../../i18n'
import { manual, min, place, range, set } from '../guide'
import type { Unit } from '../types'

export const creativeAssist: Unit = {
  id: 24,
  title: l('A+ 创意辅助 · 从观察到配色', 'A+ Creative Assist · From light to colour'),
  description: l(
    '让 R8 管曝光，自己决定哪些细节值得保留。用主拨盘和 Q/SET 逐项比较八种效果，最后把一组设置存成 USER，再学会复位。',
    'Let the R8 meter the scene and decide which details matter to you. Explore eight effects with Main and Q/SET, save a USER preset and practise starting fresh.',
  ),
  lessons: [
    {
      id: 209,
      scene: 'snow-field',
      manual: manual.auto,
      title: l('让路桩旁的雪重新变白', 'Bring the white back to the snow'),
      task: l(
        '留在绿色 A+，亲手用主拨盘和 Q/SET 把「亮度」从 0 调至 +2。拍下路桩旁的雪，让雪面和浅灰色投影仍能分开。',
        'Stay in green A+. Use Main and Q/SET to raise Brightness from 0 to +2. Photograph the snow beside the posts and keep the pale shadows distinct.',
      ),
      concept: l(
        'A+ 取景时，Q/SET 可直接打开创意辅助。先选要改变的效果，再调它的数值。两层都用食指转主拨盘、拇指按 Q/SET。相机仍会自己搭配光圈、快门和 ISO。',
        'In A+ live view, Q/SET opens Creative Assist. First choose an effect, then its value. At both levels your index finger turns Main and your thumb presses Q/SET. The camera still chooses aperture, speed and ISO.',
      ),
      steps: [
        l(
          '左肩拨静止图像，右肩转 A+。若显示模式指南，按十字键中央 Q/SET 确认。先拍一张，记住雪和灰影的差别。',
          'Select stills on the left shoulder and A+ on the right. If the mode guide appears, confirm with Q/SET in the centre of the cross keys. Shoot a reference and compare snow with shadow.',
        ),
        l(
          '回到取景再按 Q/SET，首次出现说明时选确定。转快门后方的主拨盘到下排第 3 项「亮度」，按 Q/SET。转主拨盘经过 +1 到 +2，再按 Q/SET。',
          'From live view press Q/SET. Accept the introductory message if shown. Turn Main behind the shutter to Brightness, third from the left. Press Q/SET. Turn Main past +1 to +2 and press Q/SET again.',
        ),
        l(
          '确认数值会回到效果列表。按机背左上 MENU 退出。对准同一块雪，半按后全按。回放两张，比较路桩下的灰影有没有消失。',
          'Confirming returns to the effect list. Press MENU at the upper left of the back to exit. Aim at the same patch, half-press and shoot. In playback check whether the shadows under the posts survived.',
        ),
      ],
      why: l(
        '这片雪的目标亮度比测光位置高约两档，+2 正好把灰雪提亮。阴天、树木占比和雪的反光都会改变现场读数。若雪和影子连成一片，就回退一格。',
        'This snow needs about two stops above the meter reading, so +2 lifts it out of grey. Cloud, tree cover and reflected light change the reading outdoors. Back off a step if snow and shadows merge.',
      ),
      start: { mode: 'A+', assistBrightness: 0 },
      demo: { mode: 'A+', assistBrightness: 2 },
      goals: [
        set('mode', 'A+'),
        { type: 'operation', action: 'assistEdit' },
        set('assistBrightness', 2),
      ],
    },
    {
      id: 210,
      scene: 'portrait',
      manual: manual.auto,
      title: l('借灯串看懂背景模糊', 'Read background blur in the string lights'),
      task: l(
        '在 A+ 用 RF 28–70 的长焦端，把「背景模糊」设为 1。让近眼合焦，身后的灯点散开，脸部轮廓与树叶分离。',
        'In A+ use the long end of the RF 28–70 and set Background blur to 1. Focus on the near eye so the lights spread out and the face separates from the leaves.',
      ),
      concept: l(
        '这条刻度越低，背景越模糊。选「自动」时相机会参考亮度。较慢的镜头可能缺少某些刻度。使用闪光灯拍摄时不能调整背景模糊。',
        'Lower values soften the background. Auto responds to the light. A lens with a smaller maximum aperture may not offer every position. Background blur is unavailable in flash photography.',
      ),
      steps: [
        l(
          '使用环境光。左手转变焦环到 70 mm，站在距人物约 2.5 米处。先看近眼后方两颗相邻的灯。',
          'Use available light. Turn the zoom ring to 70 mm and stand about 2.5 m from the subject. Pick two neighbouring lights behind the near eye.',
        ),
        l(
          '取景时按 Q/SET。主拨盘选「背景模糊」，按 Q/SET。比较高数值与低数值下灯点的大小，最后停在 1。按 Q/SET 确认，按 MENU 退出。',
          'Press Q/SET in live view. Turn Main to Background blur and press Q/SET. Compare the lights at high and low values. Finish at 1, confirm with Q/SET and exit with MENU.',
        ),
        l(
          '轻触靠近镜头的眼睛。半按确认小框在眼睛上再全按。放大检查睫毛，再缩小看灯点有没有与头发边缘重叠。',
          'Tap the nearer eye. Half-press to check the small frame on it and shoot. Magnify the lashes, then zoom out to see whether a light overlaps the hairline.',
        ),
      ],
      why: l(
        '70 mm 端仍可开到 f/2.8。人物与灯串之间有几米距离，离焦的亮点很容易看出变化。训练中最低档示范用最大光圈，真机的实际参数要在回放里核对。',
        'The lens still opens to f/2.8 at 70 mm. Several metres between the sitter and the lights make defocus easy to see. The lowest training setting uses full aperture. Check the actual exposure in camera playback.',
      ),
      start: { mode: 'A+', focalLengthMm: 45, assistBlur: 0 },
      demo: { mode: 'A+', focalLengthMm: 70, assistBlur: 1 },
      goals: [
        set('mode', 'A+'),
        range('focalLengthMm', 65, 70),
        set('assistBlur', 1),
        min('background', 15),
      ],
    },
    {
      id: 211,
      scene: 'arcade',
      manual: manual.auto,
      title: l('给拱廊暗部留点层次', 'Keep detail in the shaded arcade'),
      task: l(
        '在 28–32 mm 居中拍喷泉。保持亮度为 0，只把反差降到 −2，比较左侧阴影里的格窗和右侧向阳的柱脚。',
        'Centre the fountain at 28–32 mm. Leave Brightness at 0 and reduce Contrast to −2. Compare the shaded lattice on the left with the sunlit column bases on the right.',
      ),
      concept: l(
        '亮度会带动画面整体变亮或变暗。反差改变亮调与暗调之间的差距。把反差往低调，暗纹可能更容易分辨，但原本已经过曝的细节无法靠它恢复。',
        'Brightness shifts the overall image. Contrast changes the gap between light and dark tones. Reducing it can reveal shadow patterns, but cannot restore detail lost to clipping.',
      ),
      steps: [
        l(
          '机顶选 A+，左手把变焦环转到 28 mm。对准远拱中心，让喷泉顶饰和水中的倒影上下对齐。先拍一张。',
          'Select A+ and zoom to 28 mm. Aim down the centre of the far arch so the fountain ornament lines up with its reflection. Make a reference frame.',
        ),
        l(
          '按 Q/SET，主拨盘从亮度再往后一项选「反差」。按 Q/SET，先试 +2 看格窗怎样变黑，再调至 −2。按 Q/SET 确认，MENU 退出。',
          'Press Q/SET. Turn Main one item past Brightness to Contrast. Press Q/SET and try +2 to see the lattice darken. Change to −2. Confirm with Q/SET and press MENU to exit.',
        ),
        l(
          '半按对准中央的铜饰再拍。按蓝色回放键，来回比较柱脚、格窗和倒影。亮部若仍是一片白，下一轮单独降低亮度。',
          'Half-press on the bronze ornament in the centre and shoot again. Press the blue playback button to compare the column bases, lattice and reflection. If highlights stay blank, lower Brightness on a separate pass.',
        ),
      ],
      why: l(
        '广角把阳光和檐下阴影同时收进画面。−2 温和地缩小明暗差，还能看出水面和石面质感。改到最低档时若铜饰显得扁平，就往回加一格。',
        'The wide view includes both sunlight and deep shade. At −2 the gap narrows while water and stone still look distinct. If the bronze looks flat at the minimum, come back one step.',
      ),
      start: { mode: 'A+', focalLengthMm: 40 },
      demo: { mode: 'A+', focalLengthMm: 28, assistContrast: -2, assistBrightness: 0 },
      goals: [
        set('mode', 'A+'),
        range('focalLengthMm', 28, 32),
        set('assistContrast', -2),
        set('assistBrightness', 0),
        place(0.5, 0.48, 0.065),
      ],
    },
    {
      id: 212,
      scene: 'pagoda',
      manual: manual.auto,
      title: l('让朱红与橙黄各有颜色', 'Keep vermilion distinct from autumn gold'),
      task: l(
        '用 42–48 mm 收下塔尖和两侧枫叶。把入口匾额放在下三分线附近，给饱和度加一格，仍要看得出红柱与橙叶的差别。',
        'Include the spire and both trees at 42–48 mm. Place the entrance plaque near the lower third. Add one step of Saturation and keep red pillars distinct from orange leaves.',
      ),
      concept: l(
        '饱和度会同时影响多种颜色。枫叶变鲜艳时，红柱和蓝天也在变。先拿两块相近的颜色做对照，判断继续加色会不会让细小的色差消失。',
        'Saturation affects many colours at once. As the leaves intensify, the pillars and blue sky change too. Compare two neighbouring hues to judge when extra colour starts to hide subtle differences.',
      ),
      steps: [
        l(
          '在 A+ 转变焦环到约 45 mm。抬高镜头，让正门匾额落在从左约 55%、从上约 65% 的位置。留意塔尖上方的天空。',
          'In A+ zoom to about 45 mm. Tilt up until the entrance plaque sits about 55% across and 65% down. Leave sky above the spire.',
        ),
        l(
          '按 Q/SET，主拨盘选「饱和度」，再按 Q/SET。比较 0、+3 和 +1，停在 +1。若该项不可用，先把「单色」关闭。',
          'Press Q/SET. Select Saturation with Main and press Q/SET again. Compare 0, +3 and +1. Settle on +1. If unavailable, first turn Monochrome off.',
        ),
        l(
          '按 Q/SET 确认后用 MENU 退出。对准匾额半按并拍摄。回放时先看屋檐下的红柱，再看前景落叶有没有糊成一块颜色。',
          'Confirm with Q/SET and exit with MENU. Half-press on the plaque and shoot. In playback inspect the red pillars under the eaves, then check the fallen leaves for patches of uniform colour.',
        ),
      ],
      why: l(
        'A+ 已经会根据场景处理色彩。加一格能稍微加强秋意，又给相近的红、橙、黄留下区别。画面偏暖时，先判断是色调偏黄，还是颜色太浓。',
        'A+ already adjusts colour for the scene. One extra step can strengthen the autumn feel while keeping red, orange and yellow apart. If the scene looks too warm, check for a yellow cast before reducing saturation.',
      ),
      start: { mode: 'A+', focalLengthMm: 50 },
      demo: { mode: 'A+', focalLengthMm: 45, assistSaturation: 1 },
      goals: [
        set('mode', 'A+'),
        range('focalLengthMm', 42, 48),
        set('assistSaturation', 1),
        place(0.55, 0.65, 0.085),
      ],
    },
    {
      id: 213,
      scene: 'tea',
      manual: manual.auto,
      title: l('用白杯分清两条色调轴', 'Learn both tint axes with a white cup'),
      task: l(
        '以白杯沿为参照，消去起始画面的黄绿色。先把色调 1 调至 B1，再把色调 2 调至 M1，拍出稍凉的瓷白和仍然温暖的茶汤。',
        'Use the white rim to judge the starting yellow-green cast. Set Color tone 1 to B1 and Color tone 2 to M1. Aim for slightly cool porcelain and warm tea.',
      ),
      concept: l(
        '色调 1 在琥珀色 A 与蓝色 B 之间移动，色调 2 在绿色 G 与洋红色 M 之间移动。每次只动一条轴。茶水和青釉本身有颜色，选白瓷更容易看出偏色。',
        'Color tone 1 runs from amber (A) to blue (B). Color tone 2 runs from green (G) to magenta (M). Change one axis at a time. White porcelain reveals a cast more readily than amber tea or blue-green glaze.',
      ),
      steps: [
        l(
          '在 A+ 以约 50 mm 拍下起始画面。先看杯沿背光一侧，再看白盘，避开反光最亮的点。练习起点为 A2、G2。',
          'In A+ take a reference at about 50 mm. Inspect the shaded rim and then the white plate, away from bright reflections. The exercise starts at A2 and G2.',
        ),
        l(
          '按 Q/SET，主拨盘选「色调 1」，按 Q/SET。转过 0 到蓝色 B1，观察黄调减弱。按 Q/SET 回到列表，再选「色调 2」。',
          'Press Q/SET. Select Color tone 1 with Main and press Q/SET. Turn through 0 to B1 and watch the yellow fade. Press Q/SET to return to the list, then choose Color tone 2.',
        ),
        l(
          '按 Q/SET，将绿色 G2 转过 0 到洋红 M1。按 Q/SET 确认，MENU 退出。对准茶汤半按拍摄，回放比较白瓷和青釉的颜色。',
          'Press Q/SET and turn from G2 through 0 to M1. Confirm with Q/SET and exit with MENU. Half-press on the tea, shoot and compare the porcelain and glaze in playback.',
        ),
      ],
      why: l(
        '在 0 附近再向蓝和洋红各走一格，能看出微调怎样改变白色的观感。B1、M1 是这张示范的配色。若现场白瓷已经偏粉，应向绿色退回。',
        'Moving one step beyond neutral towards blue and magenta shows how small changes alter white. B1 and M1 are a colour choice for this example. If the actual cup already looks pink, move back towards green.',
      ),
      start: { mode: 'A+', assistAB: 2, assistGM: 2 },
      demo: { mode: 'A+', assistAB: -1, assistGM: -1 },
      goals: [set('mode', 'A+'), set('assistAB', -1), set('assistGM', -1)],
    },
    {
      id: 214,
      scene: 'chess',
      manual: manual.auto,
      title: l('用黑白预设看棋子的轮廓', 'Trace the chess pieces with the B&W preset'),
      task: l(
        '从「预设」试用 B&W，把反差调到 +1。用 65–70 mm 拍清白后冠顶，同时让暗色棋子边缘从背景中分离出来。',
        'Try B&W under Preset and set Contrast to +1. At 65–70 mm focus on the white queen’s crown and keep the dark pieces distinct from the background.',
      ),
      concept: l(
        '预设能一次改变多项效果。选 B&W 后，饱和度、色调 1 和色调 2 暂时不可用。到「单色」还能比较褐色、蓝色等着色效果。要恢复彩色调节，先将单色关闭。',
        'A preset can change several effects at once. B&W disables Saturation and both Color tone controls. Monochrome also offers toning such as sepia and blue. Switch it off to regain the colour controls.',
      ),
      steps: [
        l(
          '在 A+ 按 Q/SET。主拨盘选最左的「预设」，按 Q/SET，转到 B&W 观察棋盘。按 Q/SET 回到效果列表，看看哪些调色项目不再可用。',
          'Press Q/SET in A+. Turn Main to Preset at the far left, press Q/SET and turn to B&W. Study the board. Press Q/SET to return to the list. Which colour controls are now unavailable?',
        ),
        l(
          '选最右的「单色」，按 Q/SET，对比褐色和黑白，最后选黑白并确认。再选「反差」，按 Q/SET，主拨盘调到 +1，按 Q/SET 确认。',
          'Select Monochrome at the far right. Press Q/SET, compare Sepia with B&W and confirm B&W. Choose Contrast, press Q/SET, turn Main to +1 and confirm with Q/SET.',
        ),
        l(
          '按 MENU 退出。以约 70 mm 对准白后冠顶半按再拍。回放检查白后上方的圆珠、黑棋的亮边和浅色方格有没有互相连在一起。',
          'Exit with MENU. At about 70 mm half-press on the white queen’s crown and shoot. In playback check that the bead, the lit edges of the black pieces and the pale squares remain distinct.',
        ),
      ],
      why: l(
        '去掉色彩后，明度接近的物体容易混在一起。+1 让棋子边缘稍突出。若黑棋变成剪影，可减反差或移动机位，让侧光落在棋子外沿。',
        'Without colour, objects of similar brightness can blend together. A step of extra contrast gives the pieces definition. If a dark piece becomes a silhouette, reduce contrast or move until side light outlines it.',
      ),
      start: { mode: 'A+', focalLengthMm: 55 },
      demo: { mode: 'A+', focalLengthMm: 70, assistMono: 'bw', assistContrast: 1 },
      goals: [
        set('mode', 'A+'),
        set('assistMono', 'bw'),
        set('assistContrast', 1),
        range('focalLengthMm', 65, 70),
      ],
    },
    {
      id: 215,
      scene: 'dusk',
      manual: manual.auto,
      title: l('把日落的暖色存进 USER', 'Save a warm sunset as a USER preset'),
      task: l(
        '在 A+ 给湖面加两格琥珀色，降低一格反差。亲手用 INFO 把这组效果注册到一个 USER 槽位，再拍下晚霞中的帆船。',
        'In A+ add two steps of amber and reduce contrast by one. Use INFO to register these effects in a USER slot, then photograph the sailboat at sunset.',
      ),
      concept: l(
        'USER 保存一组可以从「预设」调回的创意辅助效果，最多三组。它不会替你固定焦距、机位或每次拍摄的曝光参数。三组都用满后，要腾出一个可覆盖的槽位。',
        'USER stores up to three combinations of Creative Assist effects for recall under Preset. Zoom, viewpoint and the exposure chosen for each shot remain independent. Once all three are used, saving another means replacing one.',
      ),
      steps: [
        l(
          '以约 35 mm 取景。按 Q/SET，用主拨盘选「色调 1」，按 Q/SET 调至 A2 并确认。回到列表后同样把「反差」调到 −1，按 Q/SET 确认。',
          'Frame at about 35 mm. Press Q/SET and turn Main to Color tone 1. Press Q/SET, set A2 and confirm. Back in the list, set Contrast to −1 the same way. Confirm with Q/SET.',
        ),
        l(
          '停在效果列表。按机背十字键左上方的 INFO 注册，选一个可用的 USER 位置并确定。若提示覆盖，先确认旧设置可以替换。',
          'Stay on the effect list. Press INFO above and left of the rear cross keys to register. Choose an available USER position and confirm. Check before replacing any previous settings.',
        ),
        l(
          '按 MENU 退出。半按对准帆船拍摄，回放比较帆布、晚霞和水面亮斑的颜色。延伸练习可回到创意辅助，从最左的「预设」调回刚存的 USER。',
          'Exit with MENU. Half-press on the boat and shoot. In playback compare the sail, sky and reflections. For extra practice, return to Creative Assist and recall your USER entry under Preset at the far left.',
        ),
      ],
      why: l(
        'A2 加深夕照暖意，−1 给暗船身留些层次。太阳接近地平线时光线变化很快。调回这组颜色后仍要观察高光，必要时单独降低亮度。',
        'A2 deepens the evening warmth and −1 helps preserve shading on the dark hull. Light changes quickly near sunset. After recall, check the highlights and lower Brightness separately if needed.',
      ),
      start: { mode: 'A+' },
      demo: { mode: 'A+', assistAB: 2, assistContrast: -1 },
      goals: [
        set('mode', 'A+'),
        set('assistAB', 2),
        set('assistContrast', -1),
        { type: 'operation', action: 'assistSave' },
        range('focalLengthMm', 30, 40),
      ],
    },
    {
      id: 216,
      scene: 'paper-cranes',
      manual: manual.auto,
      title: l('用星号键找回纸鹤的颜色', 'Bring back the cranes’ colours with the star button'),
      task: l(
        '从蓝色单色、高反差的起点出发。在创意辅助中使用机背星号键复位，再拍清红纸鹤的折线。辨认哪些选择会影响下一次开机。',
        'Start with a blue-toned monochrome look and high contrast. Use the rear star button inside Creative Assist to reset the effects. Photograph the red crane’s fold and learn what carries over to the next session.',
      ),
      concept: l(
        '星号键在创意辅助里用于重设当前效果。默认情况下，切换拍摄模式或关机会重设这些调整。要沿用上次的效果，可启用「保留创意辅助数据」。想随时挑选几种组合，则用 USER。',
        'The star button resets the current effects inside Creative Assist. By default, switching modes or powering off resets adjustments too. Enable Retain Creative Assist data to continue your last look. Use USER to keep several looks for recall.',
      ),
      steps: [
        l(
          '在 A+ 先拍蓝色版本。按十字键中央 Q/SET，确认「单色」为蓝色、「反差」为 +2。若在数值页，按 Q/SET 回到效果列表。',
          'Take a blue version in A+. Press the central Q/SET and check Monochrome is Blue and Contrast is +2. From a value screen press Q/SET to return to the effect list.',
        ),
        l(
          '按机背右上 AF-ON 右侧的星号键，选择确定。检查单色已关闭、反差回到 0、背景模糊回到自动。按 MENU 退出。',
          'Press the star just to the right of AF-ON at the upper rear and choose OK. Check Monochrome is Off, Contrast is 0 and Background blur is Auto. Exit with MENU.',
        ),
        l(
          '对准红纸鹤折线半按再拍。回放对比两张。返回 A+ 后按 MENU，转主拨盘到红色「拍摄 4」，查看第 2 项「保留创意辅助数据」。',
          'Half-press on the red crane’s fold and shoot. Compare the pair in playback. Return to A+, press MENU and turn Main to red Shoot 4. Find Retain Creative Assist data in row 2.',
        ),
      ],
      why: l(
        '一次复位能同时去掉蓝色着色和额外的反差。只关单色时，纸鹤虽然有了颜色，折痕的明暗仍会过强。拍下一组题材前，先看颜色，再看折痕。',
        'One reset removes both blue toning and extra contrast. Switching off Monochrome alone brings colour back but leaves harsh folds. Before starting the next series, check both hue and shading.',
      ),
      start: { mode: 'A+', assistMono: 'blue', assistContrast: 2 },
      demo: { mode: 'A+', assistMono: 'off', assistContrast: 0, assistBlur: 0 },
      goals: [
        set('mode', 'A+'),
        { type: 'operation', action: 'assistReset' },
        set('assistMono', 'off'),
        set('assistContrast', 0),
        set('assistBlur', 0),
      ],
    },
  ],
}
