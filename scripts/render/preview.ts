import { isPortrait } from '../../src/portrait/catalog'
import { eyePoint, placeCamera, planPosition } from '../../src/portrait/scene/framing'
import { stories } from '../../src/portrait/stories'
import type { LocationId, Viewpoint } from '../../src/portrait/types'
import { lessons } from '../../src/courses'
import { Studio, setup } from '../../src/studio/Studio'
import { Sensor, type Picture } from '../../src/studio/sensor'
import { computeFrame, preset, freshFocus, viewpoint } from '../../src/studio/frame'
import { SCENES } from '../../src/world/catalog'
import type { SceneId, SceneInfo } from '../../src/world/types'
import type { CameraState } from '../../src/camera'
import {
  allowedSizes,
  aspectChoices,
  photoSize,
  type JpegSize,
  type SensorArea,
} from '../../src/studio/format'

let sceneSensor: Sensor | undefined
let studio: Studio | undefined
export const ids = Object.keys(SCENES)
export const formats = aspectChoices.flatMap((area) =>
  allowedSizes(area).flatMap((size) => [false, true].map((portrait) => ({ area, size, portrait }))),
)

export async function verifyFormat({
  area,
  size,
  portrait,
}: {
  area: SensorArea
  size: JpegSize
  portrait: boolean
}) {
  const sensor = (sceneSensor ??= new Sensor(document.createElement('canvas')))
  const info = SCENES.lake
  await sensor.load(info.id)
  const frame = computeFrame(
    sensor.camera,
    preset(info),
    info,
    viewpoint(info),
    sensor.subject(0),
    0,
    freshFocus(),
    null,
    { area, portrait },
  )
  sensor.live(frame, 720, true, false)
  const { width, height } = photoSize(area, size, portrait)
  const start = performance.now()
  const shot = await sensor.capture(frame, width, height)
  const ms = Math.round(performance.now() - start)
  const image = await createImageBitmap(shot.image)
  if (image.width !== width || image.height !== height || shot.histogram.total !== width * height)
    throw new Error(`Expected ${width} × ${height}, got ${image.width} × ${image.height}`)
  image.close()
  sensor.live(frame, 720, false, false)
  return {
    width,
    height,
    ms,
    kb: Math.round(shot.image.size / 1024),
    luma: +shot.histogram.meanLuminance.toFixed(4),
    thumb: shot.thumb,
  }
}

// Compose the landscape picker covers in the lesson studio. Keep the actual
// light, model and lens, including head focus for the backlit walk at Ditan.
const covers: Record<LocationId, [look: number, crop: Viewpoint['crop']]> = {
  yuyuantan: [0, 'waist'],
  'summer-palace': [2, 'waist'],
  ditan: [0, 'threeQuarter'],
  'palace-snow': [3, 'bust'],
  beidaihe: [2, 'waist'],
  'gallery-798': [2, 'waist'],
  sanlitun: [2, 'waist'],
  'hutong-cafe': [1, 'waist'],
  orchard: [0, 'waist'],
  'book-aisle': [1, 'threeQuarter'],
  'sunset-court': [0, 'full'],
  atelier: [3, 'threeQuarter'],
}
async function portraitCover(id: LocationId, start: number) {
  studio ??= new Studio(document.createElement('canvas'))
  studio.active = false
  const [index, crop] = covers[id]
  const look = stories[id].looks[index]!
  const lesson = lessons.find((l) => l.scene === id && l.look === index)
  if (!lesson) throw new Error('Missing cover lesson for ' + id)
  const view: Viewpoint = {
    ...look.view,
    crop,
    vertical: false,
    eyeX: Math.max(0.35, Math.min(0.65, look.view.eyeX)),
  }
  await studio.load(id)
  if (!studio.ready) throw new Error('Could not load ' + id)
  const loading = performance.now() - start
  const photo = await studio.reference({
    ...setup(id, lesson, true),
    pose: placeCamera(planPosition(id, view, look.pose.stance)),
    point: eyePoint(id, view, look.pose.stance),
    vertical: false,
  })
  const { direction, eyeTarget, settings } = photo.frame
  if (
    !direction ||
    direction.light !== (view.light ?? 'ambient') ||
    direction.headFocus === !!eyeTarget ||
    Math.abs(direction.focusPlaneM - settings.focusDistanceM) > 0.0001
  )
    throw new Error('Invalid cover lighting or focus in ' + id)
  return previewData(photo, start, loading)
}

function coverSettings({ id, theme }: SceneInfo): Partial<CameraState> {
  if (['tennis', 'hoop', 'viaduct'].includes(id)) return { mode: 'Tv', shutterSeconds: 1 / 2000 }
  if (id === 'reef') return { mode: 'Tv', shutterSeconds: 1 / 500 }
  if (['gondola', 'tram', 'crane', 'kites', 'regatta', 'balloon'].includes(id))
    return { mode: 'Tv', shutterSeconds: 1 / 1000 }
  if (id === 'arches')
    return { mode: 'M', tripod: true, iso: 800, aperture: 2.8, shutterSeconds: 8 }
  if (theme === 'landscape') return { mode: 'Av', aperture: 8, iso: 100, tripod: true }
  if (id === 'watch') return { mode: 'Av', aperture: 11, tripod: true, iso: 100 }
  if (id === 'keyboard') return { mode: 'Av', aperture: 4, tripod: true, iso: 200 }
  if (id === 'depth-row-overcast') return { mode: 'Av', focalLengthMm: 40, aperture: 8 }
  if (id === 'stars')
    return { mode: 'M', tripod: true, iso: 1600, aperture: 2.8, shutterSeconds: 4 }
  if (id === 'waterfall')
    return { mode: 'M', tripod: true, iso: 100, aperture: 16, shutterSeconds: 0.5 }
  if (id === 'skyline')
    return { mode: 'M', tripod: true, iso: 100, aperture: 11, shutterSeconds: 4 }
  if (id === 'snow-field') return { mode: 'Av', aperture: 8, compensation: 5 / 3 }
  if (id === 'backlit-portrait') return { mode: 'Av', aperture: 4, metering: 'spot' }
  if (id === 'wildlife') return { mode: 'Tv', shutterSeconds: 1 / 1600 }
  if (id === 'neon') return { mode: 'Tv', shutterSeconds: 1 / 250 }
  if (id === 'race') return { mode: 'Tv', shutterSeconds: 1 / 1000 }
  return { mode: 'Av', aperture: theme === 'nature' && id !== 'bird' ? 5.6 : 2.8 }
}

export async function preview(id: SceneId, width: number) {
  const start = performance.now()
  if (isPortrait(id)) return portraitCover(id, start)
  const sensor = (sceneSensor ??= new Sensor(document.createElement('canvas')))
  const info = SCENES[id]
  await sensor.load(id)
  const loading = performance.now() - start
  const s = preset(info, coverSettings(info))
  const frame = computeFrame(
    sensor.camera,
    s,
    info,
    viewpoint(info),
    sensor.subject(0),
    0,
    freshFocus(),
    null,
  )
  sensor.live(frame, width, false, false)
  const shot = await sensor.capture(frame, width)
  return previewData(shot, start, loading)
}

async function previewData(shot: Picture, start: number, loading: number) {
  const { frame } = shot
  const url = await new Promise<string>((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.readAsDataURL(shot.image)
  })
  return {
    url,
    thumb: shot.thumb,
    renderTime: Math.round(performance.now() - start - loading),
    loadTime: Math.round(loading),
    luma: +shot.histogram.meanLuminance.toFixed(2),
    depth: frame.subjectDistanceM,
    focus: frame.settings.focusDistanceM,
  }
}
