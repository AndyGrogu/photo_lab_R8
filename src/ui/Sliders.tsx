import type { Studio } from '../studio/Studio'
import { focusLabel, macroLabel } from '../camera'
import { useLocale, metres } from './shared'

export function Range({
  value,
  min,
  max,
  onChange,
  label,
  step = 1,
}: {
  value: number
  min: number
  max: number
  step?: number
  label: string
  onChange: (v: number) => void
}) {
  return (
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      step={step}
      aria-label={label}
      onPointerUp={(e) => e.currentTarget.blur()}
      onChange={(e) => onChange(+e.target.value)}
      style={{ '--pct': ((value - min) / (max - min)) * 100 + '%' } as React.CSSProperties}
    />
  )
}

export function PrimeReadout({ studio }: { studio: Studio }) {
  const { t, lang } = useLocale()
  const { settings } = studio.frame
  const d = settings.focusDistanceM
  return (
    <div className="prime-readout">
      <strong>{t('85 mm 定焦', '85 mm prime')}</strong>
      {d < 1 ? (
        <span>{macroLabel(settings, lang)}</span>
      ) : (
        <span>
          {t('对焦', 'Focus')} {metres(d)}
        </span>
      )}
    </div>
  )
}

export function ManualFocus({ studio: s, fine }: { studio: Studio; fine?: () => void }) {
  const { t } = useLocale()
  const a = s.frame.settings
  const macro = a.lens === 'rf85' && a.focusDistanceM < 1
  const distance = focusLabel(a)
  const move = (towards: number) => {
    // The buttons make small, reversible adjustments on the logarithmic ring.
    s.set({
      focusDistanceM: macro
        ? a.focusDistanceM + 0.0001 * towards
        : a.focusDistanceM * Math.pow(1.002, towards),
    })
  }
  return (
    <div className="focus-range">
      {fine ? (
        <button className="plain mono" onClick={fine}>
          MF · {distance}
        </button>
      ) : (
        <span className="plain mono">MF · {distance}</span>
      )}
      <button
        className="focus-step"
        title={t('对焦环 · 向近处微调', 'Focus ring · fine step nearer')}
        onClick={() => move(-1)}
      >
        {t('近', 'Near')}
      </button>
      <Range
        min={0}
        max={1}
        step={a.lens === 'rf85' ? 0.00001 : 0.0001}
        value={Math.log(a.focusDistanceM / a.minFocusM) / Math.log(1000 / a.minFocusM)}
        label={t('对焦距离', 'Focus distance')}
        onChange={(v) =>
          s.set({
            focusDistanceM: +(a.minFocusM * (1000 / a.minFocusM) ** v).toFixed(
              a.lens === 'rf85' ? 4 : 3,
            ),
          })
        }
      />
      <button
        className="focus-step"
        title={t('对焦环 · 向远处微调', 'Focus ring · fine step farther')}
        onClick={() => move(1)}
      >
        {t('远', 'Far')}
      </button>
    </div>
  )
}
