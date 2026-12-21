import { memo } from 'react'
import {
  Building2,
  Users,
  Flower2,
  MoonStar,
  Sunrise,
  Utensils,
  VolumeX,
  Goal,
  Bike,
  Blinds,
  Camera,
  CarFront,
  Cloud,
  Cuboid,
  Eye,
  Fish,
  Image,
  Lamp,
  Lightbulb,
  Mountain,
  Palette,
  PersonStanding,
  Scan,
  Sparkles,
  Sun,
  Timer,
  VenetianMask,
  Waves,
  Wind,
  Zap,
} from 'lucide-react'
import type { Field } from './items'

type SymbolProps = { id: Field; value: string; text: string; inOption?: boolean }
const styles: Record<string, string> = {
  auto: 'A',
  standard: 'S',
  portrait: 'P',
  landscape: 'L',
  fineDetail: 'FD',
  neutral: 'N',
  faithful: 'F',
  monochrome: 'M',
}
function Subject({ value }: { value: string }) {
  if (value === 'people')
    return (
      <svg viewBox="0 0 52 32" className="subject-icon">
        <circle cx="25" cy="7" r="5.5" />
        <path d="M3 18q0-4 4-3l7 5 5-6q2-2 8-1l10 2 6 8q2 4-3 5l-7-7-3-.5 1.5 9h-15l1-6-4 3z" />
      </svg>
    )
  if (value === 'animals')
    return (
      <svg viewBox="0 0 52 32" className="subject-icon">
        <path d="M32 2l-5 5-6-2-3 6-8 2q-3 1 0 6l9 3 1 8h20l-8-13 2-6z" />
        <circle cx="22" cy="12" r="1.4" fill="#121315" />
      </svg>
    )
  if (value === 'vehicles')
    return (
      <svg viewBox="0 0 52 32" className="subject-icon">
        <path
          d="M3 23v-6q0-3 11-4l8-7h12l9 8q6 0 6 5v5h-4a6 6 0 00-12 0H20a6 6 0 00-12 0zM19 13h9V8h-5zm12 0h8l-6-5h-2z"
          fillRule="evenodd"
        />
        <circle cx="14" cy="24" r="4.5" />
        <circle cx="39" cy="24" r="4.5" />
      </svg>
    )
  return <span className="subject-auto">{value === 'auto' ? 'AUTO' : 'OFF'}</span>
}

export function AFSelectGlyph() {
  return (
    <svg viewBox="0 0 32 23" className="wb-selection-key" fill="none" stroke="currentColor">
      <rect x="1" y="1" rx="1.5" width="30" height="21" strokeWidth="2" />
      <path strokeWidth="3" d="M5 11.5h4M12 11.5h8m3 0h4M14 6h4m-4 11h4" />
    </svg>
  )
}
function AF({ value }: { value: string }) {
  const dots = value === 'expand' || value === 'around'
  return (
    <svg viewBox="0 0 36 30" className="area-icon">
      {value === 'point' || value === 'spot' ? (
        <>
          <rect x="9" y="6" width="18" height="18" />
          {value === 'spot' && <rect x="15" y="12" width="6" height="6" />}
        </>
      ) : dots ? (
        [-1, 0, 1].flatMap((y) =>
          [-1, 0, 1].map(
            (x) =>
              (value === 'around' || !(x * y)) && (
                <rect key={x + ',' + y} x={16 + x * 8} y={13 + y * 8} width="4" height="4" />
              ),
          ),
        )
      ) : value.startsWith('zone') ? (
        <>
          <path d="M10 6H6v18h4M26 6h4v18h-4" />
          <text x="18" y="21">
            {value.slice(-1)}
          </text>
        </>
      ) : (
        <path d="M10 6H5v5M26 6h5v5M10 24H5v-5M26 24h5v-5" />
      )}
    </svg>
  )
}
function Meter({ value }: { value: string }) {
  return (
    <svg viewBox="0 0 38 28" className="meter-icon">
      <path d="M17 3.5H5q-1 0-1 1v19q0 1 1 1h12M21 3.5h12q1 0 1 1v19q0 1-1 1H21" />
      {(value === 'evaluative' || value === 'partial') && (
        <path d="M12 11q7-9 14 0M12 17q7 9 14 0" />
      )}
      {(value === 'evaluative' || value === 'spot') && (
        <circle cx="19" cy="14" r="4" fill="currentColor" stroke="none" />
      )}
    </svg>
  )
}

function Drive({ value }: { value: string }) {
  if (value.startsWith('timer'))
    return (
      <>
        <Timer />
        {value === 'timer2' ? 2 : value === 'timer10' ? 10 : 'C'}
      </>
    )
  return (
    <>
      <svg viewBox="0 0 38 28" className="meter-icon">
        {value !== 'single' && (
          <>
            <path d="M11 2h24v17" />
            <path d="M7 6h24v17" />
          </>
        )}
        <rect
          x={value === 'single' ? 4 : 3}
          y={value === 'single' ? 4 : 10}
          width={value === 'single' ? 30 : 24}
          height={value === 'single' ? 20 : 16}
        />
      </svg>
      {value === 'single' ? '' : value === 'low' ? 'L' : value === 'highPlus' ? 'H⁺' : 'H'}
    </>
  )
}
const signs: Record<string, typeof Sun> = {
  daylight: Sun,
  shade: Mountain,
  cloudy: Cloud,
  tungsten: Lightbulb,
  fluorescent: Lamp,
  flash: Zap,
  grainy: Blinds,
  soft: Wind,
  fisheye: Fish,
  oil: Palette,
  watercolor: Waves,
  toy: Cuboid,
  miniature: Mountain,
  hdrStandard: Image,
  hdrVivid: Sparkles,
  hdrBold: Sun,
  hdrEmbossed: Cuboid,
  dream: Sparkles,
  old: Camera,
  memory: Image,
  dramatic: VenetianMask,
  sports: Bike,
  portrait: PersonStanding,
  landscape: Mountain,
  closeup: Flower2,
  kids: PersonStanding,
  panning: CarFront,
  panorama: Scan,
  handheldNight: Building2,
  food: Utensils,
  silent: VolumeX,
  nightPortrait: MoonStar,
  hdrBacklight: Sunrise,
  group: Users,
}
function FilterLevel({ value, option }: { value: string; option: boolean }) {
  const level = 1 + Number(value)
  return (
    <svg viewBox="0 0 48 26" className="filter-level" fill="none" stroke="currentColor">
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={'M' + (i * 16 + 1) + ' 23 h14 v-' + (i * 6 + 9) + ' l-14 5 z'}
          fill={i <= level ? 'currentColor' : 'none'}
          strokeWidth="1.8"
        />
      ))}
      {option && <title>{['−', '0', '+'][level]}</title>}
    </svg>
  )
}
export const Glyph = memo(function Glyph({ id, value, text, inOption }: SymbolProps) {
  const Sign = signs[value]
  if (id === 'filterLevel' || id === 'movieFilterLevel')
    return <FilterLevel value={value} option={!!inOption} />
  if (id === 'toyTone' || id === 'foodTone') {
    if (inOption) return <span className="tone-label">{text}</span>
    return (
      <span className="tone-read">
        <i />
        <b>{id === 'foodTone' ? value : { warm: '+1', cool: '−1', standard: '0' }[value]}</b>
      </span>
    )
  }
  if (id === 'miniatureSpeed') return value + '×'
  if (id === 'scn' && value === 'portrait')
    return (
      <svg viewBox="0 0 36 36" className="mg-portrait" fill="currentColor">
        <path d="M13 3q9-5 17 6t-4 22l-4 2H8q0-4 5-6l-1-3q-5 1-6-1v-5H3l4-7q0-5 6-8z" />
        <path d="M10 11q0-7 4-6t5 6q3 6 8 6l-4 3-6-3-1 8-7-1v-6l-3-1z" fill="#171719" />
        <circle cx="12" cy="14" r="1.6" />
      </svg>
    )
  if (id === 'scn' && value === 'panning')
    return (
      <svg viewBox="0 0 40 34" fill="currentColor">
        <path d="M2 3h32M8 9h32M2 15h10M25 15h13" stroke="currentColor" />
        <path d="M3 28v-7q4 0 6-2l5-6h10l6 8h5l3 7z" />
        <circle cx="10" cy="28" r="5" stroke="#151619" />
        <circle cx="30" cy="28" r="5" stroke="#151619" />
      </svg>
    )
  if (id === 'scn' && value === 'panorama')
    return (
      <svg viewBox="0 0 34 30" stroke="currentColor" fill="none">
        <path d="M2 6q13 6 30 0v18q-17-5-30 0Z" />
      </svg>
    )
  if ((id === 'filter' || id === 'shootFilter') && value === 'grainy')
    return (
      <svg viewBox="0 0 30 31" fill="currentColor">
        <path d="M2 2h12v15h14v12H2Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
        {Array.from({ length: 45 }, (_, i) => (
          <rect
            key={i}
            x={i < 30 ? 3 + (i % 3) * 3.5 : 14 + (i % 5) * 2.4}
            y={i < 30 ? 3 + Math.floor(i / 3) * 2.5 : 19 + Math.floor((i - 30) / 5) * 3.2}
            width={i % 2 === 0 ? 2.85 : 1.5}
            height="2.1"
          />
        ))}
      </svg>
    )
  if (id === 'assist') return <Goal />
  if (id === 'subject') return <Subject value={value} />
  if (id === 'afArea')
    return (
      <>
        {!inOption && <small>AF</small>}
        <AF value={value} />
      </>
    )
  if (id === 'af')
    return (
      <span className="narrow">
        {{ oneShot: 'ONE SHOT', servo: 'SERVO', aiFocus: 'AI FOCUS', mf: 'MF' }[value]}
      </span>
    )
  if (id === 'metering') return <Meter value={value} />
  if (id === 'drive') return <Drive value={value} />
  if (id === 'jpeg')
    return (
      <span className="jpeg-icon">
        <i className={value[0] === 'N' ? 'normal' : ''} />
        {value.slice(1)}
      </span>
    )
  if (id === 'area') return value === '3:2' ? 'FULL' : value
  if (id === 'antiFlicker')
    return (
      <span className="flicker-icon">
        <span>Flicker!</span>
        {value === 'true' ? 'ON' : 'OFF'}
      </span>
    )
  if (id === 'style')
    return (
      <span className="style-icon">
        <Sun fill="currentColor" />
        {styles[value]}
      </span>
    )
  if (id === 'wb') {
    if (value === 'auto' || value === 'white')
      return <b className="wb-icon">AWB{value === 'white' ? 'ᵂ' : ''}</b>
    if (value === 'kelvin') return <span className="wb-k">K</span>
    if (value === 'custom')
      return (
        <svg className="wb-symbol" viewBox="0 0 38 28" fill="none" stroke="currentColor">
          <path d="M3 12l12 9H3zM35 12l-12 9h12z" strokeWidth="2.7" />
          <ellipse cx="19" cy="10" rx="8.2" ry="5.5" fill="currentColor" stroke="none" />
        </svg>
      )
    if (value === 'shade')
      return (
        <svg className="wb-symbol" viewBox="0 0 36 32" fill="currentColor">
          <path d="M0 13L12 3l12 10v16H2V13z" />
          <path fill="#111" d="M7 16h11v8H7z" />
          <path d="M17 4l17 17M25 18l9 9M26 26l4 4" stroke="currentColor" strokeWidth="2.4" />
        </svg>
      )
    if (value === 'fluorescent')
      return (
        <svg className="wb-symbol" viewBox="0 0 36 32" fill="currentColor">
          <rect x="3" y="11" width="30" height="10" rx="2" />
          <path
            d="M8 8L5 3M15 8l-2-6M21 8l2-6M28 8l3-5M8 24l-3 5M15 24l-2 6M21 24l2 6M28 24l3 5"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      )
  }
  if (
    id === 'shootFilter' ||
    id === 'shootMovieFilter' ||
    id === 'filter' ||
    id === 'movieFilter'
  ) {
    if (value === 'off') return <span className="filters-off">OFF</span>
    if (Sign) return <Sign />
  }
  if (id === 'recordSize')
    return (
      <span className="flicker-icon">
        <span>{value.split(' ')[0]}</span>
        {value.split(' ')[1]}p
      </span>
    )
  if (id === 'mic') return 'MIC −'
  if (id === 'phones') return '♫ −'
  if (id === 'movieTimer')
    return (
      <>
        <Timer />
        {value === '0' ? 'OFF' : value}
      </>
    )
  if (id === 'digitalZoom')
    return (
      <small>
        D.ZOOM
        <br />
        {value === '0' ? 'OFF' : value + '×'}
      </small>
    )
  if (id === 'digitalIs')
    return (
      <small>
        IS
        <br />
        {value === 'off' ? 'OFF' : value === 'on' ? 'ON' : '+'}
      </small>
    )
  if (id === 'eye')
    return (
      <>
        <Eye />
        <small>{{ auto: 'A', left: 'L', right: 'R', off: 'OFF' }[value]}</small>
      </>
    )
  if (id === 'iso')
    return (
      <small>
        ISO
        <br />
        {value === '0' ? 'AUTO' : value}
      </small>
    )
  if (Sign) return <Sign />
  if (value === 'true' || value === 'false') return value === 'true' ? 'ON' : 'OFF'
  return <span className={text.length > 7 ? 'small-label' : ''}>{text}</span>
})
