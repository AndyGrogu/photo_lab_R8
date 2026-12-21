import { useLayoutEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react'
import type { BodyKey } from '../../camera/controls'
import type { Studio } from '../../studio/Studio'
import type { CameraScreen } from '../view'
import { useExposureEditor } from '../body/MenuEditors'
import { useLocale } from '../shared'
import { Glyph, AFSelectGlyph } from './Glyph'
import { Sides, delta, wrap } from './Layout'
import { StatusLCD } from './StatusLCD'
import {
  lcdRows,
  quickEntry,
  quickFields,
  quickSplit,
  visibleRange,
  type Field,
  type Entry,
} from './items'
import './quick.css'

function useSelection(
  s: Studio,
  fields: Field[],
  black: boolean,
  start: Field | null,
  direct: boolean,
) {
  const [field, select] = useState<Field | null>(start)
  const [detail, more] = useState(false)
  const { lang } = useLocale()
  const keys = direct ? [start!] : black ? lcdRows.flat() : quickFields(s, fields)
  const active = field && keys.includes(field) ? field : keys[0]
  const item = active && quickEntry(s, active, lang)
  const sub = item?.detail ? quickEntry(s, item.detail, lang) : undefined
  const selected = detail && sub ? sub : item
  function choose(id: Field) {
    select(id)
    more(false)
  }
  function navigate(key: BodyKey, d: number) {
    if (!active) return
    if (black && ['up', 'down', 'left', 'right'].includes(key)) {
      const row = lcdRows.findIndex((r) => r.includes(active)),
        col = lcdRows[row]!.indexOf(active)
      if (key === 'left' || key === 'right') {
        const next = lcdRows[row]!
        choose(next[wrap(col + d, next.length)]!)
      } else {
        const next = lcdRows[wrap(row + d, lcdRows.length)]!
        choose(next[Math.min(col, next.length - 1)]!)
      }
    } else choose(keys[wrap(keys.indexOf(active) + d, keys.length)]!)
  }
  return { keys, item, selected, sub, choose, navigate, detail, more }
}

export function useQuick(
  s: Studio,
  fields: Field[],
  isStatus: boolean,
  display: CameraScreen,
  exit: () => void,
  show: (next: CameraScreen) => void,
  customize: () => void,
) {
  const { lang, t } = useLocale()
  const direct = display?.type === 'direct'
  const visible = display?.type === 'quick' || direct
  const start = visible ? display.field : null
  const black = isStatus && !direct
  const { keys, item, selected, sub, choose, navigate, detail, more } = useSelection(
    s,
    fields,
    black,
    start,
    direct,
  )
  const [editing, edit] = useState(false)
  const exposure = useExposureEditor(s, () => edit(false))
  function selectDetail(id: Field) {
    if (black && id === 'wbAB' && s.options.wbAB) {
      show({ type: 'wbShift', from: 'wbAB' })
      return true
    }
    if (black && id === 'compensation' && (s.options.compensation || s.options.aeb)) {
      exposure.start()
      edit(true)
      return true
    }
    return false
  }
  const [tested, test] = useState(false)
  useLayoutEffect(() => {
    if (!visible) return
    test(false)
    edit(false)
    choose(start ?? (black ? 'compensation' : keys[0]!))
  }, [visible, start, black, direct])
  if (!visible) return null
  const balance = item?.id === 'wb' && item.options.length > 0
  const automatic = balance && (item.value === 'auto' || item.value === 'white')
  const register = balance && item.value === 'custom' && !s.movie && !black
  const wbKey: BodyKey | undefined = automatic
    ? 'afPoint'
    : register && s.canPlaceCard
      ? 'erase'
      : undefined
  const from = direct ? 'direct' : 'wb'
  const at = selected?.options.findIndex((o) => o.value === selected.value) ?? 0
  function apply(i: number) {
    const option = selected?.options[i]
    if (balance && selected?.value === 'kelvin' && option?.value === 'kelvin') {
      show({ type: 'balance', from })
      return
    }
    if (!selected || !option || option.value === selected.value) return
    option.apply()
    if (black && selected.id === 'iso') s.operate('blackIso')
    if (!direct && selected.id === 'afArea') s.operate('quickAfArea')
    if (!direct && selected.id === 'subject') s.operate('quickSubject')
  }
  function openSelected(id: Field, step = 0) {
    if (id === 'scn' || id === 'filter' || id === 'movieFilter') {
      show({ type: 'selector', field: id, step })
      return true
    }
    if (id === 'assist') {
      show({ type: 'assist' })
      return true
    }
    return false
  }
  const opens = selected && ['filter', 'movieFilter', 'scn', 'assist'].includes(selected.id)
  function change(d: number) {
    if (selected && opens) {
      openSelected(selected.id, d)
      return
    }
    if (!selected?.options.length) return
    const count = selected.options.length
    apply(count > 12 ? Math.max(0, Math.min(count - 1, at + d)) : wrap(at + d, count))
  }
  function pick(key: Field) {
    test(false)
    if (key === item?.id && (openSelected(key) || selectDetail(key))) return
    choose(key)
  }
  function back() {
    if (detail) more(false)
    else exit()
  }
  function checkFlicker() {
    test(true)
    if (s.frame.flicker.detected && item?.options.length) s.operate('flickerCheck')
  }
  function input(key: BodyKey, direction = 1) {
    if (
      editing &&
      [
        'menu',
        'set',
        'q',
        'up',
        'down',
        'left',
        'right',
        'main',
        'quick',
        'erase',
        'eraseAll',
      ].includes(key)
    ) {
      exposure.input(key, direction)
      return true
    }
    if (register && (key === 'erase' || key === 'eraseAll')) {
      if (s.canPlaceCard) {
        s.placeCard('register')
        exit()
      }
      return true
    }
    if (automatic && key === 'afPoint') {
      show({ type: 'balance', from })
      return true
    }
    if (balance && key === 'info') {
      show({ type: 'wbShift', from })
      return true
    }
    if (key === 'menu' || key === 'q' || key === 'set') {
      if (
        (key === 'set' || key === 'q') &&
        item &&
        (openSelected(item.id) || selectDetail(item.id))
      )
        return true
      back()
    } else if (key === 'info') {
      if (sub) more(!detail)
      if (item?.id === 'antiFlicker') checkFlicker()
    } else if (['up', 'down', 'quick', 'left', 'right', 'main'].includes(key)) {
      const d = delta(key, direction)
      if (
        (black && key !== 'main' && key !== 'quick') ||
        (!black && !direct && !detail && (key === 'quick' || key === 'up' || key === 'down'))
      ) {
        test(false)
        navigate(key, d)
      } else change(d)
    } else {
      exit()
      return false
    }
    return true
  }
  const hint = editing
    ? t(
        '主拨盘调包围间隔，十字键左右调补偿，Q/SET 确认。',
        'Main sets AEB. Left/right adjusts compensation. Q/SET saves.',
      )
    : register
      ? s.canPlaceCard
        ? t(
            '按机背右下角删除键，拍摄同一光线下的白纸或灰卡来注册。',
            'Press Erase at bottom right to photograph a white or grey target in the same light.',
          )
        : t(
            '灰卡练习请先关闭包围、HDR、单色风格和滤镜。',
            'Disable bracketing, HDR, Monochrome and filters to practise with the card.',
          )
      : automatic && !black
        ? t(
            '星号下方的对焦点选择键切换 AWB 优先方式。按 INFO 调白平衡校正。',
            'Press AF point selection below the star for AWB priorities. INFO opens WB correction.',
          )
        : balance && !black
          ? t(
              '转主拨盘或按左右键选预设。按 INFO 校正，点已选的 K 调色温。',
              'Use Main or Left/Right for presets. INFO opens shift. Tap the selected K to adjust temperature.',
            )
          : direct
            ? t('转动拨盘选择，Q/SET 返回。', 'Turn either dial to select. Q/SET returns.')
            : black
              ? t(
                  '十字键选项目 · 主拨盘或速控转盘改值',
                  'Cross keys select · either dial changes the setting',
                )
              : t(
                  '速控转盘或上下键选项目 · 主拨盘或左右键改值',
                  'Quick Control or ↑↓ selects · Main or ←→ adjusts',
                )
  const readout = opens || selected?.options.length ? selected?.text : selected?.reason
  const screen = editing ? (
    <section className="camera-menu shoot">{exposure.render()}</section>
  ) : black ? (
    <StatusLCD studio={s} customize={customize} current={item!.id} choose={pick} leave={back} />
  ) : (
    <section
      className={'r8-q' + (direct ? ' direct-control' : '')}
      aria-label={t('速控', 'Quick Control')}
      onWheel={(e) => {
        e.stopPropagation()
        const direction = Math.sign(e.deltaY)
        if ((e.target as Element).closest('.qc-col')) input('quick', direction)
        else change(direction)
      }}
    >
      {direct ? (
        <button className="qc-direct-return" onClick={back}>
          Q/SET
        </button>
      ) : (
        <Sides
          back={back}
          split={quickSplit(s, keys)}
          buttons={keys.map((id) => {
            const e = quickEntry(s, id, lang)
            const available = e.options.length > 0 || id === 'assist'
            return (
              <button
                key={id}
                data-q={id}
                title={e.name + ' · ' + (available ? e.text : e.reason)}
                aria-label={e.name}
                aria-pressed={id === item?.id}
                onClick={() => pick(id)}
                className={available ? '' : 'fixed'}
              >
                <Glyph id={id} value={e.value} text={e.text} />
              </button>
            )
          })}
        />
      )}
      {selected ? (
        <>
          <div
            className={
              'qc-banner' +
              (balance ? ' wb-banner' : '') +
              (!opens &&
              (!selected.options.length ||
                sub ||
                selected.id === 'antiFlicker' ||
                detail ||
                balance)
                ? ' tall'
                : '')
            }
          >
            <strong>{balance && !automatic ? selected.text : selected.name}</strong>
            {opens ? null : !selected.options.length ? (
              <small>{selected.reason}</small>
            ) : balance ? (
              <>
                {automatic && (
                  <button className="wb-sub" onClick={() => input('afPoint')}>
                    <b>
                      <AFSelectGlyph />
                    </b>
                    <span>AWB</span> ⇄ <span>AWBᵂ</span>
                  </button>
                )}
                {register && (
                  <button
                    className="wb-sub"
                    onClick={() => input('erase')}
                    disabled={!s.canPlaceCard}
                  >
                    <b>
                      <Trash2 />
                    </b>
                    {t('拍摄以注册白平衡', 'Shoot to register WB')}
                  </button>
                )}
                <button className="wb-shift-open" onClick={() => input('info')}>
                  <b>INFO</b> WB ± {s.state.wbAB}, {s.state.wbGM}{' '}
                  {s.options.wbBracket ? '　WB-B ± ' + Math.abs(s.state.wbBracket) : ''}
                </button>
              </>
            ) : detail ? (
              <button onClick={() => more(false)}>
                <b>Q/SET</b> {selected.text}
              </button>
            ) : sub ? (
              <button onClick={() => more(true)} title={sub.name}>
                <b>INFO</b> {sub.name}　{sub.text}
              </button>
            ) : selected.id === 'antiFlicker' ? (
              <button onClick={checkFlicker}>
                <b>INFO</b>{' '}
                {tested
                  ? s.frame.flicker.detected
                    ? t('检测到闪烁', 'Flicker detected')
                    : t('未检测到闪烁', 'No flicker detected')
                  : t('闪烁检测', 'Detect flicker')}
              </button>
            ) : null}
          </div>
          {opens ? (
            <div className="qc-strip qc-open">
              <button onClick={() => openSelected(selected.id)}>
                <b>SET</b>{' '}
                {selected.id === 'scn'
                  ? t('选择场景', 'Select scene')
                  : selected.id === 'assist'
                    ? t('创意辅助', 'Creative Assist')
                    : t('选择滤镜', 'Select filter')}
              </button>
            </div>
          ) : (
            <Strip entry={selected} kelvin={s.state.kelvin} at={at} change={change} apply={apply} />
          )}
        </>
      ) : (
        <div className="qc-banner">
          <small>
            {t(
              '速控已清空。到 MENU 的自定义速控中恢复。',
              'No items. Restore them in Customize Quick Controls.',
            )}
          </small>
        </div>
      )}
    </section>
  )
  return {
    screen,
    input,
    selected,
    readout,
    hint,
    wbKey,
    detail,
    opens,
    keys,
    active: item?.id,
    black,
    direct,
  }
}

function Strip({
  entry,
  kelvin,
  at,
  change,
  apply,
}: {
  entry: Entry
  kelvin: number
  at: number
  change: (d: number) => void
  apply: (i: number) => void
}) {
  const { t } = useLocale()
  const { id, options } = entry
  const balance = id === 'wb'
  const capacity = balance ? 5 : 8
  const { left, right } = balance
    ? at < 5
      ? { left: 0, right: 5 }
      : { left: 5, right: options.length }
    : visibleRange(options.length, at, capacity)
  return (
    <div className="qc-strip" data-options={id}>
      {options.length > capacity && (
        <button
          className="qc-page"
          aria-label={t('上一组', 'Previous group')}
          onClick={() => (balance ? apply(at < 5 ? 5 : 0) : change(-6))}
        >
          <ChevronLeft />
        </button>
      )}
      {options.slice(left, right).map(({ label, value }, i) => (
        <button
          key={value}
          title={label}
          aria-label={label}
          data-value={value}
          aria-pressed={i + left === at}
          onClick={() => apply(i + left)}
        >
          <Glyph id={id} value={value} text={label} inOption />
          {balance && value === 'kelvin' && <span>{kelvin}</span>}
        </button>
      ))}
      {options.length > capacity && (
        <button
          className="qc-page"
          aria-label={t('下一组', 'Next group')}
          onClick={() => (balance ? apply(at < 5 ? 5 : 0) : change(6))}
        >
          <ChevronRight />
        </button>
      )}
    </div>
  )
}
