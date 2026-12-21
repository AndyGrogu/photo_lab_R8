import { useState } from 'react'
import { ChevronDown, ChevronUp, Undo2 } from 'lucide-react'
import type { BodyKey } from '../../camera/controls'
import { cameraLabel } from '../../camera'
import type { Studio } from '../../studio/Studio'
import type { MenuItem } from '../body/menuMap'
import { useLocale } from '../shared'
import {
  isoInput,
  isoTitle,
  isoValue,
  saveIso,
  selectIsoCell,
  speedColumns,
  startIso,
  thresholdLabel,
  type IsoDraft,
  type IsoEditor,
  type RangeDraft,
  type ThresholdDraft,
} from './isoDraft'
import './iso-menu.css'

type Change = (next: ReturnType<typeof isoInput>) => void

function Bounds({ draft: d, change }: { draft: RangeDraft; change: Change }) {
  const { lang, t } = useLocale()
  const field = (key: 'min' | 'max') => {
    const title = key === 'min' ? t('最小', 'Minimum') : t('最大', 'Maximum')
    const selected = d.cursor === key
    const editing = selected && d.editing !== null
    const value = editing ? d.editing! : d[key]
    const movie = d.id === 'movieRange'
    const number = movie
      ? isoValue(value, true, lang)
      : cameraLabel(key === 'min' ? 'manualIsoMin' : 'manualIsoMax', value, lang)
    const arrow = (up: boolean) => (
      <button
        aria-label={title + (up ? ' +' : ' −')}
        className="iso-bump"
        disabled={value === (up ? d.limits[key].at(-1) : d.limits[key][0])}
        onClick={() => change(isoInput(d, up ? 'up' : 'down'))}
      >
        {up ? <ChevronUp /> : <ChevronDown />}
      </button>
    )
    return (
      <div className="iso-endpoint">
        <span>{title}</span>
        {editing && arrow(true)}
        <button
          className={'iso-number' + (editing ? ' editing' : '')}
          data-iso-box={key}
          aria-label={title + ' ' + number}
          aria-pressed={selected}
          onClick={() => change(selectIsoCell(d, key))}
        >
          {number}
        </button>
        {editing && arrow(false)}
      </div>
    )
  }
  return (
    <>
      <div className="iso-bounds">
        {field('min')}
        <i>–</i>
        {field('max')}
      </div>
      <div className="iso-confirm">
        <button
          data-iso-confirm="ok"
          aria-pressed={d.cursor === 'ok'}
          disabled={d.editing !== null}
          onClick={() => change('apply')}
        >
          {t('确定', 'OK')}
        </button>
        <button
          data-iso-confirm="cancel"
          aria-pressed={d.cursor === 'cancel'}
          onClick={() => change('cancel')}
        >
          {t('取消', 'Cancel')}
        </button>
      </div>
    </>
  )
}

function Threshold({ draft: d, change }: { draft: ThresholdDraft; change: Change }) {
  const { lang, t } = useLocale()
  const auto = t('自动', 'Auto'),
    manual = t('手动', 'Manual')
  const value = d.auto ? cameraLabel('minShutterBias', d.bias, lang) : thresholdLabel(d.seconds)
  return (
    <>
      <div className="iso-summary">
        {d.auto ? auto : manual} ({value})
      </div>
      <div className="iso-modes">
        <button
          data-iso-mode="auto"
          aria-pressed={d.auto}
          onClick={() => change({ ...d, auto: true })}
        >
          {auto}
        </button>
        <button
          data-iso-mode="manual"
          aria-pressed={!d.auto}
          onClick={() => change({ ...d, auto: false })}
        >
          {manual}
        </button>
      </div>
      {d.auto ? (
        <div className="iso-scale">
          <span>{t('更慢', 'Slower')}</span>
          <div>
            {d.biases.map((n) => (
              <button
                key={n}
                aria-label={cameraLabel('minShutterBias', n, lang)}
                data-iso-bias={n}
                aria-pressed={n === d.bias}
                onClick={() => change({ ...d, bias: n })}
              >
                {n > 0 ? '+' + n : n}
                <i />
              </button>
            ))}
          </div>
          <span>{t('更快', 'Faster')}</span>
        </div>
      ) : (
        <div className="iso-thresholds">
          {d.speeds.map((v) => (
            <button
              key={v}
              data-iso-shutter={thresholdLabel(v)}
              aria-pressed={d.seconds === v}
              onClick={() => change({ ...d, seconds: v })}
            >
              {thresholdLabel(v)}
            </button>
          ))}
        </div>
      )}
    </>
  )
}

function IsoScreen({
  draft: d,
  change,
  input,
  help,
}: {
  draft: IsoDraft
  change: Change
  input: (key: BodyKey, d?: number) => void
  help: boolean
}) {
  const { lang, t } = useLocale()
  const speed = d.kind === 'speed'
  return (
    <div className="iso-menu" data-iso-panel={d.id}>
      <header className="menu-heading">{isoTitle(d.id, lang)}</header>
      {d.kind === 'range' ? (
        <Bounds draft={d} change={change} />
      ) : d.kind === 'threshold' ? (
        <Threshold draft={d} change={change} />
      ) : (
        <>
          <div className="iso-summary">{isoValue(d.value, d.id === 'movieSpeed', lang)}</div>
          <div
            className="iso-choices"
            style={{ gridTemplateColumns: 'repeat(' + speedColumns + ',1fr)' }}
          >
            {d.values.map((n) => {
              const number = isoValue(n, d.id === 'movieSpeed', lang)
              return (
                <button
                  key={n}
                  data-iso-speed={n}
                  aria-pressed={n === d.value}
                  className={number.length > 6 ? 'extended' : ''}
                  onClick={() => change({ ...d, value: n })}
                >
                  {number}
                </button>
              )
            })}
          </div>
        </>
      )}
      <footer className="iso-actions">
        <button onClick={() => input('info')}>
          <b>INFO</b> {speed ? t('自动', 'Auto') : t('帮助', 'Help')}
        </button>
        {d.kind !== 'range' || d.editing !== null ? (
          <button data-iso-set="" onClick={() => input('set')}>
            <b>SET</b> OK
          </button>
        ) : (
          <button onClick={() => input('menu')}>
            <b>MENU</b>
            <Undo2 />
          </button>
        )}
      </footer>
      {help && (
        <button className="menu-notice" onClick={() => input('info')}>
          <span>
            {d.id === 'minShutter'
              ? t(
                  '自动以焦距的倒数为起点，每格相差一级。手动锁定目标值。到达自动 ISO 上限后，实际快门可能更慢。',
                  'Auto starts near 1/focal length. Each mark is one stop. Manual sets a fixed target. The shutter may slow below it at the Auto ISO ceiling.',
                )
              : d.id === 'autoRange'
                ? t(
                    '自动 ISO 在这里的上下限之间取值。每格一级，自动曝光仍可使用中间的 1/3 级。',
                    'Auto ISO stays between these limits. Set them in whole stops. The camera can still select intermediate third stops.',
                  )
                : d.id === 'movieRange'
                  ? t(
                      '短片 M 模式的手动感光度范围。4K 50 或 59.94p 最高实际使用 H(51200)。数字变焦和拍摄创意滤镜禁用扩展值。',
                      'Manual movie ISO in M. At 4K 50 or 59.94p, the effective limit is H(51200). Digital zoom and movie filters disable expansion.',
                    )
                  : t(
                      '设定手动 ISO 的范围。选择 L 可以降到 ISO 50，选择 H 可以升到 ISO 204800。自动 ISO 有自己的范围。',
                      'Set the manual ISO range. L reaches ISO 50, H reaches ISO 204800. Auto ISO has separate limits.',
                    )}
          </span>
          <b>Q/SET</b>
        </button>
      )}
    </div>
  )
}

export function useIsoEditor(s: Studio, exit: () => void, target?: MenuItem) {
  const { t } = useLocale()
  const [draft, setDraft] = useState<IsoDraft | null>(null)
  const [help, explain] = useState(false)
  function change(next: ReturnType<typeof isoInput>) {
    if (typeof next !== 'string') {
      setDraft(next)
      return
    }
    if (next === 'apply') saveIso(s, draft!)
    setDraft(null)
    exit()
  }
  function input(key: BodyKey, d = 1) {
    if (help) {
      explain(false)
      return
    }
    if (key === 'info' && draft!.kind !== 'speed') {
      explain(true)
      return
    }
    change(isoInput(draft!, key, d))
  }
  const render = () =>
    draft && <IsoScreen draft={draft} change={change} input={input} help={help} />
  const editor = (id: IsoEditor) => ({
    input,
    render,
    start: () => {
      setDraft(startIso(s, id, target))
      explain(false)
    },
  })
  const editors = {
    iso: editor('iso'),
    movieSpeed: editor('movieSpeed'),
    isoRange: editor('isoRange'),
    autoRange: editor('autoRange'),
    movieRange: editor('movieRange'),
    minShutter: editor('minShutter'),
  }
  const hint = help
    ? t('按 INFO 或 Q/SET 返回。', 'Press INFO or Q/SET to return.')
    : draft?.kind === 'threshold'
      ? t(
          '速控转盘选自动或手动，主拨盘调数值，Q/SET 保存。',
          'Quick Control selects Auto or Manual. Turn Main to adjust. Q/SET saves.',
        )
      : draft?.kind === 'range'
        ? draft.editing === null
          ? t(
              '选最小或最大，按 Q/SET 进入。调好两端后选确定。',
              'Select Minimum or Maximum and press Q/SET. Select OK to save both limits.',
            )
          : t(
              '转动拨盘调数值，Q/SET 接受这一端。最后选确定。',
              'Turn a dial to adjust, then press Q/SET. Select OK to save both limits.',
            )
        : t(
            '转动拨盘选 ISO，INFO 选自动，Q/SET 保存。',
            'Turn a dial to select ISO. INFO selects Auto. Q/SET saves.',
          )
  return { editors, hint }
}
