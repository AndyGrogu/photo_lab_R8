import { evaluateExposure } from '../optics/exposure'
import { handheldSafeShutterSeconds, handheldShakePx } from '../optics/motion'
import { depthOfField } from '../optics/optics'
import { FULL_FRAME } from '../optics/types'
import { projectionMm, rf85Optics } from '../optics/rf85'
import { assistAperture, NEUTRAL_ASSIST } from './creative'
import { apertures, LENSES, minFocusDistance } from './lenses'
import { ISO_STEPS, nearestStep } from './increments'
import { isoFloor as effectiveIsoFloor } from './iso'
import {
  activeFilter,
  actualMode,
  autoIsoMinShutter,
  basicAf,
  canCompensate,
  effectiveMetering,
  isBasic,
  shutterValues,
} from './settings'
import type { CameraState, Metering, ResolvedCamera } from './types'

/** Weight of one metering sample, x/y in [0,1] across the active image area.
 * Spot and partial are always centered. Only evaluative favors the AF subject.
 */
export function meterWeight(
  metering: Metering,
  x: number,
  y: number,
  atSubject = false,
  aspect = 1.5,
): number {
  const r2 = (((x - 0.5) * aspect) ** 2 + (y - 0.5) ** 2) / aspect
  switch (metering) {
    case 'spot':
      return Math.PI * r2 <= 0.03 ? 1 : 0
    case 'partial':
      return Math.PI * r2 <= 0.059 ? 1 : 0
    case 'center':
      return 1 + 6 * Math.exp(-r2 * 18)
    case 'evaluative':
      return atSubject ? 8 : 1
  }
}

/** Nominal maximum cadence. The resolved value is also limited by exposure time. */
export function driveFps(s: CameraState): number {
  if (actualMode(s) === 'B' || s.hdr === 'range' || s.focusBracket || activeFilter(s) !== 'off')
    return 0
  const electronic = s.shutterMode === 'electronic'
  // Canon specifies reduced peak drive speed in Moving Subjects HDR, without
  // a fixed cadence. Training halves the two fastest drive rates.
  const rate = s.hdr === 'moving' ? 0.5 : 1
  switch (s.drive) {
    case 'highPlus':
      return (electronic ? 40 : 6) * rate
    case 'high':
      return (electronic ? 20 : 6) * rate
    case 'low':
      return electronic ? 5 : 3
    default:
      return 0
  }
}

const noBands = [0, 0, 0, 1] as const

/** Integrate an idealized lamp over the exposure. hz is the light modulation
 * frequency (twice the mains frequency), timeSeconds is the requested release.
 * Detection describes the lamp. Only enabled EFCS stills synchronize to it.
 */
export function flickerSample(s: ResolvedCamera, hz: number, timeSeconds: number) {
  const detected = hz === 100 || hz === 120
  const cycles = hz * s.effectiveShutterSeconds
  if (Number.isInteger(cycles)) return { detected, delaySeconds: 0, offsetEV: 0, bands: noBands }
  const angle = Math.PI * cycles
  const modulation = (0.35 * Math.sin(angle)) / angle
  const middle = timeSeconds * hz + cycles / 2
  const peak = modulation < 0 ? 0.5 : 0
  const synchronize = detected && s.antiFlicker && !isBasic(s) && s.shutterMode === 'efcs'
  const next = Math.ceil(middle - peak) + peak
  // Approximate row scan times for the two shutter mechanisms. The same
  // integral over the scan gives the frame mean, leaving only row variation
  // in the shader. The meter and the JPEG see the same light change.
  const sweep = Math.PI * hz * (s.shutterMode === 'efcs' ? 0.005 : 0.014)
  const phase = 2 * Math.PI * (synchronize ? peak : middle % 1)
  const mean = 1 + (modulation * Math.cos(phase) * Math.sin(sweep)) / sweep
  return {
    detected,
    delaySeconds: synchronize ? (next - middle) / hz : 0,
    offsetEV: Math.log2(mean),
    bands: [modulation / mean, phase, 2 * sweep, 1 / mean] as const,
  }
}

export function whiteBalance(s: CameraState, sceneK: number): number {
  switch (s.wb) {
    // Ambience priority deliberately retains some warmth under incandescent light.
    case 'auto':
      return Math.min(7000, Math.max(3000, sceneK + Math.max(0, 4500 - sceneK) * 0.28))
    case 'white': {
      const neutral = Math.min(7000, Math.max(3000, sceneK))
      if (s.mode === 'SCN' && s.scn === 'food' && s.foodTone) {
        // Model a perceptual blue/amber shift in reciprocal color temperature.
        return Math.round(1e6 / (1e6 / neutral - 15 * s.foodTone))
      }
      return neutral
    }
    case 'daylight':
      return 5200
    case 'shade':
      return 7000
    case 'cloudy':
    case 'flash':
      return 6000
    case 'tungsten':
      return 3200
    case 'fluorescent':
      return 4000
    case 'custom':
      return s.customKelvin
    case 'kelvin':
      return s.kelvin
  }
}

function basicSettings(s: CameraState): CameraState {
  const scn = s.mode === 'SCN' ? s.scn : null
  const filter = s.mode === 'Filter' ? s.filter : null
  const face = scn === 'portrait' || scn === 'group' || scn === 'kids' || scn === 'nightPortrait'
  const mono = s.mode === 'A+' && s.assistMono !== 'off'
  return {
    ...s,
    ...(mono && { assistSaturation: 0, assistAB: 0, assistGM: 0 }),
    iso: 0,
    autoIsoMin: 100,
    autoIsoMax: 25600,
    exposureStep: 'third',
    displaySimulation: 'exposureDof',
    releasePriority: 'focus',
    highIsoNR: 'standard',
    longExposureNR: 'off',
    antiFlicker: false,
    shootFilter: 'off',
    wbAB: 0,
    wbGM: 0,
    wbBracket: 0,
    alo: 'standard',
    clarity: 0,
    aeb: 0,
    hdr: 'off',
    focusBracket: false,
    compensation: 0,
    programShift: 0,
    af: s.af === 'mf' ? 'mf' : basicAf(s),
    afArea:
      scn === 'panning'
        ? s.afArea
        : filter === 'fisheye' || filter === 'miniature'
          ? 'point'
          : 'whole',
    eye: scn === 'portrait' ? s.eye : 'auto',
    subject: face ? 'people' : 'auto',
    wb: scn === 'food' ? 'white' : 'auto',
    style: mono ? 'monochrome' : face ? 'portrait' : scn === 'landscape' ? 'landscape' : 'auto',
    metering: effectiveMetering(s),
    shutterMode: scn === 'silent' || scn === 'panorama' ? 'electronic' : 'efcs',
    isOn: scn === 'panning' || s.isOn,
  }
}

/**
 * Teaching approximation of Canon's unpublished program lines. Start at the
 * reciprocal focal-length limit for Auto ISO. Each SCN can bias composition
 * toward depth of field or motion while still obeying lens and exposure limits.
 */
function program(s: CameraState, light: number, minimum: number) {
  const speed = minimum ? 1 / minimum : s.focalLengthMm
  if (s.mode === 'A+' && s.assistBlur) return { speed, f: assistAperture(s) }
  if (s.mode === 'SCN') {
    switch (s.scn) {
      case 'portrait':
        return { speed: Math.max(125, speed), f: 2.8 }
      case 'group':
        return { speed: Math.max(100, speed), f: 8 }
      case 'landscape':
        return { speed, f: 11 }
      case 'panorama':
        return { speed: Math.max(250, speed), f: 8 }
      case 'sports':
        return { speed: 1000, f: 2.8 }
      case 'kids':
        return { speed: 500, f: 3.5 }
      case 'panning': {
        const factor = s.panEffect === 'min' ? 2 : s.panEffect === 'max' ? 0.5 : 1
        const panSpeed = (speed < 100 ? 30 : 60) * factor
        return { speed: panSpeed, f: Math.sqrt(light / panSpeed) }
      }
      case 'closeup':
        return { speed: Math.max(125, speed), f: 8 }
      case 'food':
        return { speed, f: 4 }
      case 'nightPortrait':
        return { speed: 15, f: 2.8 }
      case 'handheldNight':
        return { speed: Math.max(30, speed / 2), f: 2.8 }
      case 'hdrBacklight':
        return { speed, f: 5.6 }
    }
  }
  return { speed, f: Math.min(11, Math.sqrt(light / (4 * speed))) }
}

export function resolveCamera(
  state: CameraState,
  ev100: number,
  sceneKelvin = 5200,
  bracketEV = 0,
): ResolvedCamera {
  const s = isBasic(state)
    ? basicSettings(state)
    : state.shootFilter !== 'off' &&
        (state.drive === 'low' || state.drive === 'high' || state.drive === 'highPlus')
      ? { ...state, drive: 'single' as const }
      : state.focusBracket && state.style === 'auto'
        ? { ...state, style: 'standard' as const }
        : state
  return solveExposure(
    s,
    ev100,
    sceneKelvin,
    shutterValues(s),
    s.hdr === 'range' || s.aeb ? bracketEV : 0,
  )
}

/** Shared lens, exposure and blur calculations after still/movie controls are resolved. */
export function solveExposure(
  s: CameraState,
  ev100: number,
  sceneKelvin: number,
  times: readonly number[],
  bracketEV = 0,
  movieFps?: number,
): ResolvedCamera {
  // TTL sees less light at high magnification. The UI and JPEG keep the
  // engraved aperture, auto modes compensate and manual metering shows the loss.
  if (s.lens === 'rf85') ev100 -= 2 * Math.log2(rf85Optics(s.focusDistanceM).apertureRatio)
  const basic = isBasic(s)
  const mode = actualMode(s)
  const autoShutter = basic || mode === 'P' || mode === 'Av' || (mode === 'Fv' && !s.shutterSeconds)
  const autoAperture = basic || mode === 'P' || mode === 'Tv' || (mode === 'Fv' && !s.aperture)
  const autoIso = s.iso === 0
  const isoFloor = effectiveIsoFloor(s, s.autoIsoMin)
  const minimum = movieFps ? 0 : autoIsoMinShutter(s)
  const baseGain = (autoIso ? isoFloor : s.iso) / 100
  const compensation = canCompensate(s) ? s.compensation : 0
  const stops = apertures(s.lens, s.focalLengthMm, s.exposureStep)
  const assist = mode === 'A+' ? s.assistBrightness : 0
  const hdrSource = s.hdr === 'range' && bracketEV !== 0
  const light = 2 ** (ev100 - compensation - assist - (hdrSource ? 0 : bracketEV))
  // The movie training curve starts near a 180° shutter, subject to available light.
  const desired = movieFps
    ? { speed: 2 * movieFps, f: Math.min(11, Math.sqrt(light / (2 * movieFps))) }
    : program(s, light * baseGain, minimum)
  let { aperture, shutterSeconds, iso } = s
  let timeCorrection = 1
  let holdMinimum = false
  // M and fully manual Fv have no automatic control left for bracketing.
  if (bracketEV && !hdrSource && !autoShutter && !autoAperture && !autoIso)
    shutterSeconds = nearestStep(times, shutterSeconds * 2 ** bracketEV)

  if (autoAperture) {
    const target = autoShutter ? desired.f : Math.sqrt(light * shutterSeconds * baseGain)
    aperture = nearestStep(stops, target)
    if (mode === 'P' && s.programShift) {
      const index = stops.indexOf(aperture) - s.programShift
      aperture = stops[Math.max(0, Math.min(stops.length - 1, index))]!
    }
  }
  if (autoIso) {
    const target =
      mode === 'B'
        ? 400
        : ((100 * aperture ** 2) / light) * (autoShutter ? desired.speed : 1 / shutterSeconds)
    iso = Math.max(isoFloor, Math.min(s.autoIsoMax, nearestStep(ISO_STEPS, target)))
    // Above the Auto ISO ceiling, P and Av allow a slower exposure to
    // preserve brightness. Otherwise keep rounding from crossing the limit.
    holdMinimum = minimum > 0 && target <= s.autoIsoMax
    // In M, an odd half-stop of compensation cannot be represented by Auto ISO
    // thirds alone. Refine the actual exposure time without changing the dial.
    if (
      !movieFps &&
      mode === 'M' &&
      s.exposureStep === 'half' &&
      !Number.isInteger(compensation) &&
      target >= isoFloor &&
      target <= s.autoIsoMax &&
      !hdrSource
    ) {
      timeCorrection = target / iso
    }
  }
  if (autoShutter) {
    const signal = (light * iso) / 100
    if (autoAperture) {
      const fastest = times[times.length - 1]!
      const target = Math.max(
        Math.sqrt(signal * fastest),
        Math.min(aperture, Math.sqrt(signal * times[0]!)),
      )
      aperture = nearestStep(stops, target)
    }
    shutterSeconds = nearestStep(times, aperture ** 2 / signal)
    if (holdMinimum) shutterSeconds = Math.min(shutterSeconds, minimum)
  }

  // Dynamic Range HDR keeps the base aperture to avoid changing DOF across
  // sources. Use ISO to cover the remaining offset at a shutter limit.
  if (hdrSource) {
    const requested = shutterSeconds * 2 ** bracketEV
    shutterSeconds = nearestStep(times, requested)
    if (requested > times[0]! || requested < times.at(-1)!) {
      iso = nearestStep(ISO_STEPS, (iso * requested) / shutterSeconds)
      if (autoIso) iso = Math.max(isoFloor, Math.min(s.autoIsoMax, iso))
    }
  }
  const effectiveShutterSeconds =
    timeCorrection === 1
      ? shutterSeconds
      : Math.max(times.at(-1)!, Math.min(times[0]!, shutterSeconds * timeCorrection))
  const settings = {
    ...s,
    ...(mode !== 'A+' && s.assistKeep && NEUTRAL_ASSIST),
    shutterSeconds: effectiveShutterSeconds,
    aperture,
    iso,
    compensation,
  }
  const stabilization = s.isOn ? 2 ** LENSES[s.lens].isStops : 1
  // A narrower close-up projection magnifies a given angular shake.
  const angularScale = projectionMm(s)
  const safeShutterSeconds = handheldSafeShutterSeconds(angularScale) * stabilization
  const shakePx = s.tripod
    ? 0
    : handheldShakePx(
        {
          ...settings,
          focalLengthMm: angularScale,
          shutterSeconds: effectiveShutterSeconds / stabilization,
        },
        1500,
      )
  return {
    ...settings,
    shutterSeconds,
    effectiveShutterSeconds,
    ...evaluateExposure(settings, ev100),
    actualMode: mode,
    autoShutter,
    autoAperture,
    autoIso,
    dof: depthOfField(settings, FULL_FRAME),
    safeShutterSeconds,
    shakePx,
    minFocusM: minFocusDistance(s),
    wbKelvin: whiteBalance(s, sceneKelvin),
    fps: movieFps ?? Math.min(driveFps(s), 1 / effectiveShutterSeconds),
  }
}
