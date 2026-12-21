import { HIGHLIGHT_CLIP } from '../../optics/histogram'
import { readMedia } from '../album'

// Decode the saved JPEG only when blinkies are requested. Processing strips
// bounds the extra pixel buffer even for a 24 MP photo or a panorama.
self.onmessage = async ({ data: id }: MessageEvent<number>) => {
  const source = await createImageBitmap(await readMedia(id))
  const { width, height } = source
  const canvas = new OffscreenCanvas(width, height)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(source, 0, 0)
  source.close()
  for (let y = 0; y < height; y += 128) {
    const strip = ctx.getImageData(0, y, width, Math.min(128, height - y))
    const p = strip.data
    for (let i = 0; i < p.length; i += 4) {
      p[i + 3] =
        p[i]! >= HIGHLIGHT_CLIP && p[i + 1]! >= HIGHLIGHT_CLIP && p[i + 2]! >= HIGHLIGHT_CLIP
          ? 255
          : 0
      p[i] = p[i + 1] = p[i + 2] = 0
    }
    ctx.putImageData(strip, 0, y)
  }
  const mask = canvas.transferToImageBitmap()
  self.postMessage(mask, { transfer: [mask] })
}
