import { local as l } from '../../i18n'
import type { MovieSettings } from '../../camera'
import { set, range } from '../guide'
import type { Unit } from '../types'

const record = <K extends keyof MovieSettings>(field: K, value: MovieSettings[K]) =>
  ({ type: 'movie', field, value }) as const
const manual = 'UG-04_Shooting-2_0030.html'
const size = 'UG-04_Shooting-2_0040.html'

export const movies: Unit = {
  id: 17,
  title: l('从单张到短片', 'From stills to movies'),
  description: l(
    '用红色按钮开始和结束录制。练习记录尺寸、运动模糊、慢动作和微缩。评分检查开录时的画面、相机设置和实际录制时长。',
    'Use the red button to start and stop. Explore frame rate, motion blur, slow motion and miniature effects. Grading uses your opening frame, camera settings and time spent recording.',
  ),
  lessons: [
    {
      id: 145,
      scene: 'lake',
      manual: size,
      title: l('第一段湖面短片', 'Your first lake clip'),
      task: l(
        '在 A+ 短片模式选 PAL、4K 25p，让帆船留在画内，平稳录制至少 2 秒。',
        'In A+ movie mode select PAL and 4K 25p. Hold the boat in the frame for at least two seconds.',
      ),
      concept: l(
        '照片看一个瞬间，短片还要照顾开始和结束。看清机顶左侧的短片开关和右侧的红色拍摄按钮。先稳定构图，停录后再移动。',
        'Locate the movie switch on the left shoulder and the red button on the right. Settle before starting and wait until the recording has stopped before moving.',
      ),
      steps: [
        l(
          '机顶左肩的静止图像／短片开关拨至短片图标，右肩模式转盘选绿色 A+。看画面上下裁去多少，给桅杆留出空隙。',
          'Move the stills/movie switch on the left shoulder to the movie icon. Turn the right mode dial to green A+. Check the top and bottom edges for space above the mast.',
        ),
        l(
          '按机背 MENU，在黄色设置 2 的「视频制式」选 PAL。切回红色拍摄 1 → 短片记录尺寸，选 4K UHD、25.00p 并确认。',
          'Press rear MENU and select PAL under Video system on yellow Set-up 2. Return to red Shooting 1 → Movie rec. size. Confirm 4K UHD at 25.00p.',
        ),
        l(
          '半按对准船身，按机顶右侧主拨盘旁的红色短片拍摄按钮开始。等计时至少 2 秒再按同一键停止，回放看首尾有没有晃。',
          'Half-press on the hull. Press the red movie shooting button beside the Main dial on the right to start. After at least 2 s press it again to stop. Check both ends for shake.',
        ),
      ],
      why: l(
        '25p 每秒记录 25 帧。4K 指画面像素数。放大看桅杆细节，再回到整个画面看水面是否自然流动。',
        '25p records 25 frames each second. 4K describes image dimensions. Inspect the mast for detail and the ripples for smoothness.',
      ),
      start: { mode: 'A+' },
      demo: { mode: 'A+' },
      movie: {
        start: { resolution: 'FHD', fps: 50 },
        demo: { resolution: '4K', fps: 25 },
        seconds: 2,
      },
      goals: [
        set('mode', 'A+'),
        record('system', 'PAL'),
        record('resolution', '4K'),
        record('fps', 25),
      ],
    },
    {
      id: 146,
      scene: 'waterfall',
      manual,
      title: l('让水流接得上', 'A continuous ribbon of water'),
      task: l(
        '用 Tv 拍 25p 的瀑布，快门设为 1/50 秒，锁定三脚架录 2 秒。',
        'Record the falls in Tv at 25p and 1/50 s. Use a tripod and record for two seconds.',
      ),
      concept: l(
        '25p 相邻两帧相隔 1/25 秒。每帧曝光 1/50 秒，水在半个帧间隔里留下短痕。常说的 180° 快门可以这样理解。',
        'At 25p each frame starts 1/25 s after the last. A 1/50 s exposure leaves a short trail over half that interval. This is the idea behind a 180-degree shutter.',
      ),
      steps: [
        l(
          '左肩开关切到短片，架好三脚架，同时纳入岩石与流水。按 MENU → 拍摄 1 → 短片记录尺寸，核对 PAL 的 25.00p。',
          'Select movies on the left shoulder and mount a tripod. Frame rocks and water together. Check for PAL 25.00p under MENU → Shooting 1 → Movie rec. size.',
        ),
        l(
          '模式转盘改为 Tv，食指转快门后方主拨盘至 1/50 秒。先对准水流旁的岩壁，等画面稳定。',
          'Turn the mode dial to Tv. Use the Main dial behind the shutter for 1/50 s. Aim at the rocks beside the water and let the view settle.',
        ),
        l(
          '按机顶红色短片按钮，至少 2 秒后再按停止。暂停看单帧水痕，再连续回放，比较岩石和水的边缘。',
          'Press the red movie button on top. After at least 2 s press it again to stop. Pause for individual streaks, then play through and compare the edges of rock and water.',
        ),
      ],
      why: l(
        '岩石清楚说明机位稳定。流动部分的轻微模糊让连续两帧更容易衔接。下课保持机位，换更短的曝光比较。',
        'Sharp rocks confirm camera stability. A little blur in moving water connects adjacent frames. Keep this viewpoint for the next exercise.',
      ),
      start: { mode: 'P', tripod: false },
      demo: { mode: 'Tv', shutterSeconds: 1 / 50, tripod: true },
      movie: { start: { fps: 25 }, demo: { fps: 25 }, seconds: 2 },
      goals: [
        set('mode', 'Tv'),
        record('fps', 25),
        set('shutterSeconds', 1 / 50),
        set('tripod', true),
      ],
    },
    {
      id: 147,
      scene: 'waterfall',
      manual: size,
      title: l('逐帧看清水滴', 'Water droplets frame by frame'),
      task: l(
        '同一瀑布切换到 NTSC、全高清 59.94p，Tv 设 1/500 秒，录至少 2 秒。',
        'Record the same falls for at least two seconds at NTSC Full HD 59.94p with Tv set to 1/500 s.',
      ),
      concept: l(
        '帧频决定多久取一张，快门决定这一张中水滴会走多远。两者一起调快，暂停时更容易看清飞溅形状，也要留意 ISO。',
        'Frame rate governs how often a frame begins. Shutter duration controls how far a droplet travels within it. Speed up both to study a splash, and watch the ISO.',
      ),
      steps: [
        l(
          '保持同一脚架和构图，左肩开关拨至短片。按 MENU → 黄色设置 2 → 视频制式，切换 NTSC，再去重选帧频。',
          'Keep the tripod and framing and set the left shoulder switch to movies. Use MENU → yellow Set-up 2 → Video system to choose NTSC before selecting the rate again.',
        ),
        l(
          '红色拍摄 1 → 短片记录尺寸，选 Full HD、59.94p。回到取景，Tv 用主拨盘调至 1/500 秒。',
          'In red Shooting 1 → Movie rec. size select Full HD at 59.94p. Return to shooting and set 1/500 s with the Main dial in Tv.',
        ),
        l(
          '按机顶红色按钮，录至少 2 秒后再按一次。暂停看水帘边缘，与上一课对照，然后检查 ISO。',
          'Press the red button on top, record at least 2 s and press it again. Pause at the waterfall’s edge, compare with the previous clip and check ISO.',
        ),
      ],
      why: l(
        '每帧进光时间约为上一课的十分之一。相机会先开大光圈，必要时再提高感光度。静帧清晰和连续观看舒服是两项不同的判断。',
        'Each exposure is about a tenth as long as before. The camera opens the lens and may raise ISO. Judge still-frame detail separately from how motion feels in playback.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 50, tripod: true },
      demo: { mode: 'Tv', shutterSeconds: 1 / 500, tripod: true },
      movie: {
        start: { resolution: '4K', fps: 25 },
        demo: { system: 'NTSC', resolution: 'FHD', fps: 59.94 },
        seconds: 2,
      },
      goals: [
        set('mode', 'Tv'),
        record('system', 'NTSC'),
        record('resolution', 'FHD'),
        record('fps', 59.94),
        set('shutterSeconds', 1 / 500),
      ],
    },
    {
      id: 148,
      scene: 'hoop',
      manual: 'UG-04_Shooting-2_0050.html',
      title: l('一秒钟的四倍慢放', 'Stretch one second into four'),
      task: l(
        '用全高清 100p 记录篮球至少 1 秒，Tv 设 1/500 秒。回放观察篮球穿过篮网。',
        'Record the basketball for at least one second at Full HD 100p and Tv 1/500 s. Watch the ball drop through the net in slow motion.',
      ),
      concept: l(
        '高帧频把更多瞬间存进相同的一秒。100 帧按 25p 回放需要四秒。R8 高帧频使用全宽 Full HD，实机不记录声音。',
        'High frame rates pack more observations into each second. One hundred frames played at 25p last four seconds. The R8 uses full-width Full HD without sound in this mode.',
      ),
      steps: [
        l(
          '切到短片。在 MENU → 设置 2 → 视频制式选 PAL。回到拍摄 1，第 3 项「短片裁切」关闭，第 2 项「高帧频」启用。',
          'Switch to movies. Set PAL under MENU → Set-up 2 → Video system. In Shooting 1 disable Movie cropping at row 3 and enable High Frame Rate at row 2.',
        ),
        l(
          '在同页「短片记录尺寸」确认 Full HD、100.00p。机顶模式转盘选 Tv，主拨盘设 1/500 秒。',
          'On that page confirm Full HD at 100.00p under Movie rec. size. Choose Tv on the mode dial and set 1/500 s with the Main dial.',
        ),
        l(
          '让篮筐和入网路径都在画面内。机顶红色短片键按一次开始，录满至少 1 秒再按停止。比较现场计时和慢放时长。',
          'Keep the rim and the ball in view. Press the red movie button once to start and again after at least 1 s to stop. Compare elapsed time with slow playback duration.',
        ),
      ],
      why: l(
        '短快门缩短每帧的拖影。慢放后可以看出篮球入网后横向减速，继续下落。若找不到 100p，先核对制式、尺寸与裁切。',
        'The short shutter reduces trails. Slow playback reveals the ball slowing sideways as it drops through the net. Check system, size and crop if 100p is unavailable.',
      ),
      start: { mode: 'Tv', shutterSeconds: 1 / 125 },
      demo: { mode: 'Tv', shutterSeconds: 1 / 500 },
      movie: {
        start: { resolution: '4K', fps: 25 },
        demo: { resolution: 'FHD', fps: 100 },
        seconds: 1,
      },
      goals: [
        set('mode', 'Tv'),
        record('resolution', 'FHD'),
        record('fps', 100),
        set('shutterSeconds', 1 / 500),
      ],
    },
    {
      id: 149,
      scene: 'skyline',
      manual,
      title: l('把蓝调留在一段镜头里', 'Lock a blue-hour exposure'),
      task: l(
        '三脚架固定江景，用 M、25p、1/50 秒、f/4、ISO 2500 连续录制至少 2 秒。',
        'Lock off the river view and record at least two seconds in M at 25p, 1/50 s, f/4 and ISO 2500.',
      ),
      concept: l(
        '一辆亮车开过时，自动曝光可能跟着亮度变化。先决定运动感和景深，再固定 ISO，同一段画面的基调更稳定。',
        'A bright vehicle can change an automatic reading. Choose motion rendering and depth first. Fix ISO to hold a consistent exposure across the shot.',
      ),
      steps: [
        l(
          '先将相机架稳。机顶左肩切短片，右肩转 M。按 MENU → 拍摄 1 → 短片记录尺寸确认 25.00p，取景保留桥塔和水面。',
          'Mount the camera securely. Choose movies on the left shoulder and M on the right. In MENU → Shooting 1 → Movie rec. size confirm 25.00p. Include the tower and water.',
        ),
        l(
          '主拨盘选 1/50 秒、速控转盘选 f/4。按快门旁 M-Fn 切到短片的白平衡／ISO 组，用速控转盘固定 ISO 2500。',
          'Set 1/50 s on the Main dial and f/4 on the Quick Control dial. Press M-Fn by the shutter for the movie White balance and ISO pair. Use the Quick Control dial for ISO 2500.',
        ),
        l(
          '按机顶红色按钮，等车灯通过，至少录 2 秒再按停。回放看灯光经过时，楼体有没有跟着忽明忽暗。',
          'Press the red button on top and let the lights pass. After at least 2 s press again to stop. Watch the buildings during playback for brightness jumps.',
        ),
      ],
      why: l(
        '现场约为 EV 5。固定三项后，灯光可以在画内运动，背景无需跟着明暗跳动。傍晚光线变化快，每条镜头之间仍应复测。',
        'The exercise is near EV 5. Fixed settings let lights move through the picture without changing the base exposure. Recheck between takes as daylight fades.',
      ),
      start: { mode: 'M', iso: 0, aperture: 2.8, shutterSeconds: 1 / 125 },
      demo: { mode: 'M', shutterSeconds: 1 / 50, aperture: 4, iso: 2500, tripod: true },
      movie: { start: {}, demo: { fps: 25 }, seconds: 2 },
      goals: [
        set('mode', 'M'),
        record('fps', 25),
        set('shutterSeconds', 1 / 50),
        set('aperture', 4),
        set('iso', 2500),
        set('tripod', true),
      ],
    },
    {
      id: 150,
      scene: 'dusk',
      manual: 'UG-04_Shooting-2_0130.html',
      title: l('给数码防抖腾出画面', 'Leave room for digital IS'),
      task: l(
        '手持 28 mm，用 Av、f/4 和普通短片数码 IS。关闭额外短片裁切，录至少 2 秒。',
        'Handhold at 28 mm in Av at f/4. Enable standard Movie digital IS, turn movie cropping off and record at least two seconds.',
      ),
      concept: l(
        '数码防抖需要边缘空间。打开后视角变窄，增强档会再收窄。先看船头与码头的间隔，再决定需不需要退一步。',
        'Digital stabilization uses room around the edges. The view narrows on activation and more so on Enhanced. Watch the gap between boat and jetty before changing position.',
      ),
      steps: [
        l(
          '把左肩开关拨至短片，RF28–70mm 的 STABILIZER 拨 ON，变焦环退至 28 mm。模式转盘选 Av，主拨盘设 f/4。',
          'Select movies on the left shoulder. Switch STABILIZER on the RF28–70mm to ON and zoom out to 28 mm. Choose Av and use the Main dial for f/4.',
        ),
        l(
          '按 MENU → 拍摄 1，关闭短片裁切。拍摄 7 → 影像稳定器模式 → 短片数码 IS，比较关、开、增强的画面边缘，再选开。',
          'Under MENU → Shooting 1 disable Movie cropping. In Shooting 7 → IS mode → Movie Digital IS compare the edges at Off, On and Enhanced. Select On.',
        ),
        l(
          '检查船头和帆顶仍有余量。手持时双肘贴身，按红色短片按钮录至少 2 秒，再按同一按钮停止。',
          'Check for space above the sail and ahead of the bow. Tuck your elbows in, press the red movie button and record at least 2 s. Press it again to stop.',
        ),
      ],
      why: l(
        '取景角度和镜头上刻的焦距是两件事。28 mm 给裁切留出余量，数码 IS 仍会改变画面范围。实机上应回放判断稳定效果。',
        'The engraved focal length stays at 28 mm even as the field narrows. Starting wide leaves room for the crop. Check the stabilization effect in real camera playback.',
      ),
      start: { mode: 'P', isOn: false, focalLengthMm: 50 },
      demo: { mode: 'Av', aperture: 4, focalLengthMm: 28, isOn: true, tripod: false },
      movie: { start: { crop: true }, demo: { digitalIs: 'on', crop: false }, seconds: 2 },
      goals: [
        set('mode', 'Av'),
        set('aperture', 4),
        range('focalLengthMm', 28, 28),
        set('isOn', true),
        set('tripod', false),
        record('crop', false),
        record('digitalIs', 'on'),
      ],
    },
    {
      id: 151,
      scene: 'lake',
      manual,
      title: l('为雪峰保留亮部', 'Protect detail in the snow'),
      task: l(
        '把短片模式转到 SCN，选 PAL，以全高清 25p 录 2 秒 HDR 短片，查看雪峰层次。',
        'Select SCN in movie mode. Record the snowy peaks as a PAL Full HD 25p HDR movie for at least two seconds.',
      ),
      concept: l(
        '同一个 SCN 转盘位置在照片和短片时含义不同。短片时它进入 HDR 记录。选择明暗反差大、移动较少的画面，比较天空与山脊。',
        'SCN changes meaning with the stills/movie switch. In movies it selects HDR recording. Choose a high-contrast view with little movement and compare the sky and ridge.',
      ),
      steps: [
        l(
          '左肩切到短片。按 MENU → 黄色设置 2 → 视频制式，选 PAL。让雪峰、阴影和帆船同时入画。',
          'Choose movies on the left shoulder. Select PAL in MENU → yellow Set-up 2 → Video system. Frame the snowy peaks, shadows and sailboat together.',
        ),
        l(
          '机顶右肩模式转盘选 SCN，确认进入 HDR 短片。看屏幕上的 Full HD、25p，稳住机身。',
          'Turn the right mode dial to SCN. Check for HDR movie recording, Full HD and 25p on the screen and steady the camera.',
        ),
        l(
          '按红色短片按钮开录，再按停录，间隔至少 2 秒。与第 145 课比较雪线细节，也留意水面边缘。',
          'Use the red movie button to start and stop at least 2 s apart. Compare the snow line with lesson 145 and watch edges on the water.',
        ),
      ],
      why: l(
        'HDR 的目标是减少亮部细节丢失。画面变化太快时，实机合成可能出现重影。把亮部纹理和运动边缘分开看。',
        'HDR aims to retain highlights. Fast movement can introduce ghosting in real composites. Inspect bright textures and moving edges separately.',
      ),
      start: { mode: 'P' },
      demo: { mode: 'SCN' },
      movie: {
        start: { system: 'NTSC', fps: 29.97 },
        demo: { system: 'PAL', resolution: 'FHD', fps: 25 },
        seconds: 2,
      },
      goals: [
        set('mode', 'SCN'),
        record('system', 'PAL'),
        record('resolution', 'FHD'),
        record('fps', 25),
      ],
    },
    {
      id: 152,
      scene: 'skyline',
      manual,
      title: l('把十秒车流压成两秒', 'Ten seconds of traffic in two'),
      task: l(
        '架稳机位，选短片创意滤镜中的微缩景观效果、5 倍回放。让桥塔位于清晰带内，录至少 10 秒。',
        'Use a tripod and the Miniature effect movie filter at 5×. Keep the bridge tower in the sharp band and record at least ten seconds.',
      ),
      concept: l(
        '从高处看，窄清晰带和加速运动容易让街景像模型。先看哪条路最有动作，再让清晰带和单点自动对焦都落在这一层。',
        'From above, a narrow sharp band and fast motion can suggest a model town. Pick an active road and place the sharp band and single AF point together.',
      ),
      steps: [
        l(
          '架稳相机，左肩切到短片，右肩转创意滤镜。按 Q/SET 选左上滤镜图标，再按 Q/SET 打开列表。主拨盘选微缩景观效果短片并确认。',
          'Mount the camera. Select movies on the left and Creative filters on the right. Press Q/SET, select the top left filter icon and press Q/SET again. Turn Main to Miniature effect movie and confirm.',
        ),
        l(
          '再按 Q/SET，选左列第 2 格回放速度，主拨盘设 5 倍。让水平场景框居中，把单点对焦框和桥塔都放到清晰带里。',
          'Press Q/SET again. Choose the second icon on the left and turn Main to 5×. Keep the horizontal scene frame centred with both the AF point and tower inside it.',
        ),
        l(
          '按机顶红色短片按钮开始。保持机身不动，实际录满至少 10 秒再按一次。回放检查车流，核对约 2 秒的片长。',
          'Press the red movie button on top to start. Keep the camera still for at least 10 actual seconds before pressing again. Play back the traffic and check for about 2 s of footage.',
        ),
      ],
      why: l(
        '回放时长等于录制时长除以所选倍数。10 秒用 5 倍回放约为 2 秒。真实外拍前先用这个关系算好要录多久。',
        'Divide recording time by the speed factor. Ten seconds at 5× give about two seconds. Work backwards from the clip length you need before starting.',
      ),
      start: { mode: 'P', tripod: false },
      demo: { mode: 'Filter', tripod: true, miniatureAxis: 'horizontal', miniaturePosition: 0.5 },
      movie: { start: {}, demo: { movieFilter: 'miniature', miniatureSpeed: 5 }, seconds: 10 },
      goals: [
        set('mode', 'Filter'),
        record('movieFilter', 'miniature'),
        record('miniatureSpeed', 5),
        set('tripod', true),
        set('miniatureAxis', 'horizontal'),
        set('miniaturePosition', 0.5),
      ],
    },
  ],
}
