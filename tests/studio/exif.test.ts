import { describe, it, expect } from 'vitest'
import piexif from 'piexifjs'
import { cameraExif } from '../../src/studio/exif'
import { resolveCamera, DEFAULT_CAMERA, updateCamera } from '../../src/camera'

describe('Photograph metadata', () => {
  it('records negative half stops and the actual bracket offset', () => {
    const s = updateCamera(DEFAULT_CAMERA, {
      mode: 'Av',
      exposureStep: 'half',
      compensation: -0.5,
      aeb: 1,
    })
    const frame = resolveCamera(s, 12, 5500, -1)
    const exif = piexif.load(cameraExif(frame, new Date(), 6000, 4000, -1)).Exif!
    expect(exif[piexif.ExifIFD.ExposureBiasValue]).toEqual([-3, 2])
  })
  it('preserves aperture, actual exposure, lens, date and expanded ISO without posing as a camera original', () => {
    const camera = updateCamera(DEFAULT_CAMERA, {
      mode: 'M',
      lens: 'tele',
      focalLengthMm: 400,
      shutterSeconds: 1 / 2000,
      aperture: 8,
      iso: 204800,
      manualIsoMax: 204800,
    })
    const tagged = piexif.load(
      cameraExif(resolveCamera(camera, 13), new Date(2026, 11, 14, 16, 5, 2), 1800, 1200),
    )
    const exif = tagged.Exif!
    const e = piexif.ExifIFD
    expect(tagged['0th']![piexif.ImageIFD.Model]).toContain('simulated')
    expect(exif[e.ISOSpeed]).toBe(204800)
    expect(exif[e.ExposureTime]).toEqual([1, 2000])
    expect(exif[e.FNumber]).toEqual([80, 10])
    expect(exif[e.FocalLength]).toEqual([400, 1])
    expect(exif[e.DateTimeOriginal]).toBe('2026:12:14 16:05:02')
    expect(exif[e.LensModel]).toMatch(/RF100-400/)
    expect(exif[e.PixelXDimension]).toBe(1800)
  })
})
