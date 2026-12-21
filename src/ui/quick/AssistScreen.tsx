import { useLayoutEffect, useState } from 'react'
import { Contrast, Images, Mountain, Rainbow, Sun, SwatchBook, Undo2, Camera } from 'lucide-react'
import { cameraLabel, fieldLabel } from '../../camera'
import { NEUTRAL_ASSIST } from '../../camera/creative'
import type { BodyKey } from '../../camera/controls'
import type { Studio } from '../../studio/Studio'
import type { CameraScreen } from '../view'
import { useLocale } from '../shared'
import type { lessonTarget } from '../body/bodyGuide'
import {
  assistFields,
  currentEffects,
  type Effects,
  type Effect,
  type AssistMemory,
} from './assistMemory'
import { delta, wrap } from './Layout'
import { quickEntry, visibleRange } from './items'
import './assist.css'

const effects = ['preset', ...assistFields] as const
const icons = [Images, Mountain, Sun, Contrast, Rainbow, SwatchBook, SwatchBook, Camera]
const builtIn: { name: string; data: Effects }[] = [
  { name: 'VIVID', data: { ...NEUTRAL_ASSIST, assistSaturation: 2, assistContrast: 1 } },
  { name: 'SOFT', data: { ...NEUTRAL_ASSIST, assistContrast: -2, assistSaturation: -1 } },
  { name: 'B&W', data: { ...NEUTRAL_ASSIST, assistMono: 'bw' } },
]
type Phase = 'intro' | 'list' | 'edit' | 'reset' | 'save' | 'overwrite'
type AssistKey = (typeof effects)[number]

export function useCreativeAssist(
  s: Studio,
  screen: CameraScreen,
  close: () => void,
  memory: AssistMemory,
  target: ReturnType<typeof lessonTarget>,
) {
  const { t, lang } = useLocale()
  const [key, select] = useState<AssistKey>('preset')
  const [phase, go] = useState<Phase>('intro')
  const [before, begin] = useState<Effects>(NEUTRAL_ASSIST)
  const [slot, choose] = useState(1)
  const [preset, pick] = useState(0)
  const [approved, decision] = useState(true)
  const [saved, showSaved] = useState(false)
  const visible = screen?.type === 'assist'
  useLayoutEffect(() => {
    if (!visible) return
    go(memory.skipGuide ? 'list' : 'intro')
    select('preset')
    showSaved(false)
  }, [visible])
  if (!visible) return
  const p = s.state
  const list = effects.filter((k) => k === 'preset' || s.options[k])
  const name = (k: AssistKey) => (k === 'preset' ? t('预设', 'Preset') : fieldLabel(k, lang, p))
  const label = name(key)
  const editing = phase === 'edit'
  const entry = key === 'preset' ? null : quickEntry(s, key, lang)
  const presets = [
    ...builtIn,
    ...Object.entries(memory.slots).map(([id, data]) => ({ name: 'USER' + id, data })),
  ]
  const values =
    entry?.options ??
    presets.map(({ name, data }) => ({ label: name, apply: () => s.set({ ...data }) }))
  const at = entry ? entry.options.findIndex((o) => o.value === entry.value) : preset
  const now = values[at]!.label
  const affected = assistFields.some((k) => p[k] !== NEUTRAL_ASSIST[k])
  const access = (index: number) => {
    if (!entry) pick(index)
    values[index]!.apply()
  }
  const action =
    target && target !== 'ready' && target.goal.type === 'operation' ? target.goal.action : null
  const goals = target && target !== 'ready' ? target.demo : null
  const desired =
    goals &&
    (Object.keys(goals) as Effect[]).find((k) => assistFields.includes(k) && goals[k] !== p[k])
  const saving = phase === 'save' || phase === 'overwrite'
  const modal = saving || phase === 'reset'
  const confirmAction = () => {
    if (!approved && phase !== 'save') {
      go('list')
      return
    }
    if (phase === 'save' && memory.slots[slot]) {
      decision(false)
      go('overwrite')
      return
    }
    if (phase === 'reset') {
      s.set({ ...NEUTRAL_ASSIST })
      s.operate('assistReset', affected)
      showSaved(false)
    } else {
      memory.register(slot, p)
      if (!desired) s.operate('assistSave')
      showSaved(true)
    }
    go('list')
  }
  const cancel = () => {
    if (editing) s.set({ ...before })
    if (phase === 'list' || phase === 'intro') close()
    else go('list')
  }
  function edit(k: AssistKey) {
    select(k)
    begin(currentEffects(p))
    showSaved(false)
    go('edit')
    if (k === 'preset') {
      pick(0)
      s.set({ ...presets[0]!.data })
    }
  }
  function confirm() {
    if (modal) confirmAction()
    else if (phase === 'intro') go('list')
    else if (phase === 'list') edit(key)
    else {
      if (key === 'assistBrightness' && before[key] !== p[key]) s.operate('assistEdit')
      go('list')
    }
  }
  function adjust(d: number) {
    if (phase === 'save') choose(wrap(slot - 1 + d, 3) + 1)
    else if (phase === 'overwrite' || phase === 'reset') decision(!approved)
    else if (phase === 'list') {
      showSaved(false)
      select(list[wrap(list.indexOf(key) + d, list.length)]!)
    } else if (editing) access(Math.min(values.length - 1, Math.max(0, at + d)))
  }
  function input(k: BodyKey, d = 1) {
    if (k === 'menu') cancel()
    else if (k === 'set' || k === 'q') confirm()
    else if (k === 'info' && phase === 'intro') memory.skip(!memory.skipGuide)
    else if (k === 'info' && phase === 'list') {
      choose([1, 2, 3].find((i) => !memory.slots[i]) ?? 1)
      go('save')
    } else if (k === 'aeLock' && phase === 'list') {
      decision(true)
      go('reset')
    } else if (['up', 'down', 'left', 'right', 'main', 'quick'].includes(k)) adjust(delta(k, d))
    else return false
    return true
  }
  function guide(): { highlight: BodyKey; hint: string } {
    if (phase === 'intro')
      return {
        highlight: 'set',
        hint: t(
          '按机背 Q/SET 阅读后继续。按 INFO 可勾选下次隐藏。',
          'Press rear Q/SET to continue. INFO toggles whether to show this tip again.',
        ),
      }
    if (phase === 'save')
      return {
        highlight: 'set',
        hint: t(
          '转主拨盘选 USER 位置，再按 Q/SET 注册。',
          'Select a USER slot with Main. Press Q/SET to save.',
        ),
      }
    if (modal)
      return {
        highlight: approved ? 'set' : 'right',
        hint: t(
          '用十字键左右选择取消或确定，按中央 Q/SET。',
          'Use Left/Right for Cancel or OK. Confirm with Q/SET.',
        ),
      }
    if (editing) {
      if (
        target === 'ready' ||
        (goals &&
          (!desired || (key !== 'preset' && p[key] === goals[key] && before[key] !== p[key])))
      )
        return {
          highlight: 'set',
          hint: t(
            '按机背中央 Q/SET 确认修改，返回效果列表。',
            'Confirm this setting with rear Q/SET to return to the effects.',
          ),
        }
      return {
        highlight: 'main',
        hint:
          t(
            '转快门后方的主拨盘调整，按 Q/SET 确认。',
            'Turn Main behind the shutter, then press Q/SET to confirm.',
          ) +
          (desired === key && goals
            ? ' ' + t('目标 ', 'Target ') + cameraLabel(desired, goals[desired]!, lang, p)
            : ''),
      }
    }
    if (target === 'ready' || (saved && !desired))
      return {
        highlight: 'menu',
        hint: t(
          '按机背左上方 MENU 返回取景，半按快门对焦。',
          'Use MENU at top left to return to live view. Half-press to focus.',
        ),
      }
    if (action === 'assistReset')
      return {
        highlight: 'aeLock',
        hint: t(
          '按机背 AF-ON 右侧星号键，在屏幕上确认重设。',
          'Press the star to the right of AF-ON. Confirm the reset.',
        ),
      }
    if (action === 'assistSave' && !desired)
      return {
        highlight: 'info',
        hint: t(
          '按机背十字键左上方 INFO 注册当前效果。',
          'Press INFO above the cross keys to register this effect.',
        ),
      }
    if (desired) {
      const field = list.includes(desired) ? desired : 'assistMono'
      if (key === field)
        return {
          highlight: 'set',
          hint: t(
            '按 Q/SET 进入「' + name(key) + '」，再转主拨盘调节。',
            'Press Q/SET for ' + name(key) + ', then turn Main.',
          ),
        }
      return {
        highlight: 'main',
        hint: t(
          '转快门后方的主拨盘，选择「' + name(field) + '」。',
          'Use Main behind the shutter to choose ' + name(field) + '.',
        ),
      }
    }
    return {
      highlight: 'main',
      hint: t(
        '主拨盘选效果，Q/SET 进入。INFO 注册，星号重设，MENU 返回取景。',
        'Main chooses an effect. Press Q/SET to edit, INFO to save, star to reset or MENU to return.',
      ),
    }
  }
  const range = visibleRange(list.length, list.indexOf(key), 5)
  const title = t('创意辅助', 'Creative Assist') + ' · ' + label + (editing ? '  ' + now : '')
  const ok = t('确定', 'OK')
  const introduction = phase === 'intro'
  const endpoint =
    key === 'assistBlur'
      ? [t('模糊', 'Blurred'), t('清晰', 'Sharp')]
      : key === 'assistBrightness'
        ? [t('更暗', 'Darker'), t('更亮', 'Brighter')]
        : key === 'assistAB'
          ? ['B', 'A']
          : key === 'assistGM'
            ? ['M', 'G']
            : [t('低', 'Low'), t('高', 'High')]
  const popupTitle =
    phase === 'save'
      ? t('注册预设', 'Register preset')
      : phase === 'reset'
        ? t('重设创意辅助效果？', 'Reset Creative Assist effects?')
        : t('覆盖 USER', 'Replace USER') + slot + '?'
  return {
    title,
    input,
    ...guide(),
    field: key === 'preset' ? 'assist' : key,
    screen: (
      <section
        className="r8-q r8-assist"
        aria-label={title}
        onWheel={(e) => {
          e.stopPropagation()
          adjust(Math.sign(e.deltaY))
        }}
      >
        <header>
          <button onClick={cancel}>
            MENU <Undo2 />
          </button>
          <strong>{editing ? label : ''}</strong>
          {editing ? (
            <button onClick={confirm}>{ok}</button>
          ) : (
            <button onClick={() => input('info')}>INFO　{t('注册', 'Save')}</button>
          )}
        </header>
        {editing &&
          (key === 'preset' || key === 'assistMono' ? (
            <div className="assist-swatches">
              {values.map((v, i) => (
                <button key={i} onClick={() => access(i)} aria-pressed={i === at}>
                  {v.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="assist-scale">
              <div>
                <span>{endpoint[0]}</span>
                <b>{now}</b>
                <span>{endpoint[1]}</span>
              </div>
              <div className="assist-ticks">
                {values.map((v, i) => (
                  <button
                    key={i}
                    onClick={() => access(i)}
                    aria-pressed={i === at}
                    aria-label={v.label}
                  />
                ))}
              </div>
            </div>
          ))}
        {saved && (
          <div className="assist-saved">
            {t('已注册到 ', 'Registered to ')}USER{slot}
          </div>
        )}
        <footer>
          {list.slice(range.left, range.right).map((k) => {
            const Icon = icons[effects.indexOf(k)]!
            return (
              <button
                key={k}
                title={name(k)}
                aria-label={name(k)}
                data-effect={k}
                aria-pressed={k === key}
                onClick={() => {
                  if (k === key && editing) confirm()
                  else if (k === key) edit(k)
                  else if (editing) {
                    s.set({ ...before })
                    go('list')
                    select(k)
                  } else select(k)
                }}
              >
                <Icon />
                <span>
                  {k === 'assistAB'
                    ? t('色调1', 'Tone 1')
                    : k === 'assistGM'
                      ? t('色调2', 'Tone 2')
                      : name(k)}
                </span>
              </button>
            )
          })}
        </footer>
        {(modal || introduction) && (
          <div className="assist-confirm">
            <h3>
              {introduction
                ? t('选定一种效果，再用主拨盘调整。', 'Select an effect and turn Main to adjust.')
                : popupTitle}
            </h3>
            {introduction && (
              <button onClick={() => input('info')}>
                <b>INFO {memory.skipGuide ? '☑' : '□'}</b>　{t('下次隐藏', 'Hide next time')}
              </button>
            )}
            {phase === 'save' ? (
              <div>
                {[1, 2, 3].map((i) => (
                  <button key={i} onClick={() => choose(i)} aria-pressed={slot === i}>
                    USER{i} {memory.slots[i] ? '●' : ''}
                  </button>
                ))}
              </div>
            ) : null}
            <div>
              {!introduction && (
                <button onClick={cancel} aria-pressed={!approved && phase !== 'save'}>
                  {t('取消', 'Cancel')}
                </button>
              )}
              <button
                onClick={() => {
                  if (!approved && modal && phase !== 'save') decision(true)
                  else confirm()
                }}
                aria-pressed={introduction || approved || phase === 'save'}
              >
                {ok}
              </button>
            </div>
          </div>
        )}
      </section>
    ),
  }
}
