import { countdownSecondMs } from './countdown'
import { longExposure } from '../camera/longExposure'
import type { Panorama } from './panorama'
import { focusPlanes } from '../camera'
import { DigestBuffer } from './digest'
import type { MovieTake } from './take'
import { buildHistogram } from '../optics/histogram'
import type { Studio } from './Studio'
import type { Picture } from './sensor'
import type { RecordInfo } from './album'

export interface Capture extends Picture {
  video: boolean
  duration: number
  recordedSeconds?: number
  digest?: Blob
}
export type SavedCapture = Pick<
  RecordInfo,
  'id' | 'video' | 'practice' | 'reference' | 'baselineId'
>

export interface ReleaseEvents {
  save: (capture: Capture) => Promise<SavedCapture>
  review: (record: SavedCapture) => void
  display: () => void
  failed: (error: unknown) => void
}

/** Captures are serialized at the GPU. Continuous shooting advances the scene
 * by the selected shutter cadence even on a slower graphics card. */
export class Release {
  private held = false
  private winding = false
  private timer = 0
  private bulbStarted: number | null = null
  videoProgress: number | null = null
  private buffer: DigestBuffer | null = null
  get digestReady() {
    return this.buffer?.ready ?? false
  }
  bufferScene() {
    this.buffer = new DigestBuffer(
      this.studio.canvas,
      this.studio.videoPrefs.system === 'PAL' ? 25 : 29.97,
      this.studio.notify,
    )
    return () => {
      this.buffer?.discard()
      this.buffer = null
    }
  }
  private finishDigest() {
    if (!this.buffer) return
    const recorder = this.buffer
    this.buffer = null
    if (recorder.ready) return recorder.finish()
    recorder.discard()
    return undefined
  }
  private started = 0
  private previousPlay = false
  private interval = 0
  private ordinal = 0
  delay = 0
  elapsed = 0
  bulbTimer = false
  burst = 0
  sequence = 0
  private cancelled = false
  private skipComposition = false
  merging = false
  skipMerge() {
    this.skipComposition = true
  }
  flash = 0
  constructor(
    private studio: Studio,
    public events: ReleaseEvents,
  ) {}
  get exposing() {
    return this.bulbStarted !== null
  }
  get active() {
    return (
      this.winding || !!this.delay || this.studio.recording || this.exposing || !!this.studio.sweep
    )
  }

  private countdown(seconds: number, finish: () => void) {
    this.delay = seconds
    this.timer = window.setInterval(() => {
      this.delay--
      if (!this.delay) {
        window.clearInterval(this.timer)
        finish()
      }
      this.events.display()
    }, countdownSecondMs)
    this.events.display()
  }

  down(source: 'shutter' | 'touch' = 'shutter') {
    const s = this.studio
    if (s.exposure?.phase === 'open' && s.mode === 'B') {
      s.exposure.finish(true)
      return
    }
    if (this.videoProgress !== null || this.delay || (this.winding && s.state.focusBracket)) {
      this.cancel()
      return
    }
    if (s.movie) {
      this.video()
      return
    }
    if (!s.ready || this.active) return
    this.held = true
    s.holdHalf(source)
    if (
      s.frame.tooClose &&
      s.afActive &&
      (source === 'touch' ||
        (s.frame.settings.af === 'oneShot' && s.frame.settings.releasePriority === 'focus'))
    ) {
      s.rejectShot()
      this.held = false
      return
    }
    if (s.panorama && !s.autoPan) {
      s.beginSweep()
      return
    }
    if (s.card) {
      this.trigger(1)
      return
    }
    const drive = s.frame.settings.drive
    if (drive === 'timer10' || drive === 'timer2' || drive === 'timerContinuous') {
      this.countdown(drive === 'timer2' ? 2 : 10, () =>
        this.trigger((drive === 'timerContinuous' ? s.state.timerCount : 1) * s.brackets.length),
      )
      return
    }
    this.trigger(s.frame.settings.fps > 0 || s.frame.settings.wbBracket ? s.brackets.length : 1)
  }

  up() {
    this.held = false
    if (this.exposing) this.finishBulb()
    if (this.studio.sweep) {
      const arc = this.studio.finishSweep()
      if (arc) void this.shoot(1, arc)
    }
  }

  private trigger(count: number) {
    const s = this.studio
    if (s.mode === 'B' && !this.bulbTimer) {
      this.bulbStarted = performance.now()
      this.interval = window.setInterval(() => {
        this.elapsed = (performance.now() - this.bulbStarted!) / 1000
        this.events.display()
      }, 100)
      this.events.display()
    } else void this.shoot(count)
  }

  private finishBulb() {
    const duration = (performance.now() - this.bulbStarted!) / 1000
    window.clearInterval(this.interval)
    this.bulbStarted = null
    this.elapsed = 0
    this.studio.set({ shutterSeconds: Math.max(0.01, duration) })
    void this.shoot(1)
  }

  cancel() {
    this.cancelled = true
    this.studio.exposure?.finish(false)
    if (this.studio.sweep) this.studio.finishSweep(true)
    window.clearInterval(this.timer)
    window.clearInterval(this.interval)
    this.delay = 0
    this.held = false
    this.elapsed = 0
    this.bulbStarted = null
    if (!this.winding) this.studio.endHalf()
    this.events.display()
  }

  private async shoot(count: number, arc?: Panorama) {
    const s = this.studio
    const digest = this.finishDigest()
    const { fps, focusBracket, focusComposite } = s.frame.settings
    const focus = focusBracket
      ? { first: s.frame, planes: focusPlanes(s.frame.settings) }
      : undefined
    if (focus) count = focus.planes.length
    const running = s.playing
    const reaction = s.reacting ? s.direction!.model.moment : undefined
    const freeBurst = !s.card && fps > 0 && s.brackets.length === 1
    const panRate = s.manualPan ? s.frame.panSpeed : undefined
    const firstYaw = s.pose.yaw,
      startTime = s.seconds
    let instant = s.seconds
    let saved!: SavedCapture
    this.winding = true
    this.cancelled = false
    this.skipComposition = false
    this.burst = 0
    this.sequence = freeBurst ? 0 : count
    if (running) s.play(false)
    try {
      do {
        const start = performance.now()
        if (this.burst && (s.canPlay || s.frame.flicker.hz)) {
          s.seconds = instant
          if (panRate) s.pose = { ...s.pose, yaw: firstYaw - panRate * (instant - startTime) }
        }
        if (this.burst && reaction !== undefined && freeBurst)
          s.setMoment(reaction + instant - startTime)
        this.flash = ++this.ordinal
        this.events.display()
        const files = await s.photograph(
          focus,
          this.burst,
          arc,
          panRate,
          s.mode === 'B' && !this.bulbTimer,
        )
        if (!files.length) return
        this.burst++
        for (const file of files) {
          saved = await this.events.save({
            ...file,
            video: false,
            duration: 0,
            ...(digest && { digest: await digest }),
          })
        }
        const image = files[0]!
        const period = Math.max(fps ? 1 / fps : 0.15, image.frame.settings.effectiveShutterSeconds)
        instant +=
          period + image.frame.flicker.delaySeconds + longExposure(image.frame.settings).processing
        if (this.burst >= count && !(freeBurst && this.held)) break
        const wait = Math.min(330, period * 1000) - (performance.now() - start)
        if (wait > 0) await new Promise<void>((resolve) => window.setTimeout(resolve, wait))
      } while (!this.cancelled && (this.burst < count || (freeBurst && this.held)))
      if (focus && focusComposite && !this.skipComposition && !this.cancelled) {
        this.merging = true
        const result = await s.mergeFocus(focus)
        if (!this.cancelled && !this.skipComposition)
          saved = await this.events.save({ ...result, video: false, duration: 0 })
      }
      this.events.review(saved)
    } catch (error) {
      this.events.failed(error)
    } finally {
      if (focus && focusComposite) s.clearComposite()
      this.winding = false
      this.merging = false
      this.burst = 0
      this.sequence = 0
      if (s.state.programShift) s.set({ programShift: 0 })
      s.endHalf()
      if (running) s.play(true)
      this.events.display()
    }
  }

  video() {
    const s = this.studio
    if (this.delay && s.movie) {
      this.cancel()
      return
    }
    if (s.recording) {
      window.clearInterval(this.interval)
      void this.saveVideo(s.stopRecording())
      return
    }
    if (!s.ready || this.active) return
    this.previousPlay = s.playing
    if (s.movie?.movieTimer) this.countdown(s.movie.movieTimer, () => this.startMovie())
    else this.startMovie()
  }

  private startMovie() {
    const s = this.studio
    if (!s.movie) s.switchMovie(true)
    this.started = performance.now()
    s.beginRecording(this.started)
    this.interval = window.setInterval(() => {
      this.elapsed = (performance.now() - this.started) / 1000
      this.events.display()
    }, 250)
    this.events.display()
  }

  private async saveVideo(take: MovieTake) {
    const s = this.studio
    this.elapsed = 0
    this.winding = true
    this.cancelled = false
    this.videoProgress = 0
    try {
      const preview = document.createElement('canvas')
      preview.width = 448
      preview.height = 252
      const ctx = preview.getContext('2d')!
      const image = await s.developMovie(take, (index) => {
        // Frame one is now on the canvas. Match the grade and camera metadata.
        if (index === 1) ctx.drawImage(s.canvas, 0, 0, preview.width, preview.height)
        const percent = Math.floor((index * 100) / take.count)
        if (this.videoProgress !== percent) {
          this.videoProgress = percent
          this.events.display()
        }
        return !this.cancelled
      })
      if (!image || this.cancelled) return
      const { width, height } = s.canvas
      const histogram = buildHistogram(ctx.getImageData(0, 0, preview.width, preview.height).data)
      const saved = await this.events.save({
        image,
        frame: take.first,
        histogram,
        thumb: preview.toDataURL('image/jpeg', 0.86),
        width,
        height,
        video: true,
        duration: take.duration,
        recordedSeconds: take.recordedSeconds,
      })
      this.events.review(saved)
    } catch (error) {
      this.events.failed(error)
    } finally {
      this.winding = false
      this.videoProgress = null
      if (s.quickMovie) s.switchMovie()
      s.play(this.previousPlay)
      this.events.display()
    }
  }
}
