import type { Studio } from '../../studio/Studio'
import { exposureDisplay } from '../../studio/frame'

export function ExposureScale({ studio: s }: { studio: Studio }) {
  const { step, stops } = exposureDisplay(s.frame)
  const position = (ev: number) => Math.max(0, Math.min(100, ((ev + 3) * 100) / 6)) + '%'
  return (
    <span className="scale">
      <span className="meter-labels mono">
        {['−3', '2', '1', '0', '1', '2', '+3'].map((k, i) => (
          <b key={i}>{k}</b>
        ))}
      </span>
      <span className="ticks">
        {Array.from({ length: 6 * step + 1 }, (_, i) => (
          <i className={i % step === 0 ? 'major' : ''} key={i} />
        ))}
      </span>
      {s.brackets.map((ev, i) => (
        <span
          className={'needle ' + (i === s.bracketIndex ? '' : 'bracket')}
          key={i}
          style={{ left: position(stops + ev - s.frame.bracketEV) }}
        />
      ))}
    </span>
  )
}
