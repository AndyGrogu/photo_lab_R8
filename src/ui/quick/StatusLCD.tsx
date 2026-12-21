import { Undo2, TrendingUp, Camera } from 'lucide-react'
import { isBasic, apertureLabel, shutterLabel, isoLabel, evLabel } from '../../camera'
import type { Studio } from '../../studio/Studio'
import { useLocale } from '../shared'
import { lcdRows, quickEntry, type Field } from './items'
import { Glyph } from './Glyph'

export function StatusLCD({
  studio: s,
  current,
  choose,
  leave,
  customize,
}: {
  studio: Studio
  current?: Field
  choose?: (id: Field) => void
  leave?: () => void
  customize?: () => void
}) {
  const { lang, t } = useLocale()
  const a = s.frame.settings
  const cell = (id: Field) => {
    const entry = quickEntry(s, id, lang)
    const enabled = entry.options.length > 0
    const hint = entry.name + ' · ' + entry.text
    return (
      <button
        key={id}
        data-q={id}
        onClick={() => choose?.(id)}
        className={!enabled ? 'fixed' : ''}
        aria-pressed={id === current}
        title={hint}
        aria-label={hint}
      >
        {id === 'shutterSeconds' ? (
          shutterLabel(a.shutterSeconds)
        ) : id === 'aperture' ? (
          apertureLabel(a.aperture)
        ) : id === 'iso' ? (
          <>
            <small>ISO</small>
            {a.autoIso ? 'AUTO' : isoLabel(a.iso)}
          </>
        ) : id === 'compensation' ? (
          <>
            <span className="lcd-meter">
              −3··2··1··0··1··2··3+
              <i style={{ left: 50 + Math.max(-3, Math.min(3, a.compensation)) * 14.9 + '%' }} />
            </span>
            <small>{evLabel(a.compensation)}</small>
          </>
        ) : id === 'wbAB' ? (
          <>WB ±　{a.wbAB || a.wbGM ? a.wbAB + ',' + a.wbGM : '▧'}</>
        ) : id === 'alo' ? (
          <>◩ {['OFF', '▂', '▅', '▇'][['off', 'low', 'standard', 'high'].indexOf(a.alo)]}</>
        ) : (
          <Glyph id={id} value={entry.value} text={entry.text} />
        )}
      </button>
    )
  }
  return (
    <section className="r8-status" aria-label={t('拍摄设置信息屏幕', 'Shooting settings screen')}>
      <div>
        <b>{s.mode}</b>
        {lcdRows[0]!.map(cell)}
      </div>
      <div>
        {cell('compensation')}
        <button disabled>⚡ ±0</button>
      </div>
      <div>
        {lcdRows[2]!.map(cell)}
        <button disabled title={t('通信功能 · 离线模拟', 'Communication unavailable offline')}>
          <TrendingUp />
        </button>
        <button
          onClick={customize}
          disabled={isBasic(s.state)}
          title={t('自定义按钮', 'Customize buttons')}
        >
          <Camera />☷
        </button>
      </div>
      <div>{lcdRows[3]!.map(cell)}</div>
      <footer>
        {current ? (
          <>
            <button onClick={leave} aria-label={t('退出速控', 'Leave Quick Control')}>
              <Undo2 />
            </button>
            <span>
              {quickEntry(s, current, lang).name}　{quickEntry(s, current, lang).text}
            </span>
          </>
        ) : (
          <>
            <button onClick={() => choose?.('compensation')}>Q</button>
            <span>
              {s.state.focalLengthMm} mm　 {s.dimensions.width} × {s.dimensions.height}　{' '}
              {s.fine ? 'FINE' : 'NORM'}
            </span>
          </>
        )}
      </footer>
    </section>
  )
}
