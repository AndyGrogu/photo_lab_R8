import { useEffect, useRef, useState } from 'react'
import { DEFAULT_MOVIE, updateMovieSettings, type Mode } from '../../camera'
import {
  canRegister,
  emptyBank,
  isCustom,
  registerSettings,
  selectProfile,
  type Slot,
  type ModeBank,
} from '../../camera/custom'
import type { BodyKey } from '../../camera/controls'
import type { Studio } from '../../studio/Studio'
import { useLocal, useLocale } from '../shared'
import { delta, wrap } from '../quick/Layout'
import './custom-modes.css'

const empty = { photos: emptyBank, movies: emptyBank }
export function useCustomModes(s: Studio, training: boolean) {
  const [personal, save] = useLocal('customModes', empty)
  const [lessons, practise] = useState(empty)
  const banks = training ? lessons : personal
  const state = s.state,
    movie = s.movie
  const media = movie ? 'movies' : 'photos'
  const bank = banks[media]
  const update = (value: ModeBank) => (training ? practise : save)({ ...banks, [media]: value })
  function register(slot: Slot) {
    update({ ...bank, slots: { ...bank.slots, [slot]: registerSettings(state, movie) } })
  }
  function clear(slot: Slot) {
    const slots = { ...bank.slots }
    delete slots[slot]
    update({ ...bank, slots })
  }
  const previous = useRef({ media, mode: state.mode, training })
  useEffect(() => {
    const prior = previous.current
    previous.current = { media, mode: state.mode, training }
    if (!bank.automatic || !isCustom(state.mode) || !bank.slots[state.mode]) return
    if (prior.mode === state.mode && prior.media === media && prior.training === training)
      register(state.mode)
  }, [state, movie, training])
  function select(mode: Mode) {
    if (!isCustom(mode)) {
      s.set({ mode })
      return
    }
    const { camera, recording } = selectProfile(
      mode,
      s.movie ? banks.movies : banks.photos,
      s.state,
    )
    if (s.movie) s.movie = updateMovieSettings(camera, recording ?? DEFAULT_MOVIE, {})
    s.set(camera)
  }
  function switchMedia() {
    s.switchMovie()
    if (isCustom(s.state.mode)) select(s.state.mode)
  }
  return {
    bank,
    register,
    clear,
    select,
    switchMedia,
    restart: () => practise(empty),
    toggle: (automatic: boolean) => update({ ...bank, automatic }),
  }
}
export type CustomModes = ReturnType<typeof useCustomModes>

type Page = 'menu' | 'store' | 'clear' | 'update'
const slots = ['C1', 'C2'] as const
export function useSlotEditor(s: Studio, memory: CustomModes, finish: () => void) {
  const { t } = useLocale()
  const [page, view] = useState<Page>('menu')
  const [index, choose] = useState(0)
  const [action, prompt] = useState<'ok' | 'cancel' | null>(null)
  const bank = memory.bank
  const entries = [
    t('注册设置', 'Register settings'),
    t('清除设置', 'Clear settings'),
    t('自动更新设置', 'Auto update set.'),
  ]
  const options = [t('关闭', 'Disable'), t('启用', 'Enable')]
  const choices =
    page === 'menu'
      ? entries
      : page === 'update'
        ? options
        : slots.map((name) => t('自定义拍摄模式　', 'Custom shooting mode　') + name)
  const current = slots[index]!
  const title =
    page === 'menu'
      ? t('自定义拍摄模式(C1, C2)', 'Custom shooting mode (C1, C2)')
      : entries[page === 'store' ? 0 : page === 'clear' ? 1 : 2]
  const start = () => {
    view('menu')
    choose(0)
    prompt(null)
  }
  function back() {
    if (action) prompt(null)
    else if (page === 'menu') finish()
    else {
      choose(page === 'update' ? 2 : page === 'clear' ? 1 : 0)
      view('menu')
    }
  }
  function confirm(ok: boolean) {
    if (!ok) {
      back()
      return
    }
    if (page === 'store') memory.register(current)
    if (page === 'clear') memory.clear(current)
    finish()
  }
  function select(i: number) {
    if (page === 'menu') {
      if (i === 0 && !canRegister(s.state)) return
      view(i === 0 ? 'store' : i === 1 ? 'clear' : 'update')
      choose(i === 2 && bank.automatic ? 1 : 0)
    } else if (page === 'update') {
      memory.toggle(i === 1)
      back()
    } else {
      choose(i)
      prompt(page === 'clear' || bank.slots[slots[i]!] ? 'cancel' : 'ok')
    }
  }
  function input(key: BodyKey, d = 1) {
    if (key === 'menu') back()
    else if (key === 'set' || key === 'q') {
      if (action) confirm(action === 'ok')
      else select(index)
    } else if (['up', 'down', 'left', 'right', 'quick', 'main'].includes(key)) {
      if (action) prompt(action === 'ok' ? 'cancel' : 'ok')
      else choose(wrap(index + delta(key, d), choices.length))
    }
  }
  const name =
    page === 'clear'
      ? t('清除此模式中的设置？', 'Clear the saved settings?')
      : t('将当前设置注册到此模式？', 'Register the current settings?')
  const item = page === 'store' || page === 'clear'
  function render() {
    return (
      <section className="register-editor" data-register={page}>
        <header className="menu-heading">{title}</header>
        {item && (
          <p>
            {page === 'store'
              ? t('选择要注册设置的自定义拍摄模式', 'Choose a mode to register')
              : t('选择要清除的自定义拍摄模式', 'Choose a mode to clear')}
          </p>
        )}
        <div className={'firmware-items subpage' + (item ? ' choose-slot' : '')}>
          {choices.map((label, i) => {
            const setting = bank.slots[slots[i]!]
            return (
              <button
                key={i}
                data-slot-choice={i}
                disabled={page === 'menu' && i === 0 && !canRegister(s.state)}
                aria-pressed={index === i}
                onClick={() => select(i)}
              >
                <span>{label}</span>
                <b>
                  {page === 'menu' && i === 2
                    ? options[+bank.automatic]
                    : item && setting
                      ? setting.mode
                      : ''}
                </b>
              </button>
            )
          })}
        </div>
        <footer className="menu-foot">
          <span />
          <button onClick={back}>
            <b>MENU</b> ↶
          </button>
        </footer>
        {action && (
          <div className="register-confirm">
            <h3>{name}</h3>
            <strong>
              {current} {page === 'store' ? s.mode : bank.slots[current]?.mode}
            </strong>
            <div>
              <button aria-pressed={action === 'cancel'} onClick={() => confirm(false)}>
                {t('取消', 'Cancel')}
              </button>
              <button aria-pressed={action === 'ok'} onClick={() => confirm(true)}>
                {t('确定', 'OK')}
              </button>
            </div>
          </div>
        )}
      </section>
    )
  }
  const hint = action
    ? t(
        '核实位置。用十字键左右选「确定」或「取消」，按 Q/SET。',
        'Verify the slot. Use Left/Right to choose OK or Cancel, then Q/SET.',
      )
    : page === 'menu' && !canRegister(s.state)
      ? t(
          '注册前先将机顶右肩模式转盘拨到创意拍摄区。',
          'Turn the top mode dial to a Creative Zone mode before registering.',
        )
      : t(
          '用机顶速控转盘选项目，按机背 Q/SET 确认。MENU 返回上一级。',
          'Turn Quick Control on top to select. Press Q/SET to confirm or MENU to return.',
        )
  return {
    start,
    input,
    render,
    hint,
    highlight: (action === 'cancel' ? 'right' : 'set') as BodyKey,
  }
}
