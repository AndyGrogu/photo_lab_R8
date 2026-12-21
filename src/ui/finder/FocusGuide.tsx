import type { Studio } from '../../studio/Studio'
import type { GuideState } from '../../camera/manualFocus'
import { useLocale } from '../shared'
import type { Lang } from '../../i18n'

const indications = {
  near: ['对焦环往近处转', 'Turn the focus ring towards near'],
  far: ['对焦环往远处转', 'Turn the focus ring towards infinity'],
  focused: ['三角重合，放大复查', 'Aligned. Magnify to check'],
  unknown: ['换到有反差的边缘', 'Choose a contrasty edge'],
}
export function guideText(d: GuideState, lang: Lang) {
  return indications[d][lang === 'zh' ? 0 : 1]!
}

export function FocusGuide({ studio: s }: { studio: Studio }) {
  const { lang } = useLocale()
  const mark = s.guide
  if (!mark) return null
  const { x, y } = s.frame.afPoint
  const { direction, angle } = mark
  const color = direction === 'focused' ? '#44ff54' : direction === 'unknown' ? '#b8b8b8' : 'white'
  const upper = 'M37.6 9 L42.4 9 L40 21 Z'
  const lower = 'M37.6 30 L42.4 30 L40 21 Z'
  return (
    <svg
      className="focus-guide"
      data-guide={direction}
      viewBox="0 0 80 80"
      style={{ left: x * 100 + '%', top: y * 100 + '%' }}
      role="img"
      aria-label={guideText(direction, lang)}
      fill={color}
    >
      <rect x="27" y="38" width="26" height="24" fill="none" stroke={color} strokeWidth="1.9" />
      {direction === 'unknown' ? (
        <g stroke={color} strokeWidth="2">
          {[-angle, 0, angle].map((r) => (
            <path key={r} transform={'rotate(' + r + ' 40 50)'} d="M40 11V18" />
          ))}
        </g>
      ) : direction === 'focused' ? (
        <path d={upper + ' ' + lower} />
      ) : (
        <>
          <path d={direction === 'far' ? lower : upper} />
          {[-angle, angle].map((r) => (
            <path
              key={r}
              transform={'rotate(' + r + ' 40 50)'}
              d={direction === 'far' ? upper : lower}
            />
          ))}
        </>
      )}
    </svg>
  )
}
