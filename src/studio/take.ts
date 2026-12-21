import { moviePlaybackRate } from '../camera/movie'
import { frameLight, type Frame, type Pose } from './frame'

interface Sample {
  at: number
  frame: Frame
}
const interpolate = (a: number, b: number, t: number) => a + (b - a) * t

function between(a: Sample, b: Sample, at: number): Frame {
  const first = a.frame,
    last = b.frame
  // A scene rewind is a cut. Never glide backwards through the reset.
  if (at === 0) return first
  const t = last.time < first.time ? 0 : (at - a.at) / (b.at - a.at)
  const from = first.pose,
    to = last.pose
  const pose: Pose = {
    x: interpolate(from.x, to.x, t),
    y: interpolate(from.y, to.y, t),
    z: interpolate(from.z, to.z, t),
    yaw: interpolate(from.yaw, to.yaw, t),
    pitch: interpolate(from.pitch, to.pitch, t),
    roll: interpolate(from.roll, to.roll, t),
  }
  const f = first.settings,
    g = last.settings
  // A lamp can complete multiple cycles between UI samples. Sample its
  // phase at the recorded cadence, interpolating only the steady light.
  const flicker = frameLight(first.scene, f, at)
  return {
    ...first,
    pose,
    time: interpolate(first.time, last.time, t),
    cameraTime: at,
    flicker,
    crop: interpolate(first.crop, last.crop, t),
    settings: {
      ...f,
      focusDistanceM: interpolate(f.focusDistanceM, g.focusDistanceM, t),
      focalLengthMm: interpolate(f.focalLengthMm, g.focalLengthMm, t),
    },
    exposureStops:
      interpolate(
        first.exposureStops - first.flicker.offsetEV,
        last.exposureStops - last.flicker.offsetEV,
        t,
      ) + flicker.offsetEV,
  }
}

/** Record a short path of camera poses, focus and scene times instead of
 * reading a 4K image on every live-view tick. Re-evaluate the moving 3D
 * subjects at the selected output cadence during development. */
export class MovieTake {
  private samples: Sample[]
  count = 0
  recordedSeconds = 0
  // Scene seconds per second of playback. The viewfinder runs in real time.
  readonly rate: number
  constructor(
    readonly first: Frame,
    readonly width: number,
    readonly fps: number,
    readonly start: number,
  ) {
    this.samples = [{ at: 0, frame: first }]
    this.rate = moviePlaybackRate(first.state, first.movie!)
  }
  get duration() {
    return this.count / this.fps
  }
  sample(frame: Frame, now: number) {
    const at = (now - this.start) / 1000
    if (at - this.samples.at(-1)!.at >= (0.5 * this.rate) / this.fps)
      this.samples.push({ at, frame })
  }
  stop(frame: Frame, now: number) {
    const at = (now - this.start) / 1000
    this.recordedSeconds = at
    this.samples.push({ at, frame })
    this.count = Math.max(1, Math.round((at * this.fps) / this.rate))
  }
  *frames() {
    let index = 0
    for (let i = 0; i < this.count; i++) {
      const at = (i * this.rate) / this.fps
      while (this.samples[index + 1]!.at < at) index++
      yield between(this.samples[index]!, this.samples[index + 1]!, at)
    }
  }
}
