import { useState, type ReactNode } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import type { BodyKey } from '../../camera/controls'
import type { Studio } from '../../studio/Studio'
import type { Release } from '../../studio/release'
import { number, useLocale } from '../shared'
import './bulb-timer.css'

const units = ['hours', 'minutes', 'seconds'] as const
type Unit = (typeof units)[number]
const positions = [...units, 'ok', 'cancel'] as const
type Position = (typeof positions)[number]
const secondsPerUnit = { hours: 3600, minutes: 60, seconds: 1 }
const limit = { hours: 99, minutes: 59, seconds: 59 }
interface Draft {
  enabled: boolean
  initial: number
  total: number
  cursor: Position | null
  beforeEdit: number | null
}

// Canon C013, B: Long (Bulb) Exposures. The previous hand-timed exposure
// may include a fraction of a second. Timer entries are 00:00:01–99:59:59.
export function bulbDraft(enabled: boolean, seconds: number): Draft {
  const initial = Math.min(359999, Math.max(1, Math.round(seconds)))
  return { enabled, initial, total: initial, cursor: null, beforeEdit: null }
}

function readUnit(total: number, part: Unit) {
  return Math.floor(total / secondsPerUnit[part]) % (limit[part] + 1)
}
export function bulbTime(total: number) {
  return units.map((part) => number(readUnit(total, part))).join(':')
}

type Command = BodyKey | Position
/** A field is accepted separately from the entire timer. MENU undoes the
 * current field, then the detail screen, then the uncommitted enable switch. */
export function bulbInput(d: Draft, key: Command, direction = 1): Draft | 'save' | 'exit' {
  const { cursor, total, beforeEdit } = d
  const confirm = key === 'set' || key === 'q'
  const dial = key === 'main' || key === 'quick'
  const horizontal = key === 'left' || key === 'right'
  const vertical = key === 'up' || key === 'down'
  const step = dial ? direction : key === 'up' || key === 'right' ? 1 : -1
  if (cursor === null) {
    if (key === 'menu') return 'exit'
    if (confirm) return 'save'
    if (key === 'info' && d.enabled) return { ...d, cursor: 'hours' }
    if (horizontal || vertical) return { ...d, enabled: key === 'right' || key === 'down' }
    if (dial && direction % 2 !== 0) return { ...d, enabled: !d.enabled }
    return d
  }
  if (key === 'menu' && beforeEdit !== null) return { ...d, total: beforeEdit, beforeEdit: null }
  const selected = confirm ? cursor : key
  if (key === 'menu' || selected === 'cancel') return bulbDraft(d.enabled, d.initial)
  if (selected === 'ok') return total ? 'save' : { ...d, cursor: 'seconds', beforeEdit: 0 }
  if (selected === 'hours' || selected === 'minutes' || selected === 'seconds')
    return {
      ...d,
      cursor: selected,
      beforeEdit: cursor === selected && beforeEdit !== null ? null : total,
    }
  if (!dial && !horizontal && !vertical) return d
  if (beforeEdit !== null && cursor !== 'ok' && cursor !== 'cancel') {
    const value = readUnit(total, cursor)
    const next = Math.max(0, Math.min(limit[cursor], value + step))
    return { ...d, total: total + (next - value) * secondsPerUnit[cursor] }
  }
  if (vertical) return { ...d, cursor: cursor === 'ok' || cursor === 'cancel' ? 'seconds' : 'ok' }
  const n = positions.length
  return { ...d, cursor: positions[(positions.indexOf(cursor) + (step % n) + n) % n]! }
}

type Translate = ReturnType<typeof useLocale>['t']
const fieldLabels = (t: Translate) => ({
  hours: t('时', 'Hours'),
  minutes: t('分', 'Minutes'),
  seconds: t('秒', 'Seconds'),
})

export function bulbGuide(
  d: Draft,
  t: Translate,
  targetSeconds?: number,
): { hint: string; highlight: BodyKey } {
  const { cursor, beforeEdit, total, enabled } = d
  const labels = fieldLabels(t)
  const guide = (highlight: BodyKey, hint: string) => ({ highlight, hint })
  if (cursor === null && !enabled)
    return guide(
      'right',
      t(
        '按右键选择启用，再按 INFO。按 Q/SET 可确认关闭。',
        'Press right for Enable, then INFO. Q/SET confirms Disable.',
      ),
    )
  if (cursor === 'cancel')
    return guide('set', t('按 Q/SET 放弃时长更改。', 'Press Q/SET to discard time changes.'))
  if (cursor === 'ok' && !total)
    return guide(
      'up',
      t(
        '曝光时间至少为 1 秒。按上键回到秒位。',
        'Set at least one second. Press up to return to Seconds.',
      ),
    )
  if (targetSeconds !== undefined) {
    const target = bulbTime(targetSeconds)
    const change = units.find((part) => readUnit(total, part) !== readUnit(targetSeconds, part))
    if (cursor === null)
      return change
        ? guide(
            'info',
            t('按 INFO 将时间调到 ' + target + '。', 'Press INFO to set ' + target + '.'),
          )
        : guide(
            'set',
            t(
              '时长已是 ' + target + '，按 Q/SET 启用。',
              'Time is ' + target + '. Press Q/SET to enable.',
            ),
          )
    if (cursor === 'ok' && change)
      return guide(
        'up',
        t(
          '示范为 ' + target + '。按上键调整，Q/SET 可保留当前时间。',
          'Example ' + target + '. Press up to edit, or Q/SET to keep this time.',
        ),
      )
    if (cursor !== 'ok') {
      if (beforeEdit !== null) {
        const delta = readUnit(targetSeconds, cursor) - readUnit(total, cursor)
        if (!delta)
          return guide('set', t('本位已调好，按 Q/SET 接受。', 'Field set. Press Q/SET to accept.'))
        const clicks = (delta > 0 ? '+' : '') + delta
        return guide(
          'main',
          t(
            '示范 ' + target + '。主拨盘每格 1 ' + labels[cursor] + '，还需 ' + clicks + ' 格。',
            'Example ' + target + '. Main dial, ' + clicks + ' clicks. One unit per click.',
          ),
        )
      }
      if (!change)
        return guide(
          'down',
          t('已设为 ' + target + '，按下键选确定。', 'Time is ' + target + '. Press down for OK.'),
        )
      if (cursor === change)
        return guide(
          'set',
          t(
            '按 Q/SET 调节「' +
              labels[cursor] +
              '」到 ' +
              number(readUnit(targetSeconds, cursor)) +
              '。',
            'Press Q/SET to edit ' +
              labels[cursor] +
              ' to ' +
              number(readUnit(targetSeconds, cursor)) +
              '.',
          ),
        )
      const left = units.indexOf(change) < units.indexOf(cursor)
      return guide(
        left ? 'left' : 'right',
        t(
          '示范 ' + target + '。按' + (left ? '左' : '右') + '键选「' + labels[change] + '」。',
          'Example ' +
            target +
            '. Press ' +
            (left ? 'left' : 'right') +
            ' for ' +
            labels[change] +
            '.',
        ),
      )
    }
  }
  if (cursor === null)
    return guide(
      'info',
      t(
        '按 INFO 调节曝光时间，或按 Q/SET 启用当前时长。',
        'Press INFO to adjust the time or Q/SET to use this duration.',
      ),
    )
  if (cursor === 'ok')
    return guide(
      'set',
      t('按 Q/SET 保存并启用定时器。', 'Press Q/SET to save and enable the timer.'),
    )
  if (beforeEdit !== null)
    return guide(
      'main',
      t(
        '转动主拨盘或速控转盘，每格 1 ' + labels[cursor] + '。按 Q/SET 接受，MENU 撤销。',
        'Each dial click changes the selected field by one. Q/SET accepts. MENU undoes.',
      ),
    )
  return guide(
    'set',
    t(
      '左右键选时、分、秒，按 Q/SET 调节。按下键选确定。',
      'Use left/right to choose a field, Q/SET to edit, then down for OK.',
    ),
  )
}

export function useBulbTimer(
  s: Studio,
  release: Release,
  exit: () => void,
  targetSeconds?: number,
) {
  const { t } = useLocale()
  const [draft, update] = useState(() => bulbDraft(release.bulbTimer, s.state.shutterSeconds))
  const { enabled, cursor, total, beforeEdit } = draft
  const labels = fieldLabels(t)
  function start() {
    update(bulbDraft(release.bulbTimer, s.state.shutterSeconds))
  }
  function command(key: Command, direction = 1) {
    const next = bulbInput(draft, key, direction)
    if (typeof next !== 'string') {
      update(next)
      return
    }
    if (next === 'save') {
      release.bulbTimer = enabled
      if (enabled) s.set({ shutterSeconds: total })
      else s.notify()
    }
    exit()
  }
  function input(key: BodyKey, direction = 1) {
    command(key, direction)
  }
  function part(unit: Unit) {
    const editing = cursor === unit && beforeEdit !== null
    const value = readUnit(total, unit)
    return (
      <div key={unit} className="bulb-unit">
        {editing && (
          <button
            type="button"
            aria-label={labels[unit] + ' +'}
            data-bulb-bump="up"
            disabled={value === limit[unit]}
            onClick={() => input('up')}
          >
            <ChevronUp />
          </button>
        )}
        <button
          type="button"
          data-bulb-part={unit}
          aria-pressed={cursor === unit}
          aria-label={labels[unit] + ' ' + number(value)}
          className={editing ? 'editing' : ''}
          onClick={() => command(unit)}
        >
          {number(value)}
        </button>
        {editing && (
          <button
            type="button"
            aria-label={labels[unit] + ' −'}
            data-bulb-bump="down"
            disabled={!value}
            onClick={() => input('down')}
          >
            <ChevronDown />
          </button>
        )}
      </div>
    )
  }
  function render(): ReactNode {
    if (cursor === null)
      return (
        <div className="bulb-timer" data-bulb-screen="timer">
          <header className="menu-heading">{t('B门定时器', 'Bulb timer')}</header>
          <div className="bulb-switch">
            {[false, true].map((on) => (
              <button
                type="button"
                data-bulb-enable={on}
                key={String(on)}
                aria-pressed={enabled === on}
                className={on === release.bulbTimer ? 'original' : ''}
                onClick={() => update({ ...draft, enabled: on })}
              >
                {on ? t('启用', 'Enable') : t('关闭', 'Disable')}
              </button>
            ))}
          </div>
          <div className={'bulb-summary' + (enabled ? '' : ' inactive')}>
            <span>{t('曝光时间', 'Expo. time')}</span>
            <output>{bulbTime(total)}</output>
          </div>
          <footer>
            <button
              type="button"
              data-bulb-action="detail"
              disabled={!enabled}
              onClick={() => input('info')}
            >
              <b>INFO</b>
              {t('详细设置', 'Detail set.')}
            </button>
            <button type="button" data-bulb-action="set" onClick={() => input('set')}>
              <b>SET</b>OK
            </button>
          </footer>
        </div>
      )
    return (
      <div className="bulb-timer" data-bulb-screen="time">
        <header className="menu-heading">{t('调节曝光时间', 'Adjust exposure time')}</header>
        <div className="bulb-instruction" role="status">
          {total
            ? t('输入时:分:秒', 'Enter hours:minutes:seconds')
            : t('曝光时间至少为 1 秒', 'Set at least 1 second')}
        </div>
        <div className="bulb-clock" aria-label={bulbTime(total)}>
          {part('hours')}
          <span>:</span>
          {part('minutes')}
          <span>:</span>
          {part('seconds')}
        </div>
        <div className="bulb-accept">
          <button
            type="button"
            data-bulb-action="ok"
            aria-pressed={cursor === 'ok'}
            disabled={!total}
            onClick={() => command('ok')}
          >
            {t('确定', 'OK')}
          </button>
          <button
            type="button"
            data-bulb-action="cancel"
            aria-pressed={cursor === 'cancel'}
            onClick={() => command('cancel')}
          >
            {t('取消', 'Cancel')}
          </button>
        </div>
      </div>
    )
  }
  return { start, input, render, ...bulbGuide(draft, t, targetSeconds) }
}
