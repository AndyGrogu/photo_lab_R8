import {
  actualMode,
  LENSES,
  LENS_IDS,
  apertureLabel,
  cameraLabel,
  cameraOptions,
  evLabel,
  fieldLabel,
  focusLabel,
  movieFieldLabel,
  movieLabel,
  movieSettingOptions,
  movieOptions,
  isBasic,
  isoLabel,
  shutterLabel,
  type CameraOptions,
} from '../camera'
import { local, type Lang, type Localized } from '../i18n'
import { backgroundBlurPx, circleOfConfusionMm, depthOfField, mmToPixels } from '../optics/optics'
import { FULL_FRAME } from '../optics/types'
import { criteria, assessPortrait } from '../portrait/direction/coaching'
import { operations, operationHint } from './chapters/operations'
import { LIGHT_LABELS } from '../world/lighting'
import { lightLabel, lightCredit, lightHint, lightValue } from './chapters/lighting'
import type { Goal, Grade, Lesson, LessonResult, LessonShot, Metric } from './types'

const referenceWidth = 1500
const travel = {
  toward: local('迎面接近', 'Approaching'),
  away: local('背向远离', 'Receding'),
  across: local('横向经过', 'Crossing'),
}
const metricName: Record<Metric, Localized> = {
  exposure: local('主体曝光', 'Subject exposure'),
  bracketError: local('本张包围曝光偏差', 'Error from planned bracket'),
  focalLengthMm: local('焦距', 'Focal length'),
  shutterSeconds: local('快门时间', 'Shutter time'),
  aperture: local('光圈', 'Aperture'),
  iso: local('成片 ISO', 'Recorded ISO'),
  kelvin: local('色温', 'Temperature'),
  compensation: local('曝光补偿', 'Compensation'),
  programShift: local('程序偏移', 'Program shift'),
  motion: local('主体拖影', 'Motion trail'),
  background: local('背景弥散圈', 'Background blur'),
  distance: local('主体距离', 'Subject distance'),
  focusError: local('对焦距离误差', 'Focus distance error'),
  nearM: local('景深近界', 'Near DOF limit'),
  farM: local('景深远界', 'Far DOF limit'),
}

function measure(metric: Metric, shot: LessonShot): number {
  switch (metric) {
    case 'exposure':
      return shot.exposureStops
    case 'bracketError':
      return shot.exposureStops - shot.bracketEV
    case 'motion':
      return shot.motionPx
    case 'background':
      return backgroundBlurPx(
        shot.settings,
        shot.backgroundDistanceM,
        FULL_FRAME,
        referenceWidth * shot.crop,
      )
    case 'distance':
      return shot.subjectDistanceM
    case 'focusError':
      return Math.abs(shot.settings.focusDistanceM - shot.subjectDistanceM)
    case 'nearM':
    case 'farM':
      return depthOfField(shot.settings, FULL_FRAME)[metric]
    case 'kelvin':
    case 'compensation':
    case 'programShift':
      return shot.state[metric]
    default:
      return shot.settings[metric]
  }
}

function display(metric: Metric, n: number, settings?: LessonShot['settings']): string {
  switch (metric) {
    case 'exposure':
    case 'bracketError':
    case 'compensation':
      return evLabel(n) + ' EV'
    case 'focalLengthMm':
      return n + ' mm'
    case 'shutterSeconds':
      return shutterLabel(n)
    case 'aperture':
      return apertureLabel(n)
    case 'iso':
      return isoLabel(n)
    case 'kelvin':
      return n + ' K'
    case 'programShift':
      return (n > 0 ? '+' : '') + n
    case 'motion':
    case 'background':
      return +n.toFixed(2) + ' px'
    default:
      if (settings?.lens === 'rf85') return focusLabel(settings, n)
      return n === Infinity ? '∞' : +n.toFixed(3) + ' m'
  }
}

function position(x: number, y: number) {
  return Math.round(100 * x) + '% × ' + Math.round(100 * y) + '%'
}

function controlName(goal: Extract<Goal, { type: 'control' }>, lang: Lang): string {
  const name = cameraLabel(goal.field, goal.value, lang)
  if (
    (goal.field === 'mode' || goal.field === 'customMode') &&
    goal.value !== 'Filter' &&
    goal.value !== 'Hybrid'
  )
    return goal.value + ' · ' + name
  return name
}

function label(goal: Goal, lang: Lang): string {
  switch (goal.type) {
    case 'portrait':
      return criteria[goal.intent][lang]
    case 'operation':
      return operations[goal.action].label[lang]
    case 'movie':
      return movieFieldLabel(goal.field, lang) + ' · ' + movieLabel(goal.field, goal.value, lang)
    case 'lighting':
      return lightLabel(goal, lang)
    case 'rim':
      return LIGHT_LABELS.rim[lang] + ' · ' + lightValue('rim', goal.on, lang)
    case 'wbMatch':
      return (
        (lang === 'zh' ? '白平衡与光源之差' : 'WB vs light temperature') +
        ' ≤ ' +
        goal.tolerance +
        ' K'
      )
    case 'prefocus':
      return lang === 'zh' ? '拍摄前先单独对焦' : 'Focus before releasing the shutter'
    case 'travel':
      return (lang === 'zh' ? '运动方向 · ' : 'Direction · ') + travel[goal.direction][lang]
    case 'sharp':
      return lang === 'zh' ? '主体在画内，合焦且机身稳定' : 'In frame, focused and steady'
    case 'sameView':
      return lang === 'zh'
        ? '沿用 A 的机位、画幅和焦距'
        : 'Match A’s camera position, format and zoom'
    case 'sail':
      return lang === 'zh' ? '船身完整，桅杆上方有留白' : 'Whole boat with headroom above the mast'
    case 'place':
      return (lang === 'zh' ? '主体位置 ' : 'Subject at ') + position(goal.x, goal.y)
    case 'control':
      return fieldLabel(goal.field, lang) + ' · ' + controlName(goal, lang)
    case 'range': {
      const { metric, min, max } = goal
      const a = (value: number) => display(metric, value)
      const target =
        min === -Infinity
          ? '≤ ' + a(max)
          : max === Infinity
            ? '≥ ' + a(min)
            : min === max
              ? a(min)
              : a(min) + ' – ' + a(max)
      return metricName[metric][lang] + ' ' + target
    }
  }
}

export function goalLabel(goal: Goal): Localized {
  return local(label(goal, 'zh'), label(goal, 'en'))
}

function focalHint(goal: Extract<Goal, { type: 'range' }>, shot: LessonShot) {
  const { min, max } = goal
  const covers = (lens: (typeof LENSES)[keyof typeof LENSES]) =>
    lens.minMm <= max && lens.maxMm >= min
  const mounted = LENSES[shot.state.lens]
  const lens = covers(mounted) ? mounted : LENSES[LENS_IDS.find((id) => covers(LENSES[id]))!]
  const mm = Math.max(min, lens.minMm, Math.min(shot.settings.focalLengthMm, max, lens.maxMm))
  if (lens === mounted)
    return local(
      '用当前镜头转动变焦环或滚动取景区滚轮，试试 ' + mm + ' mm。保持站位，留意画面边缘。',
      'Turn the zoom ring or scroll over the viewfinder to try ' +
        mm +
        ' mm. Stay in place and check the edges.',
    )
  return local(
    '按 L 换上 ' +
      lens.name +
      (lens.minMm === lens.maxMm ? '，移动机位取景。' : '，再转动变焦环至约 ' + mm + ' mm。'),
    'Press L to mount the ' +
      lens.name +
      (lens.minMm === lens.maxMm
        ? '. Move to frame your shot.'
        : ', then zoom to about ' + mm + ' mm.'),
  )
}

function adjust(metric: Exclude<Metric, 'focalLengthMm'>, increase: boolean): Localized {
  switch (metric) {
    case 'bracketError':
      return increase
        ? local(
            '本张比计划更暗。保持包围间隔，向正方向移动整组的曝光补偿。',
            'Darker than planned. Keep the spacing and raise compensation for the entire set.',
          )
        : local(
            '本张比计划更亮。保持包围间隔，向负方向移动整组的曝光补偿。',
            'Brighter than planned. Keep the spacing and reduce compensation for the entire set.',
          )
    case 'exposure':
      return increase
        ? local(
            '主体偏暗。自动曝光加正补偿，手动曝光可放慢快门、开大光圈或提高 ISO。',
            'Too dark. Add exposure compensation in AE. In manual, slow the shutter, open the lens or raise ISO.',
          )
        : local(
            '主体偏亮。自动曝光减补偿，手动曝光可加快快门、收小光圈或降低 ISO。',
            'Too bright. Reduce compensation in AE. In manual, speed up the shutter, stop down or lower ISO.',
          )
    case 'aperture':
      return increase
        ? local(
            'Av 转主拨盘、M 转速控转盘，把 f 数值调大，观察清晰范围。',
            'Raise the f-number with Main in Av or Quick Control in M. Check the sharp range.',
          )
        : local(
            'Av 转主拨盘、M 转速控转盘，降低 f 数值。长焦变焦后检查最大光圈。',
            'Lower the f-number with Main in Av or Quick Control in M. Check the widest aperture after zooming.',
          )
    case 'iso':
      return increase
        ? local(
            '按 M-Fn 到 ISO，速控转盘提高数值。ISO 自动时可试着加快快门。',
            'Press M-Fn for ISO and raise it with the Quick Control dial. For Auto ISO try a faster shutter.',
          )
        : local(
            '用 M-Fn 和速控转盘降低 ISO。开大光圈或用脚架延长曝光来补光。',
            'Lower ISO with M-Fn and the Quick Control dial. Open up or use a tripod for a longer exposure.',
          )
    case 'shutterSeconds':
      return increase
        ? local(
            '在 Tv 或 M 转食指下的主拨盘，减小分母以延长曝光。',
            'In Tv or M turn the Main dial towards a smaller denominator for a longer exposure.',
          )
        : local(
            '在 Tv 或 M 转食指下的主拨盘，增大分母以缩短曝光。',
            'In Tv or M turn the Main dial towards a larger denominator for a shorter exposure.',
          )
    case 'motion':
      return increase
        ? local(
            '在横向移动最快时拍，或放慢快门拉长轨迹。',
            'Time the fastest part of the crossing or slow the shutter to lengthen the trail.',
          )
        : local(
            '加快快门截住动作。镜头防抖只能减少机身抖动。',
            'Shorten the exposure to stop the action. Lens IS only reduces camera shake.',
          )
    case 'background':
      return increase
        ? local(
            '让主体离背景更远，或靠近主体、使用更长焦距或更大光圈。',
            'Increase the subject-to-background gap, get closer, zoom in or open up.',
          )
        : local(
            '用短焦距或收小光圈，拍前再检查景深远界。',
            'Use a shorter focal length or stop down. Check the far limit again.',
          )
    case 'distance':
      return increase
        ? local(
            '等主体离远一些。拍静物时可以后退，变焦不会改变拍摄位置。',
            'Wait for the subject to move farther away, or step back for a still subject. Zooming leaves your viewpoint unchanged.',
          )
        : local(
            '等主体靠近。拍静物时可向前移动，留意镜头的最近对焦距离。',
            'Wait for the subject to approach. Move closer to still subjects while respecting the minimum focus distance.',
          )
    case 'focusError':
      return local(
        '重新对准指定主体合焦。拍运动时用伺服保持半按，或在手动对焦下等主体进入预设距离。',
        'Refocus on the designated subject. For motion, keep a half-press in Servo or wait for the subject to reach your chosen distance in MF.',
      )
    case 'nearM':
    case 'farM':
      return (metric === 'farM') === increase
        ? local(
            '收小光圈或缩短焦距扩大清晰范围，再检查景深两端。',
            'Stop down or zoom out to extend depth. Recheck both limits.',
          )
        : local(
            '开大光圈或拉长焦距缩小清晰范围，避免远背景过于清楚。',
            'Open up or zoom in to narrow the depth and soften the distant background.',
          )
    case 'kelvin':
      return increase
        ? local(
            '在拍摄 4 的白平衡里选 K，主拨盘提高数值，让画面更暖。',
            'Choose K under White balance on Shooting 4. Raise it with the Main dial for warmer tones.',
          )
        : local(
            '在拍摄 4 的白平衡里选 K，主拨盘降低数值，让画面更冷。',
            'Choose K under White balance on Shooting 4. Lower it with the Main dial for cooler tones.',
          )
    case 'compensation':
      return increase
        ? local(
            '在 P、Tv 或 Av 用速控转盘加补偿。M 固定 ISO 时直接调快门或光圈。',
            'In P, Tv or Av use Quick Control for positive compensation. In M with fixed ISO change shutter or aperture.',
          )
        : local(
            '在 P、Tv 或 Av 用速控转盘减补偿。M 固定 ISO 时直接调快门或光圈。',
            'In P, Tv or Av use Quick Control for negative compensation. In M with fixed ISO change shutter or aperture.',
          )
    case 'programShift':
      return increase
        ? local(
            'P 模式半按后转动主拨盘，选更快的快门组合。',
            'Half-press in P and turn the Main dial toward a faster shutter.',
          )
        : local(
            'P 模式半按后转动主拨盘，选更慢的快门组合。',
            'Half-press in P and turn the Main dial toward a slower shutter.',
          )
  }
}

function controlHint(goal: Extract<Goal, { type: 'control' }>): Localized {
  const zh = controlName(goal, 'zh')
  const en = controlName(goal, 'en')
  const route = (path: string, pathEn: string) =>
    local(
      path + '，将' + fieldLabel(goal.field, 'zh') + '设为' + zh + '。',
      pathEn + '. Set ' + fieldLabel(goal.field, 'en') + ' to ' + en + '.',
    )
  switch (goal.field) {
    case 'assistBrightness':
    case 'assistBlur':
    case 'assistContrast':
    case 'assistSaturation':
    case 'assistAB':
    case 'assistGM':
    case 'assistMono':
      return local(
        '在 A+ 取景按 Q/SET，主拨盘选「' +
          fieldLabel(goal.field, 'zh') +
          '」。按 Q/SET 后转主拨盘调到 ' +
          zh +
          '，按 Q/SET 确认，再按 MENU 退出。',
        'In A+ live view press Q/SET. Turn Main to ' +
          fieldLabel(goal.field, 'en') +
          '. Press Q/SET and turn Main to ' +
          en +
          '. Confirm with Q/SET and exit with MENU.',
      )
    case 'assistKeep':
      return route('在 A+ 按 MENU → 红色拍摄 4 → 第 2 项', 'In A+ open MENU → red Shoot 4 → row 2')
    case 'mode':
      if (goal.value === 'C1' || goal.value === 'C2')
        return local(
          '先按本课步骤设好参数。确认可覆盖后，在 MENU → 设置 5 → 自定义拍摄模式注册到 ' +
            goal.value +
            '，再转到该挡。已注册可直接调用。',
          'Follow the setup steps. Check the slot before saving to ' +
            goal.value +
            ' in MENU → Set-up 5 → Custom shooting mode. Turn the mode dial to recall it.',
        )
      return local(
        '转动机顶右肩的模式转盘，对准' + zh + '。',
        'Turn the mode dial on the right shoulder to ' + en + '.',
      )
    case 'scn':
      return local(
        '机顶转 SCN，按机背 Q/SET，用主拨盘选' + zh + '并确认。',
        'Turn to SCN. Press rear Q/SET, choose ' + en + ' with the Main dial and confirm.',
      )
    case 'filter':
      return local(
        '模式转盘选创意滤镜。按机背 Q/SET，用主拨盘选' + zh + '并确认。',
        'Turn to Creative filters. Press Q/SET and select ' + en + ' with the Main dial.',
      )
    case 'filterLevel':
    case 'toyTone':
      return route(
        '按 Q/SET，选滤镜下的效果图标，转主拨盘',
        'Press Q/SET, select the effect below the filter icon and turn the Main dial',
      )
    case 'miniatureAxis':
    case 'miniaturePosition':
      return route(
        '选微缩景观，按机背星号下方的对焦点选择键，用十字键调整场景框',
        'Choose Miniature. Press AF point selection below the star and move the scene frame with the cross keys',
      )
    case 'exposureStep':
    case 'isoStep':
    case 'aebCount':
    case 'aebOrder':
      return route(
        '按机背 MENU，到橙色自定义功能 1',
        'Press rear MENU and open orange Custom Functions 1',
      )
    case 'aeb':
      return route(
        '在 MENU → 拍摄 2 → 曝光补偿/AEB 转主拨盘',
        'Turn the Main dial in MENU → Shooting 2 → Expo.comp./AEB',
      )
    case 'hdr':
    case 'hdrRange':
    case 'hdrAlign':
      return route('按 MENU → 红色拍摄 2 → HDR 模式', 'Open MENU → red Shooting 2 → HDR mode')
    case 'customMode':
      return local(
        '先选' + zh + '，确认可覆盖槽位后进 MENU → 设置 5 → 自定义拍摄模式注册，再转到对应 C 挡。',
        'Start in ' +
          en +
          '. Check the slot before registering in MENU → Set-up 5 → Custom shooting mode. Recall it with the mode dial.',
      )
    case 'lens':
      return local(
        '关机，按卡口旁的释放按钮卸下镜头。对齐红点装好 ' + zh + ' 再开机。',
        'Power off. Hold the lens release by the mount to remove the lens. Align the red marks, fit the ' +
          en +
          ' and power on.',
      )
    case 'tripod':
      return goal.value
        ? local(
            '把相机固定在三脚架上，让曝光期间的背景保持稳定。',
            'Mount the camera on a tripod to keep the background steady during exposure.',
          )
        : local(
            '改用手持，左手从下方托镜头，双肘贴近身体。',
            'Shoot handheld. Support the lens from below and tuck your elbows in.',
          )
    case 'isOn':
      return local(
        '把镜筒侧面的 STABILIZER 开关拨到' + zh + '。',
        'Move the STABILIZER switch on the lens barrel to ' + en + '.',
      )
    case 'shutterMode':
      return route('按 MENU 到拍摄 7 第 5 项', 'Open MENU → Shooting 7, row 5')
    case 'autoIsoMax':
      return route(
        '按 MENU → 拍摄 2 → ISO 感光度设置 → 自动范围',
        'Open MENU → Shooting 2 → ISO speed settings → Auto range',
      )
    case 'releasePriority':
      return route('按 MENU 到 AF 3 第 1 项', 'Open MENU → AF 3, row 1')
    case 'highIsoNR':
      return route('按 MENU 到拍摄 5 第 3 项', 'Open MENU → Shooting 5, row 3')
    case 'longExposureNR':
      return route('按 MENU 到拍摄 5 第 2 项', 'Open MENU → Shooting 5, row 2')
    case 'displaySimulation':
      return route('按 MENU 到拍摄 9 第 1 项', 'Open MENU → Shooting 9, row 1')
    case 'af':
      if (goal.value === 'mf')
        return local(
          '把镜头侧面开关拨到 MF，放大取景后转对焦环。',
          'Set the lens switch to MF. Magnify the view and turn the focus ring.',
        )
      return route(
        '将镜身拨到 AF，按机背十字键中央 Q/SET',
        'Set the lens to AF and press Q/SET in the middle of the rear cross keys',
      )
    case 'eye':
      return route(
        '按 MENU → AF 1，静止图像创意区看第 5 项，基本区看第 4 项',
        'Open MENU → AF 1. For stills, use row 5 in the Creative Zone or row 4 in the Basic Zone',
      )
    case 'antiFlicker':
      return route(
        '先选电子前帘。按 Q/SET 选右列的防闪烁拍摄，按 INFO 检测后转主拨盘',
        'Select electronic first curtain. In Q/SET select Anti-flicker on the right, press INFO to detect and turn Main',
      )
    case 'wbAB':
    case 'wbGM':
      return route(
        '按 MENU → 拍摄 4 → 白平衡偏移/包围，左右移蓝／琥珀，上下移绿／洋红',
        'In MENU → Shooting 4 → WB Shift/Bkt. use left/right for blue/amber and up/down for green/magenta',
      )
    case 'kelvin':
      return route(
        '在拍摄 4 的白平衡中选 K，转动主拨盘',
        'Choose K in Shooting 4 → White balance and turn the Main dial',
      )
    case 'clarity':
      return route(
        '按 MENU → 拍摄 4，选择照片风格下方的清晰度',
        'Open MENU → Shooting 4 and select Clarity below Picture Style',
      )
    case 'aperture':
      return route(
        'Av 转食指主拨盘，M 转拇指速控转盘。Fv 先用速控转盘选光圈再转主拨盘',
        'Use Main in Av or Quick Control in M. In Fv select aperture with Quick Control and turn Main',
      )
    case 'shutterSeconds':
      return route(
        'Tv 或 M 转主拨盘。Fv 先用速控转盘选快门再转主拨盘',
        'Turn Main in Tv or M. In Fv select shutter speed with Quick Control and turn Main',
      )
    case 'iso':
      return route(
        '按快门旁 M-Fn 到 ISO 组，再转拇指速控转盘',
        'Press M-Fn by the shutter to reach ISO and turn the Quick Control dial',
      )
    case 'compensation':
      return route(
        'P、Tv、Av 转速控转盘。M 需 ISO 自动，在拍摄 2 → 曝光补偿/AEB 按左右键',
        'Use Quick Control in P, Tv or Av. In M with Auto ISO use left/right under Shooting 2 → Expo.comp./AEB',
      )
    case 'wb':
    case 'style':
      return route('按 MENU 到红色拍摄 4', 'Press MENU and open red Shooting 4')
    default:
      return route(
        '按机背十字键中央 Q/SET，上下选项目、主拨盘改值',
        'Press Q/SET in the middle of the rear cross keys. Choose an item with up/down and change it with the Main dial',
      )
  }
}

function movieHint(field: Extract<Goal, { type: 'movie' }>['field'], label: Localized): Localized {
  switch (field) {
    case 'system':
      return local(
        '按 MENU → 黄色设置 2，核对' + label.zh + '。换制式后重选帧频。',
        'Press MENU → yellow Set-up 2 and check ' +
          label.en +
          '. Reselect the frame rate after changing systems.',
      )
    case 'digitalIs':
      return local(
        '镜头 IS 拨 ON，按 MENU → 拍摄 7 → 影像稳定器模式，核对' + label.zh + '。',
        'Switch lens IS on. In MENU → Shooting 7 → IS mode check ' + label.en + '.',
      )
    case 'movieFilter':
      return local(
        '左肩拨短片，右肩选创意滤镜。按 Q/SET 选左上角，再按 Q/SET，转主拨盘选' +
          label.zh +
          '并确认。',
        'Choose movies and Creative filters. Press Q/SET, select the top left icon and press Q/SET again. Turn Main for ' +
          label.en +
          ' and confirm.',
      )
    case 'miniatureSpeed':
      return local(
        '选微缩景观效果短片。按 Q/SET，选左列第 2 格，转快门后方的主拨盘设为' + label.zh + '。',
        'Choose Miniature effect movie. Press Q/SET and select the second icon on the left. Turn Main to ' +
          label.en +
          '.',
      )
    default:
      return local(
        '左肩切到短片，按 MENU → 拍摄 1，核对' + label.zh + '。高帧频先关短片裁切。',
        'Select movies on the left shoulder. In MENU → Shooting 1 check ' +
          label.en +
          '. Turn off cropping for high frame rates.',
      )
  }
}

/** Partial credit is measured in exposure stops or in the units the learner adjusts. */
function proximity(metric: Metric, actual: number, limit: number, focusM: number): number {
  const delta = Math.abs(actual - limit)
  switch (metric) {
    case 'exposure':
    case 'bracketError':
    case 'compensation':
      return 1 - delta
    case 'programShift':
      return 1 - delta / 3
    case 'kelvin':
      return 1 - delta / 1000
    case 'motion':
    case 'background':
      return 1 - delta / Math.max(1, limit)
    // Missing a centimetre of depth at the flower is much more important than
    // missing a centimetre at the lake. Measure against the depth requested.
    case 'nearM':
    case 'farM':
      return 1 - delta / (Math.abs(limit - focusM) * 0.35)
    case 'aperture':
      return 1 - Math.abs(2 * Math.log2(actual / limit))
    case 'shutterSeconds':
    case 'iso':
      return 1 - Math.abs(Math.log2(actual / limit))
    default:
      return 1 - delta / (limit * 0.35)
  }
}

function evaluate(
  goal: Goal,
  shot: LessonShot,
  options: CameraOptions,
): { grade: Grade; credit: number } {
  const label = goalLabel(goal)
  function result(value: string | Localized, part: number, hint: Localized) {
    const actual = typeof value === 'string' ? local(value, value) : value
    const credit = Math.max(0, part)
    const passed = credit === 1
    return {
      grade: { label, actual, passed, hint: passed ? local('达到目标', 'On target') : hint },
      credit,
    }
  }

  const { x, y, state, settings } = shot
  switch (goal.type) {
    case 'portrait': {
      const { actual, credit, hint } = assessPortrait(goal, shot)
      return result(actual, credit, hint)
    }
    case 'operation': {
      const done = shot.operations.includes(goal.action)
      return result(
        done
          ? local('已在机身完成', 'Completed on the camera')
          : local('尚未完成该操作', 'Operation pending'),
        Number(done),
        operationHint(goal.action, isBasic(state)),
      )
    }
    case 'movie': {
      const movie = shot.movie!
      const current = movie[goal.field]
      const enabled = !!movieSettingOptions(state, movie)[goal.field]
      const actual = local(
        movieLabel(goal.field, current, 'zh'),
        movieLabel(goal.field, current, 'en'),
      )
      return result(
        enabled ? actual : local('当前不可用', 'Unavailable'),
        Number(enabled && current === goal.value),
        movieHint(goal.field, label),
      )
    }
    case 'lighting': {
      const n = shot.lighting![goal.field]
      return result(
        local(lightValue(goal.field, n, 'zh'), lightValue(goal.field, n, 'en')),
        lightCredit(goal, n),
        lightHint(goal.field, n < goal.min),
      )
    }
    case 'rim': {
      const on = shot.lighting!.rim
      return result(
        local(lightValue('rim', on, 'zh'), lightValue('rim', on, 'en')),
        Number(on === goal.on),
        goal.on
          ? local(
              '在「布光」中打开轮廓灯，观察主体边缘的亮线能否把它和背景分开。',
              'Enable the rim light in Lighting. Look for a bright edge separating the subject from the background.',
            )
          : local(
              '关闭轮廓灯，先单独观察主灯与辅灯。',
              'Turn off the rim to study the key and fill alone.',
            ),
      )
    }
    case 'wbMatch': {
      if (state.wb !== 'kelvin')
        return result(
          local('相机 K 未启用', 'Kelvin WB not selected'),
          0,
          local(
            '按 MENU → 拍摄 4 → 白平衡选 K，用主拨盘调到光源色温附近。',
            'Select K in MENU → Shooting 4 → White balance. Turn the Main dial to match the light source.',
          ),
        )
      const delta = state.kelvin - shot.lighting!.kelvin
      const difference = Math.abs(delta)
      return result(
        difference + ' K',
        1 - Math.max(0, difference - goal.tolerance) / 500,
        adjust('kelvin', delta < 0),
      )
    }
    case 'prefocus':
      return result(
        shot.prefocused
          ? local('已提前对焦', 'Focused first')
          : local('直接按下快门', 'Full press only'),
        Number(shot.prefocused),
        local(
          '先用右手食指把快门轻压到第一段，或轻触屏幕上的船身。确认对焦框落在船上再全按。',
          'Half-press the shutter with your right index finger or tap the hull on the screen. Check that the AF frame is on the boat before pressing fully.',
        ),
      )
    case 'travel': {
      // The fox runs at 3 m/s. A pass is side-on while the axial component
      // stays below half that speed, i.e. within 30 degrees of a crossing.
      const { approachMps } = shot
      const phase = approachMps > 1.5 ? 'toward' : approachMps < -1.5 ? 'away' : 'across'
      const tip =
        goal.direction === 'toward'
          ? local(
              '看主体距离在变小，赤狐从远弯迎面跑来时拍。',
              'Watch for falling distance as the fox runs toward you from the far bend.',
            )
          : goal.direction === 'away'
            ? local(
                '等赤狐过近弯转身，距离开始增加后再拍。',
                'Wait for the turn at the near bend and shoot as distance increases.',
              )
            : local(
                '等赤狐在弯道侧身横穿、距离变化最慢时拍。',
                'Shoot side-on at a bend, where distance changes least.',
              )
      return result(travel[phase], Number(phase === goal.direction), tip)
    }
    case 'control': {
      const current = state[goal.field]
      // A stored Creative Zone preference can remain on the dial while A+ ignores it.
      const available =
        goal.field === 'customMode' && (state.mode === 'C1' || state.mode === 'C2')
          ? [state.customMode]
          : options[goal.field]
      if (!available?.some((value) => value === current)) {
        if (goal.field.startsWith('assist')) {
          if (state.mode === 'A+' && state.assistMono !== 'off')
            return result(
              local('单色已启用', 'Monochrome enabled'),
              0,
              local(
                '按 Q/SET 进创意辅助。主拨盘选「单色」，按 Q/SET 调至关闭并确认，饱和度与两项色调就能使用了。',
                'Press Q/SET for Creative Assist. Select Monochrome with Main and press Q/SET. Choose Off and confirm to unlock Saturation and both Color tone controls.',
              ),
            )
          return result(
            local('需要 A+', 'Requires A+'),
            0,
            local(
              '机顶转盘先选 A+，回到取景按 Q/SET 进入创意辅助。',
              'Set the mode dial to A+. From live view press Q/SET for Creative Assist.',
            ),
          )
        }
        const hint =
          goal.field === 'scn' || goal.field === 'filter' || goal.field === 'customMode'
            ? controlHint(goal)
            : local(
                '先按步骤选择拍摄模式或对焦方式，再设置' + fieldLabel(goal.field, 'zh') + '。',
                'Choose the shooting or focus mode in the steps before adjusting ' +
                  fieldLabel(goal.field, 'en') +
                  '.',
              )
        return result(local('当前模式锁定', 'Locked in this mode'), 0, hint)
      }
      const actual = local(
        cameraLabel(goal.field, current, 'zh'),
        cameraLabel(goal.field, current, 'en'),
      )
      return result(actual, Number(current === goal.value), controlHint(goal))
    }
    case 'range': {
      const { metric, min, max } = goal
      const n = measure(metric, shot)
      const limit = Math.max(min, Math.min(max, n))
      const part = limit === n ? 1 : proximity(metric, n, limit, settings.focusDistanceM)
      if (metric === 'focalLengthMm') return result(display(metric, n), part, focalHint(goal, shot))
      if (metric === 'exposure' && state.mode === 'A+' && !shot.movie)
        return result(
          display(metric, n),
          part,
          local(
            '按 Q/SET 进入创意辅助，选「亮度」。' +
              (n < min ? '向更亮调' : '向更暗调') +
              '，留意亮部纹理。按 Q/SET 确认，MENU 退出。',
            'Press Q/SET for Creative Assist and select Brightness. ' +
              (n < min ? 'Raise it' : 'Lower it') +
              ' while watching highlight texture. Confirm with Q/SET and exit with MENU.',
          ),
        )
      if (metric === 'background' && state.mode === 'A+' && !shot.movie)
        return result(
          display(metric, n),
          part,
          local(
            '在创意辅助降低「背景模糊」数值。若已到底，靠近人物或拉开人物与背景的距离，再对准近眼合焦。',
            'Lower Background blur in Creative Assist. At the minimum, move closer or increase the distance behind the sitter. Refocus on the near eye.',
          ),
        )
      if (metric === 'shutterSeconds' && actualMode(state) === 'Av')
        return result(
          display(metric, n),
          part,
          n < min
            ? local(
                'Av 会自动选快门。保持 ISO，增大光圈值让曝光时间变长，注意画面下沿的快门读数。',
                'Av selects the speed. With ISO fixed, raise the f-number to lengthen the exposure. Watch the speed below.',
              )
            : local(
                'Av 会自动选快门。保持 ISO，减小光圈值让更多光线进入，快门就能加快。',
                'Av selects the speed. With ISO fixed, lower the f-number to let in more light and get a faster shutter.',
              ),
        )
      if (metric === 'shutterSeconds' && actualMode(state) === 'B')
        return result(
          display(metric, n),
          part,
          local(
            '保持 B 门，按机背 MENU → 拍摄 7 → 第 3 项「B 门定时器」，' +
              (n < min ? '延长' : '缩短') +
              '曝光时间。注意 1 分钟等于 60 秒。',
            'Stay in B. Press rear MENU → Shoot 7 → row 3, Bulb timer. ' +
              (n < min ? 'Lengthen' : 'Shorten') +
              ' the exposure. One minute is 60 seconds.',
          ),
        )
      return result(display(metric, n, settings), part, adjust(metric, n < min))
    }
    case 'sameView': {
      const p = shot.pose
      const q = goal.pose
      const same =
        settings.focalLengthMm === goal.mm &&
        shot.area === goal.area &&
        goal.portrait === shot.portrait &&
        Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < 0.01 &&
        Math.hypot(p.yaw - q.yaw, p.pitch - q.pitch, p.roll - q.roll) < 0.005
      return result(
        same ? local('机位一致', 'Same view') : local('取景改变', 'View changed'),
        Number(same),
        local(
          '在本课点「还原 A 取景」，保留当前曝光设置，再次对焦。',
          'Select Restore A framing in Guide to keep your exposure settings and restore the original view. Refocus.',
        ),
      )
    }
    case 'sail': {
      const { top, bottom, left, right } = shot.sailMargins!
      if (top < 0.02)
        return result(
          top < 0
            ? local('桅杆被裁掉', 'Mast cropped')
            : local('桅杆贴边', 'Mast too close to edge'),
          0,
          local(
            '稍抬镜头，在桅杆上方留出一点天空。若船底也贴边，先退回 60 mm 再取景。',
            'Tilt up to leave sky above the mast. If the hull is tight too, zoom out to 60 mm and reframe.',
          ),
        )
      if (bottom < 0.01)
        return result(
          local('水线贴边或出框', 'Waterline too low'),
          0,
          local(
            '稍压低镜头，在船底留一点水面。若桅杆也贴边，先退回 60 mm。',
            'Tilt down to leave water below the hull. If the mast is tight too, zoom out to 60 mm.',
          ),
        )
      if (Math.min(left, right) < 0.01)
        return result(
          local('船身贴边或出框', 'Hull too close to edge'),
          0,
          left < right
            ? local('镜头向左转，让船身回到画内。', 'Pan left to include the boat.')
            : local('镜头向右转，让船身回到画内。', 'Pan right to include the boat.'),
        )
      return result(local('船帆和船身完整', 'Whole boat in frame'), 1, local('', ''))
    }
    case 'place': {
      const dx = x - goal.x
      const dy = y - goal.y
      const delta = Math.max(Math.abs(dx), Math.abs(dy))
      const part = Math.min(1, 2 - delta / goal.tolerance)
      const direction =
        Math.abs(dx) >= Math.abs(dy)
          ? dx > 0
            ? local('右', 'right')
            : local('左', 'left')
          : dy > 0
            ? local('下', 'down')
            : local('上', 'up')
      return result(
        position(x, y),
        part,
        local(
          '把镜头向' + direction.zh + '转一点，再对焦。位置从画面左上角算起。',
          'Aim a little ' +
            direction.en +
            ' and refocus. Positions are measured from the upper left.',
        ),
      )
    }
    case 'sharp': {
      if (x < 0 || x > 1 || y < 0 || y > 1) {
        return result(
          local('主体出画', 'Out of frame'),
          0,
          settings.lens === 'rf85'
            ? local(
                '这支 85 mm 定焦镜头不能变焦。后退几步，转动机身找回主体，再半按对焦。',
                'The 85 mm prime has no zoom ring. Step back, aim at the subject and half-press again.',
              )
            : local(
                '先转变焦环退到广角端找主体，再拉近取景并重新半按。',
                'Use the wide end of the zoom ring to find the subject. Zoom in to frame and half-press again.',
              ),
        )
      }
      const plane = shot.direction?.focusPlaneM ?? shot.subjectDistanceM
      const defocus = circleOfConfusionMm(
        settings.focalLengthMm,
        settings.aperture,
        settings.focusDistanceM,
        plane,
        settings.lens,
      )
      const focusPx = mmToPixels(defocus, FULL_FRAME, referenceWidth * shot.crop)
      const error = Math.max(focusPx, shot.shakePx)
      const limit = mmToPixels(FULL_FRAME.circleOfConfusionMm, FULL_FRAME, referenceWidth)
      const part = Math.min(1, 2 - error / limit)
      if (shot.shakePx > focusPx && error > limit) {
        return result(
          local('机震 ' + error.toFixed(1) + ' px', 'Shake ' + error.toFixed(1) + ' px'),
          part,
          local(
            '加快快门，手持时打开镜头 IS，长曝光用三脚架。',
            'Shorten the exposure, enable lens IS when handheld, or use a tripod.',
          ),
        )
      }
      return result(
        local('对焦 ' + focusLabel(settings), 'Focus ' + focusLabel(settings)),
        part,
        shot.state.af === 'mf'
          ? local(
              (shot.direction?.headFocus ? '后脑轮廓在 ' : shot.direction ? '近眼在 ' : '主体在 ') +
                focusLabel(settings, plane) +
                '。转镜头对焦环往' +
                (settings.focusDistanceM > plane ? '近' : '远') +
                '处调，点取景右下角放大镜复查细节。',
              (shot.direction?.headFocus
                ? 'Back of head at '
                : shot.direction
                  ? 'Near eye at '
                  : 'Subject at ') +
                focusLabel(settings, plane) +
                '. Turn the focus ring ' +
                (settings.focusDistanceM > plane ? 'nearer' : 'farther') +
                '. Tap the magnifier at bottom right to check.',
            )
          : local(
              (shot.direction?.headFocus ? '后脑轮廓在 ' : shot.direction ? '近眼在 ' : '主体在 ') +
                focusLabel(settings, plane) +
                '。重新对准主体合焦，太近时后退。',
              (shot.direction?.headFocus
                ? 'The back of the head is at '
                : shot.direction
                  ? 'The near eye is at '
                  : 'The subject is at ') +
                focusLabel(settings, plane) +
                '. Refocus on it. Step back if too close.',
            ),
      )
    }
  }
}

export function scoreLesson(
  lesson: Lesson,
  shot: LessonShot,
  recordedSeconds?: number,
): LessonResult {
  const options = shot.movie ? movieOptions(shot.state, shot.movie) : cameraOptions(shot.state)
  const checks = lesson.goals.map((goal) => evaluate(goal, shot, options))
  if (lesson.movie && recordedSeconds !== undefined) {
    const min = lesson.movie.seconds
    const passed = recordedSeconds >= min
    const duration = recordedSeconds.toFixed(2) + ' s'
    checks.push({
      credit: Number(passed),
      grade: {
        label: local('实际录制至少 ' + min + ' 秒', 'Record for at least ' + min + ' s'),
        actual: local(duration, duration),
        passed,
        hint: passed
          ? local('达到目标', 'On target')
          : local(
              '按机顶红色短片按钮开始，录满 ' +
                min +
                ' 秒再按一次。看实际录制时间，慢放或加速后的片长会不同。',
              'Press the red movie button on top to start. After ' +
                min +
                ' s of recording, press again to stop. Playback duration can differ.',
            ),
      },
    })
  }
  const mean = checks.reduce((sum, item) => sum + item.credit, 0) / checks.length
  // A missing required control or a large miss cannot be offset by unrelated checks.
  const limit = checks.some((item) => item.credit < 0.5)
    ? 79
    : checks.every((item) => item.grade.passed)
      ? 100
      : 99
  const score = Math.min(limit, Math.round(100 * mean))
  return { score, passed: score >= 80, grades: checks.map((item) => item.grade) }
}
