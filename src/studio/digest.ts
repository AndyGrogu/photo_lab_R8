/** Hybrid Auto retains 2–4 seconds of the finder from a decodable
 * keyframe. It never accesses the microphone or other devices. */
export class DigestBuffer {
  private encoder: VideoEncoder
  private frames: EncodedVideoChunk[] = []
  private first = performance.now()
  private last = -1
  private nextKey = 0
  private timer: number
  private metadata?: EncodedVideoChunkMetadata
  private failure?: DOMException
  private crop = new OffscreenCanvas(1280, 720).getContext('2d', { alpha: false })!
  ready = false

  constructor(
    private source: HTMLCanvasElement,
    private fps: number,
    display: () => void,
  ) {
    this.encoder = new VideoEncoder({
      output: (chunk, meta) => {
        if (meta?.decoderConfig) this.metadata = meta
        this.frames.push(chunk)
        const span = chunk.timestamp - this.frames[0]!.timestamp
        if (span >= 4_000_000) {
          const offset = this.frames.findLastIndex(
            (c) => c.type === 'key' && c.timestamp <= chunk.timestamp - 2_000_000,
          )
          if (offset > 0) this.frames.splice(0, offset)
        }
        if (!this.ready && span >= 2_000_000) {
          this.ready = true
          display()
        }
      },
      error: (error) => {
        this.failure = error
        window.clearInterval(this.timer)
      },
    })
    const { width, height } = this.crop.canvas
    this.encoder.configure({
      codec: 'vp8',
      width,
      height,
      framerate: fps,
      bitrate: 4_000_000,
      latencyMode: 'realtime',
    })
    this.capture()
    this.timer = window.setInterval(() => this.capture(), 1000 / fps)
  }

  private capture() {
    const index = Math.round(((performance.now() - this.first) * this.fps) / 1000)
    if (index === this.last || this.encoder.encodeQueueSize > 3) return
    this.last = index
    const timestamp = Math.round((index * 1e6) / this.fps)
    const keyFrame = timestamp >= this.nextKey
    if (keyFrame) this.nextKey = timestamp + 2_000_000
    const { width: w, height: h } = this.source
    const strip = (w * 9) / 16
    this.crop.drawImage(this.source, 0, (h - strip) / 2, w, strip, 0, 0, 1280, 720)
    const frame = new VideoFrame(this.crop.canvas, {
      timestamp,
      duration: Math.round(1e6 / this.fps),
      alpha: 'discard',
    })
    this.encoder.encode(frame, { keyFrame })
    frame.close()
  }

  discard() {
    window.clearInterval(this.timer)
    if (!this.failure) this.encoder.close()
  }

  async finish() {
    window.clearInterval(this.timer)
    if (this.failure) throw this.failure
    await this.encoder.flush()
    this.encoder.close()
    const { writeClip } = await import('./webm')
    return writeClip(this.frames, this.metadata!)
  }
}
