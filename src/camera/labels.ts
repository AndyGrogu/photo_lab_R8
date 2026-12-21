import { pictureStyles } from './pictureStyles'
import { local as l, type Lang, type Localized } from '../i18n'
import { blurPositions } from './creative'
import { LENSES } from './lenses'
import { rf85Optics } from '../optics/rf85'
import type { CameraSettings } from '../optics/types'
import { activeFilter } from './settings'
import type { CameraField, CameraState, Filter, Mode, Scn } from './types'

const fields: Record<CameraField, Localized> = {
  mode: l('拍摄模式', 'Shooting mode'),
  customMode: l('注册模式', 'Registered mode'),
  scn: l('特殊场景', 'Special scene'),
  filter: l('创意滤镜', 'Creative filter'),
  shootFilter: l('拍摄创意滤镜', 'Shooting creative filters'),
  filterLevel: l('滤镜效果', 'Filter effect'),
  toyTone: l('玩具相机色调', 'Toy camera tone'),
  miniatureAxis: l('场景框方向', 'Frame orientation'),
  miniaturePosition: l('场景框位置', 'Frame position'),
  panEffect: l('摇摄效果', 'Panning effect'),
  panoDirection: l('拍摄方向', 'Shooting direction'),
  foodTone: l('食物色调', 'Food color tone'),
  assistBlur: l('背景模糊', 'Background blur'),
  assistBrightness: l('亮度', 'Brightness'),
  assistContrast: l('反差', 'Contrast'),
  assistSaturation: l('饱和度', 'Saturation'),
  assistAB: l('色调 1 · 蓝色／琥珀色', 'Color tone 1 · blue/amber'),
  assistGM: l('色调 2 · 洋红色／绿色', 'Color tone 2 · magenta/green'),
  assistMono: l('单色', 'Monochrome'),
  assistKeep: l('保留创意辅助数据', 'Retain Creative Assist data'),
  lens: l('镜头', 'Lens'),
  focalLengthMm: l('焦距', 'Focal length'),
  aperture: l('光圈', 'Aperture'),
  shutterSeconds: l('快门速度', 'Shutter speed'),
  iso: l('ISO 感光度', 'ISO speed'),
  compensation: l('曝光补偿', 'Exposure compensation'),
  programShift: l('程序偏移', 'Program shift'),
  extendedIso: l('短片扩展 ISO', 'Expanded movie ISO'),
  manualIsoMin: l('手动 ISO 下限', 'Manual ISO minimum'),
  manualIsoMax: l('手动 ISO 上限', 'Manual ISO maximum'),
  autoIsoMin: l('自动 ISO 下限', 'Auto ISO minimum'),
  autoIsoMax: l('自动 ISO 上限', 'Auto ISO maximum'),
  minShutter: l('最低快门速度', 'Minimum shutter speed'),
  minShutterBias: l('自动快门速度偏移', 'Auto shutter speed bias'),
  isOn: l('镜头防抖', 'Lens IS'),
  tripod: l('三脚架', 'Tripod'),
  focusDistanceM: l('对焦距离', 'Focus distance'),
  af: l('自动对焦操作', 'AF operation'),
  afArea: l('自动对焦区域', 'AF area'),
  servoWhole: l('伺服自动对焦追踪全部区域', 'Whole area tracking Servo AF'),
  subject: l('检测的被摄体', 'Subject to detect'),
  vehicleSpot: l('定点检测', 'Spot detection'),
  eye: l('眼睛检测', 'Eye detection'),
  drive: l('驱动模式', 'Drive mode'),
  timerCount: l('自拍张数', 'Self-timer shots'),
  metering: l('测光模式', 'Metering mode'),
  shutterMode: l('快门模式', 'Shutter mode'),
  releasePriority: l('单次自动对焦释放优先', 'One-Shot AF release priority'),
  highIsoNR: l('高ISO感光度降噪功能', 'High ISO speed NR'),
  longExposureNR: l('长时间曝光降噪功能', 'Long exp. noise reduction'),
  antiFlicker: l('防闪烁拍摄', 'Anti-flicker shoot.'),
  displaySimulation: l('显示模拟', 'Display simulation'),
  exposureStep: l('曝光等级增量', 'Exposure level increments'),
  isoStep: l('ISO 感光度设置增量', 'ISO speed setting increments'),
  aeb: l('自动包围曝光', 'Auto exposure bracketing'),
  aebCount: l('包围曝光拍摄数量', 'Bracketed shots'),
  aebOrder: l('包围曝光顺序', 'Bracketing sequence'),
  aebAutoCancel: l('包围曝光自动取消', 'Bracketing auto cancel'),
  hdr: l('HDR 模式拍摄', 'HDR mode shooting'),
  hdrRange: l('动态范围', 'Dynamic range'),
  hdrEach: l('连续 HDR', 'Continuous HDR'),
  hdrAlign: l('自动图像对齐', 'Auto image align'),
  focusBracket: l('对焦包围拍摄', 'Focus bracketing'),
  focusCount: l('拍摄张数', 'Number of shots'),
  focusIncrement: l('对焦增量', 'Focus increment'),
  focusSmooth: l('曝光平滑化', 'Exposure smoothing'),
  focusComposite: l('深度合成', 'Depth composite'),
  focusCrop: l('裁切深度合成', 'Crop depth composite'),
  wb: l('白平衡', 'White balance'),
  kelvin: l('色温', 'Color temperature'),
  customKelvin: l('自定义白平衡', 'Custom WB'),
  wbAB: l('白平衡偏移 B/A', 'WB shift B/A'),
  wbGM: l('白平衡偏移 M/G', 'WB shift M/G'),
  wbBracket: l('白平衡包围曝光', 'WB bracketing'),
  alo: l('自动亮度优化', 'Auto Lighting Optimizer'),
  aloDisableManual: l('在 M 或 B 模式下关闭', 'Disabled in M or B modes'),
  clarity: l('清晰度', 'Clarity'),
  style: l('照片风格', 'Picture Style'),
}

const modes: Record<Mode, Localized> = {
  'A+': l('场景智能自动', 'Scene Intelligent Auto'),
  Hybrid: l('混合式自动', 'Hybrid Auto'),
  SCN: l('特殊场景', 'Special Scene'),
  Filter: l('创意滤镜', 'Creative Filters'),
  Fv: l('灵活优先自动曝光', 'Flexible-priority AE'),
  P: l('程序自动曝光', 'Program AE'),
  Tv: l('快门优先自动曝光', 'Shutter-priority AE'),
  Av: l('光圈优先自动曝光', 'Aperture-priority AE'),
  M: l('手动曝光', 'Manual exposure'),
  B: l('B 门曝光', 'Bulb exposure'),
  C1: l('自定义拍摄模式 1', 'Custom shooting mode 1'),
  C2: l('自定义拍摄模式 2', 'Custom shooting mode 2'),
}

type ChoiceNames = {
  [K in CameraField as CameraState[K] extends string ? K : never]: Record<
    CameraState[K] & string,
    Localized
  >
}

const sharedFilters = {
  grainy: l('颗粒黑白', 'Grainy B/W'),
  soft: l('柔焦', 'Soft focus'),
  fisheye: l('鱼眼效果', 'Fish-eye effect'),
  watercolor: l('水彩画效果', 'Water painting effect'),
  toy: l('玩具相机效果', 'Toy camera effect'),
  miniature: l('微缩景观效果', 'Miniature effect'),
}

const choices: ChoiceNames = {
  mode: modes,
  customMode: modes,
  lens: {
    standard: l(LENSES.standard.name, LENSES.standard.name),
    tele: l(LENSES.tele.name, LENSES.tele.name),
    rf85: l(LENSES.rf85.name, LENSES.rf85.name),
  },
  scn: {
    portrait: l('人像', 'Portrait'),
    group: l('合影', 'Group Photo'),
    landscape: l('风光', 'Landscape'),
    panorama: l('全景拍摄', 'Panoramic shot'),
    sports: l('运动', 'Sports'),
    kids: l('儿童', 'Kids'),
    panning: l('摇摄', 'Panning'),
    closeup: l('微距', 'Close-up'),
    food: l('食物', 'Food'),
    nightPortrait: l('夜景人像', 'Night Portrait'),
    handheldNight: l('手持夜景', 'Handheld Night Scene'),
    hdrBacklight: l('HDR 逆光控制', 'HDR Backlight Control'),
    silent: l('静音快门', 'Silent shutter'),
  },
  filter: {
    ...sharedFilters,
    hdrStandard: l('HDR 标准绘画风格', 'HDR art standard'),
    hdrVivid: l('HDR 浓艳绘画风格', 'HDR art vivid'),
    hdrBold: l('HDR 油画风格', 'HDR art bold'),
    hdrEmbossed: l('HDR 浮雕画风格', 'HDR art embossed'),
  },
  shootFilter: {
    off: l('关', 'Off'),
    ...sharedFilters,
    oil: l('油画效果', 'Art bold effect'),
  },
  toyTone: {
    cool: l('冷色', 'Cool tone'),
    standard: l('标准', 'Standard'),
    warm: l('暖色', 'Warm tone'),
  },
  miniatureAxis: {
    horizontal: l('水平', 'Horizontal'),
    vertical: l('垂直', 'Vertical'),
  },
  panEffect: {
    min: l('最小', 'Minimum'),
    med: l('中等', 'Medium'),
    max: l('最大', 'Maximum'),
  },
  panoDirection: {
    right: l('→ 向右', '→ Right'),
    left: l('← 向左', '← Left'),
    up: l('↑ 向上', '↑ Up'),
    down: l('↓ 向下', '↓ Down'),
  },
  assistMono: {
    off: l('关闭', 'Off'),
    bw: l('黑白', 'B&W'),
    sepia: l('褐色', 'Sepia'),
    blue: l('蓝色', 'Blue'),
    purple: l('紫色', 'Purple'),
    green: l('绿色', 'Green'),
  },
  hdr: {
    off: l('关', 'Off'),
    moving: l('移动被摄体', 'Moving subjects'),
    range: l('动态范围', 'Dynamic range'),
  },
  displaySimulation: {
    exposureDof: l('曝光＋景深', 'Exposure + DOF'),
    exposure: l('曝光', 'Exposure'),
    dofOnly: l('仅景深预览期间曝光', 'Exposure only during DOF preview'),
    off: l('关闭', 'Disable'),
  },
  exposureStep: {
    third: l('1/3 级', '1/3 stop'),
    half: l('1/2 级', '1/2 stop'),
  },
  isoStep: {
    third: l('1/3 级', '1/3 stop'),
    full: l('1 级', '1 stop'),
  },
  aebOrder: {
    '0-+': l('0 → − → ＋', '0 → − → +'),
    '-0+': l('− → 0 → ＋', '− → 0 → +'),
    '+0-': l('＋ → 0 → −', '+ → 0 → −'),
  },
  af: {
    oneShot: l('单次自动对焦', 'One-Shot AF'),
    servo: l('伺服自动对焦', 'Servo AF'),
    aiFocus: l('人工智能自动对焦', 'AI Focus AF'),
    mf: l('手动对焦', 'Manual focus'),
  },
  afArea: {
    spot: l('定点自动对焦', 'Spot AF'),
    point: l('单点自动对焦', '1-point AF'),
    expand: l('扩展区域（十字）', 'Expand AF area (+)'),
    around: l('扩展区域（周围）', 'Expand AF area (around)'),
    zone1: l('灵活区域 1', 'Flexible Zone AF 1'),
    zone2: l('灵活区域 2', 'Flexible Zone AF 2'),
    zone3: l('灵活区域 3', 'Flexible Zone AF 3'),
    whole: l('整个区域自动对焦', 'Whole area AF'),
  },
  subject: {
    auto: l('自动', 'Auto'),
    people: l('人物', 'People'),
    animals: l('动物', 'Animals'),
    vehicles: l('车辆', 'Vehicles'),
    none: l('无', 'None'),
  },
  eye: {
    auto: l('自动', 'Auto'),
    left: l('左眼优先', 'Left eye'),
    right: l('右眼优先', 'Right eye'),
    off: l('关闭', 'Off'),
  },
  drive: {
    single: l('单拍', 'Single shooting'),
    highPlus: l('高速连拍+', 'High-speed continuous +'),
    high: l('高速连拍', 'High-speed continuous'),
    low: l('低速连拍', 'Low-speed continuous'),
    timer10: l('10 秒自拍', '10 s self-timer'),
    timer2: l('2 秒自拍', '2 s self-timer'),
    timerContinuous: l('自拍定时器连拍', 'Continuous self-timer'),
  },
  metering: {
    evaluative: l('评价测光', 'Evaluative'),
    partial: l('局部测光', 'Partial'),
    spot: l('点测光', 'Spot'),
    center: l('中央重点平均测光', 'Center-weighted average'),
  },
  releasePriority: { focus: l('对焦', 'Focus'), release: l('释放', 'Release') },
  highIsoNR: {
    off: l('关闭', 'Disable'),
    low: l('低', 'Low'),
    standard: l('标准', 'Standard'),
    high: l('强', 'High'),
  },
  longExposureNR: { off: l('关闭', 'Disable'), auto: l('自动', 'Auto'), on: l('启用', 'Enable') },
  shutterMode: {
    efcs: l('电子前帘', 'Elec. 1st-curtain'),
    electronic: l('电子快门', 'Electronic'),
  },
  wb: {
    auto: l('自动（氛围优先）', 'Auto (ambience)'),
    white: l('自动（白色优先）', 'Auto (white)'),
    daylight: l('日光', 'Daylight'),
    shade: l('阴影', 'Shade'),
    cloudy: l('阴天', 'Cloudy'),
    tungsten: l('钨丝灯', 'Tungsten'),
    fluorescent: l('白色荧光灯', 'White fluorescent'),
    flash: l('闪光灯', 'Flash'),
    custom: l('自定义', 'Custom'),
    kelvin: l('色温 K', 'Kelvin'),
  },
  alo: {
    off: l('关闭', 'Disable'),
    low: l('弱', 'Low'),
    standard: l('标准', 'Standard'),
    high: l('强', 'High'),
  },
  style: {
    auto: l('自动', 'Auto'),
    standard: l('标准', 'Standard'),
    portrait: l('人像', 'Portrait'),
    landscape: l('风光', 'Landscape'),
    fineDetail: l('精致细节', 'Fine Detail'),
    neutral: l('中性', 'Neutral'),
    faithful: l('可靠设置', 'Faithful'),
    monochrome: l('单色', 'Monochrome'),
    user1: pictureStyles.user1.label,
    user2: pictureStyles.user2.label,
    user3: pictureStyles.user3.label,
  },
}

const filterLevels: Partial<Record<ReturnType<typeof activeFilter>, Localized>> = {
  grainy: l('反差', 'Contrast'),
  soft: l('模糊程度', 'Blur'),
  fisheye: l('鱼眼效果强度', 'Fish-eye strength'),
  oil: l('反差与饱和度', 'Contrast and saturation'),
  watercolor: l('色彩密度', 'Color density'),
}

export function fieldLabel(field: CameraField, lang: Lang, state?: CameraState): string {
  if (field === 'filterLevel' && state)
    return (filterLevels[activeFilter(state)] ?? fields.filterLevel)[lang]
  return fields[field][lang]
}

export function modeLabel(mode: Mode, lang: Lang): string {
  return modes[mode][lang]
}

export function shutterLabel(seconds: number): string {
  if (seconds === 0) return 'AUTO'
  if (seconds <= 0.25) return '1/' + Math.round(1 / seconds)
  return Math.round(seconds * 100) / 100 + '″'
}

/** Close-up depth of field can be narrower than one millimetre. */
export function focusLabel(
  s: Pick<CameraSettings, 'lens' | 'focusDistanceM'>,
  distance = s.focusDistanceM,
) {
  const digits = s.lens === 'rf85' && s.focusDistanceM < 1 ? 4 : 2
  return distance >= 999 ? '∞' : +distance.toFixed(digits) + ' m'
}

export function macroLabel(s: Pick<CameraState, 'focusDistanceM' | 'aperture'>, lang: Lang) {
  const d = s.focusDistanceM
  const { projection, apertureRatio } = rf85Optics(d)
  const ratio = (projection / (1000 * d)).toFixed(2)
  const effective = (s.aperture * apertureRatio).toFixed(1)
  return '≈' + ratio + '× · ' + (lang === 'zh' ? '有效' : 'Eff.') + ' f/' + effective
}

export function apertureLabel(n: number): string {
  return n ? 'f/' + n : 'AUTO'
}

export function isoLabel(iso: number): string {
  if (iso === 50) return 'L'
  if (iso === 204800) return 'H'
  return iso ? String(iso) : 'AUTO'
}

export function evLabel(stops: number): string {
  const value = Math.round(Math.abs(stops) * 10) / 10
  return value === 0 ? '±0' : (stops > 0 ? '+' : '−') + value
}

export function cameraLabel(
  field: CameraField,
  value: CameraState[CameraField],
  lang: Lang,
  state?: CameraState,
): string {
  if (typeof value === 'string') {
    const labels: Record<string, Localized> = choices[field as keyof ChoiceNames]
    return labels[value]![lang]
  }
  if (typeof value === 'boolean') {
    if (field === 'antiFlicker' || field === 'vehicleSpot')
      return lang === 'zh' ? (value ? '启用' : '关闭') : value ? 'Enable' : 'Disable'
    if (field === 'hdrEach')
      return lang === 'zh' ? (value ? '每张' : '仅限 1 张') : value ? 'Every shot' : '1 shot only'
    return lang === 'zh' ? (value ? '开' : '关') : value ? 'On' : 'Off'
  }
  switch (field) {
    case 'assistBlur': {
      if (!value) return lang === 'zh' ? '自动' : 'Auto'
      if (state) {
        const positions = blurPositions(state)
        if (value === positions[1]) return value + (lang === 'zh' ? ' · 模糊' : ' · Blurred')
        if (value === positions.at(-1)) return value + (lang === 'zh' ? ' · 清晰' : ' · Sharp')
      }
      return String(value)
    }
    case 'assistBrightness':
      return evLabel(value) + ' EV'
    case 'assistContrast':
    case 'assistSaturation':
    case 'clarity':
      return evLabel(value)
    case 'wbBracket':
      return value
        ? (Number(value) > 0 ? 'B/A' : 'M/G') + ' ±' + Math.abs(Number(value))
        : lang === 'zh'
          ? '关'
          : 'Off'
    case 'assistAB':
    case 'wbAB':
      return value ? (value > 0 ? 'A' : 'B') + Math.abs(value) : '0'
    case 'assistGM':
    case 'wbGM':
      return value ? (value > 0 ? 'G' : 'M') + Math.abs(value) : '0'
    case 'hdrRange':
      return value ? '±' + value + ' EV' : lang === 'zh' ? '自动' : 'Auto'
    case 'filterLevel':
      if (value === 0) return lang === 'zh' ? '标准' : 'Standard'
      if (value < 0) return lang === 'zh' ? '低' : 'Low'
      return lang === 'zh' ? '高' : 'High'
    case 'foodTone':
      if (value === 0) return choices.toyTone.standard[lang]
      return choices.toyTone[value < 0 ? 'cool' : 'warm'][lang] + ' ' + Math.abs(value)
    case 'miniaturePosition':
      return Math.round(value * 100) + '%'
    case 'focusIncrement':
      if (value === 1) return lang === 'zh' ? '1 · 窄' : '1 · Narrow'
      if (value === 10) return lang === 'zh' ? '10 · 宽' : '10 · Wide'
      return String(value)
    case 'focusCount':
    case 'aebCount':
      return value + (lang === 'zh' ? ' 张' : ' shots')
    case 'aeb':
      if (!value) return lang === 'zh' ? '关' : 'Off'
      return (
        (value < 0 || state?.aebCount === 2 ? evLabel(value) : '±' + Math.round(value * 10) / 10) +
        ' EV'
      )
    case 'shutterSeconds':
      return shutterLabel(value)
    case 'minShutter':
      return value ? shutterLabel(value) : lang === 'zh' ? '自动' : 'Auto'
    case 'minShutterBias': {
      if (!value) return lang === 'zh' ? '标准' : 'Standard'
      const n = Math.abs(value)
      if (lang === 'zh') return (value > 0 ? '更快 ' : '更慢 ') + n + ' 级'
      return n + (n === 1 ? ' stop ' : ' stops ') + (value > 0 ? 'faster' : 'slower')
    }
    case 'manualIsoMin':
    case 'manualIsoMax':
    case 'autoIsoMin':
    case 'autoIsoMax':
      if (value === 50) return 'L (50)'
      if (value === 204800) return 'H (204800)'
      return String(value)
    case 'aperture':
      return apertureLabel(value)
    case 'iso':
      return isoLabel(value)
    case 'compensation':
      return evLabel(value) + ' EV'
    case 'programShift':
      return evLabel(value)
    case 'kelvin':
    case 'customKelvin':
      return value + ' K'
    case 'focalLengthMm':
      return value + ' mm'
    case 'focusDistanceM':
      return Math.round(value * 100) / 100 + ' m'
    default:
      return String(value)
  }
}

const modeHints = {
  'A+': l(
    '半按快门对焦。静止时看绿框，移动时看蓝框，再完全按下快门。',
    'Half-press to focus. Look for green on a still subject or blue on a moving one, then press fully.',
  ),
  Hybrid: l(
    '保持构图约四秒再拍，系统可附上无声摘要片段。',
    'Hold your composition steady for about four seconds before shooting. The simulator can include a silent digest clip.',
  ),
  Fv: l(
    '用速控转盘选择项目，用主拨盘调数值。按住删除键，全部改回自动并清零补偿。',
    'Choose a parameter with the Quick Control dial. Set it with the Main dial. Hold Erase to reset all to Auto and clear compensation.',
  ),
  P: l(
    '相机选择快门和光圈。半按后转主拨盘，可在保持曝光时改变这组搭配。',
    'The camera sets shutter and aperture. Half-press, then turn the Main dial to change the pair at the same exposure.',
  ),
  Tv: l(
    '主拨盘决定快门速度，相机调整光圈。若光圈已开到最大仍欠曝，可提高 ISO。',
    'Set shutter speed with the Main dial. The camera sets aperture. If the widest aperture is too dark, raise ISO.',
  ),
  Av: l(
    '主拨盘决定光圈，相机调整快门。想让背景更虚，先减小 f 值，再让主体远离背景。',
    'Set aperture with the Main dial. The camera sets shutter speed. Lower the f-number and move the subject away from the background for more blur.',
  ),
  M: l(
    '主拨盘调快门，速控转盘调光圈。选自动 ISO 时可用曝光补偿，固定 ISO 时看测光标尺。',
    'Use the Main dial for shutter speed and Quick Control for aperture. Auto ISO allows compensation. With fixed ISO, read the meter.',
  ),
  B: l(
    '主拨盘调光圈。按住快门开始曝光，松开结束。建议用三脚架，自动 ISO 通常为 400。',
    'Set aperture with the Main dial. Hold the shutter open and release to finish. Use a tripod. Auto ISO normally sets 400.',
  ),
}

const sceneHints: Record<Scn, Localized> = {
  portrait: l(
    '拉长焦距，给人物和背景留出距离。半按对准近侧眼睛，低速连拍捕捉表情。',
    'Zoom in, leave space behind the subject and focus on the nearer eye. A slow burst helps catch an expression.',
  ),
  group: l(
    '后退一点，用广角端收进所有人。让前后两排尽量靠近，检查两排是否都清楚。',
    'Step back and zoom out. Keep the rows close together and check that both are sharp.',
  ),
  landscape: l(
    '用广角收进前景，选择中景作为焦点。光线暗时架起三脚架。',
    'Use a wide angle for foreground detail and focus in the middle distance. Mount a tripod in low light.',
  ),
  panorama: l(
    '按对焦点选择键选方向，半按对焦。全按并沿箭头匀速转动，松开结束。避免前景太近。',
    'Choose a direction with AF point selection. Half-press to focus, then hold the shutter and sweep along the arrow. Release to finish.',
  ),
  sports: l(
    '先保持半按，让蓝色对焦框跟住主体，到动作顶点再高速连拍。',
    'Keep the shutter half-pressed and follow the subject with the blue AF box. Shoot a burst at the peak of the action.',
  ),
  kids: l(
    '把机位降到视线高度，给移动方向留空间。保持半按追焦，抓住转头的一刻。',
    'Get down to eye level and leave room ahead. Track with a half-press and catch the turn of the head.',
  ),
  panning: l(
    '先让主体保持在同一位置，再按快门。拍完继续平稳转动，让背景形成速度线。',
    'Match the subject’s speed before pressing the shutter. Keep following through to streak the background.',
  ),
  closeup: l(
    '最近对焦距离从机身焦平面标记算起。出现橙框时先后退，再重新对焦。',
    'Focus distance starts at the sensor-plane mark. If the AF box turns orange, move back and refocus.',
  ),
  food: l(
    '从斜上方观察食物的纹理。白色优先会减弱暖光偏色，留意餐盘高光。',
    'Look for texture from a slight overhead angle. White-priority WB reduces warm casts. Check plate highlights.',
  ),
  nightPortrait: l(
    '实机需要外接闪光灯补亮人物。固定机位，让人物在长曝光结束前保持不动。',
    'The R8 requires an external flash for this mode. Steady the camera and ask your subject to stay still until the exposure ends.',
  ),
  handheldNight: l(
    '实机会合成四张照片。收紧双肘，避开移动主体，拍完稍候再移动机身。',
    'The R8 combines four exposures. Tuck your elbows in, avoid moving subjects and hold still after pressing the shutter.',
  ),
  hdrBacklight: l(
    '实机会合成三张不同曝光的照片。让明暗区域都入画，拍静物可减少重影。',
    'The R8 combines three exposures. Frame both light and shadow. A still subject helps prevent ghosting.',
  ),
  silent: l(
    '此模式使用电子快门且不能连拍。快移物体可能变形，频闪灯下要留意条纹。',
    'This mode uses an electronic shutter without bursts. Check for distortion on moving subjects and banding under flickering lights.',
  ),
}

const filterHints: Record<Filter, Localized> = {
  grainy: l(
    '找明暗反差和轮廓，观察去掉色彩后颗粒如何影响质感。',
    'Look for contrast and outlines. See how grain changes texture without color.',
  ),
  soft: l(
    '对准边缘清晰的物体，再观察高光发散。柔焦仍然需要准确对焦。',
    'Focus on a crisp edge and watch highlights glow. Soft focus still needs accurate focusing.',
  ),
  fisheye: l(
    '把主体放在中央，观察直线靠近边缘时如何弯曲。此时采用中央重点平均测光。',
    'Keep the subject centered and watch straight lines bend near the edges. Metering is center-weighted.',
  ),
  watercolor: l(
    '选色块分明的场景，比较亮部和暗部还剩多少纹理。',
    'Choose broad color shapes. Compare the remaining detail in highlights and shadows.',
  ),
  toy: l(
    '把重要细节留在中央，利用暗角把视线引向主体。',
    'Place key details near the center. Darkened corners can draw attention inward.',
  ),
  miniature: l(
    '从高处向下拍，把重要物体放进清晰的窄带，比较远近景的虚化。',
    'Look down from above. Keep the subject in the narrow sharp band and compare blur on either side.',
  ),
  hdrStandard: l(
    '选有明显明暗反差的静物，检查亮部和暗部的细节。',
    'Choose a still, high-contrast scene. Inspect detail in both light and shadow.',
  ),
  hdrVivid: l(
    '用不同颜色的物体练习，留意高饱和区域是否丢失层次。',
    'Use objects of different colors. Watch for lost gradations in saturated areas.',
  ),
  hdrBold: l(
    '选有明显纹理的建筑或景物，观察局部反差与色调的变化。',
    'Choose textured architecture or landscapes. Compare changes in local contrast and tone.',
  ),
  hdrEmbossed: l(
    '用斜光照亮有纹理的表面，观察轮廓和立体感。',
    'Choose a textured surface in angled light and study the raised edges.',
  ),
}

export function modeHint(s: CameraState, lang: Lang): string {
  if (s.focusBracket)
    return lang === 'zh'
      ? '从想拍清楚的最近处开始合焦。全按后松开，焦点会逐张向远处移动。缩小增量可减少清晰区域间的空隙。'
      : 'Focus on the nearest detail you want sharp. Press fully and release. Each frame focuses farther away. Use a smaller increment to reduce gaps.'
  switch (s.mode) {
    case 'SCN':
      return sceneHints[s.scn][lang]
    case 'Filter':
      return filterHints[s.filter][lang]
    case 'C1':
    case 'C2':
      return s.customMode + ' · ' + modeHints[s.customMode][lang]
    default:
      return modeHints[s.mode][lang]
  }
}
