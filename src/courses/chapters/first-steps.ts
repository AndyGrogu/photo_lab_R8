import { local as l } from '../../i18n'
import { manual, place, range, set } from '../guide'
import type { Unit } from '../types'

export const firstSteps: Unit = {
  id: 1,
  title: l('第一次拿起 R8', 'Meet your R8'),
  description: l(
    '从按下快门开始，找到转盘、对焦框和回放里的拍摄信息。',
    'Make a picture, find the dials and AF frame, then read the shooting information in playback.',
  ),
  lessons: [
    {
      id: 1,
      scene: 'lake',
      manual: manual.grip,
      title: l('半按合焦，拍下红帆', 'Half-press for the red sail'),
      task: l(
        '用 A+ 先半按对焦，再拍一张红帆船居中、船身清楚的照片。',
        'In A+, half-press to focus first. Then make a sharp, centred picture of the red sailboat.',
      ),
      concept: l(
        '真机食指下的快门有两段行程。半按启动对焦和测光，继续按到底才拍照。左手从下方托住镜头，双肘轻靠身体。',
        'The shutter button under your index finger has two stages. Half-press for focus and metering, then press fully to take the picture. Support the lens from below and tuck your elbows in.',
      ),
      steps: [
        l(
          '把机顶左侧静止图像／短片开关拨到相机图标。右侧电源拨至 ON，模式转盘对准绿色 A+，展开镜头至 35 mm。',
          'Move the left shoulder switch to the still camera icon. Switch the power on at the right, turn the mode dial to green A+ and extend the lens to 35 mm.',
        ),
        l(
          '让船身居中，右手食指轻压机顶前方的快门到第一段，先停住。确认对焦框在船身上，跑到岸边就松开重试。',
          'Centre the hull. Lightly press the front shutter button with your right index finger and pause halfway. Check for a frame on the hull. If it lands on the shore, release and try again.',
        ),
        l(
          '保持半按，平稳按到底。按机背十字键下方的三角回放键，按右上角放大键检查船身与水面的分界。',
          'Without lifting your finger, press fully and smoothly. Press the triangular playback button below the rear cross keys and use the upper-right magnifier to check the waterline.',
        ),
      ],
      why: l(
        '35 mm 足以交代周围的湖面。先固定船的位置，再检查对焦框和船身边缘，能帮你区分对到了远岸，还是按快门时整张照片都晃了。',
        'At 35 mm there is space for the lake. With the boat in a fixed position, compare the focus frame and the hull edge. A sharp shore suggests missed focus. A whole frame of doubled edges suggests shake.',
      ),
      start: { mode: 'A+' },
      demo: { mode: 'A+' },
      goals: [set('mode', 'A+'), { type: 'prefocus' }, place(0.5, 0.5, 0.13)],
    },
    {
      id: 2,
      scene: 'street',
      manual: manual.hybrid,
      title: l('给按快门前留四秒', 'Give the moment four seconds'),
      task: l(
        '切到混合式自动，在街角预先取景，让行人留在画面中央附近。',
        'Select Hybrid Auto and hold a stable frame around the pedestrian before taking the shot.',
      ),
      concept: l(
        '真机的混合式自动会把照片前约 2–4 秒的片段编成当天的摘要短片。变焦声和抖动也可能录进去。本课评价静态照片。',
        'The camera can combine about 2–4 seconds before each photo into a daily digest. It can pick up zoom noise and shake. This exercise grades the still frame.',
      ),
      steps: [
        l(
          '静止图像开关保持不动。转动机顶右肩的模式转盘，让混合式自动图标对准白色标记。',
          'Leave the stills/movie switch on stills. Turn the mode dial on the right shoulder until the Hybrid Auto symbol lines up with the index mark.',
        ),
        l(
          '转镜头变焦环至约 40 mm，让行人和街角同时入画。停下变焦，等画面稳定。',
          'Turn the lens zoom ring to about 40 mm so the pedestrian and street corner share the frame. Finish zooming and let the view settle.',
        ),
        l(
          '先稳稳取景约四秒，再半按对焦、全按拍照。回放检查脚和头顶有没有被画框截掉。',
          'Hold the framing steady for about four seconds, half-press to focus and press fully. Check the feet and head for awkward cuts in playback.',
        ),
      ],
      why: l(
        '先把相机稳下来，照片与镜头前的短暂经过才都有可用的起点。',
        'Settling early gives both the still and the moments leading up to it a usable starting frame.',
      ),
      start: { mode: 'A+' },
      demo: { mode: 'Hybrid', focalLengthMm: 40 },
      goals: [set('mode', 'Hybrid'), place(0.5, 0.4, 0.15)],
    },
    {
      id: 3,
      scene: 'lake',
      manual: manual.auto,
      title: l('变焦环收紧画面', 'Tighten the frame with zoom'),
      task: l(
        '机位不动，把焦距从 28 mm 加到 60–70 mm，让红帆占更大面积，保留整条船和桅杆上方的空隙。',
        'From the same viewpoint, zoom from 28 mm to 60–70 mm to fill the frame. Keep the whole boat in view with space above the mast.',
      ),
      concept: l(
        '焦距以毫米表示。同一位置上，焦距越长，取景范围越窄。放大回放只改变观看大小，转变焦环才改变照片取景。',
        'Focal length is measured in millimetres. From a fixed position a longer lens sees a narrower view. Magnifying playback only changes how you inspect an image.',
      ),
      steps: [
        l(
          '在绿色 A+ 下，左手托住镜头，找印有毫米刻度的变焦环。将 28 对准刻线，观察两侧山岸。',
          'In green A+, cradle the lens in your left hand and find the zoom ring with millimetre markings. Line up 28 with the index and study both shores.',
        ),
        l(
          '保持站位，转变焦环到 60–70 mm。看船身变大时，两侧哪片岸线先离开画面。',
          'Stay in place and turn the zoom ring to 60–70 mm. As the hull grows, notice which part of the shore leaves the frame first.',
        ),
        l(
          '稍抬镜头，给桅杆顶部留出空隙，重新对准船身合焦拍摄。',
          'Tilt up a little for space above the mast. Refocus on the boat and shoot.',
        ),
      ],
      why: l(
        '同一位置拉到 70 mm 时，船的线性尺寸约为 28 mm 的 2.5 倍。示范回到 60 mm，给船头与桅杆留一点空间。',
        'At the same position the boat is about 2.5 times as large at 70 mm as at 28 mm. The example backs off to 60 mm for space around the bow and mast.',
      ),
      start: { mode: 'A+', focalLengthMm: 28 },
      demo: { mode: 'A+', focalLengthMm: 60 },
      demoPoint: { x: 0.5, y: 0.67 },
      goals: [range('focalLengthMm', 60, 70), range('distance', 17, 19), { type: 'sail' }],
    },
    {
      id: 4,
      scene: 'depth-row',
      manual: manual.p,
      title: l('P 挡交给谁做决定', 'Who decides in P?'),
      task: l(
        '选择 P 和单次自动对焦，拍清 3 米标尺。',
        'Use P and One-Shot AF to photograph the 3 m chart.',
      ),
      concept: l(
        'P 会配好快门和光圈，同时开放对焦、测光等选项。静止标尺适合单次自动对焦，半按合焦后真机显示绿框。',
        'P pairs a shutter speed with an aperture while you choose AF and metering. For a still chart use One-Shot AF. On the R8 a green frame confirms focus.',
      ),
      steps: [
        l(
          '机顶模式转盘选 P。找到机背屏幕右侧的十字键，按正中央的 Q/SET，在取景画面打开速控。',
          'Set the mode dial to P. Find the cross keys to the right of the rear screen and press their centre Q/SET button to open Quick Control over the shooting view.',
        ),
        l(
          '用拇指速控转盘或上下键选「自动对焦操作」，食指转快门旁的主拨盘选「单次自动对焦」。',
          'Use the Quick Control dial under your thumb or the up/down keys to select AF operation. With your index finger, turn the Main dial near the shutter to One-Shot AF.',
        ),
        l(
          '半按回到取景，先松开。轻触 3 米标尺，再半按，看到绿框后读出快门与光圈，最后全按。',
          'Half-press to return and release. Tap the 3 m chart, then half-press. Check for a green frame, read the shutter speed and aperture and press fully.',
        ),
      ],
      why: l(
        '用固定目标认识对焦反馈。下次遇到绿框落在背景上，即使相机提示成功，也要重新选点。',
        'Learn the focus confirmation on a known target. A green frame on the background still means you need to pick a new point.',
      ),
      start: { mode: 'A+' },
      demo: { mode: 'P', af: 'oneShot' },
      goals: [set('mode', 'P'), set('af', 'oneShot')],
    },
    {
      id: 5,
      scene: 'food',
      manual: manual.quick,
      title: l('用 Q 设置两秒自拍', 'Set a two-second delay with Q'),
      task: l(
        '把相机放上三脚架，用 P 挡和 2 秒自拍拍咖啡。',
        'Photograph the coffee from a tripod using P and the 2 sec. self-timer.',
      ),
      concept: l(
        'Q/SET 打开常用设置。驱动模式决定按下快门后何时拍、拍几次。2 秒自拍能让手指离开架上的相机后再曝光。',
        'Q/SET opens common settings. Drive mode determines when and how often the shutter fires. The two-second delay lets your hand leave the mounted camera before exposure.',
      ),
      steps: [
        l(
          '给桌上的咖啡取景。把相机架上三脚架，模式转盘对准 P，按机背十字键中央的 Q/SET。',
          'Frame the coffee on a tripod. Turn the mode dial to P and press Q/SET in the centre of the rear cross keys.',
        ),
        l(
          '速控画面用上下键选「驱动模式」。转快门旁的主拨盘，找到带数字 2 的自拍图标，半按回到取景。',
          'Use up/down on the Quick Control overlay to select Drive mode. Turn the Main dial beside the shutter until the timer icon with a 2 appears. Half-press to return.',
        ),
        l(
          '对准拉花半按合焦，全按一次就松手。等倒数、曝光都结束，再碰相机检查杯沿。',
          'Half-press on the latte pattern, press fully once and take your hand away. Wait for both the countdown and exposure to finish before checking the cup rim.',
        ),
      ],
      why: l(
        '静物不会跑掉，两秒足以避开手指按压时的震动。拍完记得把驱动拨回单拍。',
        'The coffee can wait. Two seconds lets the vibration from your finger settle. Return Drive to single shooting afterwards.',
      ),
      start: { mode: 'P' },
      demo: { mode: 'P', tripod: true, drive: 'timer2' },
      goals: [set('mode', 'P'), set('tripod', true), set('drive', 'timer2')],
    },
    {
      id: 6,
      scene: 'portrait',
      manual: manual.grip,
      title: l('用 M-Fn 找到 ISO', 'Find ISO with M-Fn'),
      task: l(
        '留在 P 挡，把感光度从 AUTO 改成 ISO 200，拍清靠近镜头的眼睛。',
        'Stay in P, change Auto ISO to ISO 200 and focus on the near eye.',
      ),
      concept: l(
        '真机的多功能按钮在快门附近，按它选中 ISO，再转速控转盘。ISO 影响记录亮度，固定 ISO 后相机会改用快门与光圈配合。',
        'The Multi-function button is near the shutter. Select ISO there and turn the Quick Control dial. ISO affects recorded brightness. Once fixed, P adjusts the speed and aperture.',
      ),
      steps: [
        l(
          '模式转盘选 P。在机顶快门旁找 M-Fn 小按钮，连续按几次，停在「闪光曝光补偿／ISO」这一组。',
          'Choose P. Find the small M-Fn button next to the shutter on top. Press it repeatedly until flash exposure compensation and ISO appear together.',
        ),
        l(
          '用右拇指转靠机背的速控转盘，调到 ISO 200。半按快门回到取景，确认 ISO 已离开 AUTO。',
          'Turn the Quick Control dial near the back with your right thumb to ISO 200. Half-press to return and check that ISO is no longer on Auto.',
        ),
        l(
          '等人物面部朝向光源，半按确认近眼，再全按。按回放键和屏幕右侧的 INFO，核对本张的 ISO。',
          'Wait until the face turns towards the light, half-press on the nearer eye and shoot. Press playback and INFO to the right of the screen to verify the recorded ISO.',
        ),
      ],
      why: l(
        '这里光线够用，可以固定较低的 ISO。检查设置和拍摄信息，可以分辨自动估算值与手动选定值。',
        'There is enough light here for a low fixed ISO. Comparing the control and playback helps distinguish an automatic reading from a manual choice.',
      ),
      start: { mode: 'P', iso: 0 },
      demo: { mode: 'P', iso: 200 },
      goals: [set('mode', 'P'), set('iso', 200)],
    },
    {
      id: 7,
      scene: 'dim-interior',
      manual: manual.area,
      title: l('单点对焦选对陶罐', 'Pin focus to the vase'),
      task: l(
        '从整个区域切换到单点自动对焦，只对准窗边主体。',
        'Switch from Whole area to 1-point AF and target the vase.',
      ),
      concept: l(
        '自动对焦操作回答“多久对一次”，自动对焦区域回答“从哪里找”。单点能帮你绕开前后重叠的物品。',
        'AF operation determines when to focus. AF area determines where to look. A single point helps separate overlapping objects.',
      ),
      steps: [
        l(
          '保持 P。按机背十字键中央 Q/SET，先把「自动对焦操作」设为「单次自动对焦」。',
          'Stay in P. Press Q/SET in the centre of the rear cross keys and first set AF operation to One-Shot AF.',
        ),
        l(
          '用上下键移到「自动对焦区域」，主拨盘选「单点自动对焦」。注意比它还小的图标是「定点自动对焦」。',
          'Move up or down to AF area. Use the Main dial for 1-point AF. The smaller symbol is Spot AF.',
        ),
        l(
          '半按返回后松开，触摸屏幕上的陶罐边缘放置对焦点。看到小框盖住罐口，半按确认绿色再全按。',
          'Half-press and release. Touch the pot’s edge on the screen to place the point. With the frame on the rim, half-press for green and press fully.',
        ),
      ],
      why: l(
        '平滑釉面缺少纹理，罐口或轮廓更容易判断焦点落在哪一层。',
        'Glaze can be nearly featureless. A rim or outline gives you a clearer indication of which plane is sharp.',
      ),
      start: { mode: 'P', afArea: 'whole' },
      demo: { mode: 'P', af: 'oneShot', afArea: 'point' },
      goals: [set('af', 'oneShot'), set('afArea', 'point')],
    },
    {
      id: 8,
      scene: 'portrait',
      manual: manual.shootingInfo,
      title: l('给眼睛一个落点', 'Place the near eye'),
      task: l(
        '在 P 挡从机身菜单打开 3×3 网格，把近眼放到左上三分交点附近。',
        'In P enable the 3×3 grid from the camera menu. Place the near eye close to the upper-left crossing.',
      ),
      concept: l(
        '九宫格把画面横竖各分三份，四个交点能帮你安排主体。网格只供取景。若模式转盘在绿色 A+，同样的入口在红色拍摄第 3 页第 4 项。',
        'A 3×3 grid divides each side into thirds and gives you four crossings for composition. The lines stay out of your photo. In green A+ the same menu item is on red Shooting page 3, row 4.',
      ),
      steps: [
        l(
          '在 P 按机背左上 MENU，按 INFO 切到红色拍摄标签。用快门旁的主拨盘翻到第 9 页，速控转盘选第 3 项「拍摄信息显示」。',
          'In P press MENU at the upper left of the back. Use INFO for the red shooting tab, the Main dial by the shutter for page 9, then the Quick Control dial for row 3, Shooting info. disp.',
        ),
        l(
          '按十字键中央 Q/SET，速控转盘选第 4 项「显示网格线」，再按 Q/SET。选 3×3，按 Q/SET 保存。半按返回。用 70 mm 稍向右下转，让近眼到左上交点。',
          'Press Q/SET in the centre of the cross keys. Turn Quick Control to row 4, Grid display, and press Q/SET. Choose 3×3 and press Q/SET to save. Half-press to return. At 70 mm aim slightly down and right to put the near eye on the upper-left crossing.',
        ),
        l(
          '在新构图重新选眼对焦，检查头顶和肩部边缘后拍摄。',
          'Refocus on the eye in the new composition. Check the head and shoulder edges, then shoot.',
        ),
      ],
      why: l(
        '近距离大幅转动相机可能改变原对焦平面。先构图再落焦比锁焦后大幅转动稳妥。',
        'At close range a large rotation can shift the original plane of focus. Compose first and refocus before shooting.',
      ),
      start: { mode: 'P' },
      demo: { mode: 'P', focalLengthMm: 70 },
      goals: [
        { type: 'operation', action: 'gridThirds' },
        set('mode', 'P'),
        place(1 / 3, 1 / 3, 0.07),
      ],
    },
    {
      id: 9,
      scene: 'street',
      manual: manual.display,
      title: l('第一次独立复盘', 'Your first independent review'),
      task: l(
        '用 35–50 mm、单张拍摄完成街角照片，让行人靠右，给左侧环境留空间。',
        'Use 35–50 mm and single shooting. Put the pedestrian on the right so the street can fill the left.',
      ),
      concept: l(
        '回放先看主体位置，再检查焦点，最后读快门、光圈和 ISO。把看到的效果和参数联系起来，每次重拍只动一个变量。',
        'On review, check placement, then focus, then speed, aperture and ISO. Connect one visible effect to a setting and change only one variable on the next attempt.',
      ),
      steps: [
        l(
          '按机背 Q/SET，选驱动模式，主拨盘切回单拍。半按返回，转变焦环到 35–50 mm。',
          'Press Q/SET on the back, find Drive mode and turn the Main dial back to single shooting. Half-press to return and zoom to 35–50 mm.',
        ),
        l(
          '让行人靠近右侧三分线，焦点留在行人身上。',
          'Place the walker near the right third and keep focus on them.',
        ),
        l(
          '按十字键下方的回放键，反复按屏幕右侧 INFO，看本张快门、光圈和 ISO。只改变取景方向再试一张。',
          'Press playback below the cross keys and cycle INFO beside the screen to read shutter speed, aperture and ISO. Change only your aim for a second picture.',
        ),
      ],
      why: l(
        '45 mm 让人物与街景同时出现。保留一侧空白能交代地点，也方便和居中构图比较。',
        'At 45 mm the person and the street both have a role. Off-centre space shows the location and makes a clear comparison with a centred frame.',
      ),
      start: { mode: 'P', drive: 'low' },
      demo: { mode: 'P', drive: 'single', focalLengthMm: 45 },
      goals: [set('drive', 'single'), range('focalLengthMm', 35, 50), place(2 / 3, 0.38, 0.1)],
    },
  ],
}
