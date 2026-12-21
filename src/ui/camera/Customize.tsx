import { useState, type ReactNode } from 'react'
import {
  Aperture,
  Camera,
  Crosshair,
  Eye,
  Focus,
  Image,
  PersonStanding,
  PlaySquare,
  Scan,
  Timer,
  Undo2,
  Video,
  ZoomIn,
} from 'lucide-react'
import { BACK_KEYS, TOP_KEYS, type BodyKey } from '../../camera/controls'
import {
  actionLabel,
  assignDial,
  buttonChoices,
  CONTROL_BUTTONS,
  CONTROL_DIALS,
  DEFAULT_CONTROLS,
  DIAL_ACTIONS,
  dialLabel,
  shootDial,
  type ButtonChoice,
  type ControlButton,
  type ControlDial,
  type ControlMedia,
  type DialChoice,
} from '../../camera/controlMaps'
import { local as l, type Lang } from '../../i18n'
import type { Studio } from '../../studio/Studio'
import { delta, wrap } from '../quick/Layout'
import { revealOption, useLocale } from '../shared'
import './customize.css'

type Kind = 'buttons' | 'dials'
type Assignment = ButtonChoice | DialChoice
const labels = {
  half: l('半按快门按钮', 'Shutter button half-press'),
  record: l('短片按钮', 'Movie shooting button'),
  mfn: l('多功能按钮', 'Multi-function button'),
  afOn: l('自动对焦开启按钮', 'AF start button'),
  aeLock: l('自动曝光锁按钮', 'AE lock button'),
  afPoint: l('自动对焦点选择按钮', 'AF point selection button'),
  up: l('上按钮', 'Up key'),
  down: l('下按钮', 'Down key'),
  left: l('左按钮', 'Left key'),
  right: l('右按钮', 'Right key'),
  set: l('速控／设置按钮', 'Quick Control / Set button'),
  main: l('主拨盘', 'Main dial'),
  quick: l('速控转盘', 'Quick Control dial'),
  ring: l('控制环', 'Control ring'),
}
const marks = {
  half: '◒',
  record: <Video />,
  mfn: 'M-Fn',
  afOn: 'AF-ON',
  aeLock: '✱',
  afPoint: <Focus />,
  up: '▲',
  down: '▼',
  left: '◀',
  right: '▶',
  set: 'SET',
  main: '◓',
  quick: '◒',
  ring: '◎',
}
const symbols: Record<ButtonChoice | Exclude<DialChoice, `meter:${string}`>, ReactNode> = {
  afOn: (
    <>
      <Focus />
      AF
    </>
  ),
  meter: <Scan />,
  aeHalf: '✱',
  afPoint: <Focus />,
  directAF: '✥',
  afCenter: <Crosshair />,
  afArea: '[ AF ]',
  subject: <PersonStanding />,
  afSwitch: 'AF ⇄',
  eye: <Eye />,
  vehicleSpot: '[ ● ]',
  peaking: 'MF',
  drive: 'DRIVE',
  aeLock: '✱',
  iso: 'ISO',
  alo: 'ALO',
  wb: 'WB',
  style: <Image />,
  record: <Video />,
  movieServo: 'AF Ⅱ',
  digitalZoom: 'D.Z',
  movieTimer: <Timer />,
  mfn: 'DIAL',
  dof: <Aperture />,
  erase: 'Fv 1',
  eraseAll: 'Fv ALL',
  set: 'Q',
  zoom: <ZoomIn />,
  play: <PlaySquare />,
  menu: 'MENU',
  off: 'OFF',
  shutterSeconds: 'Tv',
  aperture: 'Av',
  compensation: '±',
  kelvin: 'K',
}
function symbol(id: Assignment) {
  return id.startsWith('meter:') ? (
    <>
      <Scan />
      {symbols[id.slice(6) as keyof typeof symbols]}
    </>
  ) : (
    symbols[id as keyof typeof symbols]
  )
}

// Original outline keyed to the same control coordinates as the full body.
function Locator({ control }: { control: ControlButton | ControlDial }) {
  const id = control === 'half' ? 'shutter' : control === 'ring' ? 'lens' : control
  const top = TOP_KEYS.some(([key]) => key === id)
  const keys = top ? TOP_KEYS : BACK_KEYS
  return (
    <svg
      className="cf-locator"
      viewBox={top ? '4 0 378 234' : '10 4 342 228'}
      fill="none"
      stroke="currentColor"
      strokeWidth="3.4"
      aria-hidden="true"
    >
      {top ? (
        <path d="M54 120V14Q54 6 63 6H238Q248 6 248 14V111L264 119L284 51Q290 25 325 29Q367 31 368 63L375 191Q374 211 349 211H199L186 223H115L103 211H40Q20 210 19 191V143Q19 124 54 120Z M55 27H247 M55 59H247 M55 91H247 M55 117H247 M95 208V152L112 137H184L202 152V207 M121 158H179V220H121Z M131 169H169V210H131Z" />
      ) : (
        <path d="M18 70Q19 49 40 48H90L107 13Q110 8 118 8H169Q178 8 182 16L199 48H303Q337 48 338 76V203Q338 223 318 224H36Q18 222 18 201Z M108 29H177V82H108Z M120 42H165V71H120Z M32 102H226V217H32Z M40 108H219V211H40Z M237 167A39 39 0 1 0 315 167A39 39 0 1 0 237 167" />
      )}
      {keys.map(([key, x, y, w, h = w]) => {
        if (key === 'q' || (key === 'lens' && id !== 'lens')) return null
        const active = key === id
        return (
          <ellipse
            key={key}
            cx={x}
            cy={y}
            rx={w * (active ? 0.48 : 0.35)}
            ry={h * (active ? 0.47 : 0.36)}
            stroke={active ? '#ffa15a' : 'currentColor'}
            fill={active ? '#df5308' : 'none'}
          />
        )
      })}
    </svg>
  )
}

const media = ['still', 'movie'] as const
function MapList({
  s,
  buttons,
  row,
  column,
  select,
  lang,
}: {
  s: Studio
  buttons: boolean
  row: number
  column: ControlMedia
  select: (i: number, m: ControlMedia) => void
  lang: Lang
}) {
  function entry(
    i: number,
    key: ControlButton | ControlDial,
    m: ControlMedia,
    assignment: Assignment,
    title: string,
  ) {
    const isActive = i === row && m === column
    const name = labels[key][lang] + ' · ' + title
    return (
      <button
        key={key + m}
        ref={isActive ? revealOption : null}
        data-control-key={key}
        data-medium={buttons ? m : undefined}
        aria-label={name}
        title={name}
        aria-pressed={isActive}
        onClick={() => select(i, m)}
      >
        <b>{marks[key]}</b>
        <i>:</i>
        <span>{symbol(assignment)}</span>
      </button>
    )
  }
  return (
    <div className={'cf-map' + (buttons ? '' : ' cf-dials')}>
      {buttons && (
        <div className="cf-media">
          <Camera aria-label={lang === 'zh' ? '静止图像' : 'Stills'} />
          <Video aria-label={lang === 'zh' ? '短片' : 'Movie'} />
        </div>
      )}
      <div className="cf-list">
        {buttons
          ? CONTROL_BUTTONS.flatMap((key, i) =>
              media.map((m) => {
                if (!buttonChoices(key, m).length) return <span key={key + m} />
                const assignment = s.controls[m][key]
                return entry(i, key, m, assignment, actionLabel(assignment, m, lang))
              }),
            )
          : CONTROL_DIALS.map((key, i) => {
              const assignment = s.controls.dials[key === 'ring' ? key : shootDial(s.controls, key)]
              return entry(i, key, 'still', assignment, dialLabel(assignment, key, lang))
            })}
      </div>
    </div>
  )
}

export function useCustomize(s: Studio, exit: () => void) {
  const { lang, t } = useLocale()
  const [kind, setKind] = useState<Kind>('buttons')
  const [row, setRow] = useState(0)
  const [column, setColumn] = useState<ControlMedia>('still')
  const [choice, pick] = useState<Assignment | null>(null)
  const buttons = kind === 'buttons'
  const button = CONTROL_BUTTONS[row]!
  const physical = CONTROL_DIALS[row]!
  const dial = buttons || physical === 'ring' ? 'ring' : shootDial(s.controls, physical)
  const current = buttons ? s.controls[column][button] : s.controls.dials[dial]
  const factory = buttons ? DEFAULT_CONTROLS[column][button] : DEFAULT_CONTROLS.dials[dial]
  const choices: readonly Assignment[] = buttons
    ? buttonChoices(button, column)
    : DIAL_ACTIONS[dial]
  const cols = choices.length <= 3 ? 3 : choices.length <= 15 ? 5 : 6
  const control = buttons ? button : physical
  const title = (id: Assignment) =>
    buttons
      ? actionLabel(id as ButtonChoice, column, lang)
      : dialLabel(id as DialChoice, dial, lang)
  function start(section: Kind) {
    const movie = section === 'buttons' && !!s.movie
    setKind(section)
    setColumn(movie ? 'movie' : 'still')
    setRow(movie ? 2 : 0)
    pick(null)
  }
  function select(i: number, m: ControlMedia) {
    setRow(i)
    setColumn(m)
    if (buttons) {
      const key = CONTROL_BUTTONS[i]!
      pick(s.controls[m][key])
    } else {
      const key = CONTROL_DIALS[i]!
      const logical = key === 'ring' ? key : shootDial(s.controls, key)
      pick(s.controls.dials[logical])
    }
  }
  function save(value: Assignment) {
    if (buttons) s.setControls({ [column]: { ...s.controls[column], [button]: value } })
    else s.setControls({ dials: assignDial(s.controls.dials, dial, value as DialChoice) })
    pick(null)
  }
  function input(key: BodyKey, d = 1) {
    if (key === 'menu') return choice === null ? exit() : pick(null)
    if (key === 'set' || key === 'q') return choice === null ? select(row, column) : save(choice)
    if (!['main', 'quick', 'up', 'down', 'left', 'right'].includes(key)) return
    const change = delta(key, d)
    if (choice !== null) {
      const index = choices.indexOf(choice)
      if (key === 'up' || key === 'down') {
        const col = index % cols
        const rows = Math.ceil((choices.length - col) / cols)
        pick(choices[col + cols * wrap(Math.floor(index / cols) + change, rows)]!)
      } else pick(choices[wrap(index + change, choices.length)]!)
    } else if (buttons && (key === 'main' || key === 'left' || key === 'right')) {
      if (buttonChoices(button, 'movie').length) setColumn(column === 'still' ? 'movie' : 'still')
    } else {
      const i = wrap(row + change, buttons ? CONTROL_BUTTONS.length : CONTROL_DIALS.length)
      if (buttons && !buttonChoices(CONTROL_BUTTONS[i]!, column).length) setColumn('still')
      setRow(i)
    }
  }
  const name = labels[control][lang]
  const value = title(choice ?? current)
  const render = () => (
    <div className="cf-assign" data-customize={kind}>
      <div className="cf-heading">
        {choice === null ? (
          buttons ? (
            t('自定义按钮', 'Customize buttons')
          ) : (
            t('自定义转盘', 'Customize dials')
          )
        ) : (
          <>
            {marks[control]}&nbsp; {name}
          </>
        )}
      </div>
      <div className="cf-status" aria-live="polite">
        {choice === null && <span>{name}</span>}
        <span className={value.length > 34 ? 'long' : ''}>{value}</span>
      </div>
      {choice === null ? (
        <>
          <Locator control={control} />
          <MapList s={s} buttons={buttons} row={row} column={column} select={select} lang={lang} />
        </>
      ) : (
        <div
          className="cf-picker"
          style={{
            gridTemplateColumns: 'repeat(' + cols + ',1fr)',
            gridTemplateRows: 'repeat(' + Math.max(3, Math.ceil(choices.length / cols)) + ',1fr)',
          }}
        >
          {choices.map((id) => (
            <button
              key={id}
              data-assignment={id}
              title={title(id)}
              aria-label={title(id)}
              aria-pressed={choice === id}
              className={id === factory ? 'factory' : ''}
              onClick={() => (id === choice ? save(id) : pick(id))}
            >
              {symbol(id)}
            </button>
          ))}
        </div>
      )}
      <button className="cf-back" aria-label={t('返回', 'Return')} onClick={() => input('menu')}>
        <b>MENU</b>
        <Undo2 />
      </button>
      {choice !== null && (
        <button className="cf-apply" onClick={() => save(choice)}>
          <b>SET</b> OK
        </button>
      )}
    </div>
  )
  return { start, input, render }
}
