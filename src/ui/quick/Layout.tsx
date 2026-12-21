import { useState, type ReactNode } from 'react'
import { Check, Undo2 } from 'lucide-react'
import type { BodyKey } from '../../camera/controls'
import type { Studio } from '../../studio/Studio'
import { useLocale } from '../shared'
import { Glyph } from './Glyph'
import { movieExtras, movieLayout, photoExtras, photoLayout, quickEntry, type Field } from './items'

export const wrap = (n: number, length: number) => ((n % length) + length) % length
export const delta = (key: BodyKey, d: number) =>
  key === 'up' || key === 'left' ? -1 : key === 'down' || key === 'right' ? 1 : d
export function Sides({
  buttons,
  back,
  split = 6,
}: {
  buttons: ReactNode[]
  back: () => void
  split?: number
}) {
  const { t } = useLocale()
  return (
    <>
      <div className="qc-col">{buttons.slice(0, split)}</div>
      <div className="qc-col qc-right">
        <button onClick={back} className="qc-return" aria-label={t('返回', 'Return')}>
          <Undo2 />
        </button>
        {buttons.slice(split)}
      </div>
    </>
  )
}

export function useLayouts(movie: boolean, training: boolean) {
  const name = movie ? 'movies' : 'photos'
  const preset = movie ? movieLayout : photoLayout
  const all = [...preset, ...(movie ? movieExtras : photoExtras)]
  const [saved, save] = useState(() => {
    const read = (key: string, choices: Field[], extras: Field[]) => {
      const raw = localStorage.getItem('r8.layout.' + key)
      if (raw === null) return choices
      const available = choices.concat(extras)
      return [
        ...new Set(raw.split(',').filter((id): id is Field => available.includes(id as Field))),
      ].slice(0, 11)
    }
    return {
      photos: read('photos', photoLayout, photoExtras),
      movies: read('movies', movieLayout, movieExtras),
    }
  })
  const [practice, replace] = useState<{ photos: Field[]; movies: Field[] }>({
    photos: photoLayout,
    movies: movieLayout,
  })
  function resetPractice() {
    replace({ photos: photoLayout, movies: movieLayout })
  }
  function commit(list: Field[]) {
    if (training) {
      replace({ ...practice, [name]: list })
      return
    }
    save({ ...saved, [name]: list })
    localStorage.setItem('r8.layout.' + name, list.join(','))
  }
  return { fields: training ? practice[name] : saved[name], all, commit, preset, resetPractice }
}

export function useLayoutEditor(
  s: Studio,
  layout: ReturnType<typeof useLayouts>,
  finish: () => void,
) {
  const { lang, t } = useLocale()
  const [stage, setStage] = useState<'pick' | 'sort' | 'save'>('pick')
  const [cursor, select] = useState(0)
  const [draft, change] = useState<Field[]>([])
  const [from, grab] = useState<number | null>(null)
  const { fields, all, commit } = layout
  function start() {
    change(fields)
    select(0)
    setStage('pick')
    grab(null)
  }
  const keys = stage === 'pick' ? all : draft
  const chosen = keys[cursor]
  function edit(i: number) {
    select(i)
    const id = all[i]!
    if (draft.includes(id)) change(draft.filter((field) => field !== id))
    else if (draft.length < 11) change([...draft, id])
  }
  function place(i: number) {
    if (from === null) {
      grab(i)
      select(i)
      return
    }
    const next = [...draft]
    const moved = next.splice(from, 1)[0]!
    next.splice(i, 0, moved)
    change(next)
    grab(null)
    select(i)
  }
  function exit(i: number) {
    if (i === 2) {
      setStage('pick')
      select(0)
      return
    }
    if (i === 0) commit(draft)
    finish()
  }
  function input(key: BodyKey, d = 1) {
    if (key === 'menu') {
      if (stage === 'save') {
        exit(2)
        return
      }
      setStage(stage === 'sort' ? 'pick' : 'save')
      select(0)
      grab(null)
    } else if (key === 'info' && stage === 'pick' && draft.length) {
      setStage('sort')
      select(Math.max(0, draft.indexOf(chosen!)))
    } else if (key === 'set' || key === 'q') {
      if (stage === 'pick') edit(cursor)
      if (stage === 'sort') place(cursor)
      if (stage === 'save') exit(cursor)
    } else if (['main', 'quick', 'up', 'down', 'left', 'right'].includes(key)) {
      const step = stage === 'pick' && (key === 'up' || key === 'down') ? 5 : 1
      select(wrap(cursor + step * delta(key, d), stage === 'save' ? 3 : keys.length))
    }
  }
  const confirm = [
    t('保存后退出', 'Save and exit'),
    t('不保存并退出', 'Exit without saving'),
    t('取消', 'Cancel'),
  ]
  const render = () => (
    <section className="r8-q qc-custom">
      {stage === 'save' ? (
        <div className="qc-confirm">
          <h3>{t('应用设置？', 'Apply settings?')}</h3>
          {confirm.map((v, i) => (
            <button key={v} aria-pressed={i === cursor} onClick={() => exit(i)}>
              {v}
            </button>
          ))}
        </div>
      ) : stage === 'pick' ? (
        <>
          <h3>{t('自定义速控', 'Customize Quick Controls')}</h3>
          <div className="qc-selected-name">
            <span>{quickEntry(s, chosen!, lang).name}</span> {draft.length} / 11
          </div>
          <div className="qc-all">
            {keys.map((id, i) => {
              const { name, value, text } = quickEntry(s, id, lang)
              const on = draft.includes(id)
              return (
                <button
                  key={id}
                  title={name}
                  aria-label={name}
                  aria-pressed={cursor === i}
                  className={!on && draft.length === 11 ? 'unavailable' : ''}
                  onClick={() => edit(i)}
                >
                  <Glyph id={id} value={value} text={text} />
                  {on && <Check className="qc-check" />}
                </button>
              )
            })}
          </div>
          <footer>
            <button disabled={!draft.length} onClick={() => input('info')}>
              <b>INFO</b>
              {t('重新排列', 'Rearrange')}
            </button>
            <button onClick={() => input('menu')}>
              <b>MENU</b>
              {t('退出', 'Exit')}
            </button>
          </footer>
        </>
      ) : (
        <>
          <Sides
            back={() => input('menu')}
            buttons={draft.map((id, i) => {
              const { name, value, text } = quickEntry(s, id, lang)
              return (
                <button
                  key={id}
                  title={name}
                  aria-pressed={i === cursor}
                  className={from === i ? 'picked-up' : ''}
                  onClick={() => place(i)}
                >
                  <Glyph id={id} value={value} text={text} />
                </button>
              )
            })}
          />
          <div className="qc-move-tip">
            {from === null
              ? t('选中项目，按 Q/SET', 'Select an item, then press Q/SET')
              : t(
                  '转动速控转盘选位置，按 Q/SET 放下',
                  'Turn Quick Control to move. Press Q/SET to drop.',
                )}
          </div>
        </>
      )}
    </section>
  )
  return { start, input, render }
}
