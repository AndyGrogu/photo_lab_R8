import { local as l } from '../../i18n'
import { manual, max, min, place, range, set } from '../guide'
import type { Unit } from '../types'

export const filters: Unit = {
  id: 11,
  title: l('十种创意滤镜', 'Ten Creative Filters'),
  description: l(
    '为纹理、色块与轮廓挑选滤镜，学习预判哪些细节会在处理后消失。',
    'Match filters to texture, colour shapes and contours. Predict which details the effect will lose.',
  ),
  lessons: [
    {
      id: 95,
      scene: 'street',
      manual: manual.filter,
      title: l('颗粒黑白保留轮廓', 'Keep a silhouette in grain'),
      task: l(
        '用颗粒黑白拍街角，让行人靠右三分线，用明暗分开人物与街景。',
        'Use Grainy B/W at the street corner. Put the figure near the right third and separate it by tone.',
      ),
      concept: l(
        '颗粒黑白把颗粒作为画面效果。第 80 课的单色照片风格更适合先研究纯粹明暗。比较两张，关注纹理与轮廓的区别。',
        'Grainy B/W introduces a grain effect. The Monochrome Picture Style from lesson 80 is useful for a plain tonal study. Compare texture and outline across the two.',
      ),
      steps: [
        l(
          '机顶模式转盘对准创意滤镜图标，按机背 Q/SET，用主拨盘选颗粒黑白并确认。',
          'Turn the mode dial to the Creative filters symbol. Press rear Q/SET, select Grainy B/W with the Main dial and confirm.',
        ),
        l(
          '再按 Q/SET 选滤镜下方的效果图标，主拨盘切换高低反差。用约 50 mm 让行人落在右上交点，别与暗墙重叠。',
          'Press Q/SET again and choose the effect below the filter icon. Use the Main dial to compare contrast levels. At about 50 mm place the person at the upper-right crossing, clear of dark walls.',
        ),
        l(
          '拍下后检查颗粒是否盖住面部小细节。',
          'Check the shot for small facial details obscured by grain.',
        ),
      ],
      why: l(
        '主体靠一侧能给街角纹理留空间。真实相机中颗粒的预览和成片可能略有不同。',
        'Moving the subject aside makes room for street texture. On the camera, the grain preview can differ from the final picture.',
      ),
      start: { mode: 'P', style: 'monochrome' },
      demo: { mode: 'Filter', filter: 'grainy', focalLengthMm: 50 },
      goals: [set('filter', 'grainy'), range('focalLengthMm', 40, 55), place(2 / 3, 0.34, 0.09)],
    },
    {
      id: 96,
      scene: 'portrait',
      manual: manual.filter,
      title: l('柔焦依然要对准眼睛', 'Soft focus still starts at the eye'),
      task: l(
        '在 55–70 mm 用低强度柔焦拍逆光人像，保留可辨认的眼部轮廓。',
        'Use Soft focus with low blur at 55–70 mm on the rim-lit portrait. Keep the eye outline legible.',
      ),
      concept: l(
        '柔焦让明亮边缘显得柔和。真实失焦会让目标细节一起消失，拍摄时仍需确认焦平面。',
        'Soft focus diffuses bright edges. A real focus miss loses target detail, so confirm the focus plane before applying the effect.',
      ),
      steps: [
        l(
          '保持创意滤镜挡。按 Q/SET 选滤镜图标，主拨盘换成柔焦并确认。重新按 Q/SET 选效果图标，先看高模糊。',
          'Stay in Creative filters. Press Q/SET and select the filter icon. Turn the Main dial to Soft focus and confirm. Reopen Q/SET, select the effect icon and try high blur.',
        ),
        l(
          '用主拨盘调回低模糊，按 Q/SET 确认。左手转变焦环到约 65 mm，半按对准近眼，留意眼睑轮廓。',
          'Turn the Main dial back to low blur and confirm with Q/SET. Zoom to about 65 mm and half-press on the nearer eye. Look at the eyelid edge.',
        ),
        l(
          '拍完同时查看发丝亮边和眼部轮廓。',
          'Compare the glowing hair edges with the outline of the eye.',
        ),
      ],
      why: l(
        '近眼准确合焦让柔和处理仍有清晰参照。发丝边的亮度比皮肤平坦区域更容易显示柔焦效果。',
        'The focused eye gives the soft treatment a sharp reference. The bright edge of hair shows diffusion more clearly than an even skin area.',
      ),
      start: { mode: 'Filter', filter: 'grainy', focalLengthMm: 35 },
      demo: { mode: 'Filter', filter: 'soft', filterLevel: -1, focalLengthMm: 65 },
      goals: [set('filter', 'soft'), set('filterLevel', -1), range('focalLengthMm', 55, 70)],
    },
    {
      id: 97,
      scene: 'depth-row',
      manual: manual.filter,
      title: l('鱼眼边缘为什么弯曲', 'Trace the curved fish-eye edges'),
      task: l(
        '用鱼眼效果拍标尺，把 3 米标尺放在正中央，观察四周的直线。',
        'Photograph the charts with Fish-eye effect. Keep the 3 m chart central and observe lines near the edges.',
      ),
      concept: l(
        '鱼眼效果引入明显的桶形畸变。R8 在此模式用中央单点对焦和中央重点平均测光，越靠边缘的形状变化越明显。',
        'Fish-eye effect creates strong barrel distortion. The R8 uses a central AF point and centre-weighted metering here. Objects near the edges change shape more.',
      ),
      steps: [
        l(
          '模式转盘选创意滤镜。按 Q/SET 后转主拨盘到鱼眼效果，确认。变焦环退到 28–35 mm，给边缘变形留空间。',
          'Select Creative filters. Press Q/SET, turn the Main dial to Fish-eye effect and confirm. Zoom out to 28–35 mm to leave room for distortion at the edges.',
        ),
        l(
          '把固定的中央单点对准 3 米标尺。保持相机端正，这样更容易看出边角直线的弯曲。',
          'Aim the fixed central AF point at the 3 m chart. Hold the camera square so curvature in straight lines near the corners is easy to see.',
        ),
        l(
          '再次按 Q/SET 选效果图标，主拨盘提高强度并确认。拍后比较中心与边缘刻度，留意四周裁掉多少。',
          'Press Q/SET again, select the effect icon and increase strength with the Main dial. Confirm and shoot. Compare centre and edge markings and see how much was cropped.',
        ),
      ],
      why: l(
        '直线是检查畸变的好参照。重要细节放在中央附近，可减少滤镜对主体形状的影响。',
        'Straight lines make good distortion references. Keep key details near the centre to reduce shape changes on the subject.',
      ),
      start: { mode: 'P' },
      demo: { mode: 'Filter', filter: 'fisheye', filterLevel: 1, focalLengthMm: 28 },
      goals: [set('filter', 'fisheye'), max('focalLengthMm', 35), place(0.5, 0.5, 0.065)],
    },
    {
      id: 98,
      scene: 'lake',
      manual: manual.filter,
      title: l('用水彩简化山湖', 'Simplify the lake in watercolour'),
      task: l(
        '选择水彩画效果，变到 40–55 mm，把红帆留在左下交点附近。',
        'Choose Water painting effect at 40–55 mm. Place the red sail near the lower-left intersection.',
      ),
      concept: l(
        '水彩效果会弱化部分细碎纹理。依靠山形、湖面和帆的颜色区别组织画面，比依赖很小的文字或枝叶更可靠。',
        'Water painting can suppress fine texture. Build the picture around the colour shapes of mountain, water and sail rather than tiny lettering or foliage.',
      ),
      steps: [
        l(
          '转创意滤镜，按 Q/SET，用主拨盘选水彩画效果。确认后再进速控，选效果图标比较低、高色彩密度。',
          'Select Creative filters, press Q/SET and use the Main dial for Water painting effect. Confirm and reopen Quick Control. Select the effect icon to compare low and high colour density.',
        ),
        l(
          '变焦环转到约 45 mm，把船放在左下交点附近。让右上方的山形和天空形成两块容易辨认的色面。',
          'Zoom to about 45 mm and place the boat near the lower-left crossing. Let the mountains and sky form two distinct areas of colour in the upper right.',
        ),
        l(
          '拍后缩小看，确认红帆仍是第一眼注意到的地方。',
          'View the shot small and check whether the sail still catches your eye first.',
        ),
      ],
      why: l(
        '一个小面积的红色能在冷色环境中成为视觉重点。明亮白天比暗夜更适合练习这个滤镜的层次。',
        'A small patch of red can stand out against cooler surroundings. Bright daylight makes the tonal transitions easier to study.',
      ),
      start: { mode: 'A+' },
      demo: { mode: 'Filter', filter: 'watercolor', focalLengthMm: 45 },
      goals: [set('filter', 'watercolor'), range('focalLengthMm', 40, 55), place(0.35, 0.64, 0.1)],
    },
    {
      id: 99,
      scene: 'food',
      manual: manual.filter,
      title: l('玩具相机的四角', 'Use dark toy-camera corners'),
      task: l(
        '让咖啡拉花靠近画面中心，用暖色玩具相机效果观察四角压暗。',
        'Choose a warm Toy camera effect with the foam near centre and inspect how the corners darken.',
      ),
      concept: l(
        '玩具相机效果会改变色调并压暗四角。需要看清的细节若放在边角，可能失去层次。',
        'Toy camera changes the colour cast and darkens the corners. Details near those corners may become harder to read.',
      ),
      steps: [
        l(
          '创意滤镜挡按 Q/SET，主拨盘把水彩改为玩具相机效果。确认后再次按 Q/SET，选滤镜下的色调图标。',
          'Press Q/SET in Creative filters and turn the Main dial from Water painting to Toy camera effect. Confirm, press Q/SET again and select the tone icon below the filter.',
        ),
        l(
          '看白色奶泡，主拨盘先试冷色再选暖色。确认后变焦到 45–60 mm，让拉花留在中央较亮区域。',
          'Watch the white foam while using the Main dial to compare Cool tone with Warm tone. Confirm Warm, then zoom to 45–60 mm and keep the pattern in the brighter centre.',
        ),
        l(
          '拍摄后从中央向四角查看桌面明暗变化。',
          'Trace the tabletop brightness from centre to corners in the result.',
        ),
      ],
      why: l(
        '中央构图在这里与暗角配合，视线自然停在咖啡上。让杯把远离最暗角落，保留物体形状。',
        'A centred composition works with the vignette to draw attention to the coffee. Keep the handle away from the darkest corners.',
      ),
      start: { mode: 'Filter', filter: 'watercolor' },
      demo: { mode: 'Filter', filter: 'toy', toyTone: 'warm', focalLengthMm: 50 },
      goals: [
        set('filter', 'toy'),
        set('toyTone', 'warm'),
        range('focalLengthMm', 45, 60),
        place(0.5, 0.5, 0.08),
      ],
    },
    {
      id: 100,
      scene: 'lake',
      manual: manual.filter,
      title: l('把红帆变成模型船', 'Make the boat look miniature'),
      task: l(
        '在 40–50 mm 选微缩景观。把水平场景框移到距画面顶端 55% 处，让帆船落在清晰带内。',
        'Use Miniature effect at 40–50 mm. Move the horizontal frame to 55% from the top and put the boat inside the sharp band.',
      ),
      concept: l(
        '微缩景观让一条窄带保持清楚，其余区域逐渐模糊。真实相机可调整场景框，自动对焦点最好与清晰带重合。',
        'Miniature effect keeps a narrow band sharp and progressively softens the rest. On the R8 the scene frame can be adjusted. Align the AF point with the sharp band.',
      ),
      steps: [
        l(
          '创意滤镜下按 Q/SET，主拨盘选微缩景观效果并确认。按星号下方的对焦点选择键，调出橙色场景框。',
          'Press Q/SET in Creative filters, select Miniature effect with the Main dial and confirm. Press AF point selection below the star to make the scene frame orange.',
        ),
        l(
          '真机用左右键将水平框转直，上下键转回水平。将水平框放在中心略下方，约距顶边 55%，按 Q/SET 确认。',
          'On the camera use left or right to turn a horizontal frame upright, then up or down to turn it back. Set the horizontal band just below centre, about 55% from the top. Confirm with Q/SET.',
        ),
        l(
          '变焦到约 45 mm，让船身落在清晰带内。移动自动对焦点对准船身，确认后拍摄，比较前后景的模糊。',
          'Zoom to about 45 mm and line up the hull with the sharp band. Place the AF point on the hull, confirm and shoot. Compare blur in the near and far parts of the scene.',
        ),
      ],
      why: l(
        '同一距离的物体在清晰带内外也可能看起来不同。对照第 19 课，辨别滤镜模糊和真实景深的区别。',
        'Even objects at equal distances can look different inside and outside the band. Compare with lesson 19 to distinguish this effect from optical depth of field.',
      ),
      start: { mode: 'Filter', filter: 'toy', focalLengthMm: 35 },
      demo: {
        mode: 'Filter',
        filter: 'miniature',
        miniatureAxis: 'horizontal',
        miniaturePosition: 0.55,
        focalLengthMm: 45,
      },
      goals: [
        set('filter', 'miniature'),
        set('miniatureAxis', 'horizontal'),
        set('miniaturePosition', 0.55),
        range('focalLengthMm', 40, 50),
        place(0.5, 0.55, 0.08),
      ],
    },
    {
      id: 101,
      scene: 'dim-interior',
      manual: manual.filter,
      title: l('HDR 标准绘画看亮暗两端', 'Inspect both ends in HDR Art Standard'),
      task: l(
        '用三脚架和 HDR 标准绘画风格拍窗边陶罐，保留亮面与阴影。',
        'Use a tripod and HDR Art Standard to photograph the lit and shaded sides of the vase.',
      ),
      concept: l(
        'R8 的四种 HDR 创意滤镜会组合三次曝光。标准绘画风格压缩明暗反差，轮廓附近可能出现亮边或暗边。这里练习取景和效果辨认。',
        'The four HDR art filters on the R8 combine three exposures. Art Standard compresses contrast and can produce light or dark outlines. This exercise covers framing and recognition.',
      ),
      steps: [
        l(
          '把相机架稳。模式转盘选创意滤镜，按机背 Q/SET，用主拨盘选 HDR 标准绘画风格，确认。',
          'Mount the camera securely. Set the mode dial to Creative filters, press rear Q/SET, choose HDR art standard with the Main dial and confirm.',
        ),
        l(
          '调整至 40–55 mm，包含罐身朝光和背光两面。',
          'Frame at 40–55 mm to include both sides of the vase.',
        ),
        l(
          '半按对罐口合焦，全按一次后等三张曝光结束，再查看亮面纹理和暗部轮廓。',
          'Half-press on the rim, then press fully once. Wait for all three exposures before inspecting texture in the highlights and outlines in the shadows.',
        ),
      ],
      why: l(
        '静物降低多帧错位的风险。先从标准版本认识压缩明暗，再去比较更浓的艺术效果。',
        'A still subject reduces alignment risk. Start with Standard to see tonal compression before comparing stronger treatments.',
      ),
      start: { mode: 'P' },
      demo: { mode: 'Filter', filter: 'hdrStandard', focalLengthMm: 50, tripod: true },
      goals: [set('filter', 'hdrStandard'), set('tripod', true), range('focalLengthMm', 40, 55)],
    },
    {
      id: 102,
      scene: 'flower',
      manual: manual.filter,
      title: l('浓艳绘画中的色彩边界', 'Colour boundaries in HDR Art Vivid'),
      task: l(
        '切换至 HDR 浓艳绘画风格，用 60 mm 以上记录花瓣色彩。',
        'Switch to HDR Art Vivid and photograph petal colour at 60 mm or longer.',
      ),
      concept: l(
        '浓艳绘画比标准绘画更强调饱和度。颜色越浓，越要检查相邻色块是否失去了微妙差异。',
        'Art Vivid raises saturation beyond Standard. Strong colour makes it important to check whether neighbouring areas still differ.',
      ),
      steps: [
        l(
          '先变焦到 60–70 mm，在创意滤镜的 HDR 标准绘画拍 A。按 Q/SET 选滤镜图标，用主拨盘改为 HDR 浓艳绘画风格并确认。',
          'Zoom to 60–70 mm and shoot A with HDR art standard in Creative filters. Press Q/SET, choose the filter icon and switch to HDR art vivid with the Main dial. Confirm.',
        ),
        l(
          '保持机位和焦距，留出约 46 厘米合焦距离。半按对准花蕊。',
          'Keep the same position and focal length. Leave around 46 cm for focusing. Half-press on the flower centre.',
        ),
        l(
          '拍摄并检查最鲜艳区域之间是否仍有纹理。',
          'Inspect the most saturated areas for texture after shooting.',
        ),
      ],
      why: l(
        '接近但不同的颜色是很好的比较对象。真机多帧合成时，先等风停下再拍花。',
        'Similar colours make a good comparison target. When combining frames on location, wait for wind to settle.',
      ),
      start: { mode: 'Filter', filter: 'hdrStandard', focalLengthMm: 40 },
      demo: { mode: 'Filter', filter: 'hdrVivid', focalLengthMm: 65 },
      goals: [set('filter', 'hdrVivid'), min('focalLengthMm', 60), max('distance', 0.55)],
    },
    {
      id: 103,
      scene: 'street',
      manual: manual.filter,
      title: l('油画效果看建筑纹理', 'Explore architecture in HDR Art Bold'),
      task: l(
        '用 HDR 油画风格和 28–40 mm 给街道纹理留足面积，让行人靠左。',
        'Use HDR Art Bold and 28–40 mm to show the street textures with a person on the left.',
      ),
      concept: l(
        '油画风格强化色彩与局部轮廓。建筑线条适合观察处理强度，运动主体则增加多帧重影风险。',
        'Art Bold strengthens colours and local contours. Architectural lines show the treatment clearly, while moving subjects risk ghosting across exposures.',
      ),
      steps: [
        l(
          '创意滤镜挡下按 Q/SET，用主拨盘从浓艳切到 HDR 油画风格并确认。变焦环退至约 35 mm，带进更多墙面。',
          'In Creative filters press Q/SET and turn the Main dial from Vivid to HDR art bold. Confirm, then zoom back to about 35 mm to include more of the wall.',
        ),
        l(
          '把街角人物放左侧，给墙面和道路留空间。',
          'Keep the figure left and leave room for walls and paving.',
        ),
        l(
          '等街角行人停下来再全按。待整组拍完，按回放键，用星号下方的放大键检查建筑边缘和路面。',
          'Wait until the pedestrian pauses before pressing fully. After the sequence, press playback and use the magnifier below the star to inspect building edges and paving.',
        ),
      ],
      why: l(
        '把人物当成比例尺，可以同时观察小轮廓和大结构。处理后若细节太抢眼，可退回标准绘画比较。',
        'A person gives scale for comparing small contours with large structures. Return to Standard for comparison if the detail competes for attention.',
      ),
      start: { mode: 'Filter', filter: 'hdrVivid' },
      demo: { mode: 'Filter', filter: 'hdrBold', focalLengthMm: 35 },
      goals: [set('filter', 'hdrBold'), max('focalLengthMm', 40), place(0.34, 0.5, 0.09)],
    },
    {
      id: 104,
      scene: 'dim-interior',
      manual: manual.filter,
      title: l('浮雕画让边线说话', 'Emphasise outlines in HDR Art Embossed'),
      task: l(
        '使用 HDR 浮雕画风格，靠近标准镜头长端拍窗边陶罐的明暗分界。',
        'Use HDR Art Embossed near the long end of the standard zoom to study the light boundary on a vase.',
      ),
      concept: l(
        '浮雕画风格降低部分饱和度与亮度，在边缘强调明暗差。原本就有轮廓的物体，比均匀的平面更能显出差异。',
        'Art Embossed lowers some saturation and brightness while emphasising light and dark edges. A shaped object shows the effect more clearly than a flat field.',
      ),
      steps: [
        l(
          '回到窗边，用创意滤镜的 Q/SET 选中当前滤镜。主拨盘从 HDR 标准绘画改为 HDR 浮雕画风格，确认。',
          'Return to the window. Press Q/SET in Creative filters and select the current filter. Turn the Main dial from HDR art standard to HDR art embossed and confirm.',
        ),
        l(
          '左手转变焦环到 60–70 mm，保留罐口和受光的一侧轮廓，让亮暗分界落在画面内部。',
          'Zoom to 60–70 mm. Keep the rim and one lit edge of the pot in view, with the light-shadow boundary well inside the frame.',
        ),
        l(
          '拍完对照第 101 课，比较边缘、颜色和阴影。',
          'Compare the result with lesson 101 for edge treatment, colour and shade.',
        ),
      ],
      why: l(
        '回到同一题材能减少场景差异造成的干扰。还可用相同焦距把四种 HDR 风格各拍一张，按用途选择。',
        'Returning to one subject reduces distractions from scene changes. Try all four HDR styles at a fixed zoom before choosing one for a project.',
      ),
      start: { mode: 'Filter', filter: 'hdrStandard' },
      demo: { mode: 'Filter', filter: 'hdrEmbossed', focalLengthMm: 60 },
      demoPoint: { x: 0.42, y: 0.48 },
      goals: [set('filter', 'hdrEmbossed'), range('focalLengthMm', 60, 70)],
    },
  ],
}
