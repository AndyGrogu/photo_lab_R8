import { buildHistogram } from '../../optics/histogram'
import type { Picture } from '../sensor'

type Developed = Omit<Picture, 'frame'>

function dataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

interface PhotoInput {
  images: ImageData[]
  fine: boolean
  crop: boolean
  vertical: boolean
}
async function develop({ images, crop, vertical, fine }: PhotoInput): Promise<Developed> {
  const first = images[0]!
  const width = first.width * (vertical ? 1 : images.length)
  const height = first.height * (vertical ? images.length : 1)
  // The pixels are already CPU-side. Keep the full-resolution source off
  // the GPU so the viewfinder and the next shot can use that memory.
  const source = new OffscreenCanvas(width, height)
  const context = source.getContext('2d', { willReadFrequently: true, alpha: false })!
  images.forEach((image, i) =>
    context.putImageData(image, vertical ? 0 : i * first.width, vertical ? i * first.height : 0),
  )
  if (crop) {
    // Nominal alignment margin of one percent on each edge.
    context.drawImage(
      source,
      width * 0.01,
      height * 0.01,
      width * 0.98,
      height * 0.98,
      0,
      0,
      width,
      height,
    )
  }
  const thumb = new OffscreenCanvas(450, Math.round((450 * height) / width))
  const preview = thumb.getContext('2d', { alpha: false })!
  preview.imageSmoothingQuality = 'high'
  preview.drawImage(source, 0, 0, thumb.width, thumb.height)
  const encoded = Promise.all([
    source.convertToBlob({ type: 'image/jpeg', quality: fine ? 0.95 : 0.82 }),
    thumb.convertToBlob({ type: 'image/jpeg', quality: 0.86 }).then(dataUrl),
  ])
  const histogram = buildHistogram(
    crop || images.length > 1 ? context.getImageData(0, 0, width, height).data : first.data,
  )
  const [image, thumbnail] = await encoded
  return { width, height, image, thumb: thumbnail, histogram }
}

self.onmessage = async (event: MessageEvent<PhotoInput>) => {
  try {
    self.postMessage(await develop(event.data))
  } catch (error) {
    self.postMessage(error)
  }
}
