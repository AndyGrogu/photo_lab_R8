import { useState } from 'react'
import type { Studio } from '../../studio/Studio'
import { aebOffsets, cameraLabel, evLabel, updateCamera } from '../../camera'
import type { BodyKey } from '../../camera/controls'
import { sceneThumb, useLocale } from '../shared'
import { delta, wrap } from '../quick/Layout'
import type { Profile, ViewOptions } from '../view'

export function useExposureEditor(s: Studio, exit: () => void) {
  const { t, lang } = useLocale()
  const [ev, adjust] = useState({ compensation: 0, aeb: 0 })
  function start() {
    adjust({ compensation: s.state.compensation, aeb: s.state.aeb })
  }
  function step(field: 'aeb' | 'compensation', n: number) {
    const list = s.options[field]
    if (!list) return
    const v = list[Math.min(list.length - 1, Math.max(0, list.indexOf(ev[field]) + n))]
    adjust({ ...ev, [field]: v })
  }
  function input(key: BodyKey, d = 1) {
    if (key === 'menu') exit()
    else if (key === 'set' || key === 'q') {
      s.set(ev)
      if (s.state.aeb) s.operate('aebMenu')
      exit()
    } else if (key === 'main') step('aeb', d)
    else if (key === 'right' || key === 'left' || key === 'quick')
      step('compensation', delta(key, d))
  }
  const render = () => (
    <div className="menu-special menu-exposure">
      <h3>{t('曝光补偿/AEB', 'Expo.comp./AEB')}</h3>
      <div className="aeb-line">
        {Array.from({ length: 7 }, (_, i) => (
          <b key={i}>
            {i - 3 > 0 ? '+' : ''}
            {i - 3}
          </b>
        ))}
        {aebOffsets(updateCamera(s.state, ev)).map((v, i) => (
          <i
            key={i}
            style={{ left: 50 + Math.max(-3, Math.min(3, ev.compensation + v)) * 15 + '%' }}
          />
        ))}
      </div>
      <div className="menu-adjust">
        <button onClick={() => step('aeb', -1)}>−</button>
        <span>
          {t('主拨盘', 'Main dial')}　AEB　{cameraLabel('aeb', ev.aeb, lang, s.state)}
        </span>
        <button onClick={() => step('aeb', 1)}>＋</button>
      </div>
      <div className="menu-adjust">
        <button onClick={() => step('compensation', -1)}>◀</button>
        <span>
          {t('左右键　曝光补偿', 'Left/right　Exp. comp.')}　{evLabel(ev.compensation)}
        </span>
        <button onClick={() => step('compensation', 1)}>▶</button>
      </div>
      <div className="menu-accept">
        <button onClick={() => input('set')}>{t('确定', 'OK')}</button>
        <button onClick={exit}>{t('取消', 'Cancel')}</button>
      </div>
    </div>
  )
  return { start, input, render }
}

const flags = ['basic', 'detailed', 'touch', 'histogram', 'level'] as const
export function useProfileEditor(
  s: Studio,
  view: ViewOptions,
  setView: (patch: Partial<ViewOptions>) => void,
  exit: () => void,
) {
  const { t } = useLocale()
  const [draft, change] = useState(view.profiles)
  const [position, select] = useState(0)
  const [editing, edit] = useState<number | null>(null)
  const [backup, keep] = useState<Profile>(draft[0]!)
  const count = s.movie && editing === null ? 4 : 5
  const index = editing ?? Math.min(count - 1, position)
  const profile = draft[index]!
  const labels = [
    t('基本拍摄信息', 'Basic shooting info'),
    t('详细拍摄信息', 'Detailed shooting info'),
    t('触摸操作', 'Touch controls'),
    t('柱状图', 'Histogram'),
    t('电子水准仪', 'Electronic level'),
  ]
  const icons = ['▭', '▥', '☝', '▂▅▃', '─◯─']
  function start() {
    change(view.profiles)
    select(0)
    edit(null)
  }
  function done(save: boolean) {
    if (editing !== null) {
      if (!save) change(draft.map((p, i) => (i === editing ? backup : p)))
      select(editing)
      edit(null)
      return
    }
    if (save)
      setView({
        profiles: draft,
        info: draft[view.info - 1]!.enabled ? view.info : 1 + draft.findIndex((p) => p.enabled),
      })
    exit()
  }
  function toggle(i: number) {
    select(i)
    if (editing !== null) {
      const key = flags[i]!
      change(draft.map((p, j) => (j === editing ? { ...p, [key]: !p[key] } : p)))
    } else if (!draft[i]!.enabled || draft.slice(0, count).filter((p) => p.enabled).length > 1) {
      change(draft.map((p, j) => (j === i ? { ...p, enabled: !p.enabled } : p)))
    }
  }
  function input(key: BodyKey, d = 1) {
    if (key === 'menu') done(false)
    else if (key === 'info' && editing === null && position < 4) {
      keep(profile)
      edit(index)
      select(0)
    } else if (key === 'set' || key === 'q') {
      if (position >= count) done(position === count)
      else toggle(position)
    } else if (['main', 'quick', 'up', 'down', 'left', 'right'].includes(key))
      select(wrap(position + delta(key, d), count + 2))
  }
  const render = () => (
    <div className="menu-special menu-profiles">
      <h3>
        {editing === null
          ? t('屏幕信息设置', 'Screen info. settings')
          : t('编辑屏幕', 'Edit screen ') + (editing + 1)}
      </h3>
      <div className="info-sample" style={{ backgroundImage: `url('${sceneThumb(s.scene.id)}')` }}>
        {index === 4 ? (
          <div className="black-sample">
            {s.mode}　ISO AUTO
            <br />
            −3··2··1··0··1··2··3+
            <br />
            AWB　AF　JPEG
          </div>
        ) : (
          <>
            {profile.basic && (
              <>
                <span>M</span>
                <b>1/125　F5.6　　 ISO 100</b>
              </>
            )}
            {profile.touch && <strong>Q</strong>}
            {profile.detailed && (
              <i>
                AF
                <br />●<br />L<br />▢
              </i>
            )}
            {profile.histogram && <em>▁▂▄▆▅▃▂</em>}
            {profile.level && <u>━━ ◯ ━━</u>}
          </>
        )}
      </div>
      <div className="profile-options">
        {draft.slice(0, count).map((p, i) => {
          const checked = editing === null ? p.enabled : profile[flags[i]!]
          return (
            <button
              key={i}
              aria-pressed={position === i}
              onClick={() => toggle(i)}
              title={editing === null ? String(i + 1) : labels[i]}
            >
              <i>{checked ? '✓' : ''}</i>
              {editing === null ? i + 1 : icons[i]}
            </button>
          )
        })}
      </div>
      {editing === null ? (
        <button className="edit-screen" disabled={position >= 4} onClick={() => input('info')}>
          INFO　{t('编辑屏幕', 'Edit screen')}
        </button>
      ) : (
        <span className="edit-screen">{labels[position]}</span>
      )}
      <div className="menu-accept">
        <button aria-pressed={position === count} onClick={() => done(true)}>
          {t('确定', 'OK')}
        </button>
        <button aria-pressed={position === count + 1} onClick={() => done(false)}>
          {t('取消', 'Cancel')}
        </button>
      </div>
    </div>
  )
  return { start, input, render }
}
