import piexif from 'piexifjs'
import { LENSES, type ResolvedCamera } from '../camera'

const i = piexif.ImageIFD
const e = piexif.ExifIFD
const digits = (v: number) => String(v).padStart(2, '0')

// Mark simulation explicitly, including in ordinary photo viewers.
export function cameraExif(
  s: ResolvedCamera,
  date: Date,
  width: number,
  height: number,
  bracketEV = 0,
) {
  const day = [date.getFullYear(), digits(date.getMonth() + 1), digits(date.getDate())].join(':')
  const time =
    day + ' ' + [date.getHours(), date.getMinutes(), date.getSeconds()].map(digits).join(':')
  const manual = s.actualMode === 'M' || s.actualMode === 'B'
  const scale = s.exposureStep === 'half' ? 2 : 3
  const distanceScale = s.lens === 'rf85' && s.focusDistanceM < 1 ? 10000 : 1000
  const metering = { evaluative: 5, partial: 6, spot: 3, center: 2 }[s.metering]
  const fraction = (n: number) =>
    n < 0.251 ? [1, Math.round(1 / n)] : [Math.round(n * 1000), 1000]
  return piexif.dump({
    '0th': {
      [i.Make]: 'R8 Photo Lab',
      [i.Model]: 'Canon EOS R8 (simulated)',
      [i.Software]: 'R8 Photo Lab 0.1',
      [i.ImageDescription]: 'Virtual photograph rendered in R8 Photo Lab',
      [i.DateTime]: time,
      [i.Orientation]: 1,
    },
    Exif: {
      [e.DateTimeOriginal]: time,
      [e.LensMake]: 'Simulated RF',
      [e.LensModel]: LENSES[s.lens].name,
      [e.FocalLength]: [s.focalLengthMm, 1],
      [e.FNumber]: [Math.round(s.aperture * 10), 10],
      [e.ExposureTime]: fraction(s.shutterSeconds),
      [e.ExposureBiasValue]: [Math.round((s.compensation + bracketEV) * scale), scale],
      [e.ExposureProgram]: manual ? 1 : s.actualMode === 'Av' ? 3 : s.actualMode === 'Tv' ? 4 : 2,
      [e.MeteringMode]: metering,
      [e.ISOSpeedRatings]: Math.min(65535, s.iso),
      [e.SensitivityType]: 3,
      [e.ISOSpeed]: s.iso,
      [e.SubjectDistance]: [Math.round(s.focusDistanceM * distanceScale), distanceScale],
      [e.WhiteBalance]: s.wb === 'auto' || s.wb === 'white' ? 0 : 1,
      [e.ColorSpace]: 1,
      [e.PixelXDimension]: width,
      [e.PixelYDimension]: height,
    },
  })
}

export async function tagJpeg(
  image: Blob,
  settings: ResolvedCamera,
  takenAt: number,
  width: number,
  height: number,
  bracketEV = 0,
) {
  const bytes = await image.arrayBuffer()
  const input = new Uint8Array(bytes)
  const binary: string[] = []
  for (let i = 0; i < input.length; i += 16384)
    binary.push(String.fromCharCode(...input.subarray(i, i + 16384)))
  const jpeg = piexif.insert(
    cameraExif(settings, new Date(takenAt), width, height, bracketEV),
    binary.join(''),
  )
  const output = new Uint8Array(jpeg.length)
  for (let i = 0; i < jpeg.length; i++) output[i] = jpeg.charCodeAt(i)
  return new Blob([output], { type: 'image/jpeg' })
}
