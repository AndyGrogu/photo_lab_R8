import { local as l, type Localized } from '../../src/i18n'
import type { GlossaryEntry, Lesson } from '../../src/courses'
import type { SceneId } from '../../src/world/types'
import { CAST, isPortrait } from '../../src/portrait/catalog'
import { portraitGuide } from './portrait'
import { cropNames } from '../../src/portrait/direction/coaching'
import { stories } from '../../src/portrait/stories'

/** A substitute subject for photographers taking the exercise outside the simulator. */
export const sceneTips: Record<SceneId, Localized> = {
  zhangjiajie: l(
    '找三排错开的树或山脊，留意最远一排的灰度。先拍全景，再在原地用长焦截一片轮廓。',
    'Find three staggered ridges or rows of trees. Compare their tones and isolate one outline with a telephoto from the same spot.',
  ),
  huangshan: l(
    '找一段挂着露珠的细枝，离机身约一米。用背景较远的位置，比较枝尖与叶面哪个先变虚。',
    'Find a dewy branch about a metre away with a distant backdrop. Compare the tip and leaf surface as focus falls off.',
  ),
  yellowstone: l(
    '在允许停留的观景台拍一处有彩色水纹的水面。先用岸边景物交代尺度，再用长焦取局部。',
    'From a designated overlook, photograph coloured water. Keep a landmark for scale, then isolate a small pattern with a longer lens.',
  ),
  arches: l(
    '选择远离城市灯光、允许夜间停留的开阔机位。天黑前找好岩石或树的轮廓，用同一段边缘检查对焦。',
    'Choose an open viewpoint where night visits are permitted. Compose a tree or rock before dark and check focus on the same edge later.',
  ),
  tiantan: l(
    '选择一座正面左右对称的建筑，找一行台阶作中线。比较广角全貌与长焦檐下花纹。',
    'Find a symmetrical façade and a flight of steps. Compare a full view with a close crop of roof details.',
  ),
  'golden-gate': l(
    '从固定观景点找一座有车流的桥。让桥面斜穿画面，先拍晚霞，再固定相机拍灯线。',
    'Find a bridge with moving traffic from an overlook. Let the deck cross diagonally, first at sunset and then with longer light trails.',
  ),
  bund: l(
    '从对岸找一座有钟面或发光招牌的楼。用小字检查抖动，用水面观察曝光时间的影响。',
    'Find a lit clock or sign across the river. Check shake in the lettering and shutter duration in the water.',
  ),
  manhattan: l(
    '隔几个街区取一座亮灯的高楼。固定机位比较冷暖两种色温，留意塔尖与边缘的间隙。',
    'Frame a lit tower from a few blocks away. Compare a cooler and a warmer setting, leaving space above the spire.',
  ),
  yuyuantan: l(
    '找一簇低垂的花，站在树荫边缘。先拍一张给她看，再一起决定花枝留在画面哪边。',
    'Try a low branch in open shade. Show her one frame and decide together where the flowers belong.',
  ),
  'summer-palace': l(
    '选岸边平坦的步道。用对岸的桥指方向，先确认她看过去不会眯眼，再选机位。',
    'Choose a level path. Point out a bridge across the lake. Check she can look that way comfortably before you move.',
  ),
  ditan: l(
    '在林荫道旁找侧逆光。摄影师先横移一步，让树干与头顶分开，再邀请她走两步。',
    'Try side light from behind on a tree-lined path. Move until the trunks clear her head before inviting her to take a step.',
  ),
  'palace-snow': l(
    '用纯色墙面衬托人物。提前选好脚下平稳的站位，每拍几张就停下来问问她冷不冷。',
    'Use a plain wall and steady footing. Take short sets and pause often to check she is warm enough.',
  ),
  beidaihe: l(
    '站在干沙上，先看清水线。用远船引导视线，让海平线避开眼睛和脖子。',
    'Stay on dry sand. Use a boat as a landmark and keep the horizon clear of her eyes and neck.',
  ),
  'gallery-798': l(
    '先确认展厅允许拍照。用展品的色块呼应衣服，留出参观通道，试着用天窗光照亮眼睛。',
    'Check that photos are welcome. Echo a colour from the artwork, keep the aisle clear and look for skylight in her eyes.',
  ),
  sanlitun: l(
    '在人行区找光线稳定的橱窗。先看脸上有没有杂色，再移动机位，让远处灯牌避开头发。',
    'Find a steady shop light in a pedestrian area. Check for colour casts and move until bright signs clear her hair.',
  ),
  'hutong-cafe': l(
    '征得店家同意后，在窗边用自然光试拍。避开其他客人。用窗框留一条边，别让它切过侧脸。',
    'Ask the café first and keep other guests out of the frame. Use window light and keep the frame clear of her profile.',
  ),
  orchard: l(
    '找树荫边缘透光的枝叶。让阳光从右后方勾出发梢，微调机位，避开横切眉眼的亮叶。',
    'Find leaves lit from behind on the right. Keep a rim of light on her hair and shift until bright leaves clear both eyes.',
  ),
  'book-aisle': l(
    '征得店家许可后，在空书架过道借左侧窗光。让一排书脊指向近眼，再挪开半步观察前景宽度。',
    'Ask the bookseller first. In a quiet aisle, use light from the left. Lead a row of books towards the near eye and sidestep to vary the foreground.',
  ),
  'sunset-court': l(
    '选一片空场，把低斜阳留在她左后方。请她朝空地迈一步，比较球网和场地线在肩膀两侧的位置。',
    'Choose an empty court with low light behind her on the left. Leave room ahead of her step and watch the net and lines around the shoulders.',
  ),
  atelier: l(
    '找一扇高窗，让光从右侧照进来。先看近眼里的窗光，再看鼻影和背景里最亮的画布。',
    'Try a high window to the right. Look for it in the near eye, then check the nose shadow and the brightest canvas behind.',
  ),
  keyboard: l(
    '先对准一个带字键帽。比较光圈时留意前后两排的字。检查灯光闪烁时固定机位，比较连续几张中浅色键帽的亮度。',
    'Focus on a labelled key. Compare the rows on either side when changing aperture. For flicker, keep the camera still and compare pale keycaps across several frames.',
  ),
  watch: l(
    '将腕表放在深色布上，转动表盘让窗户的倒影离开指针。用放大回放检查刻度。',
    'Lay a watch on dark cloth. Rotate the face until the reflected window clears the hands. Magnify the indices in playback.',
  ),
  ceramics: l(
    '把一件上釉的瓷器放在窗边，绕瓶子移动，找到能勾出轮廓但不遮挡釉纹的亮带。',
    'Set glazed pottery by a window. Walk around it to find a bright strip that describes the shape without hiding the glaze.',
  ),
  tea: l(
    '一杯清茶放在浅色桌布上，侧逆光能透过茶汤。对照日光和自动白平衡下杯沿的颜色。',
    'Use a white cup and light tablecloth. Backlight the tea from the side. Compare the rim under Daylight and Auto WB.',
  ),
  fruits: l(
    '将不同颜色的柑橘切片铺在案板上，从高处拍摄。打开 RGB 柱状图，观察红色通道是否撞上右边缘。',
    'Spread citrus slices on a board. Photograph from above. Use the RGB histogram to watch the red channel for clipping.',
  ),
  perfume: l(
    '用玻璃瓶代替香水，瓶子两侧放黑卡纸，前面留白纸反光。把焦点放到标签小字上。',
    'Try a glass bottle with black card on either side and a white reflector in front. Focus on the smallest type on the label.',
  ),
  guitar: l(
    '没有乐器时，把卷尺斜放在桌面。用一处醒目的数字作为对焦点，调光圈时比较清晰范围，调 ISO 时比较快门和细小刻度。',
    'Lay a tape measure diagonally on a table if you have no guitar. Focus on one number. For aperture compare the sharp range, and for ISO compare shutter speed and fine marks.',
  ),
  terrarium: l(
    '用透明花瓶与盆栽制造玻璃反光。靠近玻璃，让定点自动对焦避开反射的窗框。',
    'Place a clear vase in front of a plant. Move close to the glass and use Spot AF to avoid the reflected window frame.',
  ),
  bouquet: l(
    '选一枝花，拉开它和背景的距离。退后并用长焦取景，检查花瓣边缘和背景亮斑。',
    'Separate one bloom from the background. Step back with a telephoto lens and check the petal edges against the background highlights.',
  ),
  chess: l(
    '用棋子或小摆件排出三排。让中间一枚的边缘与背景错开，对准它合焦。放大照片，对比前后几枚的边缘。',
    'Arrange chess pieces or small objects in three rows. Frame one in the middle against an uncluttered background and focus on it. Magnify the edges in all three rows.',
  ),
  workbench: l(
    '在家用灯下拍细小金属件。电子前帘配防闪烁拍摄，比较连拍中亮度是否一致，注意灯具频率会影响结果。',
    'Photograph small metal parts under a desk lamp. Compare burst brightness with electronic first-curtain and anti-flicker. Results depend on the lamp frequency.',
  ),
  'paper-cranes': l(
    '折三只纸鹤或用三张不同颜色的卡片。错开它们的高度，利用网格留出折角之间的间隙。',
    'Fold three paper cranes or use coloured cards. Stagger the heights and use the grid to keep a clear gap between the tips.',
  ),
  lake: l(
    '没有湖泊时，选公园里一面有颜色的旗子，远处保留楼房或树线。固定站位，比较旗子和背景的大小。',
    'Use a coloured flag in a park with a distant building or treeline. Stay in one spot and compare the sizes of the flag and background.',
  ),
  dusk: l(
    '在日落前后找一处有远景的露台。用亮色屋顶替代红帆，每隔几分钟读一次测光，留意环境光变化。',
    'Use a bright rooftop as the sail and a distant view at sunset. Take a fresh meter reading every few minutes as the light changes.',
  ),
  stars: l(
    '在暗处架稳相机，用远处固定灯光预对焦。要拍星点时再放大检查焦点，并试缩短曝光，看星点拖线是否减轻。',
    'Mount the camera in a dark place and pre-focus on a distant light. Magnify a star to refine focus. Try shorter exposures to reduce trails.',
  ),
  portrait: l(
    '请家人站在树荫边，让光从侧后方勾出轮廓。保持距离，观察靠近镜头的眼睛和身后光斑。',
    'Try a portrait at the edge of open shade with light from behind and to one side. Keep your distance fixed and compare the near eye with the highlights behind.',
  ),
  'night-portrait': l(
    '人物站在环境灯附近，让更远的灯点进入背景。夜景人像模式需配合外接闪光灯。无闪光灯时可用 Av 单独练习环境光。',
    'Place the person near a light, with more lights farther away. Night Portrait calls for an external flash. For ambient light alone try Av.',
  ),
  group: l(
    '没有多人模特时，把三件带字的物品放在前、中、后三排，以中间一件为焦点，放大比较前后两排。',
    'Use three labelled objects in near, middle and far rows. Focus on the middle one and magnify the other two to check legibility.',
  ),
  food: l(
    '餐桌上摆一只杯子，杯口略低于镜头。用杯口和把手的亮边检查对焦，再看背景是否干扰视线。',
    'Set a cup just below the camera. Check focus on the bright edges of rim and handle. Look for distracting background details.',
  ),
  flower: l(
    '窗边放一朵花或一片有叶脉的叶子。先确认最近对焦距离，再小幅改变机位，检查哪一层纹理最清楚。',
    'Try a flower or a veined leaf by a window. Check the minimum focus distance, then shift slightly and see which layer of texture is sharpest.',
  ),
  race: l(
    '可以从固定的观众区拍自行车横穿画面。先观察路线，比较前后两张轮辐与车身的清晰度。',
    'From a fixed spectator position photograph a passing bicycle. Watch the route first and compare the clarity of spokes and frame in successive shots.',
  ),
  bird: l(
    '找一根鸟儿常停的枝条，先在 100 mm 确定位置，再拉长焦距等待。练习时保持距离。',
    'Locate a regular perch at 100 mm. Zoom in and wait for a landing without moving closer.',
  ),
  street: l(
    '请同伴站在有层次的街角或走廊，身后保留一排窗户作透视参照。先看脚下边缘，再检查头顶。',
    'Use a friend at a corner or in a corridor with receding windows as perspective cues. Check the lower edge, then headroom.',
  ),
  neon: l(
    '在能俯瞰街道的固定位置，选择一盏静止的路灯做对照。若灯柱也模糊，先解决机身抖动。',
    'From a fixed viewpoint overlooking a street, include a lamp post as a reference. If the post blurs too, address camera shake first.',
  ),
  wildlife: l(
    '让熟悉的宠物在空地上沿固定路线跑动，用场边标志估计距离。示范用赤狐，真机识别成功率会受动物种类和姿态影响。',
    'Practise with a pet running a predictable route. Estimate distance from landmarks. The simulated fox is an example. Real animal detection varies with species and pose.',
  ),
  'depth-row': l(
    '把几本书沿走廊前后错开放置，书脊朝向你。按场地缩短距离，用书脊上的小字判断清晰度。',
    'Stagger several books down a corridor with the spines facing you. Scale the distances to fit and use small lettering to judge sharpness.',
  ),
  'depth-row-overcast': l(
    '在柔和窗光下摆一排带字的包装盒，错开前后位置。用中间一盒对焦，再放大查看近端和远端的字。',
    'Stagger printed packages in soft window light. Focus on the middle one, then magnify the type on the closest and farthest packages.',
  ),
  pendulum: l(
    '用摆钟或轻轻摆动的挂饰替代摆球，背景放一张带直线的纸。用固定机位比较摆动中央和两端。',
    'Use a swinging ornament against lined paper. Keep the camera fixed and compare the middle and ends of the swing.',
  ),
  'dim-interior': l(
    '用带纹理的杯子代替陶罐，放在窗边。让一侧朝向窗户，另一侧背光，两侧都留下可检查的细节。',
    'Place a textured cup by a window in place of the vase. Leave visible detail on both the lit and shaded sides.',
  ),
  'dim-interior-evening': l(
    '在台灯旁放一件带字的浅色物品，背景保留一块平整暗面。比较文字细节、颜色和暗部颗粒。',
    'Place a light-coloured printed object near a lamp with a smooth dark area behind it. Compare lettering, colour and grain.',
  ),
  'backlit-portrait': l(
    '把玩偶放在亮窗前，脸朝室内。让脸部先居中再偏离，比较脸部与窗外的细节损失。',
    'Use a toy facing into a room in front of a bright window. Centre its face, then reframe. Compare detail in the face and outdoors.',
  ),
  'snow-field': l(
    '可用白毛巾铺满大部分画面代替雪地。先用零补偿，再逐步加亮，以仍能看见织纹为准。',
    'Fill most of the frame with a white towel instead of snow. Begin at zero compensation and brighten gradually, checking the weave.',
  ),
  waterfall: l(
    '在阴影里找一处小喷泉，把石沿作为静止参照。水滴是凝固还是连成线，要和石沿清晰度一起看。',
    'Find a shaded fountain. Compare droplets and trails against a fixed stone edge to check both movement and sharpness.',
  ),
  skyline: l(
    '日落后从固定观景点拍远楼，用一扇亮窗替代桥塔。先检查建筑边缘，再沿街灯看高光有没有连成一片。',
    'Photograph distant buildings after sunset using a lit window as the tower. Check building edges, then look for merging highlights along the street.',
  ),
  'studio-portrait': l(
    '可用大窗作主灯、白纸板作辅灯、后方常亮台灯勾边。先固定人物和相机，逐次只动一盏灯。灯位角度仅作起点，按眼神光和阴影调整。',
    'Use a window as the key, white card for fill and a lamp behind for the rim. Keep the sitter and camera fixed. Move one light at a time, judging catchlights and shadows.',
  ),
  butterfly: l(
    '选择一朵有斜向花瓣的花，先让相机与花瓣尽量平行，再略微改变拍摄方向，比较边缘锐度。',
    'Use a flower with sloping petals. Align the camera with a petal, then angle it slightly and compare sharpness at the edge.',
  ),
  cat: l(
    '给熟悉的猫留出活动空间，降低机位到眼睛附近。先看眼部检测框，再看背景边缘是否与耳朵相交。',
    'Give a familiar cat space and lower the camera towards eye level. Check the eye box and look for background edges crossing the ears.',
  ),
  crane: l(
    '从观鸟台观察白色水鸟。保留脚下水面和喙前的空间，回放放大羽毛与眼睛。',
    'Observe a white waterbird from a hide. Keep water below its feet and space ahead of its bill. Check feathers and the eye on playback.',
  ),
  reef: l(
    '隔着水族馆玻璃选择横游的小鱼。关闭闪光灯，让镜头尽量正对玻璃，检查鱼眼和玻璃反光。',
    'Choose a fish swimming across an aquarium window. Turn flash off, keep the lens square to the glass and check the eye and reflections.',
  ),
  gondola: l(
    '用横向移动的观光车代替缆车。先用短焦端找车，再放大并检查前方是否留有行进空间。',
    'Try a shuttle passing across your view. Locate it at the short end of the zoom, tighten the crop and leave room ahead.',
  ),
  tennis: l(
    '从球场观众席选一段能看到网带的位置，观察球的过网节奏。对照球缝与球网判断拖影。',
    'Choose a spectator position with a clear view of the net tape. Watch the timing of crossings and compare the seam on the ball with the net.',
  ),
  hoop: l(
    '站在球场边线外，把篮圈当作距离参照。拍摄练习投篮，检查篮球和网结各自的轮廓。',
    'From outside the sidelines use the rim as a distance reference. During shooting practice compare the outline of the ball with the knots in the net.',
  ),
  tram: l(
    '在有轨道交通的观景区取景，提前选定车身文字会经过的位置。比较车窗、车身与背景的清晰度。',
    'From a designated viewing area, pick a point where the lettering on a passing tram will appear. Compare the windows, body and background.',
  ),
  arcade: l(
    '到有重复门框的走廊，从中线取景。把远端的一处花盆当作喷泉，比较画面两侧柱间缝隙的宽度。',
    'Stand on the centre line of a colonnade. Use a pot at the far end as a fountain. Compare the gaps between columns on opposite sides.',
  ),
  viaduct: l(
    '从允许拍摄的固定观景点选一座桥。先在桥上定好构图，再等待列车进入预留的位置。',
    'Frame a bridge from a designated public viewpoint. Choose the camera angle first, then wait for a train to enter the space you left.',
  ),
  lantern: l(
    '把纸灯或带花纹的灯罩放在前景，保留背景招牌。固定白平衡拍两张，比较灯纸纹理和暗处木纹。',
    'Frame a patterned lamp against a distant sign. Fix white balance and compare paper texture and dark wood in two exposures.',
  ),
  bookshop: l(
    '请同伴站在书架前两步，侧向窗户。把近眼放在上方交点，让书脊颜色提示工作环境。',
    'Ask a friend to stand two steps in front of a bookcase with a window to one side. Place the near eye near an upper third and keep the book colours visible.',
  ),
  lighthouse: l(
    '在岸边的公共观景台找一根固定灯柱。放大检查灯柱边缘，再看旁边水面的反光。',
    'From a public waterfront viewpoint find a fixed lamp. Magnify the edge of the post and compare it with the reflections beside it.',
  ),
  regatta: l(
    '从岸上拍横渡的小船，先找船号或有字的帆。用船体判断是否合焦，浪花判断快门是否足够快。',
    'From shore find a crossing boat with a sail number or lettering. Check focus on the hull and judge shutter speed from the spray.',
  ),
  kites: l(
    '在公园用一只随风飘动的彩旗代替风筝。先让旗杆与背景分开，再按旗面纹理来选择快门。',
    'Try a colourful flag moving in the wind. Separate the pole from the background and use the fabric pattern to judge shutter speed.',
  ),
  pagoda: l(
    '用有层叠屋檐的建筑代替塔。向侧面挪动，留出檐角与树枝间的空隙，再对入口文字合焦。',
    'Try a building with projecting eaves. Move sideways until the branches clear the roof corners, then focus on the entrance lettering.',
  ),
  balloon: l(
    '找远近分布的彩色屋顶。站定后先用较宽的视角拍，再适当拉长焦距，留心边缘的颜色。',
    'Find colourful roofs at several distances. Keep your position and compare a wide view with a tighter one. Watch the colours at the frame edges.',
  ),
  windmill: l(
    '用风车玩具代替大风车，把固定转轴当作焦点。用快慢两档快门检查叶尖是否拖线。',
    'Use a pinwheel and focus on its axle. Compare the blade tips at a fast and a slow shutter speed.',
  ),
}

type Edit = Partial<Pick<Lesson, 'title' | 'task' | 'concept' | 'why'>> & {
  one?: Localized
  two?: Localized
  three?: Localized
}

// Keep the same teaching sequence, but give the real control or observation for
// steps that otherwise depend on a keyboard, an overlay or simulated distances.
const edits: Record<number, Edit> = {
  265: {
    one: l(
      '用长焦镜头靠近花朵至最近对焦距离以内，半按再全按。检查对焦框颜色和剩余张数。',
      'Move closer than the telezoom can focus. Half-press, then fully press. Check the AF frame and remaining shot count.',
    ),
    three: l(
      '恢复对焦优先，换 RF28-70mm 并转到 70 mm。退到 35 厘米以外，半按确认绿框后拍摄。',
      'Restore Focus and mount the RF28-70mm at 70 mm. Step back beyond 35 cm and confirm focus before shooting.',
    ),
  },
  267: {
    three: l(
      '再拍一张，观察快门关闭后 BUSY 持续多久。等相机恢复后放大暗部比较。',
      'Shoot again. Time the BUSY display after the shutter closes. Compare magnified shadows when the camera is ready.',
    ),
    why: l(
      '处理可能与曝光一样长。拍摄连续光轨时，给处理预留间隔。降噪无法修复机震。',
      'Processing can take as long as the exposure. Leave time for this gap when shooting trails. Noise reduction cannot undo camera shake.',
    ),
  },
  2: {
    concept: l(
      '混合式自动会把拍照前约 2–4 秒的片段编成当天的摘要短片。变焦声和机身晃动也可能被录进去。',
      'Hybrid Auto combines about 2–4 seconds before each shot into a digest movie for the day. Zoom noise and camera movement may also be recorded.',
    ),
  },
  4: {
    three: l(
      '半按回取景再松开。确认触摸快门关闭，轻触屏幕上的标尺。半按至框变绿，记下快门与光圈，全按拍摄。',
      'Half-press to return, then release. With Touch Shutter off, tap the chart on screen. Half-press for a green frame, read shutter speed and aperture and shoot.',
    ),
  },
  19: {
    concept: l(
      '光圈值越小，开口越大。焦点前后看起来够清楚的一段叫景深。看远处的灯点，焦外光斑越大，背景越难看清。',
      'A smaller f-number opens the aperture wider. Depth of field is the range that looks acceptably sharp. Watch distant lights. Larger blur discs mean softer background detail.',
    ),
    why: l(
      '在 70 mm、f/2.8 对焦 3 米，按常见全画幅观看条件估算，约 2.86–3.15 米内看起来清楚。11 米处的书脊应该已经很难读。',
      'For typical full-frame viewing, 70 mm at f/2.8 focused at 3 m gives roughly 2.86–3.15 m of acceptable detail. Book spines at 11 m should be hard to read.',
    ),
  },
  23: {
    three: l(
      '按三角回放键和星号下方的放大键，检查花蕊前后各约一厘米的细节有没有保留。',
      'Press playback and the magnifier below the star. Check for detail a centimetre either side of the flower centre.',
    ),
  },
  26: {
    why: l(
      '假设容许弥散圈直径为 0.029 mm，35 mm、f/8 的超焦距约 5.32 米。对焦 5.5 米给远景留一点余量。计划放大输出时应重新检查。',
      'With a 0.029 mm circle of confusion the hyperfocal distance at 35 mm and f/8 is about 5.32 m. Focusing at 5.5 m gives the distance a little margin. Check again for large prints.',
    ),
  },
  28: {
    why: l(
      '先稳定机身，用相同焦距在同一位置拍两次。放大检查移动窗框的竖边和静止参照物，比较缩短曝光后的变化。',
      'Steady the camera and photograph two passes at the same focal length. Inspect the window edges and a fixed reference as you shorten the exposure.',
    ),
  },
  29: {
    task: l(
      '保持在 1/100–1/160 秒，等摆球转向时拍一张轮廓清楚的照片。',
      'Stay between 1/100 and 1/160 sec. Shoot at the turn for a sharp outline.',
    ),
  },
  31: {
    task: l(
      '用 120–150 mm 和 Tv 凝固横向运动，让车身上的文字清晰可辨。',
      'Use Tv at 120–150 mm to freeze lateral motion and keep lettering on the car legible.',
    ),
    why: l(
      '示范中的赛车横移约 18 米/秒，曝光 1/2500 秒期间移动约 7 毫米。拍得越近，画面中的位移越明显。放大检查车身编号。',
      'At 18 m/s the car in the example moves about 7 mm during 1/2500 s. The closer you are, the more of the frame that movement covers. Magnify the racing number.',
    ),
  },
  32: {
    task: l(
      '固定机位，让赛车留下短拖影，同时保持 ISO 不高于 200。',
      'Keep the camera still for a short blur on the car and keep ISO at 200 or lower.',
    ),
    why: l(
      '同样的车速和距离，1/200 秒的影迹约为 1/2500 秒的 12.5 倍。比较车身编号和固定背景，决定想保留多少动感。',
      'With speed and distance unchanged, 1/200 s gives about 12.5 times the trail of 1/2500 s. Compare the number with the fixed background and decide how much motion to show.',
    ),
  },
  33: {
    task: l(
      '用短曝光抓住夜街车灯的形状，同时避免明显欠曝。',
      'Use a short exposure to retain the shapes of headlights at night without severe underexposure.',
    ),
  },
  34: {
    task: l(
      '架稳相机，给车灯留下长轨迹，把 ISO 降到 400 以内。',
      'Use support, lengthen the headlight trails and reduce ISO to 400 or below.',
    ),
  },
  41: {
    why: l(
      '短曝光收到的光较少。ISO 6400 提高画面亮度，暗墙上的颗粒也容易看见。把这一张留给下一课，在相同放大倍率下比较。',
      'A short exposure gathers little light. ISO 6400 lifts the image brightness and grain is easy to see on the dark wall. Keep the frame for a comparison at the same magnification in the next lesson.',
    ),
  },
  53: {
    why: l(
      '示范中明暗相差约四档。优先让背景保留层次，有意让脸部沉入暗影。',
      'In this example the scene spans about four stops. Keep the bright background detailed and let the face fall into shadow.',
    ),
  },
  58: {
    task: l(
      '用伺服自动对焦和整个区域追踪赛车，尽量拍清车身边缘。',
      'Track a car with Servo and Whole area AF. Aim for crisp body edges.',
    ),
  },
  62: {
    task: l(
      '用电子快门、高速连拍+ 和伺服抓住电车，检查每张照片里的边缘。',
      'Use electronic shutter, High-speed continuous + and Servo to catch the tram. Inspect the edges in each frame.',
    ),
  },
  64: {
    task: l(
      '留在 P 和 ISO 100，用程序偏移加快快门，缩短赛船的拖影。',
      'Stay in P at ISO 100 and use program shift for a faster shutter and less motion blur.',
    ),
  },
  69: {
    three: l(
      '先半按对准远处有反差的轮廓。若难以合焦，改 MF 放大确认。全按并松开，等定时结束。再全按一次并松开可提前结束。',
      'Half-press on a distant contrast edge. If AF struggles, use MF and magnify. Press fully and release, then let the timer finish. A second full press and release ends it early.',
    ),
  },
  71: {
    task: l(
      '在可用的 C1 槽位注册 Av 人像组合，再用 C1 拍一张浅景深人像。先确认原设置可以覆盖。',
      'Use an available C1 slot for an Av portrait setup, then recall it for shallow depth. Check that the old settings can be replaced first.',
    ),
    why: l(
      '把常用的光圈与识别对象一起保存，切回人像时可以少改几项。注册后再确认调用的值。',
      'Recalling aperture and subject priority together saves setup time. Check the recalled values after registering.',
    ),
  },
  72: {
    task: l(
      '用可覆盖的 C2 槽位注册 Tv、伺服和车辆检测。切到 C2 抓清赛车。',
      'Choose a C2 slot you can overwrite. Register Tv, Servo and Vehicles, then recall it to freeze a car.',
    ),
  },
  75: {
    why: l(
      '示范用约 3000 K 的暖光，钨丝灯预设约 3200 K。若白釉仍明显偏黄或偏蓝，下一课用 K 值进一步校正。',
      'The warm light in the example is near 3000 K. Tungsten is about 3200 K. If white glaze still looks yellow or blue, refine the Kelvin value in the next lesson.',
    ),
  },
  78: {
    why: l(
      '可靠设置适合在约 5200 K 光线下比对实物。让花与灰卡同受光，保持白平衡固定，比较风光与可靠设置下的绿叶和花瓣。',
      'Faithful is designed for comparison with a subject under light near 5200 K. Light the flower and a grey card together. Keep WB fixed and compare leaves and petals in Landscape and Faithful.',
    ),
  },
  85: {
    concept: l(
      '持续全按快门并向一个方向转动，相机会拼合画面。近处栏杆可能因视差错位，移动目标也可能留下接缝。',
      'Hold the shutter fully down while turning in one direction. The camera assembles the panorama. Check near railings for parallax and moving subjects for seams.',
    ),
    three: l(
      '回放时沿远岸从左到右检查接缝。若局部错位，避开太近的栏杆或走动的人，用相同转速重试。',
      'Check the distant shore from left to right in playback. For visible seams, avoid nearby railings or passing people and repeat at a steady speed.',
    ),
  },
  88: {
    three: l(
      '让车保持在中央附近，跟着车转动，平稳按下快门后继续跟随。',
      'Follow the car near the centre, press smoothly and keep panning after the release.',
    ),
    concept: l(
      '随主体同向转动，背景相对画面移动。额外的摇摄辅助取决于镜头兼容性。先练习平稳跟随。',
      'Turn with the subject so the background moves across the frame. Additional panning assistance depends on the lens. Practise a smooth follow-through first.',
    ),
  },
  91: {
    concept: l(
      '夜景人像用兼容的外接闪光灯照亮人物，靠较慢的快门记录夜色。R8 没有内置闪光灯。先拍一张测试人与环境的明暗关系。',
      'Night Portrait lights the person with a compatible external flash and uses a slower shutter for the surroundings. The R8 has no built-in flash. Take a test frame to balance the two.',
    ),
  },
  100: {
    task: l(
      '在 40–50 mm 选微缩景观，把水平场景框放在中线略下方，让帆船落在清晰带内。',
      'Choose Miniature effect at 40–50 mm. Set the horizontal scene frame just below centre with the boat inside the sharp band.',
    ),
  },
  108: {
    task: l(
      '在 155–175 mm 取景，抓住清晰的车身轮廓，ISO 不超过 1600。',
      'Frame at 155–175 mm. Aim for a sharp body outline with ISO no higher than 1600.',
    ),
    two: l(
      '按 Q/SET 选伺服和车辆检测。回取景，在 Tv 用主拨盘设约 1/3200 秒，半按看 ISO 是否超限。',
      'Use Q/SET for Servo and Vehicles. Return to shooting, set about 1/3200 s in Tv with the Main dial and half-press to check the ISO limit.',
    ),
    why: l(
      '160 mm 让车身占比较大，1/3200 秒有助于拍清横移的车头。若 ISO 太高，试缩短焦距并略放慢快门，看轮廓是否仍清楚。',
      'At 160 mm the car fills much of the frame. Try 1/3200 s to keep the moving nose sharp. If ISO rises too far, zoom out a little and test a slightly slower shutter.',
    ),
  },
  109: {
    task: l(
      '手持拍摄。鸟眼靠右上，背景明显虚化，快门至少 1/640 秒，ISO 不超过 1600。',
      'Handhold with the eye near the upper right and a soft background. Use at least 1/640 sec. with ISO at 1600 or below.',
    ),
    why: l(
      '示范用 400 mm、f/8、1/800 秒，自动 ISO 约 1250。若 ISO 太高，试退到较短焦距并等待光线改善。回看眼边与远处树叶的清晰差别。',
      'At 400 mm, f/8 and 1/800 s the example used about ISO 1250. If ISO rises too far, try zooming out and wait for better light. Compare the eye edge with leaves in the distance.',
    ),
  },
  110: {
    task: l(
      '用偏冷的 3200–3600 K，让车灯拉出一段光轨，把 ISO 控制在 500 以内。',
      'Use a cool 3200–3600 K setting for headlight trails and keep ISO at 500 or below.',
    ),
    why: l(
      '以 45 mm、1/8 秒试拍。车灯越近、横向越快，轨迹越长。3400 K 保留偏冷的街道与较暖车灯之间的差别。',
      'Start at 45 mm and 1/8 s. Nearer or faster crossing lights draw longer trails. A 3400 K setting keeps a contrast between the cooler street and warmer lights.',
    ),
  },
  111: {
    task: l(
      '让脸靠近右三分线，面部正常曝光。保留明显的背景虚化，把 ISO 控制在 400 以内。',
      'Place the face near the right third, expose for it and keep the background soft. Stay at or below ISO 400.',
    ),
  },
  113: {
    concept: l(
      '先写下想要的画面，再把它拆成位置、清晰范围和亮度。决定哪种色彩和明暗最接近你记忆里的日落。',
      'Describe the image first, then separate position, depth and brightness. Choose the colour and tone closest to your memory of sunset.',
    ),
    why: l(
      '示范用 Av、28 mm、f/8、ISO 100、−2/3 EV 和日光白平衡保留晚霞。也可试 M、1/25 秒。暮色变化很快，按当时的云层亮度微调。',
      'The example uses Av, 28 mm, f/8, ISO 100, −2/3 EV and Daylight WB. Try M at 1/25 s too. Twilight changes quickly, so adjust for the brightness of the clouds.',
    ),
  },
  114: {
    two: l(
      '先看一次完整路线。等动物背向跑远、身体转为侧面。',
      'Watch a complete pass. Wait for the animal to run away and turn side-on.',
    ),
    three: l(
      '在远弯横穿时拍，用路边参照物核对距离。',
      'Shoot the far crossing. Use landmarks beside the path to check the distance.',
    ),
    task: l(
      '选一段宠物常跑的路线，在距你约 17–19 米的弯道，用 100–160 mm 拍下环境和跑姿。',
      'Choose a familiar route for a pet. At a turn roughly 17–19 m away, use 100–160 mm to show both the setting and its stride.',
    ),
    one: l(
      '先选定不挡路线的固定机位。左手托 RF100–400mm，转变焦环到约 135 mm，把运动方向和周围环境留在画内。',
      'Find a fixed position clear of the route. Support the RF100–400mm with your left hand and zoom to about 135 mm. Leave room for movement and surroundings.',
    ),
  },
  115: {
    task: l(
      '在动物迎面接近到约 12 米时，用单次自动对焦拍摄，比较重新合焦前后的眼部细节。',
      'Use One-Shot as the animal approaches at about 12 m. Compare the eyes before and after reacquiring focus.',
    ),
    concept: l(
      '单次自动对焦锁住半按那一刻的距离。迎面跑来的宠物会继续接近，仍在框里，眼睛却可能已经跑出清晰范围。',
      'One-Shot locks distance at the half-press. As a pet approaches, its eyes may leave the sharp range while still appearing inside the frame.',
    ),
    one: l(
      '先用约 300 mm、Tv 和 1/1600 秒。按机背 Q/SET 选自动对焦操作，主拨盘改为单次。半按合焦后故意等半秒再拍，找出宠物身后最清楚的一段草地。',
      'Start near 300 mm in Tv at 1/1600 s. Press Q/SET, select AF operation and turn Main to One-Shot. Wait half a second after focus, then shoot. Find the sharpest grass behind the pet.',
    ),
  },
  116: {
    task: l(
      '换成伺服，保持 260 mm 以上焦距。在宠物从远处跑近到约 10 米时，保持对焦拍下一张。',
      'Switch to Servo and keep at least 260 mm. Maintain focus as the animal approaches and shoot at about 10 m.',
    ),
    two: l(
      '宠物入画就半按快门，把蓝框留在头部，观察它逐渐变大。保持半按，避免反复松手。',
      'As the pet enters the frame, half-press and keep the blue frame on its head. Watch it grow in the picture while maintaining pressure.',
    ),
  },
  117: {
    task: l(
      '动物背向跑远时，用伺服和低速连拍，在约 13–15 米处记录跑姿。',
      'Use Servo and low-speed continuous shooting to record an animal running away at around 13–15 m.',
    ),
    two: l(
      '等宠物转过近处的弯道，逐渐跑远。若眼睛被挡住，保持框跟在背部，检查焦点有没有跳向背景。',
      'Watch the pet turn away and grow smaller. If the eye disappears, keep the frame on its back and check for a jump to the background.',
    ),
  },
  118: {
    task: l(
      '用 350–400 mm、动物检测和自动眼睛检测拍摄跑来的狗。让近眼靠近左上三分交点。',
      'Use 350–400 mm, Animals and Auto eye detection on an approaching dog. Keep the near eye close to the upper-left thirds crossing.',
    ),
    concept: l(
      'R8 的动物检测包括狗、猫、鸟和马。眼睛很小或被毛挡住时，观察框是否回到头部。必要时改用手选对焦区域。',
      'The R8 supports dogs, cats, birds and horses. When fur hides the eye or it looks tiny, see whether AF follows the head. Select an AF area yourself if needed.',
    ),
    one: l(
      '从约 180 mm 找到狗。按机背 MENU → AF 1，选伺服、动物和自动眼睛检测，再切回红色拍摄标签。',
      'Start around 180 mm to find the dog. In rear MENU → AF 1 choose Servo, Animals and Auto eye detection, then return to the red Shooting tab.',
    ),
  },
  119: {
    task: l(
      '在约 6 米的近弯用 100–125 mm 拍横穿的宠物，尽量冻住头部，给尾巴留空间。',
      'At a near turn around 6 m away, use 100–125 mm to freeze the head of a crossing pet while leaving room for its tail.',
    ),
  },
  120: {
    task: l(
      '用 MF 和 300–370 mm 对准 17–19 米外的转弯位置预对焦，等动物侧身经过，拍清头部和身体。',
      'Pre-focus in MF at 300–370 mm on a turn 17–19 m away. Wait for a side-on pass and aim for a sharp head and body.',
    ),
    three: l(
      '等宠物侧身穿过预先对好的标志，头部接近左三分线时拍。比较毛发和脚下草叶，分辨失焦与横向拖影。',
      'Wait for a side-on crossing of the pre-focused marker. Shoot as the head approaches the left third. Compare fur and grass to separate missed focus from motion blur.',
    ),
  },
  122: {
    task: l(
      '用 Tv 恢复 1/3 级增量，在 1/125 和 1/250 秒之间找出两个中间速度，分别拍一次电车。',
      'In Tv restore one-third increments. Find the two intermediate speeds between 1/125 and 1/250 sec. Photograph the tram at each one.',
    ),
    why: l(
      '同一位置、同样车速，1/160 秒的拖影比 1/200 秒长约四分之一。放大到相同倍率看车身边缘，看看这一步的差别是否值得提高 ISO。',
      'At the same point and speed, 1/160 s gives about a quarter more blur than 1/200 s. Compare the edges at the same magnification. Is the extra sharpness worth a higher ISO?',
    ),
  },
  124: {
    task: l(
      '保留手选 ISO 整级设置。保持 M 和 f/4，用 1/100 秒观察自动 ISO 如何随光线变化，寻找整档之间的读数。',
      'Keep whole stops for manual ISO. In M at f/4 and 1/100 sec., look for intermediate Auto ISO values as the light changes.',
    ),
  },
  125: {
    concept: l(
      '自动包围曝光按设定间隔留下独立照片。先比较天边高光，再比较船身暗部，选择最合适的一张。',
      'Bracketing saves separate exposures at the selected spacing. Compare sky highlights and hull shadows before choosing one.',
    ),
  },
  127: {
    why: l(
      '50 mm、f/11 对焦 3 米，远界约 4.8 米。用 7 米标尺作对照，观察清晰度如何逐渐下降。',
      'At 50 mm and f/11 focused at 3 m, the far limit is about 4.8 m. Use the 7 m chart to see sharpness fall away gradually.',
    ),
    three: l(
      '按住再松开上面分配的预览键，观察 4.5 米处的清晰度。拍后放大看 7 米处，把实际模糊程度与预览比较。',
      'Hold and release the assigned button to inspect sharpness at 4.5 m. Shoot, magnify the 7 m chart and compare the actual blur with your preview.',
    ),
  },
  137: {
    three: l(
      '把白纸板放在暗侧补光。保留轻微阴影，先不用后方灯。近眼合焦后拍摄。',
      'Bring a white card to the shaded side. Keep a little shadow, leave the rim off and focus on the near eye.',
    ),
    one: l(
      '机顶转盘选 Av，食指转快门后的主拨盘至 f/4。让人物面向大窗或大面积柔光灯，摄影者靠近光源取景。',
      'Select Av on the mode dial and f/4 with the Main dial behind the shutter. Face the sitter towards a broad window or diffused lamp and stand beside the light.',
    ),
    two: l(
      '把光源放在相机一侧，尽量靠近镜头方向，略高于人物眼睛。观察鼻影，试用白纱窗帘柔化窗光。',
      'Place the light just beside the camera and slightly above the sitter’s eyes. Check the nose shadow. Try a sheer white curtain to soften window light.',
    ),
  },
  138: {
    concept: l(
      '从相机后方看，左右移灯改变鼻影朝向，升降灯位改变阴影向下延伸的距离。每次只改一个方向，以近眼反光和脸颊阴影作判断。',
      'From behind the camera, move the light sideways to turn the nose shadow. Raise it to change how far the shadow falls. Adjust one direction at a time and watch catchlights and cheeks.',
    ),
    one: l(
      '在 Av 保持 f/4。机位和人物不动，把主灯移到摄影者左前方约 45°。只有窗光时，请人物侧转，再绕到熟悉的角度取景。',
      'Keep f/4 in Av. With camera and sitter fixed, move the key about 45° to camera left. With daylight alone, turn the sitter and move around to restore the same view.',
    ),
  },
  139: {
    three: l(
      '撤远反光板，让暗侧明显变深，关闭后方灯。拍后检查两眼之间的明暗交界。',
      'Move the reflector farther away to deepen the shadows. Leave the rear lamp off. Inspect the transition between the eyes.',
    ),
  },
  140: {
    task: l(
      '保留上一课的侧光和固定曝光。只移动反光板，让暗侧眼睛重新可辨。',
      'Keep the previous side light and manual exposure. Move only the reflector to reveal the shaded eye.',
    ),
    one: l(
      '把主灯放到相机右侧，略高于眼睛，先在白纸板远离人物时拍一张。',
      'Set the key on camera right just above eye level. Take a reference with the white card well away from the sitter.',
    ),
    two: l(
      '把白纸板从暗侧逐步靠近脸部。保持主灯位置、功率和相机曝光不变。',
      'Bring white card closer to the face on the shadow side. Leave the key position, power and camera exposure fixed.',
    ),
    title: l('用白纸板找回暗侧眼睛', 'Recover the shaded eye with white card'),
  },
  141: {
    two: l(
      '在人物左后方加一盏小灯，朝向头发与肩部。保持主灯与曝光不变，避开镜头直射。',
      'Add a small lamp behind the sitter on camera left, aimed at hair and shoulder. Keep the key and exposure fixed. Avoid shining into the lens.',
    ),
  },
  142: {
    task: l(
      '在暖色台灯下，用相机 K 白平衡校正肤色。观察白纸或灰卡的偏色，找出合适的设定。',
      'Use Kelvin WB to correct skin tone under a warm lamp. Watch the colour of white paper or a grey card as you adjust.',
    ),
    one: l(
      '用约 3200 K 的灯照亮人物，减少窗光干扰。相机先用 K 白平衡 5200 K 拍一张。',
      'Light the sitter with a lamp near 3200 K. Reduce stray daylight. First set the camera to Kelvin WB at 5200 K.',
    ),
  },
  143: {
    task: l(
      '用 M 固定拍摄参数，改变主灯亮度，观察曝光标尺从偏暗回到零附近。',
      'Fix the camera in M. Change only the key brightness until the meter moves from underexposure to near zero.',
    ),
    two: l(
      '用灯具上的调光控制逐步加亮。也可让台灯靠近人物。每次变化后松开快门重新半按。',
      'Turn up the lamp gradually, or bring it closer. Release and half-press again to meter after each change.',
    ),
    concept: l(
      '锁定快门、光圈和 ISO 后，灯光变化会直接改变照片亮度。照到脸上的光量翻倍约增一档。灯具功率刻度可能不是线性的，按测光变化判断。',
      'Once shutter speed, aperture and ISO are fixed, changing the light changes picture brightness. Twice as much light on the face adds about one stop. Use the meter, as lamp controls may be nonlinear.',
    ),
    why: l(
      'ISO 100 时，f/4、1/250 秒对应约 EV 12。若标尺起初在 −2 附近，可分几次加亮。回放检查额头纹理，肤色明暗会影响测光。',
      'At ISO 100, f/4 and 1/250 s correspond to about EV 12. If the meter starts near −2, add light in stages. Skin tone affects metering, so check forehead texture in playback.',
    ),
  },
  144: {
    two: l(
      '主灯在相机右侧约 60°，高出眼睛约 30°。用白纸板轻补暗侧，后方小灯勾出轮廓。',
      'Place the key 60° to camera right and about 30° above eye level. Add a little fill from white card and outline the sitter with a lamp behind.',
    ),
    why: l(
      '示范在 f/3.5、1/200 秒下自动选到约 ISO 125。如果现场读数超过 400，先试着让主灯靠近人物，再检查留白区有没有亮斑。',
      'The example used about ISO 125 at f/3.5 and 1/200 s. If you see more than ISO 400, bring the key closer. Check the title area for bright spots.',
    ),
  },
  145: {
    why: l(
      '25p 每秒记录 25 帧，4K UHD 每帧有 3840×2160 个像素。先检查水面是否自然流动，再暂停观察帆顶与边缘距离。',
      '25p records 25 frames per second. Each 4K UHD frame contains 3840×2160 pixels. Watch the water in motion, then pause to check space around the mast.',
    ),
  },
  167: {
    one: l(
      '机顶选 Av，变焦环拉到 50 mm，主拨盘设 f/4。先试 ISO 400。半按快门，若慢于 1/125 秒，适当提高 ISO 后再查。',
      'Choose Av and 50 mm, then set f/4 with the Main dial. Try ISO 400 first. Half-press and check the speed. Below 1/125 s, raise ISO a little and check again.',
    ),
  },
  172: {
    task: l(
      '在 Q 速控中改用车辆检测。选择伺服与 1/800 秒或更快的快门，拍清行车标志或车身文字。',
      'Select Vehicles in Quick Control. Use Servo at 1/800 s or faster to freeze a route sign or lettering on the vehicle.',
    ),
    concept: l(
      'R8 可尝试检测列车前部。拍侧面电车时先找追踪框。若相机没有认出车身，改用手选对焦区域跟住窗框或编号。',
      'The R8 can try to detect the front of a train. For a side view, check for a tracking frame. If detection fails, use a selected AF area on a window edge or number.',
    ),
    three: l(
      '让标志接近画面中央略偏下，半按跟住，到预定位置全按。放大比较编号和背景，判断糊的是车身还是整张照片。',
      'Half-press on the sign just below centre. Track it and shoot at the chosen position. Magnify the number and compare it with the background to see where blur occurred.',
    ),
    why: l(
      '车身若以每秒 5.5 米横移，曝光 1/1000 秒时只移动约 5.5 毫米。车离得更近或焦距更长时，要再检查快门是否够快。',
      'At 5.5 m/s a vehicle travels about 5.5 mm in 1/1000 s. Check the speed again if the vehicle comes closer or you zoom in.',
    ),
  },
  175: {
    why: l(
      '猫即使坐着，随时也会转头。1/500 秒给头部动作留一点余量。f/8 增加近眼前后的清晰范围，自动 ISO 适应明暗。',
      'Even a seated cat can turn suddenly. Use 1/500 s for a little margin, f/8 for depth around the near eye and Auto ISO for changes in light.',
    ),
  },
  177: {
    task: l(
      '在水族馆把检测的被摄体设为无，改用伺服和单点对焦。先试 1/500 秒或更快，用 ISO 3200 以内拍清鱼眼。',
      'In an aquarium set Subject to detect to None. Use Servo and 1-point AF. Begin at 1/500 s or faster and try to keep the eye sharp at ISO 3200 or lower.',
    ),
    why: l(
      '示范约用 f/2.8 和 ISO 1600。尾鳍摆动比头部快，眼睛清楚时尾鳍仍可能柔化。若连眼睛都糊，先检查反光和对焦框。',
      'The example is near f/2.8 and ISO 1600. A tail can blur while the eye stays sharp. If the eye is soft too, check glass reflections and AF placement first.',
    ),
  },
  178: {
    task: l(
      '用电子快门、单拍和 1/8000 秒左右的速度，预判网球越网时刻。先用 230–270 mm，拍清网带上方的球。',
      'Use electronic shutter and single shooting around 1/8000 s. Anticipate a crossing above the net. Begin at 230–270 mm and look for a sharp outline.',
    ),
    concept: l(
      '长焦会同时放大球体和拖影。较短的曝光可以缩短拖影，但电子快门逐行读取时，快速移动的圆球仍可能变形。',
      'Zooming in magnifies both the ball and blur. A short exposure limits the trail. The electronic shutter reads successive rows, so a fast ball can still look distorted.',
    ),
    three: l(
      '先看两次过网路线。用单次自动对焦半按锁定相近距离的网带，重新构图。球接近中央、略高于网带时全按。若拍迟了，下一球就提前一点。',
      'Watch two crossings. With One-Shot, half-press to lock the net tape at the crossing distance. Reframe and press fully when the ball reaches centre just above the tape. If late, anticipate the next one.',
    ),
    why: l(
      '球若横移约 13 米/秒，1/8000 秒内只移动约 1.6 毫米。改用 1/2000 秒时拖影约为四倍，但可以少用两档 ISO。比较球缝与暗部颗粒。',
      'At 13 m/s the ball travels about 1.6 mm in 1/8000 s. At 1/2000 s the trail is four times as long, but you can reduce ISO by two stops. Compare seams and shadow grain.',
    ),
  },
  179: {
    one: l(
      '在场边找到无遮挡的篮圈。约 135 mm 取景，把篮圈放在中央略偏右下。机顶选 Tv，主拨盘设 1/1600 秒，ISO 自动。',
      'Choose a clear view from the sideline. At about 135 mm place the rim just below and right of centre. Choose Tv, set 1/1600 s with the Main dial and use Auto ISO.',
    ),
    three: l(
      '用单次自动对焦对准篮圈，半按锁定，保持构图。篮球下落、即将触圈时按到底短连拍。放大回放，挑出球心最接近圈口的那一帧。',
      'In One-Shot half-press to lock focus on the rim and keep the framing steady. Start a short burst just before the descending ball reaches it. Magnify the sequence and find the ball closest to the rim.',
    ),
    why: l(
      '球接近篮圈后留给人的反应时间很短。以篮圈作固定参照，略早开始连拍能增加候选照片，单帧的清晰度仍要靠足够快的快门。',
      'There is little time to react near the rim. Start a burst a little early to get more choices. A fast shutter still determines how sharply each frame records the ball.',
    ),
  },
  180: {
    task: l(
      '在 Q 中改用灵活区域自动对焦 1。以伺服、100–110 mm 和 1/1000 秒或更快的速度，拍清主帆上的编号。',
      'In Q select Flexible Zone AF 1. Use Servo, 100–110 mm and 1/1000 s or faster for a readable sail number.',
    ),
    three: l(
      '把自动对焦区域放在左上方，半按跟住帆号，注意给桅杆和前进方向留空间。全按后放大看数字和浪花边缘。',
      'Move the AF zone towards the upper left. Half-press to track the number. Leave room above the mast and ahead of the boat. Shoot and magnify the number and spray.',
    ),
    why: l(
      '100 mm 便于同时交代浮标和其他船只。1/1250 秒有助于凝固船身与浪花。距离更近时，若帆号边缘仍有重影，再缩短曝光。',
      'At 100 mm you can include a buoy and other boats. Try 1/1250 s to freeze hull and spray. If a nearer sail number still blurs, shorten the exposure.',
    ),
  },
  181: {
    task: l(
      '使用 SCN 摇摄和灵活区域自动对焦 1，以 60–70 mm 跟随经过的列车。让车窗轮廓清楚、背景拉成线。',
      'Use SCN Panning and Flexible Zone AF 1 at 60–70 mm. Follow a passing train for a defined window frame and streaked background.',
    ),
    two: l(
      '先看车头会从哪一侧进入。变焦到约 70 mm，半按跟住驾驶室，以腰部带动上身沿行进方向平稳转动。',
      'Watch which way the train approaches. At about 70 mm half-press on the cab. Turn from the waist at a steady rate in the direction of travel.',
    ),
    why: l(
      '附加的主体模糊补偿取决于镜头兼容性。把驾驶室保持在同一位置，按下后继续跟随。车窗仍糊时试较弱的摇摄效果。',
      'Extra subject blur correction depends on lens compatibility. Keep the cab in one place and follow through. If windows still blur, try a weaker panning effect.',
    ),
  },
  182: {
    three: l(
      '半按核对 1/500 秒或更快、ISO 800 以内，等飘带舒展再拍。放大查看风筝骨架和飘带末端，最后检查画面边缘。',
      'Half-press to check for 1/500 s or faster and ISO 800 or lower. Shoot as the tails unfurl. Magnify the kite frame and the ends of the streamers, then inspect the edges of the photo.',
    ),
  },
  183: {
    concept: l(
      '近距离开到 f/2.8 时，焦点前后能看清的范围很窄。先找出目标字母，再比较前后两排键帽。身体前后晃动一点就可能改变结果。',
      'At close range and f/2.8, very little in front of or behind the focus point looks sharp. Choose a letter first, then compare the rows on either side. Even slight swaying can change the result.',
    ),
    three: l(
      '半按退出设置再松开。关闭触摸快门，轻触屏幕上的字母边缘。重新半按，等绿框再全按。按十字键左下的回放键，放大比较键帽。',
      'Half-press to exit and release. With Touch Shutter off, tap the edge of the letter on screen. Half-press for green, shoot and use the playback button below left of the cross keys to compare the rows.',
    ),
  },
  184: {
    one: l(
      '把表和相机固定好，从机身焦平面标记量约 1.1 米。变焦到约 340 mm。若不能合焦，稍微退后。机顶选 Av，主拨盘设 f/11。',
      'Steady the watch and camera. Allow about 1.1 m from the focal plane mark and zoom to roughly 340 mm. If AF fails, back up a little. Choose Av and set f/11 with Main.',
    ),
    why: l(
      '长焦放大机震，脚架和两秒延时能让相机稳定。f/11 增加景深。慢门时秒针仍可能移动，检查固定的轴心、时标和表带。',
      'Long lenses magnify shake. A tripod and two-second delay allow settling time. At f/11 depth increases, but the second hand may move during a long exposure. Check the pivot, indices and strap.',
    ),
  },
  185: {
    one: l(
      '先退到能同时拍全瓶肩和碗口的位置，再转变焦环到约 58 mm。机顶选 Av，用食指转主拨盘设 f/8。',
      'Step back until both the shoulder of the bottle and the bowl rim fit. Set the zoom near 58 mm, choose Av and turn the Main dial to f/8.',
    ),
    two: l(
      '把瓷瓶摆到窗边，让光从相机左侧约 70°、略高处照来。用白纸板从右边补光，慢慢移远，直到瓶肩出现细长亮带，暗侧仍有纹理。',
      'By a window, let light fall from about 70° to camera left and slightly above. Use white card on the right and ease it back until a long highlight forms on the shoulder and the shaded glaze still shows detail.',
    ),
    three: l(
      '把对焦框放在亮带旁边的纹理上。按机背右上 AF-ON，合焦后拍摄。放大查看釉面，亮带若盖住花纹，转动瓶子再拍。',
      'Place the AF frame over texture beside the highlight. Press AF-ON at upper right on the back, focus and shoot. Magnify the glaze. If the reflection hides the pattern, rotate the bottle and repeat.',
    ),
  },
  186: {
    task: l(
      '把白色杯沿作为中性参照。先用示例的 4400 K 拍一张，再按现场光线校正白色，保留茶汤本身的颜色。',
      'Use a white rim as a neutral reference. Start at the example’s 4400 K, then adjust to the light on site. Keep the natural colour of the tea.',
    ),
    one: l(
      '保持同一处窗光，先用自动白平衡拍一张。按机背左上 MENU，在红色拍摄 4 的第 1 项「白平衡」中选择色温 K。',
      'In steady window light make one Auto WB exposure. Press MENU at upper left on the back. Open White balance, first on red Shooting 4, and select K.',
    ),
    two: l(
      '用食指转主拨盘到 4400 K，按 Q/SET 确认。对照杯沿，偏蓝就提高 K 值，偏黄就降低。每次改 100–200 K。',
      'Turn the Main dial to 4400 K and press Q/SET. If the rim looks blue, increase K. If it looks yellow, decrease it. Try steps of 100–200 K.',
    ),
  },
  188: {
    task: l(
      '给玻璃瓶一侧勾出亮边，让字标没有刺眼反光。用单次自动对焦拍清小字。',
      'Outline one edge of a glass bottle and keep harsh reflections off the label. Use One-Shot AF to capture the small print.',
    ),
    one: l(
      '把台灯放到瓶子左后方，朝瓶沿照，灯泡留在画外。让窗光从相机右侧约 55° 照来。慢慢转动瓶子，让两道反光避开标签。',
      'Put a lamp behind and left of the bottle, aimed at its edge, with the bulb out of frame. Let window light fall from about 55° to camera right. Turn the bottle until both reflections clear the label.',
    ),
    two: l(
      '按机背中央 Q/SET，用上下键选自动对焦操作，主拨盘选 ONE SHOT。再选单点自动对焦，把小框对准字母的边缘。',
      'Press the rear Q/SET button. Select AF operation with up/down and turn Main to ONE SHOT. Choose 1-point AF and put the frame over a letter edge.',
    ),
  },
  189: {
    two: l(
      '变焦到约 70 mm，距琴弦约 65 厘米。把机身固定在斜上方，对准第十二品。用主拨盘设 f/11，先拍一张看前后品丝。',
      'Set about 70 mm at roughly 65 cm from the strings. Steady the camera at a slant above the neck. Focus at the twelfth fret, turn Main to f/11 and shoot a reference.',
    ),
  },
  192: {
    one: l(
      '机顶选 Av，主拨盘调到 f/4。先在清晰度为 0 时拍一张，记下焦点与机位。',
      'Choose Av and set f/4 with the Main dial. Take a reference at Clarity 0. Remember the focus point and camera position.',
    ),
  },
  193: {
    task: l(
      '在台灯下用电子前帘和 1/500 秒拍一组小物件。分别在防闪烁开、关时比较相邻照片的亮度。',
      'Use electronic first curtain at 1/500 s on a small object under a desk lamp. Compare brightness between successive frames with anti-flicker on and off.',
    ),
    three: l(
      '半按返回，留意 Flicker! 提示。先连拍几张，再关闭防闪烁重拍。若画面亮度始终一致，换另一盏灯再试。',
      'Half-press to return and watch for Flicker! Shoot a short burst. Disable anti-flicker and repeat. If the frames all match, try another lamp.',
    ),
    why: l(
      '示范中的灯以 120 Hz 闪动，1/500 秒只覆盖一段周期。R8 普通防闪烁拍摄针对 100 或 120 Hz。有些灯不会被检测到，没出现提示也能拍照。',
      'The example lamp flickers at 120 Hz. At 1/500 s you capture part of a cycle. Standard anti-flicker targets 100 or 120 Hz. Some lamps go undetected. You can still shoot without the warning.',
    ),
  },
  195: {
    task: l(
      '留在绿色 A+。用机身 MENU 打开 3×3，把远处的彩色屋顶或旗帜放在左上交点，保留周围地貌。',
      'Stay in green A+. Use MENU to enable 3×3, place a colourful roof or flag on the upper-left crossing and leave space for the surroundings.',
    ),
    three: l(
      '半按退出菜单。先在约 65 mm 取景，镜头稍向右下转，让彩色主体移到左上交点。重新合焦拍一张，检查画面下方的线条。',
      'Half-press to exit. Start near 65 mm. Aim slightly down and right to move the colourful subject to the top-left crossing. Refocus, shoot and check the lines below it.',
    ),
    why: l(
      '主体放高，画面下方就能交代地貌和高度。A+ 让你先专心找位置。转回 Av 后，同名设置在红色拍摄 9 第 3 项。',
      'A high subject leaves room below for the terrain and a sense of height. A+ lets you concentrate on placement. In Av, find the same setting in row 3 of red Shooting 9.',
    ),
  },
  196: {
    one: l(
      '机顶选 Av，转主拨盘设 f/5.6。机背 MENU → 拍摄 4 → 白平衡，选 K 并用主拨盘设 4600。校正点在中央时先拍一张杯沿。',
      'Select Av on the mode dial, then f/5.6 with Main. In MENU → Shooting 4 → White balance choose K and turn Main to 4600. With the shift centred, take a reference of the rim.',
    ),
    why: l(
      '示范的光约 4400 K，在 4600 K 下向 B 移两格能缓和黄调。现场若本来就偏蓝，改向 A 调。这里转速控转盘会设置白平衡包围，单点微调用十字键。',
      'The example light is near 4400 K, so B2 reduces the warmth at 4600 K. If your reference looks blue, try A instead. Quick Control here sets WB bracketing. Use the cross keys to shift one point.',
    ),
  },
  197: {
    title: l('从背屏速控把 ISO 提高两档', 'Raise ISO by two stops on the rear screen'),
    task: l(
      '在 Av 用 INFO 找到整页拍摄设置。按 Q/SET 把 ISO 从 400 提高到 1600。拍两张同一根琴弦，比较快门速度。',
      'In Av use INFO to find the full shooting settings screen. Press Q/SET and raise ISO from 400 to 1600. Photograph the same string twice and compare shutter speeds.',
    ),
    concept: l(
      '背屏速控有一整页参数，通常是黑底，能看到快门、光圈和 ISO。若反复按 INFO 仍找不到，在 MENU → 拍摄 9 → 拍摄信息显示 → 屏幕信息设置中检查这页是否勾选。',
      'Look for the full screen of settings, typically on black, showing shutter speed, aperture and ISO. If INFO skips it, check that screen in MENU → Shooting 9 → Shooting info. disp. → Screen info. settings.',
    ),
    one: l(
      '机顶选 Av。在 70 mm、f/5.6 和 ISO 400 下对准琴弦，拍一张并记下快门。眼睛离开取景器，松开快门，按十字键左上方 INFO 切换背屏。',
      'Choose Av. Aim at a string at 70 mm, f/5.6 and ISO 400. Shoot and note the speed. Take your eye away from the finder, release the shutter and cycle INFO above and left of the cross keys.',
    ),
    three: l(
      '半按结束速控。按 INFO 切回实时取景，或用电子取景器瞄准同一根弦。保持光线、机位和光圈不动再拍。按回放键和 INFO 查看两张快门。',
      'Half-press to finish Quick Control. Use INFO for live view or frame through the viewfinder. Keep light, position and aperture unchanged. Shoot the same string and compare both speeds with playback and INFO.',
    ),
    why: l(
      '相同亮度下，ISO 连翻两次，曝光时间约缩至四分之一。示范从 1/30 秒到 1/125 秒。现场可从其他速度起步，注意金属细边和木纹中的噪点。',
      'Doubling ISO twice cuts exposure time to about a quarter at equal brightness. The example goes from 1/30 to 1/125 s. Your starting speed may differ. Check metal edges and grain in the wood.',
    ),
  },
  198: {
    three: l(
      '半按退出，对准亮窗或桥塔，保持机位全按三次。等每次曝光结束再拍下一张。按回放键和 INFO 比较高光与暗部，最后清零补偿和 AEB。',
      'Half-press to exit and focus on a lit window or tower. Keep framing fixed and press fully three times, letting each exposure finish. Compare highlights and shadows in playback with INFO. Reset compensation and AEB.',
    ),
  },
  199: {
    one: l(
      '把腕表和机身固定，从焦平面标记量约 1.1 米。镜身拨 AF，先试 Av、340 mm、f/11 和单次自动对焦。若不能合焦，略退后。',
      'Steady the watch and camera about 1.1 m apart, measuring from the focal plane mark. Select AF on the lens and try Av, 340 mm, f/11 and One-Shot. If focus fails, move back slightly.',
    ),
  },
  200: {
    concept: l(
      '如果灯光以 100 Hz 闪烁，每个周期约 1/100 秒。1/250 秒只能取到其中一段，同一构图的几次曝光仍可能有亮暗差。',
      'If the light flickers at 100 Hz a cycle lasts 1/100 s. At 1/250 s you capture only part of the cycle, so identical framing can still give different brightness.',
    ),
    two: l(
      '按机背十字键中央 Q/SET，选「防闪烁拍摄」。出厂布局在右列返回箭头下方。按 INFO 检测，读提示后转主拨盘选启用。',
      'Press Q/SET in the centre of the cross keys and choose Anti-flicker shoot. In the default layout it sits under the return arrow on the right. Press INFO to detect, read the result and use Main to enable.',
    ),
    three: l(
      '半按返回，对键帽字母合焦。连拍数张并比较亮度。未检测到闪烁时也可换灯，再用 Q/SET 和 INFO 复测。拍完恢复原设置。',
      'Half-press to return and focus on the key lettering. Compare several frames. If no flicker is detected, try a different lamp and repeat the Q/SET and INFO check. Restore your settings when done.',
    ),
    task: l(
      '把电子前帘与 Q 速控结合起来。用 INFO 手动检测防闪烁，再以约 1/250 秒拍键帽文字。比较启用和关闭的效果。',
      'Use electronic first curtain and Quick Control. Check for flicker manually with INFO and shoot the key lettering around 1/250 s. Compare frames with anti-flicker enabled and disabled.',
    ),
  },
  201: {
    one: l(
      '先用手机拍下真机当前的按钮分配。左肩切静止图像，右肩选 Av。用 70 mm、f/4、ISO 400 和单次自动对焦。按机背 MENU，用 INFO 转到自定义功能，主拨盘到第 3 页。',
      'Photograph the current button assignments first. Choose stills and Av. Use 70 mm, f/4, ISO 400 and One-Shot. Press rear MENU, then INFO for Custom Functions. Turn Main to page 3.',
    ),
    three: l(
      '半按快门读数再松开。把小框对准棋子，拇指按星号左边的 AF-ON 合焦。松开拇指，先半按测光再全按。拍完保留分配继续下一课，或按记录还原。',
      'Half-press to read the meter and release. Aim at a chess piece and press AF-ON to the left of the star. Release your thumb, half-press to meter and shoot. Keep the setup for the next lesson or restore your earlier assignment.',
    ),
  },
  202: {
    one: l(
      '从固定看台先观察赛车路线。在 Tv 试 135 mm、1/2500 秒、自动 ISO。按 Q/SET 选伺服、整个区域和车辆。若追踪框找不到车身，先用灵活区域框住车头。',
      'Watch the course from the stands. In Tv try 135 mm, 1/2500 s and Auto ISO. Use Q/SET for Servo, Whole area and Vehicles. If tracking misses the car, use a flexible zone on the nose.',
    ),
    three: l(
      '车进入画面就按住 AF-ON，让蓝框跟住。食指全按后继续跟随，车经过再松开拇指。拍完把半按快门恢复为「测光和自动对焦启动」，再试一次。',
      'Hold AF-ON when the car enters. Follow the blue frame through release and lift your thumb after the pass. Restore Metering and AF start to the shutter half-press and try another pass.',
    ),
  },
  203: {
    one: l(
      '用 Tv、约 165 mm 和自动 ISO。先试 1/800 秒。确认半按快门能启动对焦。按机背 MENU，打开自定义功能 3 第 4 项，记下静止图像栏右按钮原有的功能。',
      'Try Tv at about 165 mm, 1/800 s and Auto ISO. Check that half-press starts AF. In rear MENU open Custom Functions 3, row 4. Note the original right-key function for stills.',
    ),
    three: l(
      '取景时用十字键右键选动物，确认眼睛检测为自动。对准近眼半按，合焦后拍摄。回放检查眼睛反光，练完按记录恢复右键。',
      'While shooting, use the right cross key for Animals. Check Auto eye detection. Half-press on the near eye and shoot. Inspect the catchlight. Restore the original key assignment when finished.',
    ),
  },
  204: {
    two: l(
      '机背 MENU → 自定义功能 3 → 自定义按钮。先记下静止图像栏里 M-Fn 的原分配，改为景深预览，按 Q/SET。半按回到取景。',
      'Open rear MENU → Custom Functions 3 → Customize buttons. Note the current stills assignment for M-Fn and change it to Depth-of-field preview. Press Q/SET and half-press to exit.',
    ),
    three: l(
      '转主拨盘到 f/11，按住快门与主拨盘间的 M-Fn 再松开。观察前后品丝。拍后放大核对，恢复 M-Fn 原设置。出厂分配为「转盘功能设置」。',
      'Turn Main to f/11. Hold and release M-Fn between the shutter and Main. Check adjacent frets. Shoot, magnify and restore your original M-Fn assignment. The factory choice is Dial function settings.',
    ),
  },
  205: {
    one: l(
      '找水流与固定的石沿，同框架稳。打开 M，按拨盘当前分工试 35 mm、f/8、1/8 秒、ISO 100。若太亮，换光线较暗的位置。记下石沿亮度。',
      'Frame flowing water and a fixed edge from a tripod. Try M, 35 mm, f/8, 1/8 s and ISO 100 with your current dials. If too bright, look for softer light in shade. Note the edge brightness.',
    ),
    three: l(
      '转快门后方的主拨盘，把光圈收到 f/16。再用拇指速控转盘把快门放慢至 1/2 秒。比较石纹和水帘。练完将第 3 项切回原状态。',
      'Turn Main behind the shutter to stop down to f/16. Use Quick Control under your thumb to slow to 1/2 s. Compare rock texture and water. Restore your original row 3 setting afterwards.',
    ),
  },
  206: {
    three: l(
      '转机顶后侧的速控转盘到 ISO 400。半按核对快门，等脚步与背景分开再拍。结束后在「自定义转盘」恢复原分配，验证补偿能否按平时方式调节。',
      'Turn Quick Control at the back of the top plate to ISO 400. Half-press and check speed. Shoot as the feet clear the background. Restore the previous assignment in Customize dials and check your usual compensation control.',
    ),
  },
  207: {
    one: l(
      '支撑好 RF100–400mm，在 100 mm 找到鸟，再拉近到 400 mm。用 M、1/800 秒、f/8 和 ISO 400 起步，半按看表。先记下控制环原有分配。',
      'Support the RF100–400mm. Find the bird at 100 mm and zoom to 400 mm. Start in M at 1/800 s, f/8 and ISO 400. Half-press to meter. Note the ring’s current assignment.',
    ),
    three: l(
      '松开快门，用左手转控制环，焦距保持 400 mm。按现场光线把 ISO 调到曝光合适，再对准鸟眼合焦拍摄。放大看羽毛纹理。拍完恢复控制环的原有功能。',
      'Release the shutter button and turn the control ring with your left hand. Keep 400 mm. Set ISO for the light, refocus on the eye and shoot. Magnify feather detail. Restore the ring assignment afterwards.',
    ),
  },
  208: {
    title: l('只恢复一项，还是全部还原', 'Restore one assignment or all of them'),
    task: l(
      '在 C.Fn3 找到两种恢复方法。先保留真机已有分配，练习单独找回 M-Fn 的转盘功能，再用它设置 ISO。',
      'Find both ways to restore assignments in C.Fn3. Keep your existing setup. Practise restoring dial functions to M-Fn by itself, then use it to set ISO.',
    ),
    one: l(
      '机顶选 Av。先拍下 MENU → 自定义功能 3 的自定义按钮和转盘分配。进入第 6 项「清除自定义设置」，阅读确认画面。要保留现有方案，选取消。',
      'Choose Av. Photograph the current button and dial assignments in MENU → Custom Functions 3. Open row 6, Clear customized settings. Read the confirmation and choose Cancel to keep your setup.',
    ),
    two: l(
      '回第 4 项「自定义按钮」。在静止图像栏单独将 M-Fn 设为「转盘功能设置」，确认后半按退出。此时其他按钮仍是你原来的分配。',
      'Return to row 4, Customize buttons. Set only M-Fn for stills to Dial function settings. Confirm and half-press to exit. Your other buttons retain their assignments.',
    ),
    three: l(
      '试用 50 mm、f/4。按 M-Fn 到 ISO 组，用速控转盘从 100 调到 400。拍下茶汤，回放按 INFO 查 ISO。若平时另有用途，再把 M-Fn 设回拍照记录的功能。',
      'Try 50 mm and f/4. Cycle M-Fn to ISO and turn Quick Control from 100 to 400. Photograph the tea and check ISO with INFO in playback. If needed, restore M-Fn from your record.',
    ),
  },
  209: {
    task: l(
      '把一张有折痕的白纸放在窗边，旁边竖一支铅笔投下淡影。让白纸填满画面。在 A+ 里用主拨盘和 Q/SET 调亮，直到白纸看起来干净且仍有纹理。',
      'Put creased white paper by a window. Stand a pencil beside it to cast a faint shadow. Fill the frame with the paper. In A+ use Main and Q/SET to brighten it until it looks white with visible texture.',
    ),
    one: l(
      '左肩拨静止图像，右肩转 A+。若有模式说明，按机背十字键中央 Q/SET 确认。对准纸上明暗交界处半按，再全按拍一张。',
      'Select stills on the left shoulder and A+ on the right. If the mode guide appears, press the central Q/SET button. Half-press on the edge of the shadow on the paper and shoot.',
    ),
    two: l(
      '取景时按 Q/SET，首次出现说明时选确定。主拨盘选「亮度」，按 Q/SET。先从 0 加到 +1，按 Q/SET、MENU 后拍一张。若仍偏灰，再试更高值。',
      'From live view press Q/SET and accept the first message. Choose Brightness with Main and press Q/SET. Try +1 from 0, confirm with Q/SET, exit with MENU and shoot. Go higher if the paper still looks grey.',
    ),
    three: l(
      '按机背蓝色回放键，逐张比较折痕和铅笔投影。若折痕的亮边和白纸已经连在一起，退回一格再拍。',
      'Press the blue playback button. Compare the crease and pencil shadow frame by frame. Back off one step if the bright edge of the crease disappears into the white surface.',
    ),
    why: l(
      '示范雪地需要约 +2 才有白雪的感觉。白纸反光、窗光强度和取景范围都会影响现场需要的调整量。以折痕还能看清为准。',
      'The example snow takes about +2. Paper reflectivity, window light and framing change the adjustment on location. Use a crease you can still distinguish as your stopping point.',
    ),
  },
  210: {
    task: l(
      '在窗边请同伴与远处灯光或树叶拉开距离，也可用一只摆件代替。用 RF 28–70 的 70 mm 端，对照最高与最低可选背景模糊数值。',
      'Place a sitter by a window well in front of lights or leaves, or use a figurine. At 70 mm on the RF 28–70, compare the highest and lowest available Background blur values.',
    ),
    one: l(
      '机顶选 A+。用 70 mm 对准人物近眼或摆件上的小字，向左右挪动机位，让背景的亮点落在主体外侧。',
      'Set A+ and frame the near eye or fine print on the figurine at 70 mm. Move sideways until the bright spots sit clear of the subject.',
    ),
    two: l(
      '不用闪光。取景按 Q/SET，主拨盘选「背景模糊」，再按 Q/SET。先选较高值，按 Q/SET 确认、MENU 退出并拍照。机位不变，再以最低可选数值拍一张。',
      'Work without flash. Press Q/SET, choose Background blur with Main and press Q/SET. Select a high value, confirm with Q/SET, exit with MENU and shoot. Stay in place and repeat at the lowest available value.',
    ),
    three: l(
      '按回放键，放大查看两张的眼睛或小字。确认都清楚后缩小，对比身后同一处亮斑的大小。',
      'Press playback and magnify the eye or print in each shot. Once both are sharp, zoom out and compare the size of the same bright spot behind the subject.',
    ),
    why: l(
      '主角离背景越远，亮点大小越容易比较。回放时按 INFO 查看两张的实际光圈。若换成 RF 100–400，部分位置可能无法选择，再比较一遍即可。',
      'A large gap behind the subject makes changes in light size easier to see. Use INFO in playback to check both apertures. Try again with the RF 100–400, where some positions may be unavailable.',
    ),
  },
  211: {
    task: l(
      '找一处有阳光和阴影的回廊，或从房间里拍有纱帘的窗。固定画面，以反差 0 和 −2 拍两张，比较阴影中的格纹。',
      'Find a walkway in sun and shade or photograph a curtained window from indoors. Hold the framing steady. Shoot at Contrast 0 and −2 and compare patterns in the shade.',
    ),
    one: l(
      'A+ 下先用 28 mm，把窗框或门楣摆正。选一段明暗交界的纹理作为焦点，在亮度和反差都为 0 时拍下基准。',
      'Start at 28 mm in A+ and square up the door or window frame. Choose a textured edge between light and shadow. Make a reference at Brightness 0 and Contrast 0.',
    ),
    three: l(
      '对准同一条边缘重新合焦拍摄。回放放大比较阴影格纹，再看纱帘亮处有没有细节。若亮处已全白，单独降低亮度再试。',
      'Refocus on the same edge and shoot. In playback magnify the shadow pattern and inspect detail in the bright curtain. If it is blank white, try lowering Brightness separately.',
    ),
    why: l(
      '在同一构图比较 0 与 −2，能看出改变反差对中间调的影响。窗外过亮时，换一个角度少纳入直射光，往往比继续降低反差有效。',
      'Compare 0 and −2 in the same composition to see the effect on midtones. If the view outside is too bright, try an angle with less direct light before reducing contrast further.',
    ),
  },
  212: {
    task: l(
      '找两片颜色相近的叶子，或把橙子和红苹果摆到浅色桌面上。保持光线不变，比较三档饱和度下的色差。',
      'Find two leaves of similar colour or arrange an orange and a red apple on a pale table. Keep the light steady and compare their colours at three Saturation values.',
    ),
    one: l(
      '在 A+ 先试 45 mm，移动机位让两种颜色相邻，留一小块白纸在画面边缘。对准表面纹理，先拍一张。',
      'Try 45 mm in A+. Move until the colours sit next to each other. Leave a small patch of white paper at the edge. Focus on surface texture and shoot a reference.',
    ),
    three: l(
      '每个数值用 Q/SET 确认，按 MENU 回取景，拍下同一处纹理。回放先找最鲜艳的照片，再看哪一张最容易分清两种颜色。',
      'At each value confirm with Q/SET and exit with MENU. Photograph the same patch of texture. In playback identify the most vivid frame and then the one with the clearest colour separation.',
    ),
  },
  213: {
    task: l(
      '用一杯茶练习 A+ 的两项色调。先人为加入黄绿色，再逐项调回，看看白瓷和茶水的颜色怎样一起变化。',
      'Explore both A+ colour axes with a cup of tea. Introduce a yellow-green cast, correct one axis at a time and compare how the porcelain and tea change together.',
    ),
    one: l(
      '在白瓷杯里倒入茶水，靠近窗边。A+ 按 Q/SET，把「色调 1」设为 A2、「色调 2」设为 G2，每项用主拨盘调整、Q/SET 确认。按 MENU 退出拍第一张。',
      'Pour tea into a white cup near a window. In A+ press Q/SET. Set Color tone 1 to A2 and Color tone 2 to G2, using Main and confirming each with Q/SET. Press MENU to exit and take the first frame.',
    ),
    three: l(
      '按 Q/SET，把 G2 调至 M1，确认并按 MENU 退出。重新拍摄同一杯茶。回放时遮住茶汤，只比较杯沿，再揭开观察两张茶汤的色差。',
      'Press Q/SET, move G2 to M1, confirm and exit with MENU. Photograph the same tea again. In playback cover the liquid and compare the rims alone, then uncover it and judge the colour of the tea.',
    ),
  },
  214: {
    task: l(
      '用棋子或深浅两只杯子练习。先从 A+ 创意辅助的「预设」试 B&W，再把反差调至 +1。让深色物体边缘保留一条亮线。',
      'Practise with chess pieces or a light and a dark mug. Try B&W from Preset in A+ Creative Assist and set Contrast to +1. Keep a narrow highlight along the dark object.',
    ),
    three: l(
      '按 MENU 回到取景。让光从侧面照过来，对准浅色物体的边缘合焦。拍摄后放大，检查高光和暗部是否还能看出纹理。',
      'Exit with MENU. Use side light and focus on the edge of the lighter object. Shoot, magnify and look for texture in both highlights and shadows.',
    ),
  },
  215: {
    task: l(
      '用傍晚窗光下的静物代替帆船，组合 A2 和反差 −1。先查看 USER 里还有没有空位，保留已有的个人设置。',
      'Substitute a still life in evening window light for the sailboat. Combine A2 with Contrast −1. Check for a free USER slot first and preserve your existing presets.',
    ),
    two: l(
      '回到效果列表。按 INFO 或轻触屏幕上的「注册」，核对提示再选确定。已有三组预设时会要求覆盖。若都要保留，选取消，仍可拍下这次的配色。',
      'At the effect list press INFO or tap Register on screen. Read the message and choose OK. With three saved entries, another requires replacement. Choose Cancel if all are needed. You can still shoot with your current look.',
    ),
    three: l(
      '按 MENU 退出，拍一张。如果成功注册，回创意辅助暂时把色调 1 归零，再从「预设」调回刚存的 USER。核对 A2 和反差 −1，重拍并比较。',
      'Exit with MENU and shoot. If registration succeeded, return to Creative Assist, set Color tone 1 to zero and recall your new USER entry from Preset. Verify A2 and Contrast −1, then reshoot and compare.',
    ),
  },
  216: {
    task: l(
      '摆出三张不同颜色的纸，先拍蓝色单色版，再用星号键重设创意辅助，拍第二张。最后找到「保留创意辅助数据」的位置。',
      'Arrange three coloured sheets. Take a blue monochrome frame, reset Creative Assist with the star button and shoot again. Finish by locating Retain Creative Assist data.',
    ),
    one: l(
      'A+ 按 Q/SET，记下原有的创意辅助设置。用主拨盘分别把「单色」设为蓝色、「反差」设为 +2。每项按 Q/SET 确认，MENU 退出。拍一张，再按 Q/SET 回到列表。',
      'Press Q/SET in A+ and note your original effects. Use Main to set Monochrome to Blue and Contrast to +2. Confirm each with Q/SET and exit with MENU. Shoot and press Q/SET to return to the list.',
    ),
    three: l(
      '重新拍同一条折痕。回放看颜色和阴影。半按退出回放，再按 MENU，主拨盘到红色「拍摄 4」，查看第 2 项「保留创意辅助数据」。结束后按记录还原自己的设置。',
      'Photograph the same fold. Check colour and shadows in playback. Half-press to return and press MENU. Turn Main to red Shoot 4 and inspect row 2, Retain Creative Assist data. Restore your own settings from your notes.',
    ),
  },
}

export function fieldLesson(source: Lesson) {
  const { one, two, three, ...text } = edits[source.id] ?? {}
  const portrait = isPortrait(source.scene) ? portraitNotes(source.scene, source.look!) : undefined
  return {
    ...source,
    ...text,
    portrait,
    ...(portrait && { concept: portrait.guide.framing }),
    steps: [one ?? source.steps[0], two ?? source.steps[1], three ?? source.steps[2]],
  }
}

function portraitNotes(id: keyof typeof CAST, index: number) {
  const { name } = CAST[id]
  const { looks, welcome, close } = stories[id]
  const look = looks[index]!
  const { view, quiz, encourage, correction } = look
  const guide = portraitGuide(id, look)
  const lens =
    view.lens === 85
      ? l('用 RF85mm 定焦，前后移动取景。', 'Fit the RF85mm prime. Move to frame.')
      : l('用变焦环选焦距。', 'Use the zoom ring to frame.')
  const controls = l(
    'Av 模式，主拨盘调光圈。Q/SET 选「检测的被摄体」→「人物」。',
    'Set Av and turn Main for aperture. Q/SET → Subject to detect → People.',
  )
  const format = view.vertical ? l('竖幅', 'Vertical') : l('横幅', 'Horizontal')
  const crop = cropNames[view.crop]
  return {
    name,
    welcome,
    close,
    pose: look.pose,
    view,
    quiz,
    encourage,
    correction,
    framingLabel: l(format.zh + ' · ' + crop.zh, format.en + ' · ' + crop.en),
    guide,
    setup: l(
      lens.zh + controls.zh + guide.check.zh,
      [lens.en, controls.en, guide.check.en].join(' '),
    ),
  }
}

const practice: Record<string, Localized> = {
  'One-Shot AF': l(
    '按 Q/SET，自动对焦操作选单次。对一本竖放的书半按，保持绿框再全按。',
    'Press Q/SET and choose One-Shot AF. Half-press on an upright book, wait for green and press fully.',
  ),
  'Servo AF': l(
    '按 Q/SET 把自动对焦操作换成伺服。宠物靠近时持续半按，观察蓝框是否跟住头部。',
    'Use Q/SET to switch AF operation to Servo. Half-press as a pet approaches and check the blue frame on its head.',
  ),
  'Rule of thirds': l(
    '在 P 按机背左上 MENU，转主拨盘到拍摄 9。拍摄信息显示 → 显示网格线选 3×3，按 Q/SET。把近眼放在左上交点。',
    'In P press MENU at upper left and use the Main dial for Shooting 9. Choose Shooting info. disp. → Grid display → 3×3. Press Q/SET and place the near eye at the upper-left crossing.',
  ),
  'Luminance histogram': l(
    '在 Av 转速控转盘试两种曝光补偿。按三角回放键，再按十字键左上方的 INFO，比较柱状图的亮峰。',
    'Try two compensation values with the Quick Control dial in Av. Press playback, then INFO above and left of the cross keys. Compare the bright peaks in the histograms.',
  ),
}

export const fieldPractice = (entry: GlossaryEntry) => practice[entry.term.en] ?? entry.practice
