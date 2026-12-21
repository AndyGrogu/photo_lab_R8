import { useLayoutEffect, useMemo, useState } from 'react'
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  PlaySquare,
  SlidersHorizontal,
  Star,
  TrendingUp,
  Video,
  Wrench,
} from 'lucide-react'
import type { BodyKey } from '../../camera/controls'
import type { Studio } from '../../studio/Studio'
import { gridOperations, type Operation } from '../../courses/chapters/operations'
import { revealOption, useLocale } from '../shared'
import {
  menuRoute,
  type MenuItem,
  menuPages,
  infoPage,
  submenus,
  groups,
  type MenuScreen,
  type MenuTab,
} from './menuMap'
import { menuDetails, type MenuData, type Editor, type SettingsBridge } from './menuData'
import { useCustomize } from '../camera/Customize'
import { useBulbTimer } from '../camera/BulbTimer'
import { useSlotEditor } from '../camera/CustomModes'
import { useIsoEditor } from '../camera/IsoMenu'
import { useExposureEditor, useProfileEditor } from './MenuEditors'
import { delta, wrap } from '../quick/Layout'
import { Glyph } from '../quick/Glyph'
import type { CameraScreen, ViewOptions } from '../view'
import './body-menu.css'

interface Location {
  page: number
  row: number
  sub: MenuScreen | null
}
const initial: Location = { page: 0, row: 0, sub: null }
const directions = ['left', 'right', 'down', 'up', 'main', 'quick']

export function useBodyMenu(
  s: Studio,
  display: CameraScreen,
  close: () => void,
  view: ViewOptions,
  setView: (v: Partial<ViewOptions>) => void,
  bridge: SettingsBridge,
  layout: (id: 'edit' | 'reset' | 'clear') => void,
  task: Operation | undefined,
  nextStep?: MenuItem | 'exit',
  targetSeconds?: number,
) {
  const { lang, t } = useLocale()
  const recommended = nextStep === 'exit' ? undefined : nextStep
  const visible =
    display?.type === 'menu' || display?.type === 'grid' || display?.type === 'buttons'
  const [pos, locate] = useState<Location>(initial)
  const [parents, stack] = useState<Location[]>([])
  const [option, pick] = useState<number | null>(null)
  const [special, edit] = useState<Editor | null>(null)
  const [notice, warn] = useState('')
  const [reset, resetting] = useState(false)
  const [savedGrid, markGrid] = useState(false)
  const exposure = useExposureEditor(s, () => edit(null))
  const profiles = useProfileEditor(s, view, setView, () => edit(null))
  const customization = useCustomize(s, () => (display?.type === 'buttons' ? close() : edit(null)))
  const iso = useIsoEditor(s, () => edit(null), recommended)
  const bulb = useBulbTimer(s, bridge.release, () => edit(null), targetSeconds)
  const register = useSlotEditor(s, bridge.memory, () => edit(null))
  const editors = {
    bulb,
    register,
    ...iso.editors,
    bracketing: exposure,
    profiles,
    buttons: { ...customization, start: () => customization.start('buttons') },
    dials: { ...customization, start: () => customization.start('dials') },
  }
  const pages = useMemo(() => menuPages(s), [s, !!s.movie, s.state.mode])
  const gridPage = infoPage(s) - 1
  const gridRow = pages[gridPage]!.rows.indexOf('shootingInfo')
  const target = gridOperations.findIndex((g) => g === task)
  const guide = target > 0 && !s.frame.operations.includes(task!)
  const tab = (page: number, row = 0) => {
    locate({ page, row, sub: null })
    pick(null)
    stack([])
    warn('')
    edit(null)
    resetting(false)
  }
  const movie = !!s.movie
  useLayoutEffect(() => tab(0), [movie, s.state.mode, s.scene.id, task])
  useLayoutEffect(() => {
    markGrid(false)
    if (display?.type === 'grid') tab(gridPage, gridRow)
    else if (display?.type === 'buttons') {
      tab(
        pages.findIndex((page) => page.zone === 'custom' && page.page === 3),
        3,
      )
      openEditor('buttons')
    } else if (!visible && display?.type !== 'customQ')
      tab(parents[0]?.page ?? pos.page, parents[0]?.row ?? pos.row)
  }, [display?.type])
  if (!visible) return null
  const current = pages[pos.page] ?? pages[0]!
  const { zone, page } = current
  const rows = pos.sub ? submenus[pos.sub] : current.rows
  const section = pages.filter((p) => p.zone === zone)
  const headings: Record<MenuTab, string> = {
    shoot: t('拍摄', 'Shoot'),
    af: 'AF',
    play: t('回放', 'Playback'),
    network: t('通信功能', 'Communication'),
    set: t('设置', 'Set-up'),
    custom: t('自定义功能', 'C.Fn'),
    star: t('我的菜单', 'My Menu'),
  }
  const icons = {
    shoot: movie ? <Video /> : <Camera />,
    af: 'AF',
    play: <PlaySquare />,
    network: <TrendingUp />,
    set: <Wrench />,
    custom: <SlidersHorizontal />,
    star: <Star />,
  }
  const tabs = groups.filter((g) => pages.some((p) => p.zone === g))
  function visit(sub: MenuScreen) {
    stack([...parents, pos])
    locate({ ...pos, row: 0, sub })
    pick(null)
    resetting(false)
  }
  function openEditor(id: Editor) {
    edit(id)
    editors[id].start()
  }
  const { data, pageTitles } = menuDetails(
    s,
    lang,
    view,
    setView,
    bridge,
    visit,
    openEditor,
    layout,
  )
  const entries = rows.map(data)
  const selected = reset ? data('infoReset') : (entries[pos.row] ?? entries[0]!)
  const choices = selected.options
  const title = pos.sub ? pageTitles[pos.sub] : headings[zone] + ' ' + page
  const available = (entry: MenuData) => entry.options || entry.enter
  function select(i: number, toReset = false) {
    const entry = toReset ? data('infoReset') : entries[i]!
    const next = { ...pos, row: i }
    locate(next)
    warn('')
    if (!available(entry)) {
      warn(entry.reason!)
      return
    }
    if (entry.options) {
      resetting(toReset)
      pick(
        Math.max(
          0,
          entry.options.findIndex((v) => v.value === entry.current),
        ),
      )
    } else {
      const key = entry.id!
      if (key in submenus) {
        stack([...parents, next])
        locate({ ...next, sub: key as MenuScreen, row: 0 })
      } else entry.enter!()
    }
  }
  function apply(i: number) {
    markGrid(selected.id === 'grid')
    choices![i]!.apply()
    pick(null)
    resetting(false)
  }
  function back() {
    if (notice) {
      warn('')
      return
    }
    if (special) {
      editors[special].input('menu')
      return
    }
    if (option !== null) {
      pick(null)
      resetting(false)
      return
    }
    if (parents.length) {
      locate(parents[parents.length - 1]!)
      stack(parents.slice(0, -1))
    } else close()
  }
  function group(id: MenuTab) {
    tab(pages.findIndex((p) => p.zone === id))
  }
  function input(key: BodyKey, direction = 1): boolean {
    if (
      ![
        'menu',
        'q',
        'set',
        'info',
        'main',
        'quick',
        'up',
        'down',
        'left',
        'right',
        'erase',
        'eraseAll',
      ].includes(key)
    ) {
      close()
      return false
    }
    if (key === 'menu') back()
    else if (notice) warn('')
    else if (special) editors[special].input(key, direction)
    else if (key === 'set' || key === 'q') {
      if (option !== null) apply(option)
      else select(pos.row)
    } else if (key === 'info') {
      if (option !== null && selected.id === 'alo')
        s.set({ aloDisableManual: !s.state.aloDisableManual })
      else if (option !== null && selected.id === 'antiFlicker')
        warn(
          s.frame.flicker.detected
            ? t('检测到闪烁', 'Flicker detected')
            : t('未检测到闪烁', 'No flicker detected'),
        )
      else if (option === null && !pos.sub) group(tabs[wrap(tabs.indexOf(zone) + 1, tabs.length)]!)
    } else if (directions.includes(key)) {
      const d = delta(key, direction)
      if (option !== null && choices) pick(wrap(option + d, choices.length))
      else if (!pos.sub && (key === 'main' || key === 'right' || key === 'left'))
        tab(wrap(pos.page + d, pages.length))
      else locate({ ...pos, row: wrap(pos.row + d, rows.length) })
    }
    return true
  }
  const route = recommended && menuRoute(pages, recommended, pos.sub)
  const rowClass = (entry: MenuData) =>
    [
      !available(entry) ? 'grey' : '',
      (guide && ((entry.id === 'shootingInfo' && pos.page === gridPage) || entry.id === 'grid')) ||
      (route && entry.id === route.item)
        ? 'recommended'
        : '',
    ].join(' ')
  const usingGrid =
    guide || display?.type === 'grid' || (!nextStep && !task && selected.id === 'grid')
  let hint =
    option !== null
      ? t(
          '速控转盘选值 · Q/SET 确认 · MENU 取消',
          'Quick Control selects · Q/SET saves · MENU cancels',
        )
      : pos.sub
        ? t(
            '速控转盘选行 · Q/SET 打开 · MENU 返回',
            'Quick Control selects a row · Q/SET opens · MENU returns',
          )
        : t(
            'INFO 换组 · 主拨盘翻页 · 速控转盘选行',
            'INFO changes groups · Main turns pages · Quick Control selects a row',
          )
  let highlight: BodyKey = 'set'
  if (special === 'register' || special === 'bulb') {
    hint = editors[special].hint
    highlight = editors[special].highlight
  } else if (special === 'buttons' || special === 'dials')
    hint = t(
      '十字键选项目，Q/SET 选择与保存，MENU 返回。',
      'Use cross keys. Q/SET selects or saves. MENU returns.',
    )
  else if (special === 'bracketing')
    hint = t(
      '主拨盘调包围间隔，十字键左右调曝光补偿。',
      'Main sets bracket range. Left/right changes exposure compensation.',
    )
  else if (special === 'profiles')
    hint = t(
      '速控转盘选屏幕，INFO 编辑，Q/SET 勾选。',
      'Quick Control selects. INFO edits. Q/SET toggles.',
    )
  else if (special && special in iso.editors) hint = iso.hint
  else if (notice) {
    hint = t(
      '按机背十字键中央 Q/SET 关闭消息。',
      'Press Q/SET in the middle of the rear cross keys to dismiss the message.',
    )
  } else if (
    option === null &&
    ((task && target > 0 && s.frame.operations.includes(task)) ||
      (savedGrid && selected.id === 'grid' && target < 0))
  ) {
    hint = t(
      '网格设置已保存。按机背左上 MENU 逐级返回，或半按机顶右前方的快门回到取景。',
      'Grid saved. Press MENU at top left to go back, or half-press the shutter at the front right for live view.',
    )
    highlight = 'menu'
  } else if (usingGrid) {
    if ((option !== null && selected.id !== 'grid') || (pos.sub && pos.sub !== 'shootingInfo')) {
      highlight = 'menu'
      hint = t(
        '按机背左上 MENU 返回上一级，回到「拍摄信息显示」。',
        'Press MENU at top left to go back to Shooting info. disp.',
      )
    } else if (zone !== 'shoot') {
      highlight = 'info'
      hint = t(
        '按机背十字键左上方 INFO 切换至红色相机图标，再转主拨盘选「拍摄 ' + (gridPage + 1) + '」。',
        'Press INFO above and left of the rear cross keys for red Shoot. Turn Main to Shoot ' +
          (gridPage + 1) +
          '.',
      )
    } else if (pos.page !== gridPage) {
      hint = t(
        '食指转快门后方的主拨盘，到红色相机图标下的「拍摄 ' + (gridPage + 1) + '」。',
        'Turn the Main dial behind the shutter to red Shoot ' + (gridPage + 1) + '.',
      )
      highlight = 'main'
    } else if (!pos.sub) {
      const n = gridRow + 1
      if (pos.row !== gridRow) {
        hint = t(
          '拇指转机顶右后方速控转盘，选第 ' + n + ' 项「拍摄信息显示」。',
          'Turn Quick Control at top rear with your thumb to row ' + n + ', Shooting info. disp.',
        )
        highlight = 'quick'
      } else {
        hint = t(
          '已在拍摄 ' +
            (gridPage + 1) +
            ' 第 ' +
            n +
            ' 项。按机背十字键中央 Q/SET 打开「拍摄信息显示」。',
          'Shoot ' +
            (gridPage + 1) +
            ', row ' +
            n +
            '. Press Q/SET at the centre of the rear cross keys to open Shooting info. disp.',
        )
      }
    } else if (selected.id !== 'grid') {
      hint = t(
        '拇指转机顶速控转盘，或按十字键向下，选第 4 项「显示网格线」。',
        'Turn Quick Control under your thumb or press Down to row 4, Grid display.',
      )
      highlight = 'quick'
    } else if (option === null) {
      hint = t(
        '当前是第 4 项「显示网格线」。按机背十字键中央 Q/SET 展开。',
        'Grid display is selected on row 4. Press Q/SET in the centre of the rear cross keys to open.',
      )
    } else if ((target > 0 && option === target) || (target < 0 && option !== view.grid)) {
      const label = choices![option]!.label
      hint = t(
        '已选「' + label + '」。按机背中央 Q/SET 保存，左上 MENU 取消。',
        label + ' selected. Press Q/SET at the centre to save or MENU at top left to cancel.',
      )
    } else {
      const name =
        target > 0 ? choices![target]!.label : t('所需网格或关', 'the grid you want or Off')
      hint = t(
        '转机顶右后方的速控转盘选择' + name + '，按机背中央 Q/SET 确认。',
        'Turn Quick Control at top rear for ' + name + ', then press rear Q/SET.',
      )
      highlight = 'quick'
    }
  } else if (route && option === null) {
    const page = pages[route.page]
    if (!route.item) {
      highlight = 'menu'
      hint = t('按机背左上 MENU 返回上一级。', 'Press MENU at top left to go up a level.')
    } else if (page && route.page !== pos.page) {
      highlight = zone === page.zone ? 'main' : 'info'
      const dest = headings[page.zone] + ' ' + page.page
      hint =
        highlight === 'info'
          ? t(
              '按机背 INFO 切换到「' + headings[page.zone] + '」组，再转主拨盘至「' + dest + '」。',
              'Press INFO to reach ' + headings[page.zone] + ', then turn Main to ' + dest + '.',
            )
          : t(
              '转动食指下的主拨盘到「' + dest + '」。',
              'Turn the Main dial under your index finger to ' + dest + '.',
            )
    } else {
      const row = rows.indexOf(route.item)
      highlight = pos.row === row ? 'set' : 'quick'
      const targetTitle = entries[row]!.title
      hint = t(
        '用拇指转动速控转盘选第 ' + (row + 1) + ' 项「' + targetTitle + '」，按十字键中央 Q/SET。',
        'Turn Quick Control to row ' +
          (row + 1) +
          ', ' +
          targetTitle +
          '. Press Q/SET at the centre of the cross keys.',
      )
    }
  } else if (nextStep === 'exit' && option === null) {
    highlight = 'menu'
    hint = t(
      '按机背左上角 MENU 逐级返回取景，或半按机顶快门。',
      'Press MENU at the top left to go back, or half-press the shutter to return to live view.',
    )
  } else if (zone === 'custom' && task && option === null) {
    highlight = 'menu'
    hint = t(
      '按机背左上角 MENU 返回取景，试用刚才的按键分配。',
      'Press MENU at top left to return to live view and try the assignment.',
    )
  }
  const screen = (
    <section
      className={'camera-menu ' + zone}
      aria-label={t('机身菜单练习', 'Body menu practice')}
      onWheel={(e) => {
        e.stopPropagation()
        input(
          (e.target as Element).closest('.firmware-tabs') ? 'main' : 'quick',
          Math.sign(e.deltaY),
        )
      }}
    >
      {special ? (
        editors[special].render()
      ) : (
        <>
          {pos.sub ? (
            <header className="menu-heading">{title}</header>
          ) : (
            <>
              <div className="firmware-groups">
                {tabs.map((id) => (
                  <button
                    key={id}
                    className={id}
                    title={headings[id]}
                    aria-label={headings[id]}
                    aria-pressed={zone === id}
                    onClick={() => group(id)}
                  >
                    {icons[id]}
                  </button>
                ))}
              </div>
              <div className="firmware-tabs">
                {section.map((p) => (
                  <button
                    key={p.page}
                    className={zone}
                    title={headings[zone] + ' ' + p.page}
                    aria-label={headings[zone] + ' ' + p.page}
                    aria-pressed={page === p.page}
                    onClick={() => tab(pages.indexOf(p))}
                  >
                    {p.page}
                  </button>
                ))}
              </div>
            </>
          )}
          <div className={'firmware-items' + (pos.sub ? ' subpage' : '')}>
            {entries.map((entry, i) => (
              <button
                key={i}
                title={entry.title + (entry.value ? ' · ' + entry.value : '')}
                data-item={entry.id}
                aria-pressed={i === pos.row}
                className={rowClass(entry)}
                onClick={() => select(i)}
              >
                <span>{entry.title}</span>
                <b>
                  {entry.id === 'jpeg' ? (
                    <Glyph id="jpeg" value={entry.value!} text={entry.title} />
                  ) : (
                    entry.value
                  )}
                </b>
              </button>
            ))}
          </div>
          {pos.sub && (
            <footer className="menu-foot">
              {pos.sub === 'isoSetup' || pos.sub === 'movieIsoSetup' ? (
                <span />
              ) : pos.sub === 'shootingInfo' ? (
                <button onClick={() => select(pos.row, true)}>{t('重设', 'Reset')}</button>
              ) : (
                <button className="foot-close" onClick={close}>
                  {t('返回拍摄', 'Return to shooting')}
                </button>
              )}
              <button onClick={back}>
                <b>MENU</b> ↶
              </button>
            </footer>
          )}
          {choices && option !== null && (
            <>
              <button
                className="menu-cancel-area"
                aria-label={t('取消更改', 'Cancel changes')}
                onClick={back}
              />
              <div
                className={'menu-choice' + (choices.length > 5 ? ' wide' : '')}
                style={{
                  top:
                    Math.min(
                      90 - 10.7 * Math.min(choices.length, 7),
                      Math.max(
                        5,
                        (pos.sub ? 19 : 24) + pos.row * 10.7 - 10.7 * Math.min(2, option),
                      ),
                    ) + '%',
                }}
              >
                {choices.map(({ value, label }, i) => (
                  <button
                    key={value}
                    ref={i === option ? revealOption : null}
                    aria-pressed={option === i}
                    data-option={value}
                    className={
                      (value === selected.current ? 'original ' : '') +
                      (guide && selected.id === 'grid' && i === target ? 'recommended' : '')
                    }
                    onClick={() => apply(i)}
                  >
                    {selected.id === 'jpeg' && <Glyph id="jpeg" value={value} text={label} />}
                    <span>{label}</span>
                    {selected.id === 'grid' && i > 0 && <i className={'grid-symbol grid-' + i} />}
                  </button>
                ))}
              </div>
              {selected.id === 'alo' && (
                <button className="info-secondary" onClick={() => input('info')}>
                  INFO　{s.state.aloDisableManual ? '☑' : '☐'}{' '}
                  {t('在 M 或 B 模式下关闭', 'Disable in M or B')}
                </button>
              )}
              {selected.id === 'antiFlicker' && (
                <button className="info-secondary" onClick={() => input('info')}>
                  INFO　{t('闪烁检测', 'Flicker detection')}
                </button>
              )}
            </>
          )}
        </>
      )}
      {notice && (
        <button className="menu-notice" onClick={() => warn('')}>
          <span>{notice}</span>
          <b>Q/SET</b>
        </button>
      )}
    </section>
  )
  const nudges = (
    <div className="lcd-navigation">
      <button onClick={back}>MENU</button>
      <button aria-label={t('上一项', 'Previous')} onClick={() => input('quick', -1)}>
        <ChevronLeft size={16} />
      </button>
      <button aria-label={t('下一项', 'Next')} onClick={() => input('quick', 1)}>
        <ChevronRight size={16} />
      </button>
      <button onClick={() => input('set')}>Q/SET</button>
    </div>
  )
  const pickValue = option !== null || !!special
  const dial = {
    main:
      special === 'bracketing'
        ? 'AEB'
        : pickValue
          ? t('选择', 'Select')
          : pos.sub
            ? t('选行', 'Row')
            : t('翻页', 'Page'),
    quick:
      special === 'bracketing'
        ? t('曝光补偿', 'Exp. comp.')
        : pickValue
          ? t('选择', 'Select')
          : t('选行', 'Row'),
  }
  const infoLabel =
    special === 'profiles' || special === 'bulb'
      ? t('编辑', 'Edit')
      : !special && option === null && !pos.sub
        ? t('切换菜单组', 'Change tab group')
        : option !== null && selected.id === 'antiFlicker'
          ? t('闪烁检测', 'Flicker detection')
          : undefined
  return {
    screen,
    input,
    title,
    hint,
    highlight,
    nudges,
    selected,
    custom: zone === 'custom',
    dial,
    infoLabel,
  }
}
