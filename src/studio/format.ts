import type { MovieSettings } from '../camera'

// EOS R8, C013 / Specifications / Still photo pixel count. JPEG dimensions
// are rounded by Canon, so derive aspect from the nominal sensor area instead.
export const aspectChoices = ['3:2', '1.6×', '1:1', '4:3', '16:9'] as const
export type SensorArea = (typeof aspectChoices)[number]
export const sizes = ['L', 'M', 'S1', 'S2'] as const
export type JpegSize = (typeof sizes)[number]

const dimensions: Record<SensorArea, Partial<Record<JpegSize, readonly [number, number]>>> = {
  '3:2': { L: [6000, 4000], M: [3984, 2656], S1: [2976, 1984], S2: [2400, 1600] },
  '1.6×': { L: [3744, 2496], S2: [2400, 1600] },
  '1:1': { L: [4000, 4000], M: [2656, 2656], S1: [1984, 1984], S2: [1600, 1600] },
  '4:3': { L: [5328, 4000], M: [3552, 2664], S1: [2656, 1992], S2: [2112, 1600] },
  '16:9': { L: [6000, 3368], M: [3984, 2240], S1: [2976, 1680], S2: [2400, 1344] },
}

export function photoSize(area: SensorArea, size: JpegSize, portrait = false) {
  const [width, height] = dimensions[area][size]!
  return portrait ? { width: height, height: width } : { width, height }
}

export const allowedSizes = (area: SensorArea) =>
  sizes.filter((k) => dimensions[area][k] !== undefined)
export function sensorAspect(a: SensorArea, movie: MovieSettings | null = null, portrait = false) {
  if (movie) return 16 / 9
  const longToShort = a === '16:9' ? 16 / 9 : a === '4:3' ? 4 / 3 : a === '1:1' ? 1 : 1.5
  return portrait ? 1 / longToShort : longToShort
}

/** Ratio of 36 mm to the physical horizontal span of the selected area. */
export function sensorCrop(a: SensorArea, portrait = false) {
  const ratio = sensorAspect(a)
  const crop = a === '1.6×' ? 1.6 : Math.max(1, 1.5 / ratio)
  return portrait ? crop * ratio : crop
}
