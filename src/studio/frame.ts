import * as T from 'three'
import {
  DEFAULT_CAMERA,
  effectiveMetering,
  flickerSample,
  lensForFocalLength,
  minFocusDistance,
  movieCrop,
  resolveCamera,
  resolveMovie,
  updateCamera,
  type CameraState,
  type MovieSettings,
  type ResolvedCamera,
} from '../camera'
import type { Panorama } from './panorama'
import type { FocusLayer } from './focusSeries'
import type { LessonShot, Point } from '../courses/types'
import { movingTarget } from './panning'
import { subjectBlurPx } from '../optics/motion'
import { depthOfField } from '../optics/optics'
import { projectionMm } from '../optics/rf85'
import { FULL_FRAME } from '../optics/types'
import { sail } from '../world/sail'
import { sceneMeter, type Reading } from '../world/meter'
import type { SceneInfo, SceneId, World } from '../world/types'
import { sensorAspect, sensorCrop, type SensorArea } from './format'

export interface Pose {
  x: number
  y: number
  z: number
  yaw: number
  pitch: number
  roll: number
}

export interface Frame extends LessonShot {
  scene: SceneId
  card?: 'grey' | 'register'
  settings: ResolvedCamera
  time: number
  /** Elapsed camera time for light modulation and film effects, independent of scene playback. */
  cameraTime: number
  flicker: ReturnType<typeof frameLight>
  meter: number
  lightSpan: number
  pose: Pose
  afPoint: Point
  layer?: FocusLayer
  panorama?: Panorama
  eyeTarget: 'left' | 'right' | null
  targetIndex: number | null
  tooClose: boolean
  panSpeed: number
  panTarget: number
  manualPan: boolean
  area: SensorArea
  jpegFine: boolean
  portrait: boolean
  approachMps: number
  bracketEV: number
}

export interface Focus {
  // null selects the main subject. A chosen point is fixed within the frame.
  point: Point | null
  positioning: boolean
  depth: number | null
  tracking: number | null
  trackingEye: 'left' | 'right' | null
  prefocused: boolean
  lock: number | null
  ae: number | null
}

export const freshFocus = (): Focus => ({
  point: null,
  positioning: false,
  depth: null,
  tracking: null,
  trackingEye: null,
  prefocused: false,
  lock: null,
  ae: null,
})
export const centre: Point = { x: 0.5, y: 0.5 }

export function preset(scene: SceneInfo, patch: Partial<CameraState> = {}) {
  const focalLengthMm = patch.focalLengthMm ?? scene.focalLengthMm
  return updateCamera(DEFAULT_CAMERA, {
    focalLengthMm,
    lens: lensForFocalLength(focalLengthMm),
    focusDistanceM: scene.subjectDistanceM,
    ...patch,
  })
}

export function viewpoint(scene: SceneInfo, distance = scene.subjectDistanceM): Pose {
  const pitch = T.MathUtils.degToRad(scene.pitch)
  const ahead = scene.subjectDistanceM - distance
  return {
    x: 0,
    y: scene.height + ahead * Math.sin(pitch),
    z: -ahead * Math.cos(pitch),
    pitch,
    yaw: 0,
    roll: 0,
  }
}

export function frameCamera(
  camera: T.PerspectiveCamera,
  pose: Pose,
  focalLengthMm: number,
  aspect = 1.5,
  crop = 1,
) {
  camera.position.set(pose.x, pose.y, pose.z)
  camera.rotation.set(pose.pitch, pose.yaw, pose.roll, 'YXZ')
  camera.aspect = aspect
  camera.filmGauge = 36
  // Three.js measures the film gauge on the longer edge. Crop is horizontal.
  camera.setFocalLength(focalLengthMm * crop * Math.min(1, aspect))
  camera.updateMatrixWorld()
}

/** Point a level camera so the subject projects to the specified sensor coordinates. */
export function frameTarget(
  pose: Pose,
  subject: T.Vector3,
  point: Point,
  focalLengthMm: number,
  aspect = 1.5,
  crop = 1,
): Pose {
  const span = 36 / (focalLengthMm * crop)
  const w = (point.x - 0.5) * span
  const h = ((0.5 - point.y) * span) / aspect
  const offset = subject.clone().sub(new T.Vector3(pose.x, pose.y, pose.z))
  const len = Math.hypot(1, w, h)
  const angle = Math.asin(
    T.MathUtils.clamp((offset.y * len) / (offset.length() * Math.hypot(1, h)), -1, 1),
  )
  const pitch = angle - Math.atan(h)
  const yaw =
    Math.atan2(-offset.x, -offset.z) + Math.atan2(w, Math.cos(pitch) - h * Math.sin(pitch))
  return { ...pose, yaw, pitch, roll: 0 }
}

export function project(camera: T.PerspectiveCamera, point: T.Vector3) {
  const p = point.clone().applyMatrix4(camera.matrixWorldInverse)
  const distance = -p.z
  if (distance <= camera.near) return { x: -1, y: -1, distance }
  p.applyMatrix4(camera.projectionMatrix)
  return { x: (p.x + 1) / 2, y: (1 - p.y) / 2, distance }
}

function sailMargins(camera: T.PerspectiveCamera, subject: T.Vector3, time: number) {
  const { halfLength, mastX, top, flagRise, yaw, subjectY } = sail
  const rotation = new T.Euler(0, yaw, sail.roll(time))
  function point(x: number, y: number) {
    const p = new T.Vector3(x, y, 0).applyEuler(rotation).add(subject)
    p.y -= subjectY
    return project(camera, p)
  }
  // The ends of the hull and its waterline sit at different depths.
  const points = [point(mastX, top + flagRise), point(0, 0)]
  for (const x of [-halfLength, halfLength]) points.push(point(x, 0.8), point(x * 0.9, 0))
  return {
    top: Math.min(...points.map((p) => p.y)),
    bottom: 1 - Math.max(...points.map((p) => p.y)),
    left: Math.min(...points.map((p) => p.x)),
    right: 1 - Math.max(...points.map((p) => p.x)),
  }
}

export const inside = ({ x, y }: Point) => x >= 0 && y >= 0 && x <= 1 && y <= 1

function detects(s: ResolvedCamera, scene: SceneInfo, tracking: boolean) {
  if (s.subject === 'auto') return true
  if (s.subject === 'none') return false
  if (scene.theme === 'people' || scene.id === 'backlit-portrait') return true
  const animal = ['bird', 'wildlife', 'cat', 'crane'].includes(scene.id)
  const vehicle = ['race', 'neon', 'tram', 'viaduct'].includes(scene.id)
  if (s.subject === 'people') return tracking && (animal || vehicle)
  return s.subject === 'animals' ? animal : vehicle
}

function focusTarget(s: ResolvedCamera, scene: SceneId, subject: T.Vector3) {
  if (s.subject !== 'vehicles' || s.vehicleSpot) return subject
  // The scene reference marks a window, headlamp, emblem or cab. Without
  // Spot detection, aim at the visible side panel or the front of the train.
  switch (scene) {
    case 'race':
      return new T.Vector3(subject.x, 0.62, subject.z - 0.776 + 0.9)
    case 'neon':
      return new T.Vector3(subject.x - 1.81, 0.62, subject.z - 0.809 + 0.9)
    case 'tram':
      return new T.Vector3(subject.x, 1.65, subject.z - 1.103 + 1.053)
    case 'viaduct':
      // At 40% along the tapered nose in viaduct.ts, relative to the cab.
      return new T.Vector3(subject.x + 2.99, subject.y - 0.64, subject.z - 0.08)
    default:
      return subject
  }
}

export function frameLight(scene: SceneId, settings: ResolvedCamera, cameraTime: number) {
  const hz = scene === 'keyboard' ? 100 : scene === 'workbench' ? 120 : 0
  return { hz, ...flickerSample(settings, hz, cameraTime) }
}

const areaSize = {
  spot: 0.022,
  point: 0.052,
  expand: 0.1,
  around: 0.14,
  zone1: 0.23,
  zone2: 0.29,
  zone3: 0.35,
  whole: 0.5,
}

function findEye(
  camera: T.PerspectiveCamera,
  s: ResolvedCamera,
  eyes: NonNullable<World['eyes']>,
  focus: Focus,
  wink = false,
) {
  // Sides belong to the person being photographed. When the preferred
  // eye falls out of view, the other visible eye can still be selected.
  const aim = focus.point ?? centre
  const automatic = (s.afArea === 'whole' && !focus.point) || focus.tracking !== null
  const limit = s.afArea === 'whole' ? 0.079 : areaSize[s.afArea]
  let best: {
    x: number
    y: number
    distance: number
    index: number
    side: 'left' | 'right'
    score: number
  } | null = null
  for (const [index, face] of eyes.entries()) {
    if (focus.tracking !== null && index !== focus.tracking) continue
    for (const side of ['left', 'right'] as const) {
      if (face.hidden === side) continue
      const point = project(camera, face[side])
      if (!inside(point)) continue
      const radius = Math.hypot(point.x - aim.x, point.y - aim.y)
      if (!automatic && radius > limit) continue
      const chosen =
        s.eye === 'auto' ? (focus.trackingEye ?? (wink && automatic ? 'right' : null)) : s.eye
      const preferred = chosen === null || chosen === side
      const score = (preferred ? 0 : 100) + (automatic ? index * 10 + point.distance : radius)
      if (!best || score < best.score) best = { ...point, side, index, score }
    }
  }
  return best
}

// Zero is reserved for the scene's main landmark. If Servo has acquired
// a bird, keep its individual index even when another passes closer.
function findAnimal(
  camera: T.PerspectiveCamera,
  animals: readonly T.Vector3[],
  focus: Focus,
  aim: Point,
) {
  let best: { point: T.Vector3; index: number; radius: number } | undefined
  for (const [i, point] of animals.entries()) {
    if (focus.tracking !== null && focus.tracking !== i + 1) continue
    const p = project(camera, point)
    if (!inside(p)) continue
    const radius = Math.hypot(p.x - aim.x, p.y - aim.y)
    if (!best || radius < best.radius) best = { point, index: i + 1, radius }
  }
  return best
}

interface FrameOptions {
  guide?: boolean
  card?: Frame['card']
  cameraTime?: number
  area?: SensorArea
  jpegFine?: boolean
  portrait?: boolean
  bracketEV?: number
  eyes?: World['eyes']
  animals?: World['animals']
  wink?: boolean
  foreground?: T.Vector3 | undefined
  reading?: Reading | undefined
  manualRate?: number | undefined
  operations?: LessonShot['operations'] | undefined
}

export function computeFrame(
  camera: T.PerspectiveCamera,
  state: CameraState,
  info: SceneInfo,
  pose: Pose,
  subject: T.Vector3,
  time: number,
  focus: Focus,
  movie: MovieSettings | null,
  options: FrameOptions = {},
): Frame {
  const { area = '3:2', portrait = false, bracketEV = 0, eyes, reading, manualRate } = options
  const crop = movie ? movieCrop(state, movie) : sensorCrop(area, portrait)
  const aspect = sensorAspect(area, movie, portrait)
  const projection = projectionMm(state)
  // Preserve precision on distant trim while keeping the parapet or
  // a nearby observation scope in view when turning on the same deck.
  const range = Math.hypot(subject.x - pose.x, subject.y - pose.y, subject.z - pose.z)
  camera.near = T.MathUtils.clamp(0.002 * range, 0.018, 0.24)
  frameCamera(camera, pose, projection, aspect, crop)
  const reference = project(camera, subject)
  const { x, y } = reference
  // Keep the lesson's projected coordinates for grading. Once it is out of
  // sight, focus on what the lens sees, even if the old target is behind us.
  const turned = info.theme === 'landscape' && !inside(reference)
  const distance = turned ? (focus.depth ?? info.backgroundDistanceM) : reference.distance
  const meter =
    focus.ae ??
    (options.card ? info.ev100 : sceneMeter(state, info, x, y, distance, reading, aspect, crop))
  const s = movie
    ? resolveMovie(state, meter, info.kelvin, movie)
    : resolveCamera(state, meter, info.kelvin, bracketEV)
  const cameraTime = options.cameraTime ?? time
  const flicker = frameLight(info.id, s, cameraTime)
  const centerOnly = movie ? !!movie.digitalZoom : s.mode === 'Filter' && s.filter === 'fisheye'
  const af = centerOnly ? centre : (focus.point ?? centre)
  const extent = areaSize[s.afArea]
  const detected = detects(s, info, focus.tracking !== null)
  const autoFace =
    options.guide &&
    s.af === 'mf' &&
    !focus.point &&
    detected &&
    (info.theme === 'people' || info.id === 'backlit-portrait')
  const eye =
    !centerOnly &&
    !focus.positioning &&
    eyes &&
    !options.foreground &&
    detected &&
    s.eye !== 'off' &&
    (s.af !== 'mf' || autoFace)
      ? findEye(camera, autoFace ? { ...s, afArea: 'whole' } : s, eyes, focus, options.wink)
      : null
  const animal =
    options.animals && !centerOnly && s.subject === 'animals' && s.af !== 'mf' && !focus.positioning
      ? findAnimal(camera, options.animals, focus, af)
      : undefined
  const targetPoint = animal?.point ?? options.foreground ?? focusTarget(s, info.id, subject)
  const target = targetPoint === subject ? reference : project(camera, targetPoint)
  const nearTarget = Math.abs(target.x - af.x) <= extent && Math.abs(target.y - af.y) <= extent
  const automatic =
    !centerOnly &&
    ((focus.tracking !== null && (focus.tracking === 0 || !!animal)) ||
      (focus.point === null && s.afArea === 'whole' && (detected || !!animal)))
  const onTarget =
    inside(target) &&
    (automatic ||
      (s.afArea !== 'whole'
        ? nearTarget
        : Math.hypot(af.x - target.x, af.y - target.y) < (focus.point === null ? 0.16 : 0.065)))
  const afPoint = eye
    ? { x: eye.x, y: eye.y }
    : s.af === 'mf'
      ? autoFace && inside(target)
        ? { x: target.x, y: target.y }
        : af
      : !focus.positioning && onTarget && (automatic || s.afArea === 'whole')
        ? { x: target.x, y: target.y }
        : af
  const targetIndex = eye?.index ?? (onTarget ? (animal?.index ?? 0) : null)
  const eyeTarget = eye?.side ?? null
  const backgroundDistanceM = turned
    ? Math.max(distance, info.backgroundDistanceM)
    : Math.max(0.08, distance + info.backgroundDistanceM - info.subjectDistanceM)
  const depth =
    focus.lock ??
    eye?.distance ??
    (onTarget ? target.distance : (focus.depth ?? backgroundDistanceM))
  const tooClose = !options.card && s.af !== 'mf' && depth < minFocusDistance(s)
  const distanceM = s.af === 'mf' ? state.focusDistanceM : Math.max(s.minFocusM, depth)
  const adjusted = { ...state, focusDistanceM: distanceM }
  // The first AF pass picks a physical target using the current angle of view.
  // Reproject and meter once at its actual focus distance, preserving that
  // target even if the narrower field shifts the AF point off the object.
  if (state.lens === 'rf85' && projection !== projectionMm(adjusted)) {
    return computeFrame(
      camera,
      adjusted,
      info,
      pose,
      subject,
      time,
      { ...focus, lock: depth },
      movie,
      options,
    )
  }
  const settings = { ...s, focusDistanceM: distanceM, shakePx: s.shakePx * crop }
  settings.dof = depthOfField(settings, FULL_FRAME)
  const slope = ((x - 0.5) * 36) / (projection * crop)
  const slopeY = ((0.5 - y) * 36) / (aspect * projection * crop)
  const motion = info.speed
    ? movingTarget(
        info,
        camera.quaternion,
        time,
        settings.effectiveShutterSeconds,
        distance,
        slope,
        slopeY,
      )
    : null
  const follow = !movie && s.mode === 'SCN' && s.scn === 'panning' && inside({ x, y })
  const panTarget = motion?.rate ?? 0
  const panSpeed = manualRate ?? (follow ? panTarget : 0)
  const residual = motion
    ? Math.hypot(
        motion.lateral - motion.radius * panSpeed,
        motion.vertical - motion.verticalRadius * panSpeed,
      )
    : 0
  const motionPx = subjectBlurPx(
    { ...settings, shutterSeconds: settings.effectiveShutterSeconds },
    residual,
    distance,
    FULL_FRAME,
    1500 * crop,
  )
  return {
    x,
    y,
    scene: info.id,
    ...(info.id === 'lake' && { sailMargins: sailMargins(camera, subject, time) }),
    ...(options.card && { card: options.card }),
    prefocused: focus.prefocused,
    operations: options.operations ?? [],
    ...(info.lighting && { lighting: info.lighting }),
    state: adjusted,
    settings,
    time,
    cameraTime,
    flicker,
    meter,
    lightSpan: reading?.span ?? 12,
    pose,
    afPoint,
    eyeTarget,
    targetIndex,
    tooClose,
    approachMps: motion?.approachMps ?? 0,
    bracketEV,
    panSpeed,
    panTarget,
    manualPan: manualRate !== undefined,
    crop,
    movie,
    area,
    jpegFine: options.jpegFine ?? true,
    portrait,
    subjectDistanceM: turned && animal && onTarget ? target.distance : distance,
    backgroundDistanceM,
    motionPx: options.card ? 0 : motionPx,
    shakePx: settings.shakePx,
    exposureStops: settings.deviationStops + info.ev100 - meter + flicker.offsetEV,
  }
}

/** R8 meters use clicks of the chosen exposure increment. Keep the
 * continuous photometric error in Frame for rendering and analysis. */
export function exposureDisplay({ settings: s, bracketEV, movie }: Frame) {
  const step = !movie && s.exposureStep === 'half' ? 2 : 3
  const automatic = s.actualMode !== 'B' && (s.autoShutter || s.autoAperture || s.autoIso)
  const target = s.compensation + bracketEV + (s.actualMode === 'A+' ? s.assistBrightness : 0)
  const error = s.deviationStops - target
  const limit = automatic && Math.abs(error) > 0.5
  return {
    step,
    stops: automatic ? target : Math.round(s.deviationStops * step) / step,
    error: limit ? error : 0,
    shutterSeconds: limit && s.autoShutter,
    aperture: limit && s.autoAperture,
    iso: limit && s.autoIso && ((!s.autoShutter && !s.autoAperture) || s.actualMode === 'Fv'),
  }
}

export function canHalfLock(frame: Frame) {
  return (
    frame.settings.af === 'oneShot' ||
    (frame.settings.af === 'aiFocus' && frame.motionPx === 0 && frame.approachMps === 0)
  )
}

export function locksMeter(s: CameraState) {
  return effectiveMetering(s) === 'evaluative'
}
