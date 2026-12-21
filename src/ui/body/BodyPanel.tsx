import { useEffect, useState, useRef, useLayoutEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react'
import { shootingButtons, shootingDials, viewfinderDials } from '../camera/assigned'
import { useBalanceShift } from '../camera/BalanceShift'
import { useWhiteSource } from '../camera/WhiteSource'
import { useBalance } from '../camera/WhiteBalance'
import { MiniLCD } from './MiniLCD'
import { guideText } from '../finder/FocusGuide'
import { Glyph } from '../quick/Glyph'
import { QuickQuiz } from '../quick/QuickQuiz'
import { BodyQuiz } from './BodyQuiz'
import { useBodyPlayback, type PlaybackBridge } from './BodyPlayback'
import { useBodyMenu } from './BodyMenu'
import { Body } from './diagram'
import { DIAL_MODES, type BodyKey } from '../../camera/controls'
import {
  cameraLabel,
  fieldLabel,
  modeHint,
  movieModeHint,
  type CameraField,
  type Mode,
} from '../../camera'
import type { Studio } from '../../studio/Studio'
import type { Release } from '../../studio/release'
import { IconButton, useLocale } from '../shared'
import { LensControls, type Drawer } from '../Inspector'
import { nextInfo, type CameraScreen, type ViewOptions } from '../view'
import { settingReason } from '../../courses/reasons'
import type { Operation } from '../../courses/chapters/operations'
import { bodyGuide, statusDirection, type lessonTarget } from './bodyGuide'
import { quickFields, quickEntry, quickLocation } from '../quick/items'
import type { SettingsBridge } from './menuData'
import { useLayoutEditor, type useLayouts } from '../quick/Layout'
import { useCreativeAssist } from '../quick/AssistScreen'
import type { AssistMemory } from '../quick/assistMemory'
import { useModeScreen } from '../quick/ModeScreens'
import { useQuick } from '../quick/QuickControl'

const fv: CameraField[] = ['shutterSeconds', 'aperture', 'compensation', 'iso']
// Canon China, EOS R8 / Operation. No external Speedlite is mounted.
type MFnPair = readonly [CameraField | null, CameraField]
const photoPairs: MFnPair[] = [
  ['wb', 'metering'],
  ['drive', 'af'],
  [null, 'iso'],
  ['style', 'afArea'],
]
const moviePairs: MFnPair[] = [
  ['wb', 'iso'],
  ['style', 'afArea'],
]
function next(n: number, d: number, count: number) {
  return (n + d + count) % count
}

export function directionalAF(s: Studio, direction: string) {
  const right = direction === 'right' ? 1 : direction === 'left' ? -1 : 0
  const down = direction === 'down' ? 1 : direction === 'up' ? -1 : 0
  if (s.magnification > 1) {
    s.panView(right * 0.12, down * 0.12)
    return
  }
  s.moveAF(right, down)
}

export function BodyPanel({
  studio: s,
  release: r,
  screen,
  screenTo,
  task,
  target,
  effects,
  bridge,
  layout,
  view,
  setView,
  open,
  mode,
  playback,
  inLesson,
  toast,
}: {
  studio: Studio
  release: Release
  layout: ReturnType<typeof useLayouts>
  screen: CameraScreen
  screenTo: (v: CameraScreen) => void
  task: Operation | undefined
  target: ReturnType<typeof lessonTarget>
  effects: AssistMemory
  bridge: SettingsBridge
  view: ViewOptions
  setView: (value: Partial<ViewOptions>) => void
  open: (value: Drawer) => void
  mode: (m: Mode) => void
  playback: PlaybackBridge
  inLesson: boolean
  toast: (msg: string) => void
}) {
  const { t, lang } = useLocale()
  const [large, expand] = useState(false)
  const [quiz, practice] = useState<'body' | 'icons' | null>(null)
  const [item, select] = useState(0)
  const [multi, pair] = useState(-1)
  const mfPairs = s.movie ? moviePairs : photoPairs
  const assignment = mfPairs[multi]
  const [pointSelection, selectAF] = useState<'start' | 'moved' | null>(null)
  const afArea = pointSelection !== null
  const movieActive = !!s.movie
  useEffect(() => {
    pair(-1)
    selectAF(null)
  }, [movieActive, s.scene.id, s.powered, s.state.mode])
  useEffect(() => {
    if (s.half) {
      pair(-1)
      selectAF(null)
    }
  }, [s.half])
  const [band, editBand] = useState<'band' | 'point' | null>(null)
  const editing = s.miniature && band
  const a = s.frame.settings
  const choices = s.options
  const p = s.state
  const m = s.mode
  const field = fv[item]!
  const dials =
    editing === 'band'
      ? shootingDials(s, 'miniaturePosition', 'miniaturePosition', false)
      : assignment
        ? shootingDials(s, assignment[0] ?? undefined, assignment[1], false)
        : viewfinderDials(s, field)
  const main = dials.main.field,
    quick = dials.quick.field
  const close = () => screenTo(null)
  const assigned = shootingButtons(
    s,
    lang,
    !screen && !editing && !afArea && s.magnification === 1,
    toast,
    (field) => screenTo({ type: 'direct', field }),
  )
  const show = (v: Drawer) => {
    close()
    pair(-1)
    open(v)
  }
  const lessonTip = bodyGuide(target, s, lang, {
    presets: bridge.memory.bank.slots,
    info: view.info,
    afArea,
    pointMoved: pointSelection === 'moved',
    multi,
    field,
    main,
    quick,
    quickItems: quickFields(s, layout.fields),
  })
  const selectingPoint =
    afArea && !s.half && s.magnification === 1 && (a.af !== 'mf' || s.guideVisible) && !screen
  const movingGuide = selectingPoint && s.guideVisible
  const instruction: ReturnType<typeof bodyGuide> = s.card
    ? {
        field: 'customKelvin',
        key: a.af === 'mf' ? 'shutter' : 'lens',
        label:
          s.card === 'register'
            ? t('拍摄以注册白平衡', 'Shoot to register WB')
            : t('拍摄白平衡参考图像', 'Shoot a WB reference'),
        hint:
          a.af === 'mf'
            ? t(
                '让灰卡充满画面，检查测光表接近零，完全按下机顶右前方的快门。',
                'Fill the frame with grey. Check the meter is near zero and fully press the shutter at the front right.',
              )
            : t(
                '灰卡上没有纹理。按镜头示意图，把镜筒左侧开关拨到 MF，再拍摄。',
                'Grey has no texture. Open the lens diagram and set the switch on the left of the barrel to MF.',
              ),
      }
    : movingGuide
      ? {
          key: pointSelection === 'moved' ? 'set' : 'right',
          field: 'focusGuide',
          label: t('移动对焦向导框', 'Position the focus guide'),
          hint: t(
            '按机背十字键移动，按中央 Q/SET 确定。也可直接轻触要检查的纹理。',
            'Move with the rear cross keys and press Q/SET to confirm, or tap the detail to check.',
          ),
        }
      : (lessonTip ??
        (selectingPoint
          ? {
              field: 'afArea',
              key: 'right' as const,
              label:
                t('自动对焦点选择', 'AF point selection') +
                ' · ' +
                cameraLabel('afArea', a.afArea, lang),
              hint: t(
                '十字键移动，右下删除键回中央。快门旁 M-Fn 切换区域。半按快门对焦。',
                'Use cross keys to move or Erase at lower right to centre. M-Fn changes area. Half-press to focus.',
              ),
            }
          : s.guide
            ? {
                field: 'focusGuide',
                label: t('对焦向导', 'Focus guide') + ' · ' + guideText(s.guide.direction, lang),
                key: s.guide.direction === 'focused' ? null : 'lens',
                hint: t(
                  '机背星号下的按钮选位置，十字键移动。转镜头对焦环，两侧三角靠拢后会变绿。',
                  'Press the button below the rear star and use cross keys to move. Turn the focus ring until the pointers meet in green.',
                ),
              }
            : undefined))
  const layoutEditor = useLayoutEditor(s, layout, () => screenTo({ type: 'menu' }))
  const menu = useBodyMenu(
    s,
    screen,
    close,
    view,
    setView,
    bridge,
    (action) => {
      if (action === 'edit') {
        layoutEditor.start()
        screenTo({ type: 'customQ' })
      } else layout.commit(action === 'reset' ? layout.preset : [])
    },
    task,
    instruction && instruction.key !== 'menu' ? 'exit' : instruction?.menu,
    target && target !== 'ready' ? target.demo?.shutterSeconds : undefined,
  )
  const replay = useBodyPlayback(screen, playback, bridge.playPrefs, close, () =>
    screenTo({ type: 'menu' }),
  )
  const black = view.info === 5 && !s.movie
  const qc = useQuick(s, layout.fields, black, screen, close, screenTo, () =>
    screenTo({ type: 'buttons' }),
  )
  const assist = useCreativeAssist(s, screen, close, effects, target)
  const balance = useBalance(s, screen, screenTo, target)
  const shift = useBalanceShift(
    s,
    screen,
    screenTo,
    target && target !== 'ready' ? target.demo : undefined,
  )
  const source = useWhiteSource(s, screen, screenTo, playback.album, toast)
  const modes = useModeScreen(s, screen, screenTo, target) ?? assist ?? balance ?? shift ?? source
  const custom = screen?.type === 'customQ'
  const panel = custom
    ? layoutEditor.render()
    : (replay?.screen ?? modes?.screen ?? menu?.screen ?? qc?.screen)
  const completed = !!task && s.frame.operations.includes(task)
  const teachingField =
    source?.field ??
    shift?.field ??
    balance?.field ??
    assist?.field ??
    qc?.selected?.id ??
    menu?.selected?.id ??
    (assignment ? assignment[multi === 1 ? 0 : 1] : (instruction?.field ?? main))
  const shown = balance
    ? { ...s.frame, settings: { ...a, wb: balance.wb, kelvin: balance.kelvin } }
    : shift
      ? { ...s.frame, settings: { ...a, ...shift.point } }
      : s.frame
  const reason = !replay && teachingField ? settingReason(teachingField, shown, lang) : ''
  function quickGuide() {
    if (!qc) return
    const id = qc.selected?.id
    if (!instruction && !black && qc.wbKey) return { key: qc.wbKey, hint: qc.hint }
    if (screen?.type === 'direct') return { key: 'main', hint: qc.hint } as const
    if (!black && task === 'blackIso' && !completed)
      return {
        key: 'menu',
        hint: t(
          '按 MENU 退出速控。用机背 INFO 切到黑底信息屏，再按 Q/SET。',
          'Press MENU to exit. Use rear INFO to reach the black settings screen, then press Q/SET.',
        ),
      } as const
    if (task === 'flickerCheck' && !completed && id === 'antiFlicker')
      return {
        key: 'info',
        hint: t(
          '按机背十字键左上方的 INFO 检测闪烁。',
          'Press INFO above and left of the cross keys to check for flicker.',
        ),
      } as const
    const desired = instruction?.quick
    if (black && id && desired) {
      const key = statusDirection(id, desired)
      if (key === 'menu')
        return {
          key,
          hint: t(
            '按 MENU 退出黑底速控，再按 INFO 切回取景画面，用 Q/SET 找到这一项。',
            'Press MENU to exit. Press INFO for live view, then Q/SET to find this setting.',
          ),
        }
      if (key === 'main') return { key, hint: qc.hint }
      const name = quickEntry(s, desired, lang).name
      return {
        key,
        hint: t(
          '用机背十字键选「' + name + '」，再转主拨盘或速控转盘改值。',
          'Use the rear cross keys to select ' + name + ', then turn either dial to adjust.',
        ),
      }
    }
    if (desired && id !== desired && !qc.detail) {
      const name = quickEntry(s, desired, lang).name
      const place = quickLocation(s, qc.keys, desired, lang)
      return {
        key: 'quick',
        hint: t(
          '拇指转机顶右后侧速控转盘，选' + place + '「' + name + '」。',
          'Turn Quick Control at the top rear for ' + name + ' (' + place + ').',
        ),
      } as const
    }
    if (qc.opens && (target === 'ready' || (instruction && !desired)))
      return {
        key: 'menu',
        hint: t(
          '按机背左上方 MENU 离开速控，返回取景。',
          'Press MENU at top left to leave Quick Control.',
        ),
      } as const
    if (qc.opens && (!instruction || id === desired))
      return {
        key: 'set',
        hint: t(
          '按机背 Q/SET 打开，转主拨盘选择，再按 Q/SET 确认。',
          'Press rear Q/SET to open. Turn Main to choose and press Q/SET to confirm.',
        ),
      } as const
    if (qc.selected?.detail && qc.selected.detail === instruction?.field)
      return {
        key: 'info',
        hint: t(
          '按机背 INFO 进入详细设置，再转动主拨盘改值。',
          'Press rear INFO for detail settings. Turn the Main dial to adjust.',
        ),
      } as const
    if (
      (target === 'ready' || (!desired && (completed || (instruction && !qc.detail)))) &&
      screen?.type === 'quick'
    ) {
      if (qc.detail)
        return {
          key: 'set',
          hint: t('按 Q/SET 退出详细设置。', 'Press Q/SET to leave the detail settings.'),
        } as const
      if (black)
        return {
          key: 'menu',
          hint: t(
            '按 MENU 退出黑底速控，再按机背 INFO 切回取景画面。',
            'Press MENU to exit Quick Control, then INFO to return to live view.',
          ),
        } as const
      return {
        key: 'set',
        hint: t(
          '按十字键中央 Q/SET 退出速控，继续练习。',
          'Press Q/SET at the centre of the cross keys to exit Quick Control.',
        ),
      } as const
    }
    return { key: 'main', hint: qc.hint } as const
  }
  const panelRef = useRef<HTMLDivElement>(null)
  const qcGuide = quickGuide()
  const location =
    qc && !qc.black && !qc.direct && qc.active ? quickLocation(s, qc.keys, qc.active, lang) : ''
  const highlight =
    modes?.highlight ??
    replay?.highlight ??
    menu?.highlight ??
    (custom ? 'set' : (qcGuide?.key ?? instruction?.key ?? null))
  useLayoutEffect(() => {
    if (highlight && !large)
      panelRef.current
        ?.querySelector('[data-body-key][data-highlight]')
        ?.scrollIntoView({ block: 'nearest' })
  }, [highlight, large])
  useEffect(() => {
    if (!screen) return
    pair(-1)
    selectAF(null)
    editBand(null)
  }, [screen?.type])
  useEffect(() => {
    if (!screen) return
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]') || e.ctrlKey || e.altKey || e.metaKey) return
      const actions: Record<string, BodyKey> = {
        ArrowLeft: 'left',
        ArrowRight: 'right',
        ArrowUp: 'up',
        ArrowDown: 'down',
        Enter: 'set',
        Escape: 'menu',
        KeyQ: 'set',
        KeyI: 'info',
        Delete: 'erase',
      }
      const action = actions[e.code]
      if (!action) return
      e.preventDefault()
      e.stopPropagation()
      button(action)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })
  function turn(dial: 'main' | 'quick', d: number) {
    if (dials[dial].fvSelect) {
      select(next(item, d, fv.length))
      return
    }
    const key = dials[dial].field
    d *= dials[dial].sign
    if (assignment && dial === 'main' && !key) {
      toast(
        t('闪光曝光补偿需要安装外接闪光灯', 'Flash compensation requires an external Speedlite'),
      )
      return
    }
    if (key === 'af' && a.af === 'mf') {
      toast(t('请先拨动镜头开关离开 MF', 'Leave MF on the lens first'))
      return
    }
    if (!key || !choices[key]) {
      toast(t('当前模式由相机自动设置此项', 'Automatic in the selected mode'))
      return
    }
    if (key === 'programShift' && !s.half) s.startHalf(true)
    if (key === 'af') {
      const modes = choices.af!.filter((v) => v !== 'mf')
      s.set({ af: modes[next(modes.indexOf(a.af as (typeof modes)[number]), d, modes.length)]! })
    } else {
      const before = s.state[key]
      s.step(key, d)
      if (!assignment && before !== s.state[key]) {
        if (s.controls.swapDials && dial === 'main' && m === 'M' && key === 'aperture')
          s.operate('swapDials')
        if (dial === 'quick' && key === 'iso' && s.controls.dials.quick === 'iso')
          s.operate('dialIso')
      }
      if (assignment && before !== s.state[key]) {
        if (key === 'iso') s.operate('mfnIso')
        if (key === 'drive') s.operate('mfnDrive')
      }
    }
  }
  function button(physical: BodyKey, direction?: number) {
    let key = physical
    if (r.active && s.state.focusBracket && key === 'info') {
      r.skipMerge()
      toast(t('保留原片，跳过深度合成', 'Keeping originals without a composite'))
      return
    }
    if (key === 'record' && s.recording) {
      r.video()
      return
    }
    if (s.movie && r.delay && (key === 'set' || key === 'record' || key === 'q')) {
      r.cancel()
      return
    }
    if (key === 'shutter' && s.exposure?.phase === 'open' && s.mode === 'B') {
      r.down()
      return
    }
    if (r.active || s.loading) return
    if (modes?.input(key, direction) || replay?.input(key, direction)) return
    if (
      custom &&
      ['set', 'q', 'main', 'quick', 'up', 'down', 'left', 'right', 'menu', 'info'].includes(key)
    ) {
      layoutEditor.input(key, direction)
      return
    }
    if (menu?.input(key, direction) || qc?.input(key, direction)) return
    if (screen) close()
    if (key === 'power') {
      if (direction !== undefined) {
        s.locked = direction === 0
        s.power(direction !== -1)
        s.notify()
      } else if (!s.powered) s.power(true)
      else if (s.locked) {
        s.locked = false
        s.power(false)
      } else {
        s.locked = true
        s.notify()
      }
      return
    }
    if (!s.powered) return
    const command = assigned.map(physical)
    if (!command) return
    key = command
    if (key === 'movie' || key === 'record') {
      if (inLesson && (key === 'movie' || !s.movie)) {
        toast(
          t('切换照片与短片前请先退出本课', 'Leave the lesson to switch between stills and movies'),
        )
        return
      }
      if (key === 'movie') bridge.memory.switchMedia()
      else {
        r.video()
      }
      return
    }
    if (key === 'main' || key === 'quick') {
      if (!s.locked || multi !== -1) turn(key, direction ?? 1)
      return
    }
    if (key === 'afPoint' && choices.panoDirection) {
      show('panoDirection')
      return
    }
    if (s.miniature && key === 'afPoint') {
      editBand(editing === 'band' ? 'point' : 'band')
      return
    }
    if (editing) {
      if (key === 'q' || key === 'set') {
        editBand(null)
        return
      }
      if (key === 'info') {
        if (editing === 'band') s.set({ miniaturePosition: 0.5 })
        else s.chooseAF({ x: 0.5, y: 0.5 })
        return
      }
      if (editing === 'band' && ['up', 'down', 'left', 'right'].includes(key)) {
        const horizontal = p.miniatureAxis === 'horizontal'
        if ((key === 'left' || key === 'right') === horizontal)
          s.set({ miniatureAxis: horizontal ? 'vertical' : 'horizontal' })
        else s.step('miniaturePosition', key === 'up' || key === 'left' ? -1 : 1)
        return
      }
    }
    if (movingGuide && (key === 'set' || key === 'q')) {
      selectAF(null)
      return
    }
    if (movingGuide && key === 'mfn') return
    if (selectingPoint && (key === 'erase' || key === 'eraseAll')) {
      s.moveAF(0, 0)
      if (pointSelection === 'moved' && !movingGuide) s.operate('afPoint')
      selectAF('start')
      return
    }
    if (key === 'mfn') {
      if (afArea) {
        const areas = choices.afArea
        if (areas) {
          s.set({ afArea: areas[next(areas.indexOf(a.afArea), direction ?? 1, areas.length)]! })
          selectAF('start')
          s.operate('afAreaMfn')
        }
        return
      }
      pair(
        multi < 0 && direction === -1
          ? mfPairs.length - 1
          : next(multi, direction ?? 1, mfPairs.length),
      )
      return
    }
    pair(-1)
    if (key !== 'afPoint' && !['up', 'down', 'left', 'right'].includes(key)) selectAF(null)
    switch (key) {
      case 'mode':
        editBand(null)
        if (direction)
          mode(DIAL_MODES[next(DIAL_MODES.indexOf(p.mode), direction, DIAL_MODES.length)]!)
        else show('mode')
        break
      case 'shutter':
        r.down()
        r.up()
        break
      case 'half':
        s.startHalf(true)
        break
      case 'afOn':
        s.startAF(true, physical === 'afOn')
        if (physical === 'afOn' && a.af !== 'mf') s.operate('afOn')
        break
      case 'aeLock':
        if (s.mode === 'B') {
          toast(t('B 门下无法锁定自动曝光。', 'AE lock is unavailable in Bulb mode.'))
          break
        }
        s.toggleAE()
        s.operate('aeLock', physical === 'aeLock' && s.aeLocked)
        break
      case 'afPoint':
        if (s.half) s.endHalf()
        if (black) setView({ info: 1 })
        if (s.centreOnly) {
          toast(
            s.movie?.digitalZoom
              ? t('数字变焦时对焦区域固定在中央', 'Digital zoom fixes AF at the centre')
              : t('鱼眼效果使用中央对焦点', 'Fish-eye uses the centre AF point'),
          )
          break
        }
        if (s.guideVisible && !afArea) {
          selectAF('start')
          break
        }
        if (s.creativeFilter && a.af === 'mf') {
          toast(t('创意滤镜不可放大显示', 'Magnification unavailable with creative filters'))
          break
        }
        if (s.creativeFilter) {
          selectAF('start')
          break
        }
        if (a.af === 'mf' || afArea) {
          s.cycleZoom()
          if (s.magnification === 1) selectAF(null)
        } else {
          selectAF('start')
        }
        break
      case 'up':
      case 'down':
      case 'left':
      case 'right':
        directionalAF(s, key)
        if (selectingPoint) selectAF('moved')
        break
      case 'info': {
        const info = nextInfo(view, !!s.movie)
        setView({ info })
        s.operate('info', view.profiles[info - 1]!.histogram && !s.creativeFilter)
        break
      }
      case 'menu':
        screenTo({ type: 'menu' })
        break
      case 'q':
      case 'set':
        screenTo({ type: 'quick', field: null })
        break
      case 'play':
        bridge.browse('browse')
        break
      case 'lens':
        show('lensControls')
        break
      case 'erase':
      case 'eraseAll':
        if (m === 'Fv')
          s.set(
            key === 'erase'
              ? { [field]: 0 }
              : { aperture: 0, shutterSeconds: 0, iso: 0, compensation: 0 },
          )
        else toast(t('在回放中选择照片再删除', 'Choose a photo in playback to delete it'))
        break
    }
  }
  function mfnName(key: CameraField | null) {
    return key === 'af'
      ? t('自动对焦操作 / MF', 'AF operation / MF')
      : key
        ? fieldLabel(key, lang, p)
        : t('闪光曝光补偿', 'Flash compensation')
  }
  const mfnPanel = assignment && (
    <div className="mfn-readout" role="status">
      <b>
        M-Fn{' '}
        <small>
          {multi + 1} / {mfPairs.length}
        </small>
      </b>
      {assignment.map((key, i) => (
        <div key={i}>
          <small>{i ? t('速控转盘', 'Quick Control') : t('主拨盘', 'Main dial')}</small>
          <span>{mfnName(key)}</span>
          <strong className={key && choices[key] ? '' : 'fixed'}>
            {key
              ? cameraLabel(key, choices[key] ? p[key] : a[key], lang, p)
              : t('未安装外闪', 'No Speedlite')}
          </strong>
        </div>
      ))}
    </div>
  )
  const afBar = selectingPoint && (
    <div className="af-position-bar">
      {movingGuide ? (
        <button onClick={() => button('set')}>
          <kbd>SET</kbd>
          {t('确认向导框', 'Set guide')}
        </button>
      ) : (
        <button
          onClick={() => button('mfn')}
          title={t('机顶 M-Fn 切换区域', 'Press M-Fn to cycle AF areas')}
        >
          <kbd>M-Fn</kbd>
          <Glyph id="afArea" value={a.afArea} text="AF" inOption />
          {cameraLabel('afArea', a.afArea, lang)}
        </button>
      )}
      <button
        className="af-recentre"
        onClick={() => button('erase')}
        title={t('机背右下删除键回中央', 'Erase at lower right returns to centre')}
      >
        <Trash2 />
        {t('中央', 'Center')}
      </button>
    </div>
  )
  function dialAction(which: 'main' | 'quick') {
    const primary = which === 'main'
    if (replay) return replay[which]
    if (menu) return menu.dial[which]
    if (source)
      return primary ? '—' : source.confirm !== null ? t('选择', 'Select') : t('选照片', 'Image')
    if (shift) return !primary && s.options.wbBracket ? t('包围', 'Bracket') : '—'
    if (balance && primary && balance.wb === 'kelvin') return t('调色温', 'Kelvin')
    if (qc)
      return primary || qc.black || qc.detail || qc.direct
        ? t('更改值', 'Change')
        : t('选项目', 'Select')
    if (screen) return t('选择', 'Select')
    const dial = dials[which]
    return dial.fvSelect
      ? t('选择曝光项目', 'Select exposure setting')
      : dial.field && choices[dial.field]
        ? fieldLabel(dial.field, lang, p)
        : '—'
  }
  function buttonLabel(key: BodyKey) {
    if (key === 'main' || key === 'quick') {
      const name = key === 'main' ? t('主拨盘', 'Main dial') : t('速控转盘', 'Quick Control dial')
      return (
        name + ' · ' + dialAction(key) + t('（转动或点左右两侧）', ' (turn or click either side)')
      )
    }
    if (movingGuide && key === 'set')
      return t('Q/SET · 确认向导框位置', 'Q/SET · Set guide position')
    if (movingGuide && key === 'erase') return t('回中向导框', 'Centre the guide')
    if (key === 'afPoint' && s.guideVisible && !screen)
      return t('选择向导框位置', 'Move focus guide')
    if (selectingPoint && key === 'erase')
      return t('删除键 · 将自动对焦点移回中央', 'Erase · centre the AF point')
    if (selectingPoint && key === 'mfn')
      return t('M-Fn · 切换自动对焦区域', 'M-Fn · cycle AF areas')
    if (
      key === 'afPoint' &&
      (qc?.wbKey === 'afPoint' || (balance && (balance.wb === 'auto' || balance.wb === 'white')))
    )
      return t('自动对焦点选择键 · 白平衡优先方式', 'AF point selection · AWB priority')
    if (key === 'erase') {
      if (qc?.wbKey === 'erase')
        return t('删除键 · 拍摄以注册白平衡', 'Erase · shoot to register WB')
      if (shift)
        return t('删除键 · 清除白平衡校正与包围', 'Erase · clear WB correction and bracketing')
      if (m !== 'Fv' || screen)
        return t(
          '删除键 · 在回放时删除当前图像',
          'Erase · delete the current image during playback',
        )
    }
    if (screen && key === 'menu') return t('MENU · 返回', 'MENU · back')
    if (key === 'info') {
      if (menu) return 'INFO' + (menu.infoLabel ? ' · ' + menu.infoLabel : '')
      if (replay) return t('INFO · 切换回放信息', 'INFO · cycle playback information')
      if (assist)
        return t('INFO · 在效果列表注册预设', 'INFO · register a preset from the effects list')
      if (custom) return t('INFO · 重新排列速控项目', 'INFO · rearrange Quick Control items')
      if (qc?.selected?.id === 'antiFlicker') return t('INFO · 检测闪烁', 'INFO · detect flicker')
      if (qc?.selected?.id === 'wb' && !qc.black)
        return t('INFO · 白平衡校正', 'INFO · WB correction')
      if (qc?.selected?.detail) return t('INFO · 详细设置', 'INFO · detailed settings')
      if (screen) return 'INFO'
    }
    if (assist && key === 'aeLock')
      return t('星号键 · 在效果列表重设创意辅助', 'Star · reset from the Creative Assist list')
    if (s.card && key === 'shutter')
      return t('快门 · 标准曝光拍摄参考图像', 'Shutter · shoot the reference at standard exposure')
    return assigned.label(key)
  }
  const body = (
    <Body
      state={p}
      frame={s.frame}
      lang={lang}
      recording={s.recording}
      rearHost={large ? s.canvas.closest('.stage-slot')!.querySelector('.rear-host') : null}
      lcd={
        large ? null : replay?.item ? (
          <img className="body-mini-image" alt="" src={replay.item.thumb} />
        ) : (
          <MiniLCD studio={s} view={view} overlay={panel} afBar={afBar} />
        )
      }
      highlight={highlight}
      label={buttonLabel}
      onHold={(key) => (r.active ? undefined : assigned.hold(key))}
      onPress={button}
      power={!s.powered ? 'off' : s.locked ? 'lock' : 'on'}
      onShutterHold={(down) => {
        if (down) {
          close()
          r.down()
        } else {
          r.up()
        }
      }}
    />
  )
  function pairLabel(key: CameraField | undefined, which: 'main' | 'quick') {
    const valid = key && choices[key]
    return (
      <div className="physical-dial">
        <button onClick={() => button(which, -1)} aria-label={which + ' −'}>
          <ChevronLeft size={14} />
        </button>
        <div>
          <small>{which === 'main' ? t('主拨盘', 'Main dial') : t('速控转盘', 'Quick dial')}</small>
          <b>
            {screen
              ? dialAction(which)
              : dials[which].fvSelect
                ? fieldLabel(field, lang)
                : valid
                  ? cameraLabel(key, p[key], lang, p)
                  : '—'}
          </b>
        </div>
        <button onClick={() => button(which, 1)} aria-label={which + ' +'}>
          <ChevronRight size={14} />
        </button>
      </div>
    )
  }
  return (
    <div className="body-panel" ref={panelRef}>
      {quiz === 'body' && <BodyQuiz studio={s} close={() => practice(null)} />}
      {quiz === 'icons' && <QuickQuiz close={() => practice(null)} />}
      {panel && createPortal(panel, s.canvas.closest('.finder')!)}
      {(screen || instruction) && (
        <div className={'body-guide' + (target === 'ready' ? ' done' : '')}>
          <strong>
            {modes
              ? modes.title
              : replay
                ? replay.title
                : menu
                  ? menu.title + '  ·  ' + menu.selected.title
                  : qc
                    ? qc.selected
                      ? (location ? location + ' · ' : '') +
                        qc.selected.name +
                        '  ·  ' +
                        (qc.readout ?? '')
                      : 'Q'
                    : custom
                      ? t('编辑速控布局', 'Edit Quick Control layout')
                      : instruction!.label}
          </strong>
          <span>
            {modes
              ? modes.hint
              : replay
                ? replay.hint
                : menu
                  ? menu.hint
                  : qcGuide
                    ? qcGuide.hint
                    : custom
                      ? t(
                          '十字键选项目，Q/SET 勾选。按 INFO 重新排列，按 MENU 保存。',
                          'Select with the cross keys. Q/SET toggles an item. INFO reorders. MENU saves.',
                        )
                      : instruction!.hint}
          </span>
        </div>
      )}
      <div className="body-caption">
        <button className="toggle-rear" aria-pressed={large} onClick={() => expand(!large)}>
          {large ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          {large ? t('返回大取景画面', 'Large live view') : t('机背特写', 'Enlarge camera back')}
        </button>
        {replay?.item ? (
          <button className="start-quiz" onClick={() => playback.analyse(replay.item!)}>
            {t('分析成片', 'Analyse')}
          </button>
        ) : (
          <div className="body-practice" role="group" aria-label={t('练习', 'Practice')}>
            <button
              className="start-quiz icon-quiz"
              disabled={r.active}
              onClick={() => {
                close()
                pair(-1)
                practice('icons')
              }}
            >
              {t('Q 认图', 'Q icons')}
            </button>
            <button
              className="start-quiz"
              disabled={r.active}
              onClick={() => {
                close()
                pair(-1)
                practice('body')
              }}
            >
              {t('认键练习', 'Quiz')}
            </button>
          </div>
        )}
      </div>
      {body}
      {afBar && createPortal(afBar, s.canvas.closest('.finder')!)}
      {mfnPanel && createPortal(mfnPanel, s.canvas.parentElement!)}
      {editing && (
        <div className="pair-caption">
          {editing === 'band'
            ? t('调整场景框 · 十字键换向或移动', 'Frame · Arrows move or rotate')
            : t('调整对焦点 · 十字键移动', 'AF point · Arrows to move')}
          <button onClick={() => editBand(null)} className="text-button">
            Q/SET
          </button>
        </div>
      )}
      {assignment && (
        <div className="pair-caption">
          <SlidersHorizontal size={14} />
          M-Fn {multi + 1} · {assignment.map(mfnName).join(' / ')}
          <IconButton icon={X} size={14} label={t('关闭', 'Close')} onClick={() => pair(-1)} />
        </div>
      )}
      {menu?.nudges}
      {s.trainingControls && menu?.custom && (
        <p className="mode-tip">
          {t(
            '本课从出厂按键开始，退出课程后恢复你的分配。',
            'This lesson uses factory controls. Your assignments return when you leave.',
          )}
        </p>
      )}
      {reason &&
        (screen ? (
          createPortal(
            <span className="setting-advice">
              <b>{t('为什么这样设', 'Why this setting')}</b>
              {reason}
            </span>,
            s.canvas.closest('.workbench')!.querySelector('.movement-hints')!,
          )
        ) : (
          <p className="live-reason">
            <strong>{t('为什么这样设', 'Why this setting')}</strong>
            {reason}
          </p>
        ))}
      <div className="pair-dials">
        {pairLabel(main, 'main')}
        {pairLabel(quick, 'quick')}
      </div>
      {!screen && (
        <p className="mode-tip">{s.movie ? movieModeHint(p, s.movie, lang) : modeHint(p, lang)}</p>
      )}
      <fieldset disabled={!s.ready || s.locked || r.active} className="controls-field">
        <LensControls studio={s} open={open} />
      </fieldset>
    </div>
  )
}
