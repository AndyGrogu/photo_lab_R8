import type { MovieTake } from './take'
import type { Frame } from './frame'
import {
  CanvasSource,
  BufferTarget,
  EncodedPacket,
  EncodedVideoPacketSource,
  Output,
  WebMOutputFormat,
} from 'mediabunny'

/** The live preview is independent of encoding speed. Use a fixed frame
 * clock and await the encoder so even a slower machine can finish a take. */
export async function developMovie(
  take: MovieTake,
  canvas: HTMLCanvasElement,
  draw: (frame: Frame) => void,
  progress: (n: number) => boolean,
) {
  const { width, fps } = take
  const target = new BufferTarget()
  const file = new Output({ format: new WebMOutputFormat(), target })
  const source = new CanvasSource(canvas, {
    // At UHD, VP8's software encoder can stall for several seconds per
    // frame. Keep the native raster and the no-drop quality clock with VP9.
    codec: width === 3840 ? 'vp9' : 'vp8',
    latencyMode: 'quality',
    keyFrameInterval: 2,
    bitrate:
      width === 3840
        ? 32_000_000
        : width === 1920
          ? 12_000_000
          : width === 1280
            ? 6_500_000
            : 3_000_000,
  })
  file.addVideoTrack(source, { frameRate: fps })
  await file.start()
  let index = 0
  for (const frame of take.frames()) {
    if (!progress(index)) {
      await file.cancel()
      return null
    }
    draw(frame)
    await source.add(index / fps, 1 / fps)
    index++
  }
  await file.finalize()
  progress(index)
  return new Blob([target.buffer!], { type: 'video/webm' })
}

/** A finalised, indexed video-only WebM, starting at zero even if the
 * digest discarded earlier keyframes. Preserve gaps under GPU load. */
export async function writeClip(frames: EncodedVideoChunk[], metadata: EncodedVideoChunkMetadata) {
  const target = new BufferTarget()
  const file = new Output({ format: new WebMOutputFormat(), target })
  const source = new EncodedVideoPacketSource('vp8')
  file.addVideoTrack(source)
  await file.start()
  const start = frames[0]!.timestamp
  for (const [i, chunk] of frames.entries()) {
    const next = frames[i + 1]
    const packet = EncodedPacket.fromEncodedChunk(chunk).clone({
      timestamp: (chunk.timestamp - start) / 1e6,
      duration: (next ? next.timestamp - chunk.timestamp : chunk.duration!) / 1e6,
    })
    await source.add(packet, i === 0 ? metadata : undefined)
  }
  await file.finalize()
  return new Blob([target.buffer!], { type: 'video/webm' })
}
