import type { PointerEvent } from 'react'
import { placement } from '../../portrait/scene/alignment'
import { ArrowRight, Check, Eye, Focus, RotateCw } from 'lucide-react'
import { apertureLabel, LENS_IDS, LENSES, type LensId } from '../../camera'
import { useLocale } from '../shared'
import { Range } from '../Sliders'
import type { Studio } from '../../studio/Studio'
import { eyePoint, planPosition, station } from '../../portrait/scene/framing'
import { cropNames } from '../../portrait/direction/coaching'
import type { Direction, LocationId, PortraitLight } from '../../portrait/types'
import { lightNames, offsetAngle, propNames } from '../../portrait/session'
import { locationRadius } from '../../world/locations/radius'

function Diagram({
  bearing,
  body,
  face,
  source,
  goal,
  move,
}: {
  bearing: number
  body: number
  face: number
  source: number
  goal: number | undefined
  move: (angle: number) => void
}) {
  const { t } = useLocale()
  function drag(e: PointerEvent<SVGSVGElement>) {
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      e.currentTarget.getScreenCTM()!.inverse(),
    )
    if (Math.hypot(x - 68, y - 60) < 12) return
    move(Math.round((Math.atan2(x - 68, y - 60) * 180) / Math.PI))
  }
  return (
    <svg
      className="view-map"
      viewBox="0 0 136 120"
      role="img"
      aria-label={t(
        '俯视站位图。拖动相机或调节下方的左右绕拍。',
        'Overhead view. Drag the camera or use the Arc around control below.',
      )}
      onPointerDown={(e) => {
        if (e.button === 0 && !e.currentTarget.closest('fieldset:disabled')) {
          e.currentTarget.setPointerCapture(e.pointerId)
          drag(e)
        }
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e)
      }}
    >
      <g transform="translate(68,60)">
        <circle r="46" stroke="#737986" strokeDasharray="3 3" fill="none" />
        <g transform={'rotate(' + -source + ')'}>
          <path d="M-14 46 L-5 18 H5 L14 46 Z" fill="#ffc76827" />
          <path d="M0 36V21M-3 25L0 21L3 25" stroke="#f5c57d" strokeWidth="1.4" fill="none" />
          <circle cy="43" r="4.5" fill="#ffd486" />
        </g>
        <path
          d="M-18 0 h36"
          transform={'rotate(' + -body + ')'}
          stroke="#e9b69a"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <g transform={'rotate(' + -face + ')'}>
          <path d="M-5 4 L0 15 L5 4" fill="#ffb893" />
          <circle r="7" fill="#f8e4d2" stroke="#a47867" />
        </g>
        {goal !== undefined && (
          <g transform={'rotate(' + -goal + ')'}>
            <circle
              cy="46"
              r="10"
              fill="#4ee49f12"
              stroke="#73d9ac"
              strokeWidth="1.6"
              strokeDasharray="3 2"
            />
          </g>
        )}
        <g transform={'rotate(' + -bearing + ')'}>
          <path d="M0 20L0 39" stroke="#89919e" strokeDasharray="2 3" />
          <path
            d="M-7 44h14v9H-7z M-4 44L-3 40h6l1 4z"
            fill="#ff725d"
            stroke="#ff927c"
            strokeLinejoin="round"
            strokeWidth="2"
          />
        </g>
      </g>
    </svg>
  )
}

function Tracking({
  value,
  min,
  max,
  step,
  goal,
  label,
  detail,
  move,
}: {
  value: number
  min: number
  max: number
  step: number
  goal?: number | undefined
  label: string
  detail: string
  move: (n: number) => void
}) {
  return (
    <div className="composition-slider">
      <div>
        <span>{label}</span>
        <span>{detail}</span>
      </div>
      <div className="composition-track">
        {goal !== undefined && (
          <i
            style={{ left: Math.max(0, Math.min(100, (100 * (goal - min)) / (max - min))) + '%' }}
          />
        )}
        <Range
          label={label}
          min={min}
          max={max}
          step={step}
          value={Math.min(max, Math.max(min, value))}
          onChange={move}
        />
      </div>
    </div>
  )
}

export function DirectionView({
  studio: s,
  site,
  look,
  hints,
  assist,
  free,
}: {
  studio: Studio
  site: LocationId
  look: Direction
  hints: boolean
  assist: () => void
  free: boolean
}) {
  const { lang, t } = useLocale()
  const p = station(s.pose)
  const { model } = s.direction!
  const { view } = look
  const goal = planPosition(site, view, look.pose.stance)
  const lens = LENSES[s.state.lens]
  const mark = eyePoint(site, view, look.pose.stance)
  const frame = s.frame
  const maxRadius = locationRadius(site, p.bearing)
  const keyAngle = Math.abs(offsetAngle(s.keyBearing, p.bearing))
  const keyDirection =
    keyAngle > 151
      ? t('逆光', 'Back light')
      : keyAngle > 101
        ? t('侧逆光', 'Rim light')
        : keyAngle > 67
          ? t('侧光', 'Side light')
          : keyAngle > 29
            ? t('侧顺光', 'Front-side light')
            : t('顺光', 'Front light')
  const position =
    Math.abs(p.bearing) > 156
      ? t('后方', 'Behind')
      : p.bearing < -2
        ? t('左侧', 'Left')
        : p.bearing > 2
          ? t('右侧', 'Right')
          : t('正面', 'Front')
  const aperture = s.options.aperture
  const fits = frame.direction
  const lineup =
    fits?.alignment && model.hands === look.pose.hands
      ? placement(site, fits.look, fits.alignment)
      : null
  const ui = (a: number) => Math.round(a * 100) + '%'
  return (
    <div className="direct-view">
      <div className="view-intro" data-upright={view.vertical}>
        <Diagram
          move={(bearing) => s.compose({ bearing })}
          bearing={p.bearing}
          body={model.body}
          source={s.keyBearing}
          face={model.face}
          goal={hints ? goal.bearing : undefined}
        />
        <div>
          <strong>
            {view.vertical ? t('竖幅', 'Vertical') : t('横幅', 'Horizontal')} ·{' '}
            {cropNames[view.crop][lang]}
          </strong>
          <span>
            {view.lens} mm · f/{view.f}
          </span>
          <button
            className="subtle rotate-shot"
            aria-pressed={s.portrait}
            disabled={!s.canTurn}
            onClick={() => s.turnCamera()}
          >
            <RotateCw size={13} />
            {s.portrait ? t('转到横幅', 'Turn horizontal') : t('转到竖幅', 'Turn vertical')}
          </button>
        </div>
      </div>
      {hints && <p className="view-text">{look.framing[lang]}</p>}
      <p className="director-fine">
        {hints
          ? t(
              '沿圆环拖动红色相机。金色箭头为主光，绿圈为建议机位。',
              'Drag the camera. Gold shows the key light. Green marks the suggested view.',
            )
          : t(
              '沿圆环拖动红色相机。金色箭头为主光，中心为肩线与脸部朝向。',
              'Drag the camera. Gold shows the key. The center shows her shoulders and face.',
            )}
      </p>
      <section className="pose-group">
        <div className="direct-subtitle">
          <b>{t('主光方向', 'Key angle')}</b>
          <span>
            {keyDirection} · {Math.round(keyAngle)}°
          </span>
        </div>
        <div className="shoot-options" role="group" aria-label={t('人像用光', 'Portrait lighting')}>
          {(Object.keys(lightNames) as PortraitLight[]).map((mode) => (
            <button
              key={mode}
              data-light={mode}
              aria-pressed={mode === s.direction!.light}
              data-goal={mode === (view.light ?? 'ambient')}
              data-hint={hints && !!view.light}
              onClick={() => s.setPortraitLight(mode)}
            >
              {lightNames[mode][lang]}
            </button>
          ))}
        </div>
        <p className="director-fine">
          {site === 'beidaihe' &&
            t(
              '现场是日光，另两档是日落。',
              'Available light is daytime. Both backlight setups use sunset. ',
            )}
          {s.direction!.light === 'ambient'
            ? t(
                '先选侧逆光，再看发丝和肩线。',
                'Select Backlight and look along the hair and shoulders.',
              )
            : keyAngle < 101
              ? t(
                  '绕到主光对面，让亮边落在发梢和肩头。',
                  'Move opposite the key to trace a bright edge along the hair and shoulder.',
                )
              : s.direction!.light === 'reflector'
                ? t(
                    '选「侧逆光」收起反光板，比较阴影细节和远景亮度。',
                    'Remove the reflector. Compare shadow detail and background brightness.',
                  )
                : t(
                    '保持曝光，加一块反光板。看看暗部能保留多少细节。',
                    'Keep exposure fixed and add a reflector. Compare shadow detail.',
                  )}
        </p>
        {lineup && hints && (
          <div className={'cue-explain line-up' + (lineup.passed ? ' success' : '')}>
            <b>{t('观察前后景', 'Check the background')}</b>
            {lineup.text[lang]}
          </div>
        )}
      </section>
      <section className="pose-group">
        <h3>{t('机位', 'Camera position')}</h3>
        <Tracking
          label={t('左右绕拍', 'Arc around')}
          detail={position + ' ' + Math.round(Math.abs(p.bearing)) + '°'}
          min={-180}
          max={180}
          value={Math.round(p.bearing)}
          step={1}
          goal={hints ? goal.bearing : undefined}
          move={(bearing) => s.compose({ bearing })}
        />
        <Tracking
          label={t('镜头高度', 'Camera height')}
          detail={p.height.toFixed(2) + ' m'}
          min={0.28}
          max={2.1}
          step={0.01}
          value={p.height}
          goal={hints ? goal.height : undefined}
          move={(height) => s.compose({ height })}
        />
        <Tracking
          label={t('靠近或后退', 'Camera distance')}
          detail={p.radius.toFixed(2) + ' m'}
          min={0.8}
          max={maxRadius}
          step={0.01}
          value={p.radius}
          goal={hints ? goal.radius : undefined}
          move={(radius) => s.compose({ radius })}
        />
        {maxRadius < 7 && (
          <p className="director-fine">
            {t('这里靠近布景，最多可退到 ', 'Near the set wall. Maximum radius ')}
            {maxRadius.toFixed(2)} m
          </p>
        )}
      </section>
      <section className="pose-group">
        <label className="direct-subtitle direct-lens">
          {t('镜头', 'Lens')}
          <select
            aria-label={t('更换镜头', 'Switch lens')}
            value={s.state.lens}
            onChange={(e) => {
              const id = e.target.value as LensId
              const { x, y } = s.frame
              s.set({ lens: id, focalLengthMm: LENSES[id].mountMm })
              s.compose({}, { x, y })
            }}
          >
            {LENS_IDS.map((id) => (
              <option key={id} value={id}>
                {LENSES[id].name}
              </option>
            ))}
          </select>
        </label>
        {s.state.lens === 'rf85' ? (
          <p className="director-fine">
            {t(
              '85 mm 定焦。用上方的机位距离调整取景。',
              '85 mm prime. Move closer or farther with Camera distance above.',
            )}
          </p>
        ) : (
          <Tracking
            label={t('镜头变焦环', 'Zoom ring')}
            detail={s.state.focalLengthMm + ' mm'}
            min={lens.minMm}
            max={lens.maxMm}
            step={1}
            value={s.state.focalLengthMm}
            goal={
              hints && view.lens >= lens.minMm && view.lens <= lens.maxMm ? view.lens : undefined
            }
            move={(focalLengthMm) => {
              const { x, y } = s.frame
              s.set({ focalLengthMm })
              s.compose({}, { x, y })
            }}
          />
        )}
        {aperture && (
          <Tracking
            label={t('光圈', 'Aperture')}
            detail={apertureLabel(s.state.aperture)}
            min={0}
            max={aperture.length - 1}
            step={1}
            value={aperture.indexOf(s.state.aperture)}
            goal={hints && aperture.includes(view.f) ? aperture.indexOf(view.f) : undefined}
            move={(i) => s.set({ aperture: aperture[i]! })}
          />
        )}
      </section>
      <section className="pose-group">
        <div className="direct-subtitle">
          <span>
            {fits?.headFocus
              ? t('后脑在画面中', 'Head in frame')
              : t('双眼在画面中', 'Eyes in frame')}
          </span>
          <button className="text-button" onClick={() => s.compose({}, { x: 0.5, y: 0.32 })}>
            <Focus size={13} />
            {t('找回人物', 'Recenter')}
          </button>
        </div>
        <Tracking
          label={t('从左边算', 'From left')}
          detail={ui(frame.x)}
          min={0.15}
          max={0.85}
          step={0.01}
          value={frame.x}
          goal={hints ? mark.x : undefined}
          move={(x) => s.compose({}, { x, y: frame.y })}
        />
        <Tracking
          label={t('从上边算', 'From top')}
          detail={ui(frame.y)}
          min={0.07}
          max={0.72}
          step={0.01}
          value={frame.y}
          goal={hints ? mark.y : undefined}
          move={(y) => s.compose({}, { x: frame.x, y })}
        />
        {fits && (
          <p className="edge-meter">
            <Eye size={14} />
            {t('头顶', 'Headroom')} {ui(fits.top)}{' '}
            {fits.propMargin !== undefined && (
              <span data-cut={fits.propMargin < 0.008}>
                {propNames[site][lang]}{' '}
                {fits.propMargin < 0 ? t('出框', 'clipped') : ui(fits.propMargin)}
              </span>
            )}
            {fits.footroom > -0.12 && (
              <span>
                {t('脚下', 'Ground')} {ui(fits.footroom)}
              </span>
            )}
          </p>
        )}
      </section>
      {hints && <p className="view-text">{look.reason[lang]}</p>}
      {hints && (
        <button className="subtle try-angle" onClick={assist}>
          <ArrowRight size={14} />
          {t('套用机位、曝光和布光', 'Apply camera settings, position and lighting')}
        </button>
      )}
      {hints && !free && (
        <p className="director-fine">
          <Check size={12} />
          {t(
            '保留你已完成的引导，本次标作跟拍。',
            'Keeps your cues. Marks this as guided practice.',
          )}
        </p>
      )}
    </div>
  )
}
