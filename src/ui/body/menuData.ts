import { cameraLabel, movieSettingOptions, updateMovieSettings } from '../../camera'
import { isoTitle, isoValue, thresholdLabel, type IsoEditor } from '../camera/isoDraft'
import type { PlaybackAction, PlaybackPrefs } from './BodyPlayback'
import { reviewZoom } from '../gallery/ReviewStage'
import type { Lang } from '../../i18n'
import type { Studio } from '../../studio/Studio'
import { submenus, type MenuItem, type MenuScreen, type Row } from './menuMap'
import type { Preferences } from '../Utilities'
import { quickEntry, type Entry, type Field } from '../quick/items'
import { gridOperations } from '../../courses/chapters/operations'
import { distanceTiming, initialView, type ViewOptions } from '../view'

import type { CustomModes } from '../camera/CustomModes'
import type { Release } from '../../studio/release'
export interface SettingsBridge {
  memory: CustomModes
  release: Release
  playPrefs: PlaybackPrefs
  configureReplay: (p: PlaybackPrefs) => void
  browse: (action: PlaybackAction) => void
  prefs: Preferences
  prefer: (p: Preferences) => void
  language: (l: Lang) => void
  manual: () => void
  balance: (type: 'balance' | 'wbShift' | 'wbSource') => void
}
export type Editor =
  'bulb' | 'register' | 'profiles' | 'bracketing' | 'buttons' | 'dials' | IsoEditor
export interface MenuData {
  id?: MenuItem
  title: string
  value?: string
  options?: Entry['options']
  current?: string
  enter?: () => void
  reason?: string | undefined
}

export function menuDetails(
  s: Studio,
  lang: Lang,
  view: ViewOptions,
  setView: (v: Partial<ViewOptions>) => void,
  bridge: SettingsBridge,
  go: (field: MenuScreen) => void,
  editor: (key: Editor) => void,
  layout: (action: 'edit' | 'clear' | 'reset') => void,
) {
  const t = (zh: string, en: string) => (lang === 'zh' ? zh : en)
  const { prefs, prefer, playPrefs: play, configureReplay } = bridge
  const on = t('开', 'On'),
    off = t('关', 'Off'),
    ok = t('确定', 'OK'),
    cancel = t('取消', 'Cancel')
  const fixed = t(
    '此项目当前无法设置。请检查拍摄模式和关联选项。',
    'Check the shooting mode and related settings.',
  )
  const notSimulated = t(
    '此项用于识别真机菜单位置，本版未模拟这项功能。',
    'This locates the item on the camera. Its function is not simulated.',
  )
  const pageTitles: Record<MenuScreen, string> = {
    shootingInfo: t('拍摄信息显示', 'Shooting info. disp.'),
    histogram: t('显示柱状图', 'Histogram disp.'),
    lensInfo: t('镜头信息显示', 'Lens info display'),
    distanceDisplay: t('对焦距离显示', 'Focus distance disp.'),
    customizeQ: t('自定义速控', 'Customize Quick Controls'),
    isoSetup: t('ISO感光度设置', 'ISO speed settings'),
    movieIsoSetup: t('短片ISO感光度设置', 'Movie ISO speed settings'),
    focusSeries: t('对焦包围拍摄', 'Focus bracketing'),
    hdrOptions: t('HDR模式', 'HDR Mode'),
    mfPeak: t('手动对焦峰值设置', 'MF peaking settings'),
    movieIs: t('影像稳定器模式', 'IS (Image Stabilizer) mode'),
  }
  const p = s.state
  const timings = [
    t('MF模式下', 'In MF mode'),
    t('对焦时', 'When focusing'),
    t('始终', 'Always'),
    t('关闭', 'Disable'),
  ]
  const distanceIndex = distanceTiming.indexOf(view.distance)
  function data(row: Row): MenuData {
    if (Array.isArray(row)) return { title: t(row[0], row[1]), reason: notSimulated }
    const id = row
    function choice(
      title: string,
      values: string[],
      index: number,
      apply: (n: number) => void,
    ): MenuData {
      return {
        id,
        title,
        value: values[index]!,
        current: String(index),
        options: values.map((label, i) => ({ label, value: String(i), apply: () => apply(i) })),
      }
    }
    const toggle = (name: string, value: boolean, apply: (b: boolean) => void) =>
      choice(name, [off, on], Number(value), (i) => apply(!!i))
    if (id in submenus) {
      const page = id as MenuScreen
      const enabled =
        page === 'focusSeries'
          ? !!s.options.focusBracket
          : page === 'hdrOptions'
            ? !!s.options.hdr
            : page === 'movieIsoSetup'
              ? !!movieSettingOptions(p, s.movie ?? s.videoPrefs).autoIsoMax
              : true
      const value =
        page === 'histogram'
          ? view.rgb
            ? 'RGB'
            : t('亮度', 'Brightness')
          : page === 'hdrOptions'
            ? cameraLabel('hdr', p.hdr, lang, p)
            : page === 'focusSeries'
              ? p.focusBracket
                ? on
                : off
              : page === 'distanceDisplay'
                ? timings[distanceIndex]!
                : page === 'mfPeak'
                  ? s.aids.peaking
                    ? 'ON'
                    : 'OFF'
                  : ''
      return {
        id,
        title: pageTitles[page],
        value,
        ...(enabled ? { enter: () => go(page) } : { reason: fixed }),
      }
    }
    switch (id) {
      case 'iso':
      case 'movieSpeed':
      case 'isoRange':
      case 'autoRange':
      case 'movieRange':
      case 'minShutter': {
        const title = isoTitle(id, lang)
        const video = id === 'movieSpeed' || id === 'movieRange'
        const m = s.movie ?? s.videoPrefs
        const display = (n: number) => isoValue(n, video, lang)
        const range = (a: number, b: number) => display(a) + '–' + display(b)
        const value =
          id === 'isoRange'
            ? range(p.manualIsoMin, p.manualIsoMax)
            : id === 'autoRange'
              ? range(p.autoIsoMin, p.autoIsoMax)
              : id === 'movieRange'
                ? range(m.movieIsoMin, m.movieIsoMax)
                : id === 'minShutter'
                  ? p.minShutter
                    ? thresholdLabel(p.minShutter)
                    : display(0)
                  : display(video && !s.movie ? 0 : p.iso)
        if (video && (!s.movie || s.mode !== 'M'))
          return {
            id,
            title,
            value,
            reason: t(
              '将左肩开关拨至短片，再选择 M。',
              'Set the left switch to movies and select M.',
            ),
          }
        if (id === 'minShutter' && !s.options.minShutter)
          return {
            id,
            title,
            value,
            reason: t(
              '请先选 P 或 Av，再把 ISO 感光度设为自动。',
              'Select P or Av and set ISO speed to Auto.',
            ),
          }
        return { id, title, value, enter: () => editor(id) }
      }
      case 'movieAuto': {
        const m = s.movie ?? s.videoPrefs
        const title = t('自动的上限', 'Max for Auto')
        const limits = movieSettingOptions(p, m).autoIsoMax
        if (!limits) return { id, title, reason: fixed }
        return choice(
          title,
          limits.map((v) => isoValue(v, true, lang)),
          limits.indexOf(m.autoIsoMax),
          (i) => {
            const autoIsoMax = limits[i]!
            if (s.movie) s.setMovie({ autoIsoMax })
            else {
              s.videoPrefs = updateMovieSettings(p, m, { autoIsoMax })
              s.notify()
            }
          },
        )
      }
      case 'protect':
      case 'remove':
      case 'rating': {
        const title =
          id === 'protect'
            ? t('保护图像', 'Protect images')
            : id === 'remove'
              ? t('删除图像', 'Erase images')
              : t('评分', 'Rating')
        return { id, title, enter: () => bridge.browse(id) }
      }
      case 'playAlert':
        return toggle(t('高光警告', 'Highlight alert'), play.alert, (v) =>
          configureReplay({ ...play, alert: v }),
        )
      case 'playFocus':
        return toggle(t('显示自动对焦点', 'AF point display'), play.af, (v) =>
          configureReplay({ ...play, af: v }),
        )
      case 'playResume':
        return toggle(t('从上一浏览图像', 'View from last seen'), play.resume, (v) =>
          configureReplay({ ...play, resume: v }),
        )
      case 'playZoom':
        return choice(
          t('放大倍率', 'Magnification'),
          reviewZoom.map((v) => v + '×'),
          reviewZoom.indexOf(play.zoom),
          (i) => configureReplay({ ...play, zoom: reviewZoom[i]! }),
        )
      case 'playGrid':
        return choice(
          t('播放网格线', 'Playback grid'),
          [off, '3×3', '6×4', t('3×3+对角', '3×3+diag')],
          play.grid,
          (i) => configureReplay({ ...play, grid: i }),
        )
      case 'playJump': {
        const steps = [1, 10, 100]
        return choice(
          t('主拨盘图像跳转', 'Image jump with Main'),
          steps.map((v) => v + t(' 张', ' img')),
          steps.indexOf(play.jump),
          (i) => configureReplay({ ...play, jump: steps[i]! }),
        )
      }
      case 'meterTimer': {
        const seconds = [4, 8, 16, 30, 60, 600, 1800]
        const labels = seconds.map((v) =>
          v < 60 ? v + t(' 秒', ' sec.') : v / 60 + t(' 分', ' min.'),
        )
        return choice(
          t('测光定时器', 'Metering timer'),
          labels,
          seconds.indexOf(s.meterTimer),
          (i) => s.setMeterTimer(seconds[i]!),
        )
      }
      case 'reverseRing':
      case 'reverseDials':
        return choice(
          id === 'reverseRing'
            ? t('设定Tv/Av时的控制环转向', 'Control ring direction for Tv/Av')
            : t('设定Tv/Av时的拨盘转向', 'Dial direction for Tv/Av'),
          [t('正常', 'Normal'), t('反方向', 'Reverse')],
          Number(s.controls[id]),
          (i) => s.setControls({ [id]: !!i }),
        )
      case 'swapDials':
        return choice(
          t('拍摄期间切换主拨盘/速控转盘', 'Switch Main/Quick Control during shooting'),
          [t('关闭', 'Disable'), t('启用', 'Enable')],
          Number(s.controls.swapDials),
          (i) => s.setControls({ swapDials: !!i }),
        )
      case 'buttons':
      case 'dials':
        return {
          id,
          title:
            id === 'buttons'
              ? t('自定义按钮', 'Customize buttons')
              : t('自定义转盘', 'Customize dials'),
          value: '−',
          enter: () => editor(id),
        }
      case 'resetControls':
        return {
          ...choice(t('清除自定义设置', 'Clear customized settings'), [cancel, ok], 0, (i) => {
            if (i) s.resetControls()
          }),
          value: '−',
        }
      case 'formatMode':
        return {
          id,
          title: t('拍摄模式', 'Shooting mode'),
          value: s.mode,
          reason: t('请转动机顶的模式转盘。', 'Use the Mode dial on top.'),
        }
      case 'grid':
        return choice(
          t('显示网格线', 'Grid display'),
          [off, '3×3', '6×4', t('3×3+对角', '3×3+diag')],
          view.grid,
          (i) => {
            setView({ grid: i })
            s.operate(gridOperations[i] ?? 'gridThirds', i !== 0)
          },
        )
      case 'luminance':
        return choice(
          t('亮度/RGB', 'Brightness/RGB'),
          [t('亮度', 'Brightness'), 'RGB'],
          Number(view.rgb),
          (i) => {
            setView({ rgb: !!i })
            s.operate('rgbHistogram', !!i)
          },
        )
      case 'histSize':
        return choice(
          t('显示大小', 'Display size'),
          [t('大', 'Large'), t('小', 'Small')],
          Number(!view.largeHistogram),
          (i) => setView({ largeHistogram: !i }),
        )
      case 'profiles':
        return {
          id,
          title: t('屏幕信息设置', 'Screen info. settings'),
          enter: () => editor('profiles'),
        }
      case 'infoReset':
        return {
          ...choice(
            t('重设拍摄信息显示？', 'Reset shooting information?'),
            [cancel, ok],
            0,
            (i) => {
              if (!i) return
              setView({ ...initialView, touchShutter: view.touchShutter })
              s.operate('gridThirds', false)
              s.operate('info', false)
              s.operate('rgbHistogram', false)
            },
          ),
          value: '',
        }
      case 'touch':
        return toggle(t('触摸快门', 'Touch Shutter'), view.touchShutter, (b) =>
          setView({ touchShutter: b }),
        )
      case 'focusGuide':
        return choice(t('对焦向导', 'Focus guide'), [on, off], Number(!s.aids.guide), (i) =>
          s.setAids({ guide: !i }),
        )
      case 'peaking':
        return choice(t('峰值', 'Peaking'), [on, off], Number(!s.aids.peaking), (i) =>
          s.setAids({ peaking: !i }),
        )
      case 'peakLevel':
        return choice(
          t('级别', 'Level'),
          [t('高', 'High'), t('低', 'Low')],
          Number(!s.aids.high),
          (i) => s.setAids({ high: !i }),
        )
      case 'peakColor': {
        const colors = ['red', 'yellow', 'blue'] as const
        return choice(
          t('颜色', 'Color'),
          [t('红色', 'Red'), t('黄色', 'Yellow'), t('蓝色', 'Blue')],
          colors.indexOf(s.aids.color),
          (i) => s.setAids({ color: colors[i]! }),
        )
      }
      case 'distanceTiming':
        return choice(t('显示设置', 'Display settings'), timings, distanceIndex, (i) =>
          setView({ distance: distanceTiming[i]! }),
        )
      case 'distanceUnit':
        return choice(
          t('测量单位', 'Unit of measure'),
          [t('米', 'Meters'), t('英尺', 'Feet')],
          Number(view.feet),
          (i) => setView({ feet: !!i }),
        )
      case 'focalDisplay':
        return choice(
          t('焦距显示', 'Focal length display'),
          [t('启用', 'Enable'), t('关闭', 'Disable')],
          Number(!view.focal),
          (i) => setView({ focal: !i }),
        )
      case 'layoutEdit':
        return { id, title: t('编辑布局', 'Edit layout'), enter: () => layout('edit') }
      case 'layoutReset':
      case 'layoutClear':
        return {
          ...choice(
            id === 'layoutReset'
              ? t('重置设置', 'Reset settings')
              : t('清除全部项目', 'Clear all items'),
            [cancel, ok],
            0,
            (i) => {
              if (i) layout(id === 'layoutReset' ? 'reset' : 'clear')
            },
          ),
          value: '',
        }
      case 'language':
        return choice(t('语言', 'Language'), ['简体中文', 'English'], lang === 'zh' ? 0 : 1, (i) =>
          bridge.language(i ? 'en' : 'zh'),
        )
      case 'modeGuide':
        return toggle(t('模式指南', 'Mode guide'), view.modeGuide, (modeGuide) =>
          setView({ modeGuide }),
        )
      case 'beep':
        return toggle(t('提示音', 'Beep'), prefs.audio, (b) => prefer({ ...prefs, audio: b }))
      case 'imageReview':
        return toggle(t('图像确认', 'Image review'), prefs.review, (b) =>
          prefer({ ...prefs, review: b }),
        )
      case 'manual':
        return { id, title: t('手册/软件URL', 'Manual/software URL'), enter: bridge.manual }
      case 'bracketing':
        return {
          id,
          title: t('曝光补偿/AEB', 'Expo.comp./AEB'),
          value:
            cameraLabel('compensation', p.compensation, lang, p) +
            '  ' +
            (p.aeb ? '±' + cameraLabel('aeb', p.aeb, lang, p) : ''),
          ...(s.options.compensation || s.options.aeb
            ? { enter: () => editor(id) }
            : { reason: fixed }),
        }
      case 'wb':
        return {
          id,
          title: t('白平衡', 'White balance'),
          value: cameraLabel('wb', p.wb, lang) + (p.wb === 'kelvin' ? ' ' + p.kelvin : ''),
          ...(s.options.wb ? { enter: () => bridge.balance('balance') } : { reason: fixed }),
        }
      case 'wbEdit':
        return {
          id,
          title: s.movie ? t('白平衡校正', 'WB correction') : t('白平衡偏移/包围', 'WB Shift/Bkt.'),
          value:
            p.wbAB +
            ', ' +
            p.wbGM +
            (p.wbBracket ? ' / ' + cameraLabel('wbBracket', p.wbBracket, lang) : ''),
          ...(s.options.wbAB ? { enter: () => bridge.balance('wbShift') } : { reason: fixed }),
        }
      case 'register':
        return {
          id,
          title: t('自定义拍摄模式(C1, C2)', 'Custom shooting mode (C1, C2)'),
          enter: () => editor(id),
        }
      case 'bulb':
        return {
          id,
          title: t('B门定时器', 'Bulb timer'),
          value:
            bridge.release.bulbTimer && s.mode === 'B' ? t('启用', 'Enable') : t('关闭', 'Disable'),
          ...(s.mode === 'B'
            ? { enter: () => editor(id) }
            : { reason: t('请将机顶模式转盘转到 B。', 'Turn the Mode dial to B.') }),
        }
      case 'customKelvin':
        return {
          id,
          title: t('自定义白平衡', 'Custom White Balance'),
          ...(s.options.wb ? { enter: () => bridge.balance('wbSource') } : { reason: fixed }),
        }
      case 'movieSettings': {
        const entry = quickEntry(s, 'recordSize', lang)
        return {
          id,
          title: entry.name,
          value: entry.text,
          current: entry.value,
          options: entry.options,
        }
      }
      case 'system':
        return choice(
          t('视频制式', 'Video system'),
          ['NTSC', 'PAL'],
          Number((s.movie ?? s.videoPrefs).system === 'PAL'),
          (i) => {
            const system = i ? 'PAL' : 'NTSC'
            if (s.movie) s.setMovie({ system })
            else {
              s.videoPrefs = updateMovieSettings(p, s.videoPrefs, { system })
              s.notify()
            }
          },
        )
      case 'highSpeed': {
        const m = s.movie!
        const rates = movieSettingOptions(p, { ...m, resolution: 'FHD', crop: false }).fps!.filter(
          (v) => v >= 100,
        )
        if (!rates.length) return { id, title: t('高帧频', 'High Frame Rate'), reason: fixed }
        return choice(
          t('高帧频', 'High Frame Rate'),
          [off, ...rates.map((r) => r + 'p')],
          Math.max(0, rates.indexOf(m.fps) + 1),
          (i) => s.setMovie({ fps: i ? rates[i - 1]! : m.system === 'PAL' ? 25 : 29.97 }),
        )
      }
      case 'replay':
        return {
          id,
          title: t('回放', 'Playback'),
          reason: t('按机背蓝色三角形回放按钮。', 'Press the blue playback button.'),
        }
      case 'isOn':
        return {
          id,
          title: t('影像稳定器模式', 'IS (Image Stabilizer) mode'),
          value: p.isOn ? 'IS ON' : 'IS OFF',
          reason: t(
            '请在 RF 镜头侧面拨动 STABILIZER 防抖开关。',
            'Use the STABILIZER switch on the side of the RF lens.',
          ),
        }
    }
    const entry = quickEntry(s, id as Field, lang)
    const title =
      id === 'af' && s.movie
        ? t('短片伺服自动对焦', 'Movie Servo AF')
        : id === 'area'
          ? t('裁切/长宽比', 'Cropping/aspect ratio')
          : entry.name
    const value =
      id === 'jpeg'
        ? entry.value
        : id === 'area' && s.area === '3:2'
          ? 'FULL'
          : id === 'antiFlicker'
            ? p.antiFlicker
              ? 'ON'
              : 'OFF'
            : entry.text
    if (!entry.options.length) return { id, title, value, reason: entry.reason ?? fixed }
    return { id, title, value, current: entry.value, options: entry.options }
  }
  return { data, pageTitles }
}
