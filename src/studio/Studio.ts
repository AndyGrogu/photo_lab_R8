import { countdownSecondMs } from './countdown'
import * as T from 'three'
import { isUserStyle } from '../camera/pictureStyles'
import { longExposure } from '../camera/longExposure'
import {
  activeFilter,
  activeMovieFilter,
  actualMode,
  aebOffsets,
  afterStill,
  powerOffCamera,
  cameraOptions,
  DEFAULT_MOVIE,
  isBasic,
  lensForFocalLength,
  movieOptions,
  updateCamera,
  updateMovieCamera,
  updateMovieSettings,
  type CameraField,
  type CameraOptions,
  type CameraState,
  type MovieSettings,
} from '../camera'
import {
  CONTROL_BUTTONS,
  CONTROL_DIALS,
  DEFAULT_CONTROLS,
  readControls,
  ringDirection,
  ringField,
  writeControls,
  type ControlMaps,
} from '../camera/controlMaps'
import { EMPTY_HISTOGRAM, channelBins } from '../optics/histogram'
import { projectionMm } from '../optics/rf85'
import type { Lesson, Point } from '../courses'
import { SCENES, sceneAtLight } from '../world/catalog'
import { lookouts, type Vista } from '../world/lookouts'
import type { StudioLighting } from '../world/lighting'
import type { SceneId } from '../world/types'
import { sceneMeter, type Reading } from '../world/meter'
import { MovieTake } from './take'
import { steppedPoint } from './afPoint'
import { DEFAULT_AIDS, readFocusAids, readGuide, type FocusAids } from '../camera/manualFocus'
import { movieFrameRate } from './playback'
import { PanMotion } from './panning'
import { Sweep, autoPanorama, type Panorama } from './panorama'
import { compositeFrame, focusLayer, type FocusSeries } from './focusSeries'
import { Sensor, type Picture } from './sensor'
import { allowedSizes, photoSize, sensorAspect, type JpegSize, type SensorArea } from './format'
import {
  canHalfLock,
  centre,
  computeFrame,
  frameTarget,
  freshFocus,
  inside,
  locksMeter,
  preset,
  viewpoint,
  type Frame,
  type Pose,
} from './frame'

import type { Operation } from '../courses/chapters/operations'
import { isPortrait } from '../portrait/catalog'
import { duration as smileLength, smileAt } from '../portrait/rig/reaction'
import { cuePose, startDirecting } from '../portrait/direction/coaching'
import {
  aimAt,
  observations,
  planPosition,
  placeCamera,
  station,
  type Position,
} from '../portrait/scene/framing'
import { stories } from '../portrait/stories'
import { adjustPose, seated } from '../portrait/session'
import { locationRadius } from '../world/locations/radius'
import type { Directing, Pose as ModelPose, PortraitLight } from '../portrait/types'

export interface Setup {
  training?: boolean
  direction?: Directing
  vertical?: boolean
  operations?: Operation[]
  state: CameraState
  movie?: MovieSettings
  pose: Pose
  seconds: number
  lighting?: StudioLighting
  point?: Point
  demoLock?: boolean
}

export function setup(id: SceneId, lesson?: Lesson, demo = false): Setup {
  const info = SCENES[id]
  const base = preset(info, demo ? lesson?.demo : lesson?.start)
  const movie =
    lesson?.movie &&
    updateMovieSettings(base, DEFAULT_MOVIE, demo ? lesson.movie.demo : lesson.movie.start)
  const state = movie ? updateMovieCamera(base, {}, movie) : base
  const look = lesson?.look ?? 0
  const portraitTask =
    isPortrait(id) && lesson?.look !== undefined ? stories[id].looks[look] : undefined
  const plan = demo ? portraitTask : undefined
  const pose =
    plan && isPortrait(id)
      ? placeCamera(planPosition(id, plan.view, plan.pose.stance))
      : viewpoint(info, demo ? lesson?.demoDistanceM : undefined)
  return {
    training: !!lesson,
    ...(isPortrait(id) && {
      direction: plan
        ? { look, step: 3, retried: false, model: plan.pose, light: plan.view.light ?? 'ambient' }
        : startDirecting(look, portraitTask ? cuePose(portraitTask.pose, 0) : undefined),
    }),
    ...(lesson && { vertical: plan?.view.vertical ?? false }),
    ...(info.lighting && {
      lighting: { ...info.lighting, ...(demo ? lesson?.demoLighting : lesson?.startLighting) },
    }),
    ...(movie && { movie }),
    ...(demo &&
      lesson && {
        operations: lesson.goals.flatMap((goal) =>
          goal.type === 'operation' ? [goal.action] : [],
        ),
      }),
    state,
    pose,
    seconds: demo ? (lesson?.demoTime ?? 0) : 0,
    // A wide starting composition shows the feet and the weight shift. The
    // photographer chooses the final crop only after watching each response.
    ...(!demo && portraitTask && { point: { x: 0.5, y: 0.185 } }),
    ...(demo && lesson?.demoPoint ? { point: lesson.demoPoint } : {}),
    ...(demo && lesson?.demoMeterLock ? { demoLock: true } : {}),
  }
}

export type Quality = 'auto' | 'detail' | 'performance'

const clamp = T.MathUtils.clamp

/** Scene clock and camera rig. React only receives UI snapshots. A parked
 * camera in a static scene consumes no animation frames. */
export class Studio {
  keyBearing = 0
  private sensor: Sensor
  private listeners = new Set<() => void>()
  private version = 0
  private raf = 0
  private last = 0
  private lastSignal = 0
  private lastHistogram = 0
  private light?: Reading
  private metering = false
  private lastMeter = 0
  private measuredFrame: Frame | null = null
  private fastUntil = 0
  private reading = false
  private resize: ResizeObserver
  private focus = freshFocus()
  private keys = new Set<string>()
  private standardControl = false
  private lastAf: Exclude<CameraState['af'], 'mf'> = 'servo'
  private personalControls = readControls()
  controls = this.personalControls
  trainingControls = false
  meterTimer = 8
  private aeEnd = 0
  private aeUntil = 0
  private aeManual = false
  private operations: Operation[] = []
  private stills: CameraState | null = null
  private _active = true
  private recordingFromStill = false
  private pending = 0
  private lastWidth = 0
  private frameMs = 16
  private budget = 1440
  private halfEnd = 0
  private disposed = false

  direction: Directing | undefined
  private posePreview?: { direction: Directing; pose: Pose }
  private smileStart: number | null = null
  scene = SCENES.lake
  state = preset(this.scene)
  pose = viewpoint(this.scene)
  frame: Frame
  seconds = 0
  busy = false
  powered = true
  locked = false
  loading = true
  failed = false
  private halfAction: 'meter' | 'af' | 'touch' | null = null
  get half() {
    return this.halfAction !== null
  }
  get afActive() {
    return this.halfAction === 'af' || this.halfAction === 'touch'
  }
  get singleAF() {
    return this.halfAction === 'touch' || canHalfLock(this.frame)
  }
  private personalAids = readFocusAids(
    globalThis.window?.localStorage?.getItem('r8.focus-aids') ?? null,
  )
  aids = this.personalAids
  private guideDepth: number | null = null
  private guideSampleTime = 0
  setAids(patch: Partial<FocusAids>) {
    this.aids = { ...this.aids, ...patch }
    if (!this.trainingControls) {
      this.personalAids = this.aids
      window.localStorage.setItem('r8.focus-aids', JSON.stringify(this.aids))
    }
    this.refresh()
  }
  get guideVisible() {
    return (
      this.aids.guide &&
      this.frame.settings.af === 'mf' &&
      this.magnification === 1 &&
      !this.movie?.digitalZoom &&
      !this.card
    )
  }
  get guide() {
    return this.guideVisible ? readGuide(this.frame.settings, this.guideDepth) : null
  }
  get peakVisible() {
    return (
      this.aids.peaking && this.magnification === 1 && this.frame.settings.af === 'mf' && !this.card
    )
  }
  card: Frame['card']
  get canPlaceCard() {
    return (
      !this.movie &&
      !isBasic(this.state) &&
      !this.creativeFilter &&
      this.state.style !== 'monochrome' &&
      !isUserStyle(this.state.style) &&
      this.state.hdr === 'off' &&
      !this.state.focusBracket &&
      !this.state.aeb &&
      !this.state.wbBracket
    )
  }
  placeCard(card: Frame['card']) {
    this.card = card
    this.clearFocus()
    this.refresh()
  }
  awbPriority: 'auto' | 'white' = 'auto'
  private previewMeter: number | null = null
  private balancePreview: Partial<Pick<Frame['settings'], 'wbKelvin' | 'wbAB' | 'wbGM'>> | null =
    null
  previewBalance(value: Studio['balancePreview']) {
    this.balancePreview = value
    this.invalidate()
  }
  get previewing() {
    return this.previewMeter !== null
  }
  bracketIndex = 0
  playing = false
  slow = false
  private get ballSport() {
    return this.scene.id === 'tennis' || this.scene.id === 'hoop'
  }
  get slowRate() {
    return this.scene.id === 'tennis' ? 0.05 : 0.2
  }
  // Practice speed belongs only to the stills viewfinder. Shutter samples,
  // burst intervals and movie acquisition always use real scene seconds.
  get previewRate() {
    return this.slow && !this.movie ? this.slowRate : 1
  }
  histogram = EMPTY_HISTOGRAM
  rgbHistogram = channelBins(new Uint8Array(0))
  showHistogram = false
  movie: MovieSettings | null = null
  videoPrefs = DEFAULT_MOVIE
  private movieAF: 'servo' | 'oneShot' = 'servo'
  private take: MovieTake | null = null
  get recording() {
    return !!this.take
  }
  get gradingFrame() {
    return this.take?.first ?? this.frame
  }
  fullVideo = false
  quality: Quality = 'auto'
  private backDisplays = new Set<HTMLCanvasElement>()
  private lastDisplay = 0

  attachDisplay(surface: HTMLCanvasElement) {
    this.backDisplays.add(surface)
    this.invalidate()
    return () => {
      this.backDisplays.delete(surface)
    }
  }
  size: JpegSize = 'S2'
  fine = true
  area: SensorArea = '3:2'
  private upright = false
  magnification: 1 | 5 | 10 = 1
  private zoomMeter = 0
  private zoomCentre = { x: 0.5, y: 0.5 }
  private useHandPan = false
  private pan = new PanMotion()
  autoPan = true
  sweep: Sweep | null = null

  constructor(readonly canvas: HTMLCanvasElement) {
    this.sensor = new Sensor(canvas)
    this.frame = computeFrame(
      this.sensor.camera,
      this.state,
      this.scene,
      this.pose,
      new T.Vector3(0, 1.5, -18),
      0,
      this.focus,
      null,
    )
    this.resize = new ResizeObserver(() => this.invalidate())
    this.resize.observe(canvas)
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn)
    return () => {
      this.listeners.delete(fn)
    }
  }
  snapshot = () => this.version
  notify = () => {
    this.version++
    this.listeners.forEach((fn) => fn())
  }
  // The state and movie settings are replaced on edit. All controls in the
  // same frame can share the lists, including the ISO and shutter ranges.
  private available?: { state: CameraState; movie: MovieSettings | null; choices: CameraOptions }
  get options() {
    const { state, movie } = this
    if (this.available?.state !== state || this.available.movie !== movie)
      this.available = {
        state,
        movie,
        choices: movie ? movieOptions(state, movie) : cameraOptions(state),
      }
    return this.available.choices
  }
  setControls(patch: Partial<ControlMaps>) {
    const previous = this.controls
    this.controls = { ...previous, ...patch }
    if (!this.trainingControls) {
      this.personalControls = this.controls
      writeControls(this.controls)
    }
    if (!this.movie && this.controls.still.half !== previous.still.half) {
      this.clearFocus()
      this.refresh()
    } else this.notify()
  }
  resetControls() {
    const { still, movie, dials } = DEFAULT_CONTROLS
    const changed =
      CONTROL_BUTTONS.some(
        (k) => this.controls.still[k] !== still[k] || this.controls.movie[k] !== movie[k],
      ) || CONTROL_DIALS.some((k) => this.controls.dials[k] !== dials[k])
    this.setControls({ still, movie, dials })
    if (changed) this.operate('resetControls')
  }
  leaveTraining() {
    this.trainingControls = false
    this.controls = this.personalControls
    this.aids = this.personalAids
    this.clearFocus()
    this.refresh()
  }
  get lensMode() {
    return this.state.af === 'mf'
      ? 'MF'
      : this.state.lens === 'standard' && this.standardControl
        ? 'CONTROL'
        : 'AF'
  }
  get controlRing() {
    return this.state.lens !== 'standard' || this.lensMode === 'CONTROL'
  }
  get ringKey() {
    return ringField(this.controls.dials.ring)
  }
  get canTurnRing() {
    const key = this.ringKey
    return (
      this.controlRing &&
      (!this.controls.dials.ring.startsWith('meter:') || this.half) &&
      !!key &&
      !!this.options[key] &&
      !this.locked &&
      this.ready &&
      !isBasic(this.state)
    )
  }
  setLensMode(position: 'AF' | 'CONTROL' | 'MF') {
    if (position === 'MF') {
      this.set({ af: 'mf' })
      return
    }
    if (this.state.lens === 'standard') this.standardControl = position === 'CONTROL'
    if (this.state.af === 'mf') {
      const modes = this.options.af!
      this.set({ af: modes.includes(this.lastAf) ? this.lastAf : modes[0]! })
    } else this.notify()
  }
  controlStep(steps: number) {
    if (!this.canTurnRing) return
    const previous = this.state.iso
    this.step(this.ringKey!, ringDirection(this.controls, steps))
    if (this.controls.dials.ring === 'iso' && this.state.iso !== previous) this.operate('ringIso')
  }

  get brackets() {
    return this.movie ? [0] : aebOffsets(this.state)
  }
  get filterEffect() {
    return this.movie ? activeMovieFilter(this.state, this.movie) : activeFilter(this.state)
  }
  get creativeFilter() {
    return this.filterEffect !== 'off'
  }
  get centreOnly() {
    return this.movie
      ? !!this.movie.digitalZoom
      : this.state.mode === 'Filter' && this.state.filter === 'fisheye'
  }
  get miniature() {
    return this.filterEffect === 'miniature'
  }
  get canMagnify() {
    return !this.creativeFilter && !this.panorama && !this.recording && !this.movie?.digitalZoom
  }
  get magnifier() {
    const width = 1 / this.magnification
    return {
      x: clamp(this.zoomCentre.x - width / 2, 0, 1 - width),
      y: clamp(this.zoomCentre.y - width / 2, 0, 1 - width),
      width,
    }
  }
  zoomView(power: 1 | 5 | 10) {
    if (this.magnification === 1) {
      this.zoomCentre = this.frame.afPoint
      this.zoomMeter = this.frame.meter
    }
    this.magnification = power
    this.refresh()
  }
  cycleZoom() {
    if (this.canMagnify)
      this.zoomView(this.magnification === 1 ? 5 : this.magnification === 5 ? 10 : 1)
  }
  panView(dx: number, dy: number) {
    const { x, y, width } = this.magnifier
    this.zoomCentre = { x: x + width * (0.5 + dx), y: y + width * (0.5 + dy) }
    this.refresh(true)
  }
  get aeLocked() {
    return this.lockedExposure !== null
  }
  get lockedExposure() {
    return this.magnification > 1 ? this.zoomMeter : (this.previewMeter ?? this.focus.ae)
  }
  get ready() {
    return this.powered && !this.busy && !this.loading && !this.failed
  }
  get lookout() {
    return lookouts[this.scene.id]
  }
  get canPlay() {
    if (this.lookout) return this.sensor.animated
    return (
      this.scene.speed > 0 ||
      ['lake', 'dusk', 'stars', 'waterfall', 'skyline', 'windmill', 'lighthouse', 'crane'].includes(
        this.scene.id,
      )
    )
  }
  get canPan() {
    return (
      !this.movie &&
      this.scene.speed > 0 &&
      ((this.state.mode === 'SCN' && this.state.scn === 'panning') ||
        this.mode === 'Tv' ||
        this.mode === 'M')
    )
  }
  get manualPan() {
    return this.canPan && this.useHandPan
  }
  setManualPan(value: boolean) {
    this.useHandPan = value
    this.keys.clear()
    this.pan.reset()
    this.refresh()
  }
  get panorama() {
    return !this.movie && this.state.mode === 'SCN' && this.state.scn === 'panorama'
  }
  get activeArea(): SensorArea {
    return this.panorama ? '3:2' : this.area
  }
  get portrait() {
    return this.upright && !this.movie && !this.panorama
  }
  get aspect() {
    return sensorAspect(this.activeArea, this.movie, this.portrait)
  }
  get canTurn() {
    return this.ready && !this.movie && !this.panorama && this.area !== '1:1'
  }
  turnCamera() {
    this.setFormat(this.area, this.size, !this.upright)
  }
  get composite() {
    return this.state.focusBracket && this.state.focusComposite
  }
  get outputSize() {
    return this.composite ? 'L' : this.size
  }
  get dimensions() {
    return photoSize(this.area, this.outputSize, this.portrait)
  }
  setFormat(area: SensorArea, size: JpegSize, portrait = this.upright, fine = this.fine) {
    this.upright = portrait
    this.area = area
    delete this.light
    this.measuredFrame = null
    this.size = allowedSizes(area).includes(size) ? size : 'L'
    this.fine = this.size === 'S2' || fine
    this.clearFocus()
    this.refresh()
  }
  get pixelWidth() {
    return this.lastWidth
  }
  get active() {
    return this._active
  }
  set active(value: boolean) {
    this._active = value
    if (!value) this.smileStart = null
    this.keys.clear()
    this.last = 0
    if (value) this.invalidate()
  }

  async load(
    id: SceneId,
    initial: Setup = setup(id),
    movie: MovieSettings | null = initial.movie ?? null,
  ) {
    const token = ++this.pending
    this.loading = true
    this.failed = false
    this.scene = SCENES[id]
    delete this.light
    this.measuredFrame = null
    this.previewMeter = null
    this.keys.clear()
    this.clearFocus()
    this.notify()
    try {
      if (!(await this.sensor.load(id)) || token !== this.pending) return
      this.powered = true
      this.locked = false
      this.movie = movie
      if (initial.movie) this.stills = preset(this.scene)
      else if (!movie) this.stills = null
      this.recordingFromStill = false
      this.restore(initial)
      this.slow = this.ballSport
      const autoPlay =
        this.scene.speed > 0 ||
        ['waterfall', 'skyline'].includes(id) ||
        (!!this.lookout && this.canPlay && id !== 'arches')
      this.playing = (movie ? this.canPlay : !this.ballSport && autoPlay) && !initial.point
      this.loading = false
      this.last = 0
      this.lastHistogram = 0
      this.invalidate()
      this.notify()
    } catch (error) {
      if (token !== this.pending) return
      console.error(error)
      this.loading = false
      this.failed = true
      this.notify()
    }
  }

  private lightStudio(lighting: StudioLighting) {
    this.scene = { ...this.scene, lighting, ev100: lighting.ev100, kelvin: lighting.kelvin }
    this.sensor.lightStudio(lighting)
    this.measuredFrame = null
    delete this.light
  }
  setLighting(patch: Partial<StudioLighting>) {
    this.lightStudio({ ...this.scene.lighting!, ...patch })
    this.refresh(true)
  }

  /** Record the physical operation separately from the resulting value. */
  operate(key: Operation, done = true) {
    const active = this.operations.filter(
      (item) => item !== key && !(key.startsWith('grid') && item.startsWith('grid')),
    )
    this.operations = done ? [...active, key] : active
    this.frame = { ...this.frame, operations: this.operations }
    this.notify()
  }

  private restore(initial: Setup) {
    this.card = undefined
    this.awbPriority = initial.state.wb === 'white' ? 'white' : 'auto'
    this.trainingControls = !!initial.training
    this.controls = this.trainingControls ? DEFAULT_CONTROLS : this.personalControls
    this.aids = this.trainingControls ? DEFAULT_AIDS : this.personalAids
    if (this.trainingControls) this.standardControl = false
    this.operations = initial.operations ?? []
    if (initial.vertical !== undefined) this.upright = initial.vertical
    this.smileStart = null
    this.direction = initial.direction
    if (this.direction) {
      this.sensor.poseActor(this.direction.model)
      this.sensor.actor!.watch(new T.Vector3(initial.pose.x, initial.pose.y, initial.pose.z))
    }
    if (initial.lighting) this.lightStudio(initial.lighting)
    this.useHandPan = false
    this.pan.reset()
    this.bracketIndex = 0
    this.state = this.movie ? updateMovieCamera(initial.state, {}, this.movie) : initial.state
    this.sweep = null
    this.seconds = initial.seconds
    const target = this.sensor.subject(this.seconds)
    this.pose = initial.point
      ? frameTarget(
          initial.pose,
          target,
          initial.point,
          projectionMm(this.state),
          this.aspect,
          this.portrait ? 1.5 : 1,
        )
      : initial.pose
    this.clearFocus()
    this.measure()
    if (initial.demoLock) {
      this.focus.ae = sceneMeter(this.state, this.scene)
      this.aeManual = true
      this.measure()
    }
  }

  restoreView(frame: Frame) {
    this.setFormat(frame.area, this.size, frame.portrait)
    this.set({ lens: frame.settings.lens, focalLengthMm: frame.settings.focalLengthMm })
    this.pose = { ...frame.pose }
    this.clearFocus()
    this.refresh(true)
  }

  apply(initial: Setup) {
    this.movie = initial.movie ?? null
    this.restore(initial)
    this.playing = !!this.movie && this.canPlay
    this.refresh()
  }

  private measure(
    panRate = this.manualPan ? this.pan.current(performance.now()) : undefined,
    state = this.state,
  ) {
    const actor = this.sensor.actor
    const { direction, pose } = this.posePreview ?? this
    if (actor && direction) {
      const camera = new T.Vector3(pose.x, pose.y, pose.z)
      actor.watch(camera)
      this.keyBearing = this.sensor.stagePortrait(direction, camera)
      this.scene = sceneAtLight(actor.id, direction.light)
    }
    this.frame = computeFrame(
      this.sensor.camera,
      state,
      this.scene,
      pose,
      this.sensor.subject(this.seconds),
      this.seconds,
      this.previewing || this.magnification > 1
        ? { ...this.focus, ae: this.lockedExposure }
        : this.focus,
      this.movie,
      {
        cameraTime: this.movie
          ? this.take
            ? (performance.now() - this.take.start) / 1000
            : 0
          : this.seconds,
        area: this.activeArea,
        jpegFine: this.composite || this.panorama || this.fine,
        portrait: this.portrait,
        bracketEV: this.brackets[this.bracketIndex]!,
        card: this.card,
        eyes: this.card ? undefined : this.sensor.eyes,
        animals: this.card ? undefined : this.sensor.animals,
        wink: direction?.model.expression === 'wink' && direction.model.moment === undefined,
        foreground: this.card ? undefined : actor?.foreground,
        guide: this.aids.guide,
        reading: this.light,
        manualRate: panRate,
        operations: this.operations,
      },
    )
    if (actor && direction && !this.card)
      this.frame.direction = observations(actor, this.sensor.camera, pose, direction)
    // With AF on a separate button, moving the camera must not refocus it.
    if (!this.posePreview && !this.half && this.separateAF && this.focus.lock === null)
      this.focus.lock = this.frame.settings.focusDistanceM
  }

  private refresh(moving = false) {
    if (!this.loading && !this.failed) this.measure()
    if (moving) this.fastUntil = performance.now() + 145
    this.invalidate()
    this.notify()
  }

  set(patch: Partial<CameraState>) {
    if (patch.wb === 'auto' || patch.wb === 'white') this.awbPriority = patch.wb
    if (
      patch.mode ||
      patch.shootFilter ||
      patch.hdr ||
      patch.focusBracket !== undefined ||
      patch.aeb !== undefined ||
      patch.wbBracket !== undefined ||
      patch.aebOrder ||
      patch.aebCount ||
      patch.drive ||
      patch.exposureStep
    )
      this.bracketIndex = 0
    if (
      patch.mode ||
      patch.scn ||
      patch.filter ||
      patch.shootFilter ||
      patch.vehicleSpot !== undefined ||
      patch.lens ||
      patch.af ||
      (patch.afArea && !this.half) ||
      patch.subject ||
      patch.eye ||
      patch.servoWhole !== undefined
    ) {
      this.clearFocus()
    }
    if (patch.af === 'mf' && this.state.af !== 'mf') this.lastAf = this.state.af
    if (patch.af === 'mf' && patch.focusDistanceM === undefined)
      patch = { ...patch, focusDistanceM: this.frame.settings.focusDistanceM }
    if (this.movie) {
      const limits =
        patch.extendedIso === undefined ? {} : { movieIsoMax: patch.extendedIso ? 102400 : 25600 }
      this.movie = updateMovieSettings({ ...this.state, ...patch }, this.movie, limits)
      this.state = updateMovieCamera(this.state, patch, this.movie)
    } else this.state = updateCamera(this.state, patch)
    if (this.card && (!this.canPlaceCard || patch.mode || patch.wb)) this.card = undefined
    this.refresh(patch.focalLengthMm !== undefined || patch.focusDistanceM !== undefined)
  }

  step(field: CameraField, direction: number) {
    const options = this.options[field] as readonly CameraState[CameraField][] | undefined
    if (!options) return
    const active = field === 'af' ? this.frame.settings.af : this.state[field]
    const i = clamp(options.indexOf(active) + direction, 0, options.length - 1)
    this.set({ [field]: options[i] })
  }

  switchMovie(quick = false) {
    this.card = undefined
    this.bracketIndex = 0
    this.clearFocus()
    if (this.movie) {
      this.videoPrefs = this.movie
      if (this.state.af === 'servo' || this.state.af === 'oneShot') this.movieAF = this.state.af
      this.state = updateCamera(this.stills!, {
        lens: this.state.lens,
        focalLengthMm: this.state.focalLengthMm,
        tripod: this.state.tripod,
        isOn: this.state.isOn,
        ...(!this.recordingFromStill ? { mode: this.state.mode } : {}),
      })
      this.recordingFromStill = false
      this.stills = null
      this.movie = null
      if (this.ballSport) {
        this.playing = false
        this.seconds = 0
      }
    } else {
      this.stills = this.state
      if (quick) {
        this.recordingFromStill = true
        this.state = updateCamera(this.state, {
          mode: ['Hybrid', 'A+'].includes(this.state.mode) ? 'A+' : 'P',
        })
      }
      this.movie = updateMovieSettings(this.state, this.videoPrefs, {})
      this.state = updateMovieCamera(
        this.state,
        { af: this.state.af === 'mf' ? 'mf' : this.movieAF },
        this.movie,
      )
      this.playing = this.canPlay
    }
    this.refresh()
  }
  setMovie(patch: Partial<MovieSettings>) {
    if (patch.movieFilter || patch.shootMovieFilter || patch.digitalZoom !== undefined)
      this.clearFocus()
    else this.magnification = 1
    this.movie = updateMovieSettings(this.state, this.movie!, patch)
    this.state = updateMovieCamera(
      this.state,
      { extendedIso: this.movie.movieIsoMax > 25600 },
      this.movie,
    )
    this.refresh()
  }
  get movieWidth() {
    return this.fullVideo ? (this.movie!.resolution === '4K' ? 3840 : 1920) : 1280
  }
  get movieRate() {
    return movieFrameRate(this.movie!)
  }
  beginRecording(start: number) {
    this.magnification = 1
    this.play(this.canPlay)
    this.take = new MovieTake(this.frame, this.movieWidth, this.movieRate, start)
    this.notify()
  }
  stopRecording() {
    const take = this.take!
    this.take = null
    take.stop(this.frame, performance.now())
    return take
  }
  async developMovie(take: MovieTake, progress: (n: number) => boolean) {
    this.busy = true
    this.notify()
    try {
      const { developMovie } = await import('./webm')
      return await developMovie(
        take,
        this.canvas,
        (f) => this.sensor.renderMovieFrame(f, take.width),
        progress,
      )
    } finally {
      this.busy = false
    }
  }
  get quickMovie() {
    return this.recordingFromStill
  }

  private clearFocus() {
    this.focus = freshFocus()
    this.guideDepth = null
    this.magnification = 1
    this.previewMeter = null
    this.aeManual = false
    this.clearAETimer()
    this.halfAction = null
    this.rejected = false
    window.clearTimeout(this.halfEnd)
  }
  setMeterTimer(seconds: number) {
    this.meterTimer = seconds
    if (this.aeEnd) this.timeAE()
    this.notify()
  }
  private clearAETimer() {
    window.clearTimeout(this.aeEnd)
    this.aeEnd = this.aeUntil = 0
  }
  private timeAE(deadline = performance.now() + this.meterTimer * 1000) {
    this.clearAETimer()
    this.aeUntil = deadline
    this.aeEnd = window.setTimeout(() => {
      this.aeEnd = this.aeUntil = 0
      this.aeManual = false
      // Finish a held exposure or burst with the same meter reading.
      if (!this.half) {
        this.focus.ae = null
        this.refresh()
      }
    }, deadline - performance.now())
  }
  toggleAE() {
    // Stills: every press measures the new composition. Movie AE lock (hold)
    // stays engaged until the same button is pressed again.
    if (this.mode === 'B') return
    this.focus.ae = null
    this.aeManual = !this.movie || !this.aeManual
    if (this.aeManual) {
      this.measure()
      this.focus.ae = this.frame.meter
      if (!this.movie) this.timeAE()
    }
    this.refresh()
  }
  private get separateAF() {
    return !this.movie && !isBasic(this.state) && this.controls.still.half !== 'afOn'
  }
  holdHalf(source: 'shutter' | 'af' | 'touch' = 'shutter') {
    this.rejected = false
    window.clearTimeout(this.halfEnd)
    if (this.direction) this.sensor.advancePose(Infinity)
    // Sample lamp phase once per new press. A parked still-life shot remains
    // stable between presses instead of running a strobing render loop.
    if (!this.half && !this.movie && this.frame.flicker.hz) this.seconds = performance.now() / 1000
    const focus = !this.card && (!this.separateAF || source !== 'shutter')
    const op = this.frame.settings.af
    if (focus && (op === 'servo' || op === 'aiFocus') && source !== 'touch') this.magnification = 1
    if (this.halfAction === 'touch' && focus && source !== 'touch') {
      this.focus.lock = null
      if (!this.aeManual) this.focus.ae = null
    }
    this.halfAction = focus && op !== 'mf' ? (source === 'touch' ? 'touch' : 'af') : 'meter'
    if (focus) {
      this.acquireFocus()
    } else {
      this.focus.lock = this.frame.settings.focusDistanceM
      this.focus.tracking = null
      this.focus.trackingEye = null
      this.measure()
      if (this.mode !== 'B' && this.controls.still.half === 'aeHalf')
        this.focus.ae = this.frame.meter
    }
    this.invalidate()
    this.notify()
  }
  rejected = false
  rejectShot() {
    this.rejected = true
    this.halfEnd = window.setTimeout(() => this.endHalf(), 1800)
    this.notify()
  }
  startHalf(pulse = false) {
    if (!this.ready) return
    if (!this.separateAF) this.focus.prefocused = true
    else if (this.controls.still.half === 'meter') this.operate('halfMeter')
    this.holdHalf()
    if (pulse) this.halfEnd = window.setTimeout(() => this.endHalf(), 1800)
  }
  startAF(pulse = true, physical = true) {
    if (!this.ready) return
    if (
      physical &&
      this.separateAF &&
      this.controls.still.half === 'meter' &&
      this.frame.settings.af !== 'mf'
    )
      this.operate('backFocus')
    this.engageAF(pulse)
  }
  private engageAF(pulse: boolean, source: 'af' | 'touch' = 'af') {
    this.focus.lock = null
    this.focus.prefocused = true
    this.holdHalf(source)
    if (pulse) this.halfEnd = window.setTimeout(() => this.endHalf(), 1800)
  }
  private acquireFocus() {
    if (this.focus.positioning) this.focus.lock = null
    this.focus.positioning = false
    this.measure()
    const { settings, targetIndex } = this.frame
    if (targetIndex === null && settings.af !== 'mf') {
      this.focus.depth = this.sensor.depthAt(this.frame.afPoint) ?? 1000
      this.measure()
    }
    if (
      !this.centreOnly &&
      !this.singleAF &&
      (settings.af === 'servo' || settings.af === 'aiFocus') &&
      (this.movie || settings.servoWhole)
    ) {
      this.focus.tracking = targetIndex
      this.focus.trackingEye = this.focus.point ? this.frame.eyeTarget : null
    }
    if (this.singleAF && !this.frame.tooClose) {
      this.focus.lock = this.frame.settings.focusDistanceM
      if (!this.separateAF && this.mode !== 'B' && locksMeter(this.state))
        this.focus.ae = this.frame.meter
    }
    this.measure()
  }
  endHalf() {
    this.rejected = false
    window.clearTimeout(this.halfEnd)
    this.halfAction = null
    this.focus.tracking = null
    this.focus.trackingEye = null
    this.focus.lock = this.separateAF ? this.frame.settings.focusDistanceM : null
    if (!this.aeManual) this.focus.ae = null
    this.refresh()
  }

  // Placement alone does not start AF. Erase in point selection recentres
  // the point and leaves the lens at its current distance until AF is started.
  moveAF(dx: number, dy: number) {
    if (!this.ready || this.centreOnly || (this.frame.settings.af === 'mf' && !this.guideVisible))
      return
    if (this.half) this.endHalf()
    const focus = this.focus
    focus.point =
      dx || dy
        ? steppedPoint(focus.point ?? this.frame.afPoint, dx, dy, !!this.movie, this.portrait)
        : centre
    focus.positioning = true
    focus.lock = this.frame.settings.focusDistanceM
    focus.tracking = null
    focus.trackingEye = null
    focus.prefocused = false
    focus.depth = null
    this.refresh()
  }
  chooseAF(point: Point | null) {
    if (!this.ready || this.centreOnly) return
    this.focus.point = point
    if (this.frame.settings.af === 'mf') {
      this.focus.positioning = false
      this.refresh()
      return
    }
    this.focus.tracking = null
    this.focus.trackingEye = null
    this.focus.lock = null
    this.focus.depth = null
    // In stills a touch performs One-Shot without changing the selected AF operation.
    this.engageAF(true, point && !this.movie ? 'touch' : 'af')
  }

  get reacting() {
    return this.smileStart !== null
  }
  /** The shoulders and head follow the expression. The photograph records
   * one instant of the response for repeatable playback and focus checks. */
  startSmile() {
    this.sensor.advancePose(Infinity)
    this.smileStart = performance.now()
    this.setMoment(0)
    this.refresh()
  }
  setMoment(time: number) {
    const moment = clamp(time, 0, smileLength)
    const d = this.direction!
    const model = { ...d.model, expression: smileAt(moment).expression, moment }
    this.direction = { ...d, model }
    this.sensor.poseActor(model)
    if (moment >= smileLength) this.smileStart = null
  }
  get posing() {
    return !!this.sensor.actor?.moving
  }
  private subjectPoint() {
    return { x: clamp(this.frame.x, 0.14, 0.86), y: clamp(this.frame.y, 0.13, 0.7) }
  }

  /** Browse with the live actor. Only an accepted take owns the new framing,
   * focus and course progress. Each seat change uses the same original eye line. */
  previewPoses() {
    const original = this.direction!
    const point = this.subjectPoint()
    const projection = projectionMm(this.frame.settings)
    const paused = this.reacting
    this.smileStart = null
    const show = (direction: Directing) => {
      const stance = direction.model.stance
      const reframe =
        stance !== original.model.stance && (seated(stance) || seated(original.model.stance))
      this.sensor.poseActor(direction.model)
      const pose = reframe
        ? aimAt(
            this.sensor.actor!,
            station(this.pose),
            point,
            projection,
            this.aspect,
            this.frame.crop,
          )
        : this.pose
      this.posePreview = { direction, pose }
      this.refresh(true)
    }
    const finish = (apply: boolean) => {
      const draft = this.posePreview
      delete this.posePreview
      if (apply && draft && draft.direction !== original) {
        this.direction = draft.direction
        this.pose = draft.pose
        this.clearFocus()
        this.measuredFrame = null
        delete this.light
      } else {
        if (draft) this.sensor.poseActor(original.model)
        if (paused) this.smileStart = performance.now() - original.model.moment! * 1000
      }
      this.refresh()
    }
    return { show, finish }
  }

  private direct(next: Directing, animate = true) {
    this.smileStart = null
    const last = this.direction!.model.stance
    const reposition = last !== next.model.stance && (seated(last) || seated(next.model.stance))
    this.direction = next
    this.sensor.poseActor(
      next.model,
      animate && this.active && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    )
    this.clearFocus()
    this.measuredFrame = null
    delete this.light
    if (reposition) this.compose({})
    else this.refresh(true)
  }

  /** In a lesson the shutter records the cues actually completed, separately
   * from the gesture itself. A pose preset cannot sign off a conversation. */
  chooseLook(index: number, preset?: ModelPose) {
    this.direct({ ...startDirecting(index, preset), light: this.direction!.light })
  }
  setPortraitLight(light: PortraitLight) {
    this.direction = { ...this.direction!, light }
    this.measuredFrame = null
    delete this.light
    this.refresh()
  }
  say(step: number, correct = true) {
    const d = this.direction!
    if (!correct) {
      this.direction = { ...d, retried: true }
      this.refresh()
      return
    }
    const look = stories[this.scene.id as keyof typeof stories].looks[d.look]!
    this.direct({ ...d, step, model: cuePose(look.pose, step) })
  }
  adjustModel(changes: Partial<ModelPose>) {
    const d = this.direction!
    const model = adjustPose(d.model, changes)
    this.direct(
      { ...d, model },
      !!(changes.stance || changes.hands || changes.gaze || changes.expression),
    )
  }
  compose(patch: Partial<Position>, point?: Point) {
    this.sensor.advancePose(Infinity)
    const focus = point ?? this.subjectPoint()
    const position = { ...station(this.pose), ...patch }
    const actor = this.sensor.actor!
    position.radius = Math.min(position.radius, locationRadius(actor.id, position.bearing))
    this.pose = aimAt(
      actor,
      position,
      focus,
      projectionMm(this.frame.settings),
      this.aspect,
      this.frame.crop,
    )
    this.clearFocus()
    this.refresh(true)
  }

  visit(view: Vista, seconds?: number) {
    if (seconds !== undefined) {
      this.seconds = seconds
      this.playing = false
    }
    this.pose = {
      x: view.x ?? 0,
      y: this.scene.height + (view.lift ?? 0),
      z: view.z ?? 0,
      yaw: -T.MathUtils.degToRad(view.bearing),
      pitch: T.MathUtils.degToRad(view.elevation),
      roll: 0,
    }
    this.pan.reset()
    this.set({ lens: lensForFocalLength(view.mm), focalLengthMm: view.mm })
  }
  resetView() {
    this.pose = viewpoint(this.scene)
    this.pan.reset()
    this.seconds = 0
    if (!this.movie && this.ballSport) this.playing = false
    this.clearFocus()
    this.refresh()
  }
  rotate(dx: number, dy: number) {
    if (this.lookout) this.focus.depth = null
    const angle = 36 / this.aspect / (projectionMm(this.frame.settings) * this.frame.crop)
    if (this.manualPan)
      this.pan.turn(-dx * angle, performance.now(), this.playing ? this.previewRate : 1)
    this.pose = this.sweep
      ? this.sweep.turn(dx * angle, dy * angle)
      : {
          ...this.pose,
          yaw: this.pose.yaw + dx * angle,
          pitch: clamp(this.pose.pitch + dy * angle, -1.475, 1.475),
        }
    this.refresh(true)
  }
  move(right: number, up: number, forward: number) {
    const { pose } = this
    const sine = Math.sin(pose.yaw),
      cosine = Math.cos(pose.yaw)
    const spot = this.lookout
    if (spot) this.focus.depth = null
    const limit = spot?.halfWidth ?? Math.max(this.scene.subjectDistanceM * 2.1, 4)
    this.pose = {
      ...pose,
      x: clamp(pose.x + cosine * right - sine * forward, -limit, limit),
      y: spot
        ? clamp(pose.y + up, spot.floor + 0.65, spot.floor + 2.65)
        : clamp(pose.y + up, 0.12, Math.max(4, limit * 0.4)),
      z: clamp(
        pose.z - sine * right - cosine * forward,
        spot?.front ?? -limit,
        spot?.back ?? limit,
      ),
    }
  }
  nudge(right: number, up: number, forward: number) {
    this.move(right, up, forward)
    this.refresh(true)
  }
  key(code: string, down: boolean) {
    if (down) this.keys.add(code)
    else this.keys.delete(code)
    this.invalidate()
  }
  blur(holding = false) {
    this.keys.clear()
    if (this.previewing) this.preview(false)
    if (this.half && !holding) this.endHalf()
  }
  preview(active: boolean) {
    this.previewMeter = active ? this.frame.meter : null
    this.refresh()
  }
  private walk(delta: number) {
    const on = (code: string) => Number(this.keys.has(code))
    if (this.sweep) {
      const distance = delta * this.sweep.field
      this.pose = this.sweep.turn(
        (on('ArrowLeft') - on('ArrowRight')) * distance,
        (on('ArrowUp') - on('ArrowDown')) * distance,
      )
      this.fastUntil = performance.now() + 120
      return
    }
    const pan = on('ArrowRight') - on('ArrowLeft')
    if (this.manualPan && pan) {
      const rate = this.pan.arrow(pan, !!on('ShiftLeft'), performance.now())
      this.pose = {
        ...this.pose,
        yaw: this.pose.yaw - rate * delta * (this.playing ? this.previewRate : 1),
      }
    }
    const speed = clamp(this.scene.subjectDistanceM * 0.45, 0.25, this.lookout ? 1.65 : 5)
    const dt = delta * speed * (this.keys.has('ShiftLeft') ? 0.25 : 1)
    this.move(
      (on('KeyD') - on('KeyA')) * dt,
      (on('KeyE') - on('KeyC')) * dt,
      (on('KeyW') - on('KeyS')) * dt,
    )
    this.fastUntil = performance.now() + 120
  }

  play(value: boolean, rewind = false) {
    this.playing = value
    if (rewind) this.seconds = 0
    this.last = 0
    this.refresh()
  }
  power(value: boolean) {
    this.powered = value
    this.card = undefined
    if (!value) {
      this.bracketIndex = 0
      this.state = powerOffCamera(this.state)
    }
    this.clearFocus()
    this.keys.clear()
    this.refresh()
  }
  invalidate = () => {
    if (!this.raf && !this.disposed && this.active && this.ready)
      this.raf = requestAnimationFrame(this.draw)
  }

  private meter(now: number, moving: boolean) {
    if (
      this.card ||
      this.magnification > 1 ||
      this.metering ||
      (moving && now - this.lastMeter < 200)
    )
      return
    const frame = this.frame
    const last = this.measuredFrame
    if (
      last &&
      last.pose === frame.pose &&
      last.time === frame.time &&
      last.area === frame.area &&
      last.portrait === frame.portrait &&
      last.crop === frame.crop &&
      last.movie === frame.movie &&
      last.state.focalLengthMm === frame.state.focalLengthMm
    )
      return
    this.metering = true
    this.lastMeter = now
    const token = this.pending
    void this.sensor
      .meter()
      .then((reading) => {
        if (
          this.disposed ||
          token !== this.pending ||
          frame.lighting !== this.scene.lighting ||
          frame.direction?.light !== this.direction?.light ||
          frame.portrait !== this.portrait ||
          frame.area !== this.activeArea
        )
          return
        this.measuredFrame = frame
        this.light = reading
        if (!this.busy) {
          const old = this.frame
          this.measure()
          if (Math.abs(old.meter - this.frame.meter) > 0.02 || old.pose !== frame.pose)
            this.invalidate()
        }
      })
      .finally(() => {
        this.metering = false
      })
  }

  private draw = (now: number) => {
    this.raf = 0
    if (!this.active || !this.ready) return
    const dt = this.last ? Math.min(0.12, (now - this.last) / 1000) : 0
    this.last = now
    const walking = this.keys.size > 0
    if (walking) this.walk(dt || 1 / 60)
    const posing = this.direction && this.sensor.advancePose(now)
    if (this.smileStart !== null) this.setMoment((now - this.smileStart) / 1000)
    const repositioning = !!posing || this.reacting || now < this.fastUntil
    const moving = repositioning || this.playing || this.recording
    if (this.playing) this.seconds += dt * this.previewRate
    if (moving && dt) {
      this.frameMs = 0.92 * this.frameMs + 0.08 * dt * 1000
      // Restore detail only after a sustained improvement in frame time.
      if (this.frameMs > 50) this.budget = 720
      else if (this.frameMs < 23) this.budget = 1440
      else if (
        (this.frameMs < 37 && this.budget === 720) ||
        (this.frameMs > 32 && this.budget === 1440)
      )
        this.budget = 1050
    }
    this.measure()
    // Sample a new vista once after the drag. Half-press still reads the
    // surface at the exact time of focus, including moving wildlife.
    if (
      this.lookout &&
      !repositioning &&
      !this.card &&
      !inside(this.frame) &&
      this.frame.targetIndex === null &&
      this.frame.settings.af !== 'mf' &&
      this.focus.lock === null &&
      this.focus.depth === null
    ) {
      this.focus.depth = this.sensor.depthAt(this.frame.afPoint) ?? 1000
      this.measure()
    }
    // Sample the selected surface, never move the lens. Bound the cost of
    // raycasting a moving scene. Focus-ring changes reuse the measured depth.
    if (this.guideVisible && (!moving || now - this.guideSampleTime >= 100)) {
      this.guideDepth = this.sensor.depthAt(this.frame.afPoint)
      this.guideSampleTime = now
    }
    const pixelRatio = Math.min(devicePixelRatio, 1.75)
    const max = this.quality === 'performance' ? 900 : this.quality === 'detail' ? 2100 : 1650
    // Keep mouse/zoom feedback responsive on high-DPI displays. Restore
    // idle resolution after the gesture. The sensor capture path is separate.
    const liveBudget = repositioning ? Math.min(this.budget, 1050) : this.budget
    const dynamic = this.quality === 'auto' && moving ? liveBudget : max
    this.take?.sample(this.frame, now)
    const width = Math.min(dynamic, Math.max(480, Math.round(this.canvas.clientWidth * pixelRatio)))
    this.lastWidth = width
    this.sensor.live(
      this.balancePreview
        ? { ...this.frame, settings: { ...this.frame.settings, ...this.balancePreview } }
        : this.frame,
      width,
      moving,
      this.peakVisible && this.aids,
      this.previewing,
      this.magnifier,
    )
    if (this.backDisplays.size && (!moving || now - this.lastDisplay > 75)) {
      this.lastDisplay = now
      for (const display of this.backDisplays) {
        const context = display.getContext('2d', { alpha: false })!
        const fit = Math.min(display.width / this.canvas.width, display.height / this.canvas.height)
        const w = this.canvas.width * fit,
          h = this.canvas.height * fit
        context.clearRect(0, 0, display.width, display.height)
        context.drawImage(this.canvas, (display.width - w) / 2, (display.height - h) / 2, w, h)
      }
    }
    if (!this.posePreview) this.meter(now, moving)
    if (
      this.showHistogram &&
      !this.creativeFilter &&
      !this.reading &&
      (!moving || now - this.lastHistogram > 350)
    ) {
      this.reading = true
      this.lastHistogram = now
      this.sensor
        .histogram()
        .then((h) => {
          this.histogram = h.luma
          this.rgbHistogram = h.rgb
          this.notify()
        })
        .finally(() => {
          this.reading = false
        })
    }
    if (now - this.lastSignal > 74 || !moving) {
      this.lastSignal = now
      this.notify()
    }
    if (moving) this.invalidate()
    else this.last = 0
  }

  beginSweep() {
    this.keys.clear()
    this.sweep = new Sweep(this.frame)
    this.focus.lock = this.frame.settings.focusDistanceM
    this.focus.ae = this.frame.meter
    this.refresh()
  }
  finishSweep(cancel = false): Panorama | null {
    const sweep = this.sweep!
    this.sweep = null
    this.keys.clear()
    const elapsed = (performance.now() - sweep.started) / 1000
    const keep = !cancel && sweep.progress >= 0.03
    this.pose = keep ? sweep.pose(0.5) : sweep.first.pose
    if (!keep) {
      this.endHalf()
      return null
    }
    this.seconds = (sweep.first.time + this.seconds) / 2
    this.refresh()
    return { travel: sweep.travel, elapsed, manual: true }
  }

  exposure: { phase: 'open' | 'nr'; remaining: number; finish: (save: boolean) => void } | null =
    null

  private waitExposure(phase: 'open' | 'nr', seconds: number) {
    const start = performance.now()
    const elapsed = () => (performance.now() - start) / countdownSecondMs
    return new Promise<number>((resolve) => {
      const finish = (duration: number) => {
        window.clearInterval(clock)
        window.clearTimeout(timer)
        this.exposure = null
        resolve(duration)
      }
      const exposure = {
        phase,
        remaining: seconds,
        finish: (save: boolean) => finish(save ? Math.min(seconds, Math.max(0.01, elapsed())) : 0),
      }
      const clock = window.setInterval(() => {
        exposure.remaining = Math.max(0, seconds - elapsed())
        this.notify()
      }, countdownSecondMs / 10)
      const timer = window.setTimeout(() => finish(seconds), seconds * countdownSecondMs)
      this.exposure = exposure
      this.notify()
    })
  }

  async photograph(
    series?: FocusSeries,
    index = 0,
    arc?: Panorama,
    panRate?: number,
    heldBulb = false,
  ): Promise<Picture[]> {
    this.busy = true
    this.keys.clear()
    // Sample between animation frames too, before metering the final pose.
    if (this.smileStart !== null) this.setMoment((performance.now() - this.smileStart) / 1000)
    this.smileStart = null
    if (this.direction) this.sensor.advancePose(Infinity)
    this.measure(panRate)
    if (series) this.frame = focusLayer(series, index, this.frame)
    if (this.panorama) this.frame.panorama = arc ?? autoPanorama(this.state)
    this.notify()
    try {
      const { width, height } = this.dimensions
      const wait = this.frame.flicker.delaySeconds
      if (wait) await new Promise<void>((resolve) => window.setTimeout(resolve, wait * 1000))
      const seconds = this.frame.settings.effectiveShutterSeconds
      // Short exposures complete within the ordinary render/readout interval.
      if (!heldBulb && seconds >= 0.1) {
        const duration = await this.waitExposure('open', seconds)
        if (!duration) return []
        if (duration < seconds) {
          // Stopping a Bulb timer early changes this frame only.
          this.measure(panRate, { ...this.state, shutterSeconds: duration })
        }
      }
      const { processing } = longExposure(this.frame.settings)
      if (processing && !(await this.waitExposure('nr', processing))) return []
      this.notify()
      const pictures = this.frame.settings.wbBracket
        ? await this.sensor.captureBalanced(this.frame, width, height)
        : [await this.sensor.capture(this.frame, width, height)]
      this.bracketIndex = (this.bracketIndex + 1) % this.brackets.length
      this.state = afterStill(this.state)
      if (this.card === 'register' && pictures[0]!.referenceK)
        this.state = updateCamera(this.state, {
          wb: 'custom',
          customKelvin: pictures[0]!.referenceK,
        })
      this.card = undefined
      this.focus.prefocused = false
      return pictures
    } finally {
      this.busy = false
      this.last = 0
    }
  }

  async mergeFocus(series: FocusSeries) {
    this.busy = true
    this.notify()
    try {
      return await this.sensor.mergeFocus(compositeFrame(series))
    } finally {
      this.busy = false
    }
  }
  clearComposite() {
    this.sensor.clearComposite()
  }

  async recall(picture: Omit<Picture, 'image'>) {
    const { frame: f, width } = picture
    this.area = f.area
    this.fine = f.jpegFine
    this.upright = f.portrait
    this.size =
      allowedSizes(f.area).find((k) => photoSize(f.area, k, f.portrait).width === width) ?? 'S2'
    await this.load(f.scene, {
      state: f.state,
      pose: f.pose,
      seconds: f.time,
      ...(f.lighting && { lighting: f.lighting }),
      ...(f.direction && {
        direction: {
          light: f.direction.light,
          model: f.direction.model,
          look: f.direction.look,
          step: f.direction.step,
          retried: f.direction.retried,
        },
      }),
    })
    if (this.failed) return
    this.playing = false
    this.bracketIndex = this.brackets.indexOf(f.bracketEV)
    // Preserve the chosen subject and plane for comparison. A fresh half
    // press can reacquire a moving subject normally.
    this.focus.point = f.afPoint
    this.focus.depth = f.settings.focusDistanceM
    this.refresh()
  }

  async reference(initial: Setup) {
    if (this.half) this.endHalf()
    const {
      state,
      movie,
      pose,
      seconds,
      focus,
      aeManual,
      aeUntil,
      controls,
      trainingControls,
      aids,
      awbPriority,
      card,
      standardControl,
      bracketIndex,
      area,
      upright,
      light,
      useHandPan,
      scene,
      operations,
      direction,
      magnification,
    } = this
    this.busy = true
    this.notify()
    try {
      this.area = '3:2'
      this.upright = false
      this.movie = initial.movie ?? null
      delete this.light
      this.restore(initial)
      this.focus.prefocused = true
      this.acquireFocus()
      return await this.sensor.capture(this.frame, this.movie ? 1280 : this.portrait ? 1000 : 1500)
    } finally {
      this.movie = movie
      this.state = state
      this.operations = operations
      this.direction = direction
      if (direction) this.sensor.poseActor(direction.model)
      this.pose = pose
      this.seconds = seconds
      this.focus = focus
      this.aeManual = aeManual
      this.controls = controls
      this.trainingControls = trainingControls
      this.aids = aids
      this.awbPriority = awbPriority
      this.card = card
      this.standardControl = standardControl
      if (aeUntil && !this.disposed) this.timeAE(aeUntil)
      this.bracketIndex = bracketIndex
      this.area = area
      this.upright = upright
      this.useHandPan = useHandPan
      this.magnification = magnification
      if (scene.lighting) this.lightStudio(scene.lighting)
      if (light) this.light = light
      this.busy = false
      this.last = 0
      this.refresh()
    }
  }

  dispose() {
    this.disposed = true
    this.exposure?.finish(false)
    ++this.pending
    cancelAnimationFrame(this.raf)
    this.clearAETimer()
    this.rejected = false
    window.clearTimeout(this.halfEnd)
    this.resize.disconnect()
    this.sensor.dispose()
  }

  get mode() {
    return this.movie ? this.frame.settings.actualMode : actualMode(this.state)
  }
}
