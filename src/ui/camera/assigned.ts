import { BODY_LABELS, isArrow, type BodyKey } from '../../camera/controls'
import { cameraLabel, fieldLabel, isBasic } from '../../camera'
import {
  DEFAULT_CONTROLS,
  actionLabel,
  buttonAction,
  dialField,
  shootDial,
  dialDirection,
  type ControlButton,
} from '../../camera/controlMaps'
import type { Studio } from '../../studio/Studio'
import type { Lang } from '../../i18n'
import type { CameraField } from '../../camera'
import { quickEntry, type Field } from '../quick/items'

type Dial = 'main' | 'quick'
export const effectFields: CameraField[] = [
  'panoDirection',
  'panEffect',
  'foodTone',
  'filterLevel',
  'toyTone',
  'miniatureAxis',
  'miniaturePosition',
]

// On the R8 the main dial changes exposure time in M/Tv and f-number
// in Av/B. M-Fn pairs and the miniature frame have their own dial functions.
export function viewfinderDials(s: Studio, fv: CameraField) {
  const { mode, options } = s
  const main =
    mode === 'Fv'
      ? fv
      : mode === 'P'
        ? 'programShift'
        : mode === 'Tv' || mode === 'M'
          ? 'shutterSeconds'
          : mode === 'Av' || mode === 'B'
            ? 'aperture'
            : options.scn
              ? 'scn'
              : options.filter
                ? 'filter'
                : undefined
  const quick =
    mode === 'M'
      ? 'aperture'
      : options.compensation
        ? 'compensation'
        : effectFields.find((k) => options[k])
  return shootingDials(s, main, quick, true)
}

export function shootingDials(
  s: Studio,
  main: CameraField | undefined,
  quick: CameraField | undefined,
  normal: boolean,
) {
  const standard = { main, quick }
  const mapped = normal && !isBasic(s.state)
  function map(which: Dial) {
    const dial = mapped ? shootDial(s.controls, which) : which
    const field = mapped ? dialField(s.controls, dial, s.mode, standard[dial]) : standard[dial]
    const fvSelect =
      normal &&
      s.mode === 'Fv' &&
      dial === 'quick' &&
      ['shutterSeconds', 'aperture'].includes(s.controls.dials.quick)
    const sign =
      mapped && (field === 'aperture' || field === 'shutterSeconds' || field === 'programShift')
        ? dialDirection(s.controls, dial, s.mode, 1)
        : 1
    return { field, fvSelect, sign }
  }
  return { main: map('main'), quick: map('quick') }
}

// MENU, Quick Control and the AF-point screen always own their navigation keys.
// Only dispatch C.Fn3 actions when the camera is back in shooting mode.
export function shootingButtons(
  s: Studio,
  lang: Lang,
  enabled: boolean,
  toast: (message: string) => void,
  direct: (field: Field) => void,
) {
  const media = s.movie ? 'movie' : 'still'
  const controls = isBasic(s.state) ? DEFAULT_CONTROLS : s.controls
  const t = (zh: string, en: string) => (lang === 'zh' ? zh : en)
  const action = (key: BodyKey) => (enabled ? buttonAction(controls, key, !!s.movie) : key)
  function label(key: BodyKey) {
    if (!enabled) return
    const map = controls[media]
    const k = key === 'shutter' ? 'half' : (key as ControlButton)
    if (!(k in map)) return
    if (map[k] === DEFAULT_CONTROLS[media][k] && !isArrow(k)) return
    if (isArrow(k) && s.mode !== 'Fv' && (map[k] === 'erase' || map[k] === 'eraseAll')) return
    const name =
      key === 'shutter'
        ? t('半按快门', 'Half-press')
        : BODY_LABELS[key][lang].split(/ · | 启动| 速控| \/ /)[0]
    return name + ' · ' + actionLabel(map[k], media, lang)
  }
  function hold(key: BodyKey) {
    if (!s.ready || s.recording) return
    if (action(key) === 'afOn') {
      const start = performance.now()
      s.startAF(false, key === 'afOn')
      if (key === 'afOn' && s.frame.settings.af !== 'mf') s.operate('afOn')
      return () => {
        if (performance.now() - start < 230) s.startAF(true, key === 'afOn')
        else s.endHalf()
      }
    }
    if (action(key) !== 'dof') return
    s.preview(true)
    if (key === 'mfn') s.operate('dofButton')
    return () => s.preview(false)
  }
  function map(key: BodyKey): BodyKey | undefined {
    const selected = action(key)
    switch (selected) {
      case 'zoom':
        s.cycleZoom()
        return
      case 'dof':
      case 'off':
        return
      case 'erase':
      case 'eraseAll':
        if (s.mode !== 'Fv' && isArrow(key)) return
        return selected
      case 'afCenter':
        s.moveAF(0, 0)
        return
      case 'afArea':
      case 'subject':
      case 'eye':
      case 'vehicleSpot': {
        const entry = quickEntry(s, selected, lang)
        const values = entry.options
        if (!values.length) {
          toast(entry.reason ?? entry.name)
          return
        }
        const next = values[(values.findIndex((v) => v.value === entry.value) + 1) % values.length]!
        next.apply()
        if (selected === 'subject' && key === 'right') s.operate('rightSubject')
        toast(entry.name + ' · ' + next.label)
        return
      }
      case 'movieServo':
      case 'afSwitch': {
        const target = s.state.af === 'servo' ? 'oneShot' : 'servo'
        if (s.state.af === 'mf' || !s.options.af?.includes(target)) {
          toast(t('请检查镜头 AF/MF 开关与拍摄模式', 'Check the lens AF/MF switch and mode'))
          return
        }
        s.set({ af: target })
        toast(fieldLabel('af', lang, s.state) + ' · ' + cameraLabel('af', target, lang, s.state))
        return
      }
      case 'peaking':
        s.setAids({ peaking: !s.aids.peaking })
        toast(t('峰值', 'Peaking') + ' · ' + (s.aids.peaking ? 'ON' : 'OFF'))
        return
      case 'digitalZoom':
        if (key === 'up' || key === 'down') {
          if (!s.movie?.digitalZoom) {
            toast(
              t(
                '在短片记录尺寸设为全高清后，从速控启用数字变焦。',
                'Select Full HD, then enable digital zoom in Quick Control.',
              ),
            )
            return
          }
          const entry = quickEntry(s, selected, lang)
          const index =
            entry.options.findIndex((v) => v.value === entry.value) + (key === 'up' ? 1 : -1)
          const value = entry.options[index]
          if (value && value.value !== '0') {
            value.apply()
            toast(entry.name + ' · ' + value.label)
          }
          return
        }
        direct(selected)
        return
      case 'movieTimer':
      case 'drive':
      case 'iso':
      case 'alo':
      case 'wb':
      case 'style':
        direct(selected)
        return
      default:
        return selected
    }
  }
  return { map, hold, label }
}
