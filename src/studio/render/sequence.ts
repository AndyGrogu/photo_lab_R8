import { hdrOffsets, resolveCamera } from '../../camera'
import type { Frame } from '../frame'
import { SCENES } from '../../world/catalog'

export interface ExposureSample {
  time: number
  ev: number
  duration: number
}

export interface Stack {
  samples: ExposureSample[]
  align: boolean
  hdr: boolean
}

// An HDR record ends up in the album once. The source exposures have
// different durations, light levels and instants in the animated world.
export function exposureStack(frame: Frame): Stack | undefined {
  const { state, settings, meter } = frame
  const { mode, scn, filter } = settings
  const night = mode === 'SCN' && scn === 'handheldNight'
  const composite =
    (mode === 'SCN' && scn === 'hdrBacklight') || (mode === 'Filter' && filter.startsWith('hdr'))
  if (!night && !composite && settings.hdr !== 'range') return
  const kelvin = SCENES[frame.scene].kelvin
  const values = night ? [0, 0, 0, 0] : composite ? [0, -2, 2] : hdrOffsets(state, frame.lightSpan)
  let nextTime = 0
  const samples = values.map((value) => {
    const exposure = state.hdr === 'range' ? resolveCamera(state, meter, kelvin, value) : settings
    const ev = state.hdr === 'range' ? exposure.deviationStops - settings.deviationStops : value
    const duration =
      state.hdr === 'range'
        ? exposure.effectiveShutterSeconds
        : settings.effectiveShutterSeconds * 2 ** ev
    const time = nextTime
    nextTime += Math.max(duration, 1 / 6)
    return { time, ev, duration }
  })
  // Render the base exposure last to retain its depth texture.
  samples.push(samples.shift()!)
  return { samples, align: night || composite || settings.hdrAlign || settings.tripod, hdr: !night }
}
