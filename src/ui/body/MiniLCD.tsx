import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { apertureLabel, shutterLabel, isoLabel } from '../../camera'
import type { Studio } from '../../studio/Studio'
import type { ViewOptions } from '../view'
import { StatusLCD } from '../quick/StatusLCD'
import { CardTarget } from '../camera/WhiteSource'
import { afIndicator } from '../finder/afIndicator'
import { FocusGuide } from '../finder/FocusGuide'

export function MiniLCD({
  studio: s,
  view,
  overlay,
  afBar,
}: {
  studio: Studio
  view: ViewOptions
  overlay: ReactNode
  afBar: ReactNode
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => s.attachDisplay(canvas.current!), [s])
  const { settings: a, afPoint } = s.frame
  const focus = afIndicator(s)
  const black = view.info === 5 && !s.movie && !s.half
  return (
    <div className={'mini-lcd' + (overlay || black ? ' showing-panel' : '')} inert>
      <canvas width={360} height={240} ref={canvas} />
      {overlay ??
        (black ? (
          <StatusLCD studio={s} />
        ) : (
          <div>
            {view.grid > 0 && !s.recording && s.magnification === 1 && (
              <div className={'grid-overlay grid-' + view.grid} />
            )}
            <strong>
              {s.mode}　{focus.label}
            </strong>
            {s.card === 'register' && <CardTarget />}
            <FocusGuide studio={s} />
            {!s.card && a.af !== 'mf' && (
              <b
                className={focus.box === 'locked' ? 'mini-focused' : ''}
                style={{
                  left: afPoint.x * 100 + '%',
                  top: afPoint.y * 100 + '%',
                  borderColor:
                    focus.box === 'miss'
                      ? '#ff9840'
                      : focus.box === 'tracking'
                        ? '#30baff'
                        : undefined,
                }}
              />
            )}
            {afBar || (
              <footer>
                {s.mode === 'B' ? 'BULB' : shutterLabel(a.shutterSeconds)}　
                {apertureLabel(a.aperture)}　ISO{' '}
                {a.autoIso && !s.half && !s.recording ? 'AUTO' : isoLabel(a.iso)}
              </footer>
            )}
          </div>
        ))}
    </div>
  )
}
