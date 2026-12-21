import { useState } from 'react'
import { ArrowLeft, BookOpen, Camera, Check, ChevronRight, Search } from 'lucide-react'
import { lensForFocalLength, LENSES } from '../camera'
import { SCENES } from '../world/catalog'
import { isPortrait } from '../portrait/catalog'
import type { SceneId, SceneInfo } from '../world/types'
import { lessons } from '../courses'
import type { Lesson } from '../courses/types'
import type { Progress } from '../courses/progress'
import { Modal, useLocale, metres, sceneThumb } from './shared'

const conditions = {
  all: () => true,
  direct: (s: SceneInfo) => isPortrait(s.id),
  motion: (s: SceneInfo) => s.speed !== 0,
  long: (s: SceneInfo) => s.focalLengthMm >= 100,
  close: (s: SceneInfo) => s.subjectDistanceM <= 1,
  night: (s: SceneInfo) => s.ev100 <= 7,
  lights: (s: SceneInfo) => !!s.lighting,
}
type Condition = keyof typeof conditions
const list = Object.values(SCENES)
const byScene = new Map(list.map((s) => [s.id, lessons.filter((l) => l.scene === s.id)]))

export default function SceneBrowser({
  current,
  choose,
  close,
  practice,
  progress,
}: {
  current: SceneId
  choose: (id: SceneId) => void
  close: () => void
  practice: (lesson: Lesson) => void
  progress: Progress
}) {
  const { t, lang } = useLocale()
  const [filter, setFilter] = useState<'all' | SceneInfo['theme']>('all')
  const [term, setTerm] = useState('')
  const [condition, focus] = useState<Condition>('all')
  const [selected, select] = useState<SceneInfo>()
  const groups = {
    all: t('全部', 'All'),
    landscape: t('风光', 'Landscapes'),
    nature: t('自然', 'Nature'),
    people: t('人物', 'People'),
    still: t('静物', 'Still life'),
    action: t('运动', 'Action'),
    lab: t('实验室', 'Labs'),
  }
  const names = {
    all: t('不限条件', 'Any conditions'),
    direct: t('人像专题 · 可引导', 'Directed portraits'),
    motion: t('动态主体', 'Moving subject'),
    long: t('长焦 · 100–400 mm', 'Tele · 100–400 mm'),
    close: t('近摄 · 1 米以内', 'Close-up · ≤1 m'),
    night: t('暗光 · EV ≤ 7', 'Low light · EV ≤7'),
    lights: t('可调布光', 'Studio lighting'),
  }
  const query = term.trim().toLowerCase()
  const filtered = list.filter(
    (s) =>
      (filter === 'all' || s.theme === filter) &&
      conditions[condition](s) &&
      (!query ||
        [
          ...Object.values(s.name),
          ...Object.values(s.subject),
          s.id,
          s.focalLengthMm + 'mm',
          LENSES[lensForFocalLength(s.focalLengthMm)].name,
          ...byScene.get(s.id)!.map((l) => l.id),
        ]
          .join(' ')
          .toLowerCase()
          .includes(query)),
  )
  return (
    <Modal
      title={selected ? selected.name[lang] : t('选择拍摄场景', 'Choose a scene')}
      close={close}
      className="wide scenes-dialog"
      subtitle={
        selected
          ? t(
              '选一课按步骤实拍，或直接进入场景自由取景。',
              'Choose a guided exercise, or explore the scene on your own.',
            )
          : t(
              '点照片进入自由拍摄，点左上角书本查看该场景的课程。',
              'Choose a photo for free practice or its book icon for guided lessons.',
            )
      }
    >
      <div hidden={!!selected} className="scene-index">
        <div className="filter-row">
          <div className="pills">
            {(Object.keys(groups) as (keyof typeof groups)[]).map((key) => (
              <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
                {groups[key]}
              </button>
            ))}
          </div>
          <select
            value={condition}
            aria-label={t('拍摄条件', 'Shooting conditions')}
            onChange={(e) => focus(e.target.value as Condition)}
          >
            {(Object.keys(conditions) as Condition[]).map((key) => (
              <option key={key} value={key}>
                {names[key]}
              </option>
            ))}
          </select>
          <label className="search">
            <Search size={16} />
            <input
              type="search"
              aria-label={t('搜索场景', 'Search scenes')}
              placeholder={t('场景、镜头、课号', 'Scene, lens, lesson')}
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            />
            <small className="mono">
              {filtered.length}/{list.length}
            </small>
          </label>
        </div>
        <div className="scene-grid scroll" key={filter + condition + query}>
          {filtered.map((s) => {
            const count = byScene.get(s.id)!.length
            return (
              <div className="scene-option" key={s.id}>
                <button
                  className="scene-card"
                  aria-pressed={current === s.id}
                  onClick={() => choose(s.id)}
                >
                  <img loading="lazy" alt="" src={sceneThumb(s.id)} />
                  {current === s.id && (
                    <span className="check-badge">
                      <Check size={16} />
                    </span>
                  )}
                  <div>
                    <strong>{s.name[lang]}</strong>
                    <small className="mono">EV {s.ev100}</small>
                  </div>
                  <p>
                    {s.focalLengthMm} mm · {s.kelvin} K · {s.subject[lang]}
                  </p>
                </button>
                {count > 0 && (
                  <button
                    className="scene-practice"
                    data-scene={s.id}
                    onClick={() => select(s)}
                    aria-label={s.name[lang] + t('的课程', ' lessons')}
                  >
                    <BookOpen size={14} />
                    {count}
                  </button>
                )}
              </div>
            )
          })}
          {!filtered.length && (
            <div className="scene-empty">
              <p>{t('没有匹配的场景', 'No matching scenes')}</p>
              <button
                className="subtle"
                onClick={() => {
                  setTerm('')
                  focus('all')
                  setFilter('all')
                }}
              >
                {t('清除筛选', 'Clear filters')}
              </button>
            </div>
          )}
        </div>
      </div>
      {selected && (
        <div className="scene-course-panel">
          <aside>
            <button className="text-button" onClick={() => select(undefined)}>
              <ArrowLeft size={15} />
              {t('返回场景库', 'Back to scenes')}
            </button>
            <img src={sceneThumb(selected.id)} alt={selected.name[lang]} />
            <strong>{selected.subject[lang]}</strong>
            <span>{LENSES[lensForFocalLength(selected.focalLengthMm)].name}</span>
            <span>
              {selected.focalLengthMm} mm　 {metres(selected.subjectDistanceM)}
            </span>
            <span>
              EV {selected.ev100}　{selected.kelvin} K
            </span>
            <button className="primary" onClick={() => choose(selected.id)}>
              <Camera size={16} />
              {t('自由拍摄', 'Free practice')}
            </button>
          </aside>
          <div className="scene-lessons scroll">
            {byScene.get(selected.id)!.map((l) => {
              const best = progress[l.id]?.best
              return (
                <button key={l.id} onClick={() => practice(l)}>
                  <div>
                    <small>
                      {t('第 ' + l.id + ' 课', 'Lesson ' + l.id)}
                      {best !== undefined && t(' · 最佳 ' + best, ' · Best ' + best)}
                    </small>
                    <b>{l.title[lang]}</b>
                    <span>{l.task[lang]}</span>
                  </div>
                  <ChevronRight size={19} />
                </button>
              )
            })}
          </div>
        </div>
      )}
    </Modal>
  )
}
