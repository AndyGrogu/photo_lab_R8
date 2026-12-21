import { isUserStyle } from '../../camera/pictureStyles'
import { activeFilter, type ResolvedCamera } from '../../camera'
import { processSettings } from './develop'

// Treat the central field as neutral and invert the simulator's red/blue
// gain at the chosen WB. Sampling precedes JPEG compression. An uncoloured,
// unclipped target is important: a coloured wall will bias the result.
const linear = Array.from({ length: 256 }, (_, i) => {
  const v = i / 255
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
})
export function referenceTemperature(
  s: ResolvedCamera,
  photo: Pick<ImageData, 'data' | 'width' | 'height'>,
): number | null {
  if (
    activeFilter(s) !== 'off' ||
    s.style === 'monochrome' ||
    isUserStyle(s.style) ||
    (s.mode === 'A+' && s.assistMono !== 'off') ||
    (s.scn === 'panorama' && s.mode === 'SCN')
  )
    return null
  const { saturation, contrast } = processSettings(s, s.wbKelvin)
  if (saturation === 0) return null
  const { data, width, height } = photo
  let red = 0,
    green = 0,
    blue = 0,
    count = 0
  const samples = 40
  for (let y = 0; y < samples; y++)
    for (let x = 0; x < samples; x++) {
      const px = Math.floor(width * (0.2 + (0.6 * (x + 0.5)) / samples))
      const py = Math.floor(height * (0.2 + (0.6 * (y + 0.5)) / samples))
      const i = 4 * (px + py * width)
      const r = data[i]!,
        g = data[i + 1]!,
        b = data[i + 2]!
      if (Math.max(r, g, b) >= 252 || Math.min(r, g, b) < 8) continue
      red += linear[r]!
      green += linear[g]!
      blue += linear[b]!
      count++
    }
  if (count < (samples * samples) / 4) return null
  const light = (red * 0.2126 + green * 0.7152 + blue * 0.0722) / count
  const undo = (v: number) => ((v / count - light) / saturation + light - 0.18) / contrast + 0.18
  const r = undo(red),
    b = undo(blue)
  if (Math.min(r, b) <= 0) return null
  const amber = s.mode === 'A+' ? s.assistAB * 0.077 : 0
  const warmth = (Math.log2(r / b) - 2 * amber) / (0.77 + 1.04)
  const inverseK = 1 / s.wbKelvin + warmth / 4200 - 5e-6 * s.wbAB
  return Math.round(1 / Math.max(1 / 10000, Math.min(1 / 2000, inverseK)))
}
