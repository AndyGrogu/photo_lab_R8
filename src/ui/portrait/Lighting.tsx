import { useRef, type PointerEvent } from 'react'
import { RotateCcw } from 'lucide-react'
import { DEFAULT_LIGHTING, LIGHT_LABELS, type StudioLighting } from '../../world/lighting'
import type { Studio } from '../../studio/Studio'
import { Range } from '../Sliders'
import { Modal, useLocale } from '../shared'
import './lighting.css'

function Lamp({
  angle,
  colour,
  arm = 52,
  power = 1,
}: {
  angle: number
  colour: string
  arm?: number
  power?: number
}) {
  return (
    <g transform={'rotate(' + -angle + ')'} fill={colour}>
      <path d={'M-6 6 L-12 ' + (arm - 4) + ' H12 L6 6Z'} opacity={0.16 * power} />
      <path d={'M0 13 V' + arm} stroke={colour} strokeDasharray="2 2" opacity={power} />
      <rect x="-10" y={arm - 3} width="20" height="5" rx="2.5" opacity={0.5 + 0.5 * power} />
    </g>
  )
}

function LightDiagram({
  light,
  set,
}: {
  light: StudioLighting
  set: (p: Partial<StudioLighting>) => void
}) {
  const { t } = useLocale()
  const active = useRef<'azimuth' | 'elevation' | null>(null)
  const move = (event: PointerEvent<SVGSVGElement>) => {
    const svg = event.currentTarget
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      svg.getScreenCTM()!.inverse(),
    )
    if (event.type === 'pointerdown') {
      svg.setPointerCapture(event.pointerId)
      active.current = x < 150 ? 'azimuth' : 'elevation'
    }
    if (!active.current) return
    const top = active.current === 'azimuth'
    const angle = ((top ? Math.atan2(x - 75, y - 65) : Math.atan2(96 - y, x - 195)) * 180) / Math.PI
    const snapped = 5 * Math.round(angle / 5)
    set(
      top
        ? { azimuth: Math.max(-135, Math.min(135, snapped)) }
        : { elevation: Math.max(0, Math.min(65, snapped)) },
    )
  }
  const colour = light.kelvin < 4200 ? '#ffb769' : light.kelvin < 6000 ? '#fff1c9' : '#d3e4ff'
  return (
    <svg
      className="light-diagram"
      viewBox="0 0 300 148"
      aria-label={t('拖动俯视图或侧视图调整主灯', 'Drag in either view to position the key light')}
      onPointerDown={move}
      onPointerMove={move}
      onPointerUp={() => (active.current = null)}
      onPointerCancel={() => (active.current = null)}
    >
      <path d="M150 10v127" stroke="#33373d" />
      <g transform="translate(75 65)">
        <circle r="52" fill="none" stroke="#42464d" strokeDasharray="2 3" />
        <path d="M-59 0H59 M0 -56V58" stroke="#35383d" />
        <ellipse rx="11" ry="13" fill="#9da5af" />
        <path d="M-3 11L0 16L3 11" fill="#9da5af" />
        <path d="M-11 -1Q-11 -14 0 -14T11 -1Q0 5 -11 -1" fill="#5e6876" />
        <path d="M-7 63h14v8H-7zM-4 63v-3H4v3" fill="#9aa2b0" />
        {light.rim && <Lamp angle={-145} arm={44} colour="#ec9aee" />}
        <Lamp angle={-20} colour="#72caef" power={2 ** (-light.fillStops / 2)} />
        <Lamp angle={light.azimuth} colour={colour} />
      </g>
      <g transform="translate(195 96)">
        <path d="M0 0H80 M0 20V-62" stroke="#3c4047" />
        <path d="M71 0A71 71 0 0 0 30 -64.35" fill="none" stroke="#555964" strokeDasharray="2 3" />
        <path
          d="M-10 14Q-6 8 -11 -2Q-16 -19 1 -18Q11 -18 11 -4L15 3H11L10 11H3L4 15Z"
          fill="#9da5af"
        />
        <path d="M-11 4Q-24 -23 -2 -23Q11 -23 13 -15L0 -10L-3 2Z" fill="#5e6876" />
        <circle cx="7" cy="-2" r="1.4" fill="#24272d" />
        <Lamp angle={90 + light.elevation} arm={71} colour={colour} />
      </g>
      <g fontSize="10" fill="#a1a9b4" textAnchor="middle">
        <text x="75" y="10">
          {t('俯视', 'Top')}
        </text>
        <text x="226" y="132">
          {t('侧视', 'Side')}
        </text>
        <text x="11" y="69">
          L
        </text>
        <text x="138" y="69">
          R
        </text>
      </g>
    </svg>
  )
}

const controls = [
  ['azimuth', -135, 135, 5, '°'],
  ['elevation', 0, 65, 5, '°'],
  ['fillStops', 0, 5, 0.5, ' EV'],
  ['ev100', 6, 14, 1, ''],
  ['kelvin', 2800, 7500, 100, ' K'],
] as const

export function Lighting({ studio: s, close }: { studio: Studio; close: () => void }) {
  const { lang, t } = useLocale()
  const l = s.scene.lighting!
  const set = (value: Partial<StudioLighting>) => s.setLighting(value)
  return (
    <Modal
      title={t('常亮灯布光', 'Continuous lighting')}
      className="live-panel lighting-panel"
      close={close}
    >
      <div className="scroll lighting">
        <LightDiagram light={l} set={set} />
        <div className="light-legend">
          <span>{t('主灯', 'Key')}</span>
          <span>{t('辅灯', 'Fill')}</span>
          <span>{t('轮廓灯', 'Rim')}</span>
        </div>
        <div className="light-presets">
          {(
            [
              [0, 20, 1, false, t('正面', 'Front')],
              [45, 30, 2, false, '45°'],
              [90, 20, 4, false, t('侧光', 'Side')],
              [130, 25, 3, true, t('侧逆光', 'Rim')],
            ] as const
          ).map(([azimuth, elevation, fillStops, rim, title]) => (
            <button
              key={title}
              aria-pressed={
                azimuth === l.azimuth &&
                elevation === l.elevation &&
                fillStops === l.fillStops &&
                rim === l.rim
              }
              onClick={() => set({ azimuth, elevation, fillStops, rim })}
            >
              {title}
            </button>
          ))}
        </div>
        {controls.map(([key, min, max, step, unit]) => (
          <label key={key} className={'light-setting ' + key}>
            <span>
              {LIGHT_LABELS[key][lang]}
              <b className="mono">
                {key === 'ev100' ? 'EV ' : ''}
                {l[key]}
                {unit}
              </b>
            </span>
            <Range
              value={l[key]}
              min={min}
              max={max}
              step={step}
              label={LIGHT_LABELS[key][lang]}
              onChange={(v) => set({ [key]: v })}
            />
          </label>
        ))}
        <label className="rim-switch">
          {LIGHT_LABELS.rim[lang]}
          <input type="checkbox" checked={l.rim} onChange={(e) => set({ rim: e.target.checked })} />
        </label>
        <p>
          {t(
            '拖动灯位图，观察眼睛和鼻影。辅灯低 1 档，亮度约为主灯的一半。要看色温差异，请固定相机白平衡。',
            'Drag a diagram and watch the eyes and nose shadow. One stop below the key is half the light. Fix WB to see colour shifts.',
          )}
        </p>
      </div>
      <footer className="dialog-actions">
        <button className="subtle" onClick={() => set(DEFAULT_LIGHTING)}>
          <RotateCcw size={14} />
          {t('重置灯光', 'Reset lights')}
        </button>
        <button className="primary" onClick={close}>
          {t('完成', 'Done')}
        </button>
      </footer>
    </Modal>
  )
}
