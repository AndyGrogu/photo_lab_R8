import * as T from 'three'
import type { Peaking } from '../camera/manualFocus'
import { balanceSeries, displayPreview, lensLimits } from '../camera'
import { AccumulationPipeline, type ImageRequest } from './render/AccumulationPipeline'
import { referenceTemperature } from './render/neutral'
import { exposureStack } from './render/sequence'
import { buildHistogram, channelBins } from '../optics/histogram'
import { decodeReading } from '../world/meter'
import { projectionMm } from '../optics/rf85'
import { sceneAtLight } from '../world/catalog'
import { disposeWorld } from '../world/dispose'
import { loadWorld } from '../world'
import type { SceneId, World } from '../world/types'
import type { StudioLighting } from '../world/lighting'
import type { Point } from '../courses/types'
import type { Frame } from './frame'
import { panoramaSlices, verticalSweep } from './panorama'
import { frameCamera } from './frame'

export interface Picture {
  frame: Frame
  image: Blob
  thumb: string
  referenceK?: number | null
  histogram: ReturnType<typeof buildHistogram>
  width: number
  height: number
}

export class Sensor {
  private encoder = new Worker(new URL('./render/develop.worker.ts', import.meta.url), {
    type: 'module',
  })
  private renderer: T.WebGLRenderer
  private pipeline: AccumulationPipeline
  private currentId?: SceneId
  private world?: World
  // An 18% neutral target covering the full angle of view. Its linear
  // reflectance goes through the active light, exposure and WB pipeline.
  private card: World = { scene: new T.Scene(), subject: new T.Vector3(0, 0, -1) }
  private generation = 0
  private ray = new T.Raycaster()
  camera = new T.PerspectiveCamera(40, 1.5, 0.018, 1400)

  constructor(readonly canvas: HTMLCanvasElement) {
    this.card.scene.background = new T.Color(0.18, 0.18, 0.18)
    const renderer = new T.WebGLRenderer({
      canvas,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    })
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFShadowMap
    renderer.shadowMap.autoUpdate = false
    this.renderer = renderer
    this.pipeline = new AccumulationPipeline(renderer)
  }

  async load(id: SceneId) {
    const version = ++this.generation
    if (this.currentId === id) return true
    const next = await loadWorld(id)
    // Compile while the previous scene still owns any shared programs.
    // If a second change occurs while waiting, discard only this load.
    if (version === this.generation) await this.pipeline.prepare(next.scene, this.camera)
    if (version !== this.generation) {
      disposeWorld(next)
      return false
    }
    if (this.world) disposeWorld(this.world)
    this.world = next
    this.currentId = id
    this.renderer.shadowMap.needsUpdate = true
    return true
  }

  get actor() {
    return this.world?.actor
  }

  poseActor(pose: import('../portrait/types').Pose, animate = false) {
    this.actor!.setPose(pose, animate)
    this.renderer.shadowMap.needsUpdate = true
  }

  advancePose(now: number) {
    if (!this.actor?.moving) return false
    this.renderer.shadowMap.needsUpdate = true
    return this.actor.advance(now)
  }

  stagePortrait(directing: import('../portrait/types').Directing, camera: T.Vector3) {
    const { changed, bearing } = this.world!.stagePortrait!(directing, camera)
    if (changed) this.renderer.shadowMap.needsUpdate = true
    return bearing
  }
  lightStudio(lighting: StudioLighting) {
    this.world!.setLighting!(lighting)
    this.renderer.shadowMap.needsUpdate = true
  }
  get eyes() {
    return this.world?.eyes
  }
  get animals() {
    return this.world?.animals
  }
  get animated() {
    return !!this.world?.setTime
  }
  subject(seconds: number) {
    const w = this.world!
    w.setTime?.(seconds)
    return w.subject
  }

  depthAt(point: Point) {
    const camera = this.camera
    this.ray.setFromCamera(new T.Vector2(2 * point.x - 1, 1 - 2 * point.y), camera)
    this.world!.scene.updateMatrixWorld()
    const hits = this.ray.intersectObjects(this.world!.scene.children, true)
    const hit = hits.find((h) => h.object.visible && h.object instanceof T.Mesh)
    if (!hit) return null
    const depth = -hit.point.applyMatrix4(camera.matrixWorldInverse).z
    return depth <= camera.far ? depth : null
  }

  private request(frame: Frame, peaking: Peaking, live = false, preview = false): ImageRequest {
    const { movie, settings, scene } = frame
    const show = live && !movie ? displayPreview(settings, preview) : { exposure: true, dof: true }
    this.world!.setFlash?.(!movie && settings.mode === 'SCN' && settings.scn === 'nightPortrait')
    return {
      camera: this.camera,
      world: frame.card ? this.card : this.world!,
      seconds: frame.time,
      cameraTime: frame.cameraTime,
      bands: frame.flicker.bands,
      settings: show.dof ? settings : { ...settings, aperture: lensLimits(settings).minAperture },
      sceneKelvin: frame.lighting?.kelvin ?? sceneAtLight(scene, frame.direction?.light).kelvin,
      exposureStops: show.exposure ? frame.exposureStops : 0,
      panSpeed: frame.panSpeed,
      crop: frame.crop,
      peaking,
      ...(frame.layer && settings.focusComposite ? { crossover: frame.layer.crossoverM } : {}),
      motionPx: frame.motionPx,
      stack: live || movie ? undefined : exposureStack(frame),
      movie,
    }
  }
  live(
    frame: Frame,
    width: number,
    fast: boolean,
    peaking: Peaking,
    preview = false,
    region?: Point & { width: number },
  ) {
    const request = this.request(frame, peaking, true, preview)
    const height = Math.round(width / this.camera.aspect)
    if (!region || region.width === 1) {
      this.pipeline.live(request, width, height, fast)
      return
    }
    // Render the selected part of the lens projection at full finder resolution.
    // Neither the focal length nor the recorded field of view is changed.
    const ratio = this.camera.aspect
    const fullWidth = width / region.width,
      fullHeight = fullWidth / ratio
    this.camera.setViewOffset(
      fullWidth,
      fullHeight,
      region.x * fullWidth,
      region.y * fullHeight,
      width,
      width / ratio,
    )
    this.pipeline.live({ ...request, crop: request.crop / region.width }, width, height, fast)
    this.camera.clearViewOffset()
  }
  renderMovieFrame(frame: Frame, width: number) {
    frameCamera(this.camera, frame.pose, projectionMm(frame.settings), 16 / 9, frame.crop)
    this.world!.setTime?.(frame.time)
    this.live(frame, width, true, false)
  }
  async meter() {
    const { aspect } = this.camera
    return decodeReading(await this.pipeline.meteringPixels(), aspect)
  }
  async histogram() {
    const pixels = await this.pipeline.histogramPixels()
    return { luma: buildHistogram(pixels), rgb: channelBins(pixels) }
  }

  // The shutter serializes captures. Transfer each pixel buffer exactly once.
  private develop(frame: Frame, images: ImageData[]): Promise<Picture> {
    const referenceK = referenceTemperature(frame.settings, images[0]!)
    return new Promise((resolve, reject) => {
      this.encoder.onmessage = ({ data }: MessageEvent<Omit<Picture, 'frame'> | Error>) => {
        if (data instanceof Error) reject(data)
        else resolve({ ...data, frame, referenceK })
      }
      this.encoder.onerror = (e) => reject(e.error)
      const crop = frame.layer?.merged && frame.settings.focusCrop
      const vertical = images.length > 1 && verticalSweep(frame.settings.panoDirection)
      this.encoder.postMessage(
        { images, crop, vertical, fine: frame.jpegFine },
        images.map((image) => image.data.buffer),
      )
    })
  }

  async capture(frame: Frame, width: number, height = Math.round(width / this.camera.aspect)) {
    const request = this.request(frame, false)
    const { settings, pose } = frame
    if (!frame.movie && settings.mode === 'SCN' && settings.scn === 'panorama') {
      // Narrow adjacent angular slices form a cylindrical approximation.
      // Off-axis pixels come from the same physical sensor and focal length.
      const panels: ImageData[] = []
      const plan = panoramaSlices(frame)
      const { fullWidth, fullHeight, width: w, height: h } = plan
      for (const slice of plan.slices) {
        frameCamera(this.camera, slice.pose, projectionMm(settings))
        this.camera.setViewOffset(
          fullWidth,
          fullHeight,
          (fullWidth - w) / 2,
          (fullHeight - h) / 2,
          w,
          h,
        )
        this.world!.setTime?.(slice.time)
        panels.push(
          await this.pipeline.capture(
            { ...request, crop: fullWidth / w, seconds: slice.time },
            w,
            h,
          ),
        )
      }
      this.world!.setTime?.(frame.time)
      this.camera.clearViewOffset()
      frameCamera(this.camera, pose, projectionMm(settings))
      return this.develop(frame, panels)
    }
    const photo = await this.pipeline.capture(request, width, height)
    return this.develop(frame, [photo])
  }
  async captureBalanced(frame: Frame, width: number, height: number) {
    const pictures: Picture[] = []
    const series = balanceSeries(frame.settings).map((shift) => ({ ...frame.settings, ...shift }))
    for await (const { i, pixels } of this.pipeline.balanceSet(
      this.request(frame, false),
      width,
      height,
      series,
    )) {
      const settings = series[i]!
      pictures.push(await this.develop({ ...frame, settings }, [pixels]))
    }
    return pictures
  }
  async mergeFocus(frame: Frame) {
    return this.develop(frame, [await this.pipeline.readComposite()])
  }
  clearComposite() {
    this.pipeline.clearComposite()
  }

  dispose() {
    ++this.generation
    if (this.world) disposeWorld(this.world)
    this.encoder.terminate()
    this.pipeline.dispose()
    this.renderer.dispose()
  }
}
