import { isBasic } from '../../camera'
import type { Studio } from '../../studio/Studio'
import type { Field } from '../quick/items'

export type MenuTab = 'shoot' | 'af' | 'play' | 'network' | 'set' | 'custom' | 'star'
export type MenuScreen =
  | 'shootingInfo'
  | 'histogram'
  | 'lensInfo'
  | 'distanceDisplay'
  | 'customizeQ'
  | 'isoSetup'
  | 'movieIsoSetup'
  | 'focusSeries'
  | 'hdrOptions'
  | 'mfPeak'
  | 'movieIs'
export type MenuItem =
  | Field
  | MenuScreen
  | 'isoRange'
  | 'autoRange'
  | 'movieSpeed'
  | 'movieRange'
  | 'movieAuto'
  | 'grid'
  | 'luminance'
  | 'histSize'
  | 'distanceTiming'
  | 'distanceUnit'
  | 'focalDisplay'
  | 'touch'
  | 'profiles'
  | 'infoReset'
  | 'layoutEdit'
  | 'layoutReset'
  | 'layoutClear'
  | 'bracketing'
  | 'register'
  | 'peaking'
  | 'peakLevel'
  | 'peakColor'
  | 'focusGuide'
  | 'bulb'
  | 'highSpeed'
  | 'movieSettings'
  | 'replay'
  | 'formatMode'
  | 'wbEdit'
  | 'language'
  | 'modeGuide'
  | 'beep'
  | 'imageReview'
  | 'manual'
  | 'meterTimer'
  | 'reverseDials'
  | 'reverseRing'
  | 'swapDials'
  | 'buttons'
  | 'dials'
  | 'resetControls'
  | 'protect'
  | 'remove'
  | 'rating'
  | 'playZoom'
  | 'playFocus'
  | 'playAlert'
  | 'playGrid'
  | 'playJump'
  | 'playResume'
export type Row = MenuItem | [zh: string, en: string]
export type MenuPage = { zone: MenuTab; page: number; rows: Row[] }
const raw: Row = ['全像素双核RAW', 'Dual Pixel RAW']
const record: Row = ['录音', 'Sound recording']
const colour: Row = ['色彩空间', 'Color space']
const aberration: Row = ['镜头像差校正', 'Lens aberration correction']
const external: Row = ['外接闪光灯控制', 'External Speedlite control']
const interval: Row = ['间隔定时器', 'Interval timer']
const meterTimer: Row = 'meterTimer'
const playback: Row = 'imageReview'
const shootWithout: Row = ['未装存储卡释放快门', 'Release shutter w/o card']
const finder: Row = ['取景器显示格式', 'VF display format']
const display: Row = ['显示性能', 'Disp. performance']
const movieShutter: Row = ['短片的快门按钮功能', 'Shutter btn function for movies']
const pq: Row = ['HDR拍摄 HDR PQ', 'HDR shooting (HDR PQ)']
const hi: Row = ['高光色调优先', 'Highlight tone priority']
const hf: Row = ['高频防闪烁拍摄', 'HF anti-flicker shooting']

// Positions follow the C013 still and movie shooting-tab illustrations.
// A plain name is a locator for a function outside the training set.
const still: Row[][] = [
  ['jpeg', raw, 'area', ['数码长焦附加镜', 'Digital tele-converter']],
  ['bracketing', 'isoSetup', pq, 'hdrOptions', 'alo', hi],
  ['antiFlicker', hf, external, 'metering'],
  ['wb', 'customKelvin', 'wbEdit', colour, 'style', 'clarity', 'shootFilter'],
  [aberration, 'longExposureNR', 'highIsoNR', ['除尘数据', 'Dust Delete Data']],
  [['多重曝光', 'Multiple exposure'], ['RAW连拍模式', 'RAW burst mode'], 'focusSeries'],
  [
    'drive',
    interval,
    'bulb',
    ['静音快门功能', 'Silent shutter function'],
    'shutterMode',
    shootWithout,
  ],
  ['isOn', 'customizeQ', 'touch', playback, ['高速显示', 'High speed display'], meterTimer],
  [
    'displaySimulation',
    ['光学取景模拟视图辅助', 'OVF sim. view assist'],
    'shootingInfo',
    finder,
    display,
  ],
  ['movieSettings', record, 'movieIsoSetup', ['自动低速快门', 'Auto slow shutter'], movieShutter],
]
const auto: Row[][] = [
  ['formatMode', 'jpeg', raw, 'area'],
  ['drive', interval, shootWithout],
  ['isOn', 'touch', playback, 'shootingInfo', finder, display],
  [['摘要类型', 'Digest type'], 'assistKeep'],
  ['movieSettings', record, movieShutter],
]
const movie: Row[][] = [
  ['recordSize', 'highSpeed', 'crop', 'digitalZoom', record],
  ['compensation', 'movieIsoSetup', pq, ['HDR短片记录', 'HDR movie recording'], 'alo', hi, hf],
  [['Av 1/8级增量', 'Av 1/8-stop incr.'], 'autoSlow'],
  [
    'wb',
    'customKelvin',
    'wbEdit',
    'style',
    ['Canon Log设置', 'Canon Log settings'],
    'clarity',
    'shootMovieFilter',
  ],
  [aberration, ['高ISO感光度降噪功能', 'High ISO speed NR']],
  [['预录设置', 'Pre-recording set.'], ['延时短片', 'Time-lapse movie'], 'movieTimer'],
  [
    'movieIs',
    'customizeQ',
    movieShutter,
    meterTimer,
    ['伪色设置', 'False color set.'],
    ['斑马线设置', 'Zebra settings'],
    'shootingInfo',
  ],
  [
    finder,
    ['待机低分辨率', 'Standby low res.'],
    ['HDMI显示', 'HDMI display'],
    ['时间码', 'Time code'],
  ],
]
const drag: Row = ['触摸和拖拽自动对焦设置', 'Touch & drag AF settings']
const focusGuide: Row = 'focusGuide'
const switchSubjects: Row = ['切换被追踪被摄体', 'Switching tracked subjects']
const ring: Row = ['对焦环旋转', 'Focus ring rotation']
const sensitivity: Row = ['RF镜头MF对焦环灵敏度', 'RF lens MF focus ring sensitivity']
const lensDrives: Row = ['无法进行自动对焦时的镜头驱动', 'Lens drive when AF impossible']
const previewAF: Row = ['预览自动对焦', 'Preview AF']
const afLight: Row = ['自动对焦辅助光发光', 'AF-assist beam firing']
const movieServo: Row = ['短片伺服自动对焦', 'Movie Servo AF']
const manual: Row[] = [
  ['电子全时手动对焦', 'Electronic full-time MF'],
  ['镜头电子手动对焦', 'Lens electronic MF'],
  ['对焦/控制环', 'Focus/control ring'],
  ring,
  sensitivity,
]
const limit: Row[] = [
  ['限制检测的被摄体', 'Limit subject to detect'],
  ['左/右眼检测', 'Right/Left eye detection'],
]
const limitArea: Row = ['限制自动对焦区域', 'Limit AF areas']
const afStill: Row[][] = [
  ['af', 'afArea', 'servoWhole', 'subject', 'eye', switchSubjects],
  [
    ['Case 1', 'Case 1'],
    ['Case 2', 'Case 2'],
    ['Case 3', 'Case 3'],
    ['Case 4', 'Case 4'],
    ['Case A', 'Case A'],
    ['追踪灵敏度', 'Tracking sensitivity'],
    ['加速/减速追踪', 'Accel./decel. tracking'],
  ],
  ['releasePriority', previewAF, lensDrives, afLight],
  [drag, limitArea, ['与方向链接的自动对焦点', 'Orientation linked AF point'], ...limit],
  ['mfPeak', focusGuide, movieServo],
  manual,
]
const afBasic: Row[][] = [
  ['afArea', 'servoWhole', 'subject', 'eye'],
  [previewAF, afLight],
  [drag],
  ['mfPeak', focusGuide, movieServo],
  [ring, sensitivity],
]
const afMovie: Row[][] = [
  ['af', 'afArea', 'subject', 'eye', switchSubjects],
  [
    ['短片伺服自动对焦速度', 'Movie Servo AF speed'],
    ['短片伺服自动对焦追踪灵敏度', 'Movie Servo AF track sensitivity'],
  ],
  [lensDrives],
  [drag, limitArea, ...limit],
  ['mfPeak', focusGuide],
  manual,
]
const afMovieBasic: Row[][] = [
  ['af', 'afArea', 'subject', 'eye'],
  [drag],
  ['mfPeak', focusGuide],
  [ring, sensitivity],
]
export const infoPage = (s: Studio) => (s.movie ? 7 : isBasic(s.state) ? 3 : 9)
export const groups: MenuTab[] = ['shoot', 'af', 'play', 'network', 'set', 'custom', 'star']
export function menuPages(s: Studio): MenuPage[] {
  const basic = isBasic(s.state)
  const shoot = s.movie ? movie : basic ? auto : still
  const af = s.movie ? (basic ? afMovieBasic : afMovie) : basic ? afBasic : afStill
  const pages = (zone: MenuTab, rows: Row[][]) =>
    rows.map((items, i) => ({ zone, page: i + 1, rows: items }))
  const list: MenuPage[] = [...pages('shoot', shoot), ...pages('af', af)]
  list.push(
    ...pages('play', [
      [
        'protect',
        'remove',
        ['旋转静止图像', 'Rotate stills'],
        ['改变短片旋转信息', 'Change movie rotation'],
        'rating',
        ['打印指令', 'Print order'],
        ['相册设置', 'Photobook set-up'],
      ],
      basic
        ? [
            ['创意辅助', 'Creative Assist'],
            ['播放创意滤镜', 'Creative filters'],
            ['调整尺寸', 'Resize'],
            ['剪裁', 'Cropping'],
          ]
        : [
            ['RAW图像处理', 'RAW image processing'],
            ['创意辅助', 'Creative Assist'],
            ['速控RAW处理', 'Quick Control RAW processing'],
            ['播放创意滤镜', 'Creative filters'],
            ['调整尺寸', 'Resize'],
            ['剪裁', 'Cropping'],
          ],
      [
        ...(basic ? [] : [['HEIF → JPEG', 'HEIF → JPEG'] as Row]),
        ['幻灯片播放', 'Slideshow'],
        ['设定图像搜索条件', 'Set image search conditions'],
        'playResume',
        'playZoom',
        'playJump',
      ],
      [
        ['播放信息显示', 'Playback info display'],
        'playAlert',
        'playFocus',
        'playGrid',
        ['短片播放计时', 'Movie play count'],
        ['HDMI HDR输出', 'HDMI HDR output'],
      ],
    ]),
  )
  list.push(
    ...pages('network', [
      [
        ['连接至智能手机（平板电脑）', 'Connect to smartphone'],
        ['连接至无线遥控器', 'Connect to wireless remote'],
        ['连接至EOS Utility', 'Connect to EOS Utility'],
        ['上传至佳能上传服务', 'Upload to image.canon'],
        ['高级连接', 'Advanced connection'],
      ],
      [
        ['飞行模式', 'Airplane mode'],
        ['Wi-Fi设置', 'Wi-Fi settings'],
        ['蓝牙设置', 'Bluetooth settings'],
        ['相机名称', 'Camera name'],
        ['GPS设备设置', 'GPS device settings'],
        ['错误详情', 'Error details'],
        ['重置通信设置', 'Reset communication settings'],
      ],
    ]),
  )
  list.push(
    ...pages('set', [
      [
        ['选择文件夹', 'Select folder'],
        ['文件编号', 'File numbering'],
        ['格式化存储卡', 'Format card'],
        ['自动旋转', 'Auto rotate'],
        ['添加旋转信息', 'Add rotation information'],
        ['日期/时间/区域', 'Date/Time/Zone'],
        'language',
      ],
      [
        'system',
        ['帮助文本尺寸', 'Help text size'],
        'modeGuide',
        ['功能介绍', 'Feature guide'],
        'beep',
        ['音量', 'Volume'],
        ['耳机', 'Headphones'],
      ],
      [
        ['节电', 'Power saving'],
        ['屏幕/取景器显示', 'Screen/viewfinder display'],
        ['屏幕亮度', 'Screen brightness'],
        ['取景器亮度', 'Viewfinder brightness'],
        ['微调取景器色调', 'Viewfinder color tone'],
        ['用户界面放大', 'UI magnification'],
        ['HDMI分辨率', 'HDMI resolution'],
      ],
      [
        ['触摸控制', 'Touch control'],
        ['多功能锁', 'Multi-function lock'],
        ['清洁感应器', 'Sensor cleaning'],
        ['选择USB连接应用程序', 'USB connection app'],
        ['管理密码', 'Manage password'],
        ['显示日志', 'Display logs'],
      ],
      [
        ['重置相机', 'Reset camera'],
        'register',
        ['电池信息', 'Battery information'],
        ['版权信息', 'Copyright information'],
        'manual',
        ['认证徽标显示', 'Certification logo display'],
        ['固件', 'Firmware'],
      ],
    ]),
  )
  if (!basic) {
    list.push(
      ...pages('custom', [
        [
          'exposureStep',
          'isoStep',
          ['测光感光度/ISO自动', 'Speed from metering/ISO Auto'],
          'aebAutoCancel',
          'aebOrder',
          'aebCount',
          ['安全偏移', 'Safety shift'],
        ],
        [
          ['对新光圈维持相同曝光', 'Same expo. for new aperture'],
          ['对焦后自动锁定曝光的测光模式', 'AE lock metering mode after focus'],
          ['快门速度范围设置', 'Set shutter speed range'],
          ['光圈范围设置', 'Set aperture range'],
        ],
        ['reverseDials', 'reverseRing', 'swapDials', 'buttons', 'dials', 'resetControls'],
        [
          ['添加裁切信息', 'Add cropping information'],
          ['音频压缩', 'Audio compression'],
          ['默认删除选项', 'Default Erase option'],
          ['未装镜头释放快门', 'Release shutter w/o lens'],
          ['电源关闭时缩回镜头', 'Retract lens on power off'],
        ],
        [['清除全部自定义功能(C.Fn)', 'Clear all Custom Func. (C.Fn)']],
      ]),
    )
    list.push({ zone: 'star', page: 1, rows: [['添加我的菜单设置页', 'Add My Menu tab']] })
  }
  return list
}
// Find the camera tab and the exact row to follow at the current menu depth.
export function menuRoute(pages: MenuPage[], target: MenuItem, inside: MenuScreen | null) {
  let item = target
  const movie = pages[1]?.rows.includes('movieIsoSetup')
  if (movie && target === 'autoIsoMin') return
  if (movie && target === 'isoSetup') item = 'movieIsoSetup'
  if (target === 'manualIsoMin' || target === 'manualIsoMax')
    item = movie ? 'movieRange' : 'isoRange'
  if (target === 'autoIsoMin' || target === 'autoIsoMax') item = movie ? 'movieAuto' : 'autoRange'
  if (target === 'movieIsoMin' || target === 'movieIsoMax' || target === 'extendedIso')
    item = 'movieRange'
  if (target === 'minShutterBias') item = 'minShutter'
  if (target === 'iso' && movie) item = 'movieSpeed'
  for (;;) {
    const page = pages.findIndex((p) => p.rows.includes(item))
    if (page >= 0) return { page, item: inside ? null : item }
    const group = (Object.keys(submenus) as MenuScreen[]).find((id) => submenus[id].includes(item))
    if (!group) return
    if (inside === group) return { page: -1, item }
    item = group
  }
}

export const submenus: Record<MenuScreen, Row[]> = {
  shootingInfo: [
    'profiles',
    ['取景器信息/切换设置', 'VF info/toggle settings'],
    ['取景器垂直显示', 'VF vertical display'],
    'grid',
    'histogram',
    'lensInfo',
  ],
  histogram: ['luminance', 'histSize'],
  lensInfo: ['distanceDisplay', 'focalDisplay', ['SA可变量', 'SA variable amount']],
  distanceDisplay: ['distanceTiming', 'distanceUnit'],
  customizeQ: ['layoutEdit', 'layoutReset', 'layoutClear'],
  isoSetup: ['iso', 'isoRange', 'autoRange', 'minShutter'],
  movieIsoSetup: [
    'movieSpeed',
    'movieRange',
    'movieAuto',
    ['延时短片自动的上限', 'Time-lapse max for Auto'],
  ],
  focusSeries: [
    'focusBracket',
    'focusCount',
    'focusIncrement',
    'focusSmooth',
    'focusComposite',
    'focusCrop',
  ],
  hdrOptions: ['hdr', 'hdrRange', 'hdrEach', 'hdrAlign'],
  mfPeak: ['peaking', 'peakLevel', 'peakColor'],
  movieIs: ['digitalIs'],
}
