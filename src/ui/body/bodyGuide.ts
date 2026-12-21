import type { BodyKey } from '../../camera/controls'
import {
  cameraLabel,
  fieldLabel,
  modeLabel,
  type CameraField,
  type CameraState,
  type Mode,
} from '../../camera'
import { DEFAULT_CONTROLS } from '../../camera/controlMaps'
import { operations, type Operation } from '../../courses/chapters/operations'
import type { Grade, Goal, Lesson, LessonResult } from '../../courses/types'
import type { Lang } from '../../i18n'
import type { Studio } from '../../studio/Studio'
import type { Presets } from '../../camera/custom'
import { menuPages, type MenuItem } from './menuMap'
import { lcdRows, type Field } from '../quick/items'

type Target = { goal: Goal; grade: Grade; demo?: Partial<CameraState> } | 'ready' | undefined
export function lessonTarget(lesson: Lesson | undefined, checks: LessonResult | null): Target {
  if (!lesson || !checks) return
  const i = checks.grades.findIndex((g) => !g.passed)
  return i < 0 ? 'ready' : { goal: lesson.goals[i]!, grade: checks.grades[i]!, demo: lesson.demo }
}

type Tip = {
  key: BodyKey | null
  label: string
  hint: string
  field?: string
  quick?: Field
  menu?: MenuItem
}

function customStep(s: Studio, task: Operation, lang: Lang): Tip | undefined {
  const { still, dials, swapDials } = s.controls
  const { label, hint } = operations[task]
  const t = (zh: string, en: string) => (lang === 'zh' ? zh : en)
  const setup = (menu: MenuItem): Tip => ({
    key: 'menu',
    label: label[lang],
    hint: hint[lang],
    menu,
  })
  const act = (key: BodyKey, zh: string, en: string): Tip => ({
    key,
    label: label[lang],
    hint: t(zh, en),
  })
  switch (task) {
    case 'halfMeter':
      return still.half === 'meter'
        ? act(
            'half',
            '半按机顶右前方快门。看曝光读数，观察此时焦点是否改变。',
            'Half-press the shutter at top right. Check the meter and watch whether focus changes.',
          )
        : setup('buttons')
    case 'backFocus':
      return still.half === 'meter' && still.afOn === 'afOn'
        ? act(
            'afOn',
            '按机背右上的 AF-ON 对焦，让车辆留在框内，再完全按下快门。',
            'Focus with AF-ON at the upper right of the rear. Keep the car in the frame and shoot.',
          )
        : setup('buttons')
    case 'rightSubject':
      return still.right === 'subject'
        ? act(
            'right',
            '按机背十字键的右键，选择动物图标。',
            'Press the right cross key to select the animal icon.',
          )
        : setup('buttons')
    case 'dofButton':
      return still.mfn === 'dof'
        ? act(
            'mfn',
            '按住机顶快门后面的 M-Fn，观察琴弦远端的清晰度。',
            'Hold M-Fn behind the shutter. Check sharpness at the far end of the strings.',
          )
        : setup('buttons')
    case 'swapDials':
      return swapDials
        ? act(
            'main',
            '转动食指下的主拨盘调光圈，再用拇指下的速控转盘放慢快门。',
            'Turn Main with your index finger for aperture. Turn Quick Control with your thumb for a slower shutter.',
          )
        : setup('swapDials')
    case 'dialIso':
      return dials.quick === 'iso'
        ? act(
            'quick',
            '用拇指转机顶右后侧速控转盘，看 ISO 读数变化。',
            'Turn Quick Control at the top rear with your thumb. Watch ISO change.',
          )
        : setup('dials')
    case 'ringIso':
      return dials.ring === 'iso'
        ? act(
            'lens',
            '点机顶图的镜筒，转 RF100–400 的控制环，观察 ISO。',
            'Open the barrel on the top view. Turn the RF100–400 control ring and watch ISO.',
          )
        : setup('dials')
    case 'resetControls': {
      const changed = Object.keys(still).some(
        (k) => still[k as keyof typeof still] !== DEFAULT_CONTROLS.still[k as keyof typeof still],
      )
      return setup(changed ? 'resetControls' : 'buttons')
    }
    default:
      return undefined
  }
}

interface Context {
  presets?: Presets
  info: number
  afArea: boolean
  pointMoved?: boolean
  multi: number
  field: CameraField
  main: CameraField | undefined
  quick: CameraField | undefined
  quickItems: Field[]
}

// On the black settings screen both dials edit values. Move vertically
// before moving across, since the short exposure row resets the column.
export function statusDirection(current: Field, desired: Field): BodyKey {
  const from = lcdRows.findIndex((row) => row.includes(current))
  const to = lcdRows.findIndex((row) => row.includes(desired))
  if (to < 0) return 'menu'
  if (from !== to) return from < to ? 'down' : 'up'
  if (current === desired) return 'main'
  const row = lcdRows[from]!
  return row.indexOf(current) < row.indexOf(desired) ? 'right' : 'left'
}

export function bodyGuide(target: Target, s: Studio, lang: Lang, c: Context): Tip | undefined {
  if (!target) return
  const t = (zh: string, en: string) => (lang === 'zh' ? zh : en)
  const black = c.info === 5 && !s.movie
  function quickTip(tip: Tip, quick: Field): Tip {
    if (black && !lcdRows.some((row) => row.includes(quick)))
      return {
        ...tip,
        quick,
        key: 'info',
        hint: t(
          '黑底屏上没有这一项。先按机背 INFO 切回取景画面，再按 Q/SET。',
          'This item is missing from the black screen. Press rear INFO for live view, then Q/SET.',
        ),
      }
    return { ...tip, key: 'set', quick }
  }
  if (target === 'ready') {
    if (s.movie)
      return {
        key: 'record',
        label: t('已达到开录目标', 'Ready to record'),
        hint: t(
          '按机顶红色短片按钮开始，录满本课要求的时间再按一次。',
          'Press the red button on top. Record for the required duration, then press again.',
        ),
      }
    if (black)
      return {
        key: 'info',
        label: t('当前目标均已达到', 'All live targets met'),
        hint: t(
          '按机背 INFO 切回取景画面，检查构图与焦点。',
          'Press rear INFO for live view. Check the framing and focus.',
        ),
      }
    if (s.state.af === 'mf')
      return {
        key: 'shutter',
        label: t('当前目标均已达到', 'All live targets met'),
        hint: t(
          '放大检查细节，恢复整幅取景。手动焦点不变，半按机顶快门测光，再平稳按到底。',
          'Magnify to check detail, then return to full view. Half-press to meter without refocusing, then press fully.',
        ),
      }
    return {
      key: 'shutter',
      label: t('当前目标均已达到', 'All live targets met'),
      hint:
        s.controls.still.half === 'meter'
          ? t(
              '用右手拇指按 AF-ON 确认焦点，再完全按下快门。',
              'Check focus with AF-ON under your thumb, then press the shutter fully.',
            )
          : t(
              '半按机顶右前方快门确认焦点，再完全按下。',
              'Half-press the shutter at top right to check focus. Press fully to shoot.',
            ),
    }
  }
  const { goal, grade } = target
  const label = grade.label[lang] + '  ·  ' + grade.actual[lang]
  const hint = grade.hint[lang]
  const base = { label, hint }
  if (goal.type === 'portrait') return { key: null, label, hint }
  if (goal.type === 'operation') {
    const task = goal.action
    if (task.startsWith('assist') && s.mode !== 'A+')
      return {
        key: 'mode',
        label,
        hint: t(
          '先转机顶右肩的模式转盘到绿色 A+，再按机背 Q/SET。',
          'Turn the dial on the right shoulder to green A+, then press rear Q/SET.',
        ),
      }
    const custom = customStep(s, task, lang)
    if (custom) return custom
    let key: BodyKey = operations[task].key
    if (task === 'afAreaMfn' && c.afArea) key = 'mfn'
    if (task === 'afPoint' && c.afArea)
      return {
        key: c.pointMoved ? 'erase' : 'right',
        label: operations.afPoint.label[lang],
        hint: c.pointMoved
          ? t(
              '选点框还在。按机背十字键右下方的删除键回到中央，半按快门对焦。',
              'While selecting, press Erase below and right of the cross keys to centre the point. Half-press to focus.',
            )
          : t(
              '用拇指按机背十字键的右键移开单点，再用删除键回到中央。',
              'Press Right on the rear cross keys to move the point. Use Erase to return to centre.',
            ),
      }
    if (task === 'mfnIso' && c.multi === 2) key = 'quick'
    if (task === 'mfnDrive' && c.multi === 1) key = 'main'
    const tip: Tip = { key, label: operations[task].label[lang], hint }
    if (task === 'rgbHistogram') tip.menu = 'luminance'
    if (task === 'aebMenu') tip.menu = 'bracketing'
    if (task === 'wbShift') tip.menu = 'wbEdit'
    if (task === 'assistEdit' || task === 'assistReset' || task === 'assistSave')
      return quickTip(tip, 'assist')
    if (task === 'blackIso' && black)
      return quickTip(
        {
          ...tip,
          hint: t(
            '按十字键中央 Q/SET，再用十字键选右上角 ISO，转动主拨盘。',
            'Press Q/SET, use the cross keys to select ISO at upper right, then turn Main.',
          ),
        },
        'iso',
      )
    if (task === 'quickSubject') return quickTip(tip, 'subject')
    if (task === 'quickAfArea') return quickTip(tip, 'afArea')
    if (task === 'flickerCheck') return quickTip(tip, 'antiFlicker')
    return tip
  }
  const field =
    goal.type === 'range'
      ? goal.metric
      : goal.type === 'control' || goal.type === 'movie'
        ? goal.field
        : goal.type === 'wbMatch'
          ? 'wb'
          : goal.type
  const guide = (key: BodyKey | null, detail = hint): Tip => ({ label, hint: detail, key, field })
  if (
    (field === 'mode' || field === 'customMode') &&
    (target.demo?.mode === 'C1' || target.demo?.mode === 'C2')
  ) {
    const { mode: slot, customMode: mode, ...values } = target.demo
    const saved = c.presets?.[slot]
    const keys = Object.keys(values) as (keyof typeof values)[]
    if (saved && saved.mode === mode && keys.every((k) => saved[k] === values[k]))
      return guide(
        'mode',
        t(
          '设置已注册。转动机顶右肩的模式转盘到 ' + slot + '，核对参数。',
          'Settings saved. Turn the mode dial on the right shoulder to ' +
            slot +
            ' and check the recalled settings.',
        ),
      )
    if (s.state.mode !== mode)
      return guide(
        'mode',
        t(
          '先转到 ' + mode + ' 设好拍摄参数，注册后再调用 ' + slot + '。',
          'Start in ' +
            mode +
            ' to set up the shot. Register the settings before recalling ' +
            slot +
            '.',
        ),
      )
    const next = keys.find((k) => s.state[k] !== values[k])
    if (next) {
      const setting = fieldLabel(next, lang) + ' ' + cameraLabel(next, values[next]!, lang)
      if (next === c.main)
        return {
          ...guide(
            'main',
            t('转快门后方的主拨盘，设为', 'Turn Main behind the shutter for ') + setting,
          ),
          field: next,
        }
      const tip = {
        ...guide('set', t('按 Q/SET，选择', 'Press Q/SET and select ') + setting),
        field: next,
      }
      if (c.quickItems.includes(next)) return quickTip(tip, next)
      return {
        ...tip,
        key: 'menu',
        menu: next as MenuItem,
        hint:
          t('按 MENU，在自动对焦菜单中选择', 'Press MENU and find the AF setting for ') + setting,
      }
    }
    return {
      ...guide(
        'menu',
        t(
          '按 MENU → 黄色设置 5 → 自定义拍摄模式。确认可覆盖后注册到 ' + slot + '。',
          'Press MENU → yellow Set-up 5 → Custom shooting mode. Check the slot before saving to ' +
            slot +
            '.',
        ),
      ),
      menu: 'register',
    }
  }
  const desiredMode = target.demo?.mode
  const modeGuide = (mode: Mode) =>
    guide(
      'mode',
      t(
        '先转动机顶右肩模式转盘到' +
          modeLabel(mode, lang) +
          '。若出现模式指南，按机背 Q/SET 确认。',
        'Turn the dial on the right shoulder to ' +
          modeLabel(mode, lang) +
          '. Press rear Q/SET if the mode guide appears.',
      ),
    )
  if (
    desiredMode &&
    desiredMode !== s.state.mode &&
    ((desiredMode === 'SCN' && ['scn', 'foodTone', 'panEffect', 'panoDirection'].includes(field)) ||
      (desiredMode === 'Filter' &&
        [
          'filter',
          'movieFilter',
          'filterLevel',
          'toyTone',
          'movieFilterLevel',
          'miniatureSpeed',
          'miniaturePosition',
          'miniatureAxis',
        ].includes(field)) ||
      (desiredMode === 'A+' && field.startsWith('assist')) ||
      (field === 'af' && !c.quickItems.includes('af') && s.state.af !== 'mf') ||
      (field === 'shutterSeconds' &&
        s.mode !== 'Tv' &&
        s.mode !== 'M' &&
        s.mode !== 'Fv' &&
        s.mode !== 'B') ||
      (field === 'aperture' &&
        s.mode !== 'Av' &&
        s.mode !== 'M' &&
        s.mode !== 'Fv' &&
        s.mode !== 'B'))
  )
    return modeGuide(desiredMode)
  if (
    (field === 'filterLevel' || field === 'toyTone') &&
    !c.quickItems.includes(field) &&
    c.quickItems.includes('filter')
  )
    return quickTip(
      guide(
        'set',
        t(
          '按机背 Q/SET 选左上角的滤镜图标。先选本课的滤镜，再调效果。',
          'Press Q/SET and use the filter icon at top left. Choose the assigned filter before changing its effect.',
        ),
      ),
      'filter',
    )
  if (field === 'mode') return guide('mode')
  if (field === 'assistKeep') return { ...guide('menu'), menu: field }
  if (field.startsWith('assist') && s.mode === 'A+')
    return quickTip(
      guide(
        'set',
        t(
          '按机背十字键中央 Q/SET 打开创意辅助，转主拨盘选效果。',
          'Press rear Q/SET to open Creative Assist, then turn Main to choose an effect.',
        ),
      ),
      'assist',
    )
  if (
    (field === 'filterLevel' ||
      field === 'toyTone' ||
      field === 'movieFilterLevel' ||
      field === 'miniatureSpeed') &&
    c.quickItems.includes(field)
  )
    return quickTip(guide('set'), field)
  if (field === 'wb' && target.demo?.wb === 'tungsten')
    return c.multi === 0
      ? guide(
          'main',
          t(
            '食指转快门后方主拨盘，选择钨丝灯的灯泡图标，半按快门回取景。',
            'Turn Main behind the shutter to the Tungsten bulb. Half-press to exit.',
          ),
        )
      : guide(
          'mfn',
          t(
            '按机顶快门旁的 M-Fn 到第一组白平衡，再转主拨盘。',
            'Press M-Fn behind the shutter for the first group, White balance, then turn Main.',
          ),
        )
  if (field === 'wb' || field === 'kelvin')
    return {
      ...guide(
        'menu',
        t(
          '按机背左上 MENU，主拨盘翻到拍摄 4。选第 1 项「白平衡」，按 Q/SET。',
          'Press MENU at top left. Turn Main to Shoot 4. Select row 1, White balance, and press Q/SET.',
        ),
      ),
      menu: 'wb',
    }
  if (field === 'shutterSeconds' && s.mode === 'B') return { ...guide('menu'), menu: 'bulb' }
  if (field === 'iso' && s.controls.dials.ring === 'iso')
    return guide(
      'lens',
      t(
        '继续用左手转动镜头控制环，直到 ISO 进入目标范围。',
        'Keep turning the lens control ring with your left hand until ISO reaches the target range.',
      ),
    )
  if (field === 'iso' && black)
    return quickTip(
      guide(
        'set',
        t(
          '按 Q/SET，用十字键选右上角 ISO，转主拨盘或速控转盘调到目标值。',
          'Press Q/SET, use the cross keys to select ISO at upper right, then turn either dial to reach the target.',
        ),
      ),
      'iso',
    )
  if (s.state.af === 'mf' && (field === 'sharp' || field === 'focusError')) {
    if (!s.aids.guide && !s.centreOnly && s.magnification === 1) {
      const af = menuPages(s).find((p) => p.rows.includes('focusGuide'))!.page
      return {
        ...guide(
          'menu',
          t(
            '按机背左上 MENU，INFO 切到紫色 AF，主拨盘到第 ' +
              af +
              ' 页。启用第 2 项「对焦向导」，半按退出。',
            'Press MENU at top left. Use INFO to reach magenta AF, then Main for page ' +
              af +
              '. Enable Focus guide in row 2. Half-press to exit.',
          ),
        ),
        menu: 'focusGuide',
        field: 'focusGuide',
      }
    }
    return guide('lens', hint)
  }
  if (field === 'prefocus' || field === 'focusError' || field === 'sharp')
    return guide(s.controls.still.half === 'meter' ? 'afOn' : 'half')
  if (
    ['lens', 'focalLengthMm', 'focusDistanceM', 'isOn'].includes(field) ||
    (field === 'af' && (s.state.af === 'mf' || (goal.type === 'control' && goal.value === 'mf')))
  )
    return guide('lens')
  if (field === 'miniaturePosition' || field === 'miniatureAxis' || field === 'panoDirection')
    return guide('afPoint')
  if (['shutterSeconds', 'aperture', 'iso', 'compensation'].includes(field) && s.mode === 'Fv') {
    return c.field === field
      ? guide(
          'main',
          t(
            '用食指转动快门后方的主拨盘改值。短按机背删除键让所选项恢复自动。',
            'Turn Main behind the shutter to adjust. Tap Erase on the back to reset the selected item.',
          ),
        )
      : guide(
          'quick',
          t(
            '用拇指转动机顶后侧的速控转盘，移到目标项目，再用主拨盘改值。',
            'Use Quick Control at the top rear to select the field. Turn Main to change it.',
          ),
        )
  }
  if (
    (field === 'filter' || field === 'scn' || field === 'movieFilter') &&
    c.quickItems.includes(field)
  )
    return quickTip(
      guide(
        'set',
        t(
          '按机背十字键中央 Q/SET，选左上角第 1 格，再按 Q/SET 打开列表。',
          'Press rear Q/SET. Choose the top left icon, then press Q/SET to open the list.',
        ),
      ),
      field,
    )
  if ((field === 'foodTone' || field === 'panEffect') && c.quickItems.includes(field))
    return quickTip(guide('set'), field)
  function turn(which: 'main' | 'quick', setting: CameraField, detail: string): Tip {
    const where =
      which === 'main'
        ? t('食指转机顶快门后方的主拨盘。', 'Turn Main behind the shutter with your index finger. ')
        : t('拇指转机顶右后侧的速控转盘。', 'Turn Quick Control at the top rear with your thumb. ')
    return { ...guide(which, where + detail), field: setting }
  }
  if (field === 'tripod')
    return guide(
      null,
      hint + t('训练台在右侧镜头栏切换「三脚架」。', ' Use Tripod in the lens panel on the right.'),
    )
  if ((field === 'exposure' || field === 'background') && !s.movie && s.mode === 'A+')
    return quickTip(guide('set'), 'assist')
  if (c.multi < 0) {
    if (field === 'shutterSeconds' && s.mode === 'Av') return turn('main', 'aperture', hint)
    if (field === 'shutterSeconds' && s.mode === 'P')
      return turn(
        'main',
        'programShift',
        t(
          '半按测光后，用程序偏移改变快门与光圈的组合。',
          'After metering with a half-press, shift the shutter and aperture pair.',
        ),
      )
    if (['background', 'nearM', 'farM'].includes(field) && (s.mode === 'Av' || s.mode === 'M'))
      return turn(c.main === 'aperture' ? 'main' : 'quick', 'aperture', hint)
    if (field === 'motion' && (s.mode === 'Tv' || s.mode === 'M'))
      return turn(c.main === 'shutterSeconds' ? 'main' : 'quick', 'shutterSeconds', hint)
    if (field === 'exposure' && c.quick === 'compensation')
      return turn('quick', 'compensation', hint)
    if (field === 'exposure' && s.mode === 'M' && s.state.iso && c.main === 'shutterSeconds')
      return turn('main', 'shutterSeconds', hint)
    if (field === c.main || field === c.quick) {
      if (field === 'programShift' && !s.half) return guide('half', hint)
      const change = field === 'aperture' || field === 'shutterSeconds' || field === 'iso'
      return turn(
        field === c.main ? 'main' : 'quick',
        field,
        change ? t('留意画面下沿的读数。', 'Watch the values along the bottom.') : hint,
      )
    }
  }
  if (
    c.multi >= 0 &&
    field !== 'iso' &&
    (field === 'aperture' ||
      field === 'shutterSeconds' ||
      field === 'compensation' ||
      field === 'programShift')
  )
    return guide(
      'half',
      t(
        '半按机顶快门退出 M-Fn 拨盘功能，再回到取景画面调节。',
        'Half-press the shutter to leave M-Fn before adjusting the shooting dials.',
      ),
    )
  if (field === 'iso') {
    const group = s.movie ? 0 : 2
    return c.multi === group
      ? guide(
          'quick',
          t(
            '转动机顶后侧的速控转盘，观察 ISO 数值。',
            'Turn Quick Control on the rear shoulder and watch ISO.',
          ),
        )
      : guide(
          'mfn',
          t(
            '按快门后方的 M-Fn 切到第 ' + (group + 1) + ' 组，再用拇指转速控转盘。',
            'Press M-Fn behind the shutter to reach group ' +
              (group + 1) +
              '. Turn Quick Control with your thumb.',
          ),
        )
  }
  if (
    [
      'lighting',
      'rim',
      'place',
      'sail',
      'sameView',
      'travel',
      'distance',
      'background',
      'exposure',
      'motion',
      'bracketError',
      'nearM',
      'farM',
    ].includes(field)
  )
    return guide(null)
  const entry: Record<string, Field> = {
    resolution: 'recordSize',
    fps: 'recordSize',
    filterLevel: 'shootFilter',
    toyTone: 'shootFilter',
    movieFilterLevel: 'shootMovieFilter',
    miniatureSpeed: 'shootMovieFilter',
    vehicleSpot: 'subject',
  }
  const quick = c.quickItems.includes(field as Field)
    ? (field as Field)
    : field.startsWith('assist')
      ? 'assist'
      : entry[field]
  if (quick && c.quickItems.includes(quick)) return quickTip(guide('set'), quick)
  const menu: Record<string, MenuItem> = {
    wbAB: 'wbEdit',
    wbGM: 'wbEdit',
    aeb: 'bracketing',
    compensation: s.movie ? 'compensation' : 'bracketing',
  }
  return { ...base, key: 'menu', field, menu: menu[field] ?? (field as MenuItem) }
}
