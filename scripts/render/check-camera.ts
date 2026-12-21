import { setup, Studio } from '../../src/studio/Studio'
import { Release } from '../../src/studio/release'
import type { CameraState } from '../../src/camera'
import type { SceneId } from '../../src/world/types'

const canvas = document.createElement('canvas')
canvas.style.cssText = 'display:block;width:1080px;height:720px'
document.body.append(canvas)
const s = new Studio(canvas)
const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const nextFrame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve))
const check = (value: boolean, what: string) => {
  if (!value) throw new Error(what)
}

export async function switching() {
  await s.load('lake')
  await Promise.all([s.load('keyboard'), s.load('tram'), s.load('lake')])
  check(
    s.ready && s.frame.scene === 'lake',
    'Leaving a pending scene did not restore the current camera',
  )
  const first = s.load('tea')
  await nextFrame()
  const second = s.load('guitar')
  await Promise.all([first, second])
  check(s.ready && s.frame.scene === 'guitar', 'An older scene replaced the latest request')
  const [shot] = await s.photograph()
  const light = shot!.histogram.meanLuminance
  check(
    shot!.frame.scene === 'guitar' && light > 0.04 && light < 0.94,
    'Failed to photograph the selected scene after a rapid change',
  )
  return { scene: s.frame.scene, light }
}

export async function metering() {
  await s.load('lake')
  s.set({ mode: 'Av', metering: 'spot' })
  await nextFrame()
  await delay(650)
  const initial = s.frame.meter
  const span = s.frame.lightSpan
  s.preview(true)
  s.rotate(0.08, 0.34)
  await delay(500)
  check(s.lockedExposure === initial && s.frame.meter === initial, 'V preview did not hold AE')
  s.preview(false)
  const moved = s.frame.meter
  check(Math.abs(moved - initial) > 0.1, 'Spot did not respond to the sky')
  s.toggleAE()
  s.rotate(-0.4, -0.68)
  await delay(500)
  check(s.frame.meter === moved, 'AE lock changed during reframing')
  s.toggleAE()
  check(Math.abs(s.frame.meter - moved) > 0.1, 'Spot did not respond after release')
  return { initial, span, moved, water: s.frame.meter }
}

export async function testFrame(id: SceneId, patch: Partial<CameraState>, timed: boolean) {
  await s.load(id)
  s.set(patch)
  s.play(false, true)
  await nextFrame()
  await delay(350)
  let fps = 0,
    liveWidth = 0
  if (timed) {
    s.play(true)
    await delay(600)
    const start = await nextFrame()
    let time = start,
      frames = 0
    while (time < start + 1500) {
      time = await nextFrame()
      frames++
    }
    fps = Math.round((1000 * frames) / (time - start))
    liveWidth = s.pixelWidth
    s.play(false, true)
  }
  const before = performance.now()
  let largestGap = 0,
    last = before,
    raf = 0
  function monitor(t: number) {
    largestGap = Math.max(largestGap, t - last)
    last = t
    raf = requestAnimationFrame(monitor)
  }
  raf = requestAnimationFrame(monitor)
  s.startHalf()
  const [shot] = await s.photograph()
  const ms = Math.round(performance.now() - before)
  s.endHalf()
  await nextFrame()
  cancelAnimationFrame(raf)
  const { frame, histogram, thumb } = shot!
  check(histogram.meanLuminance > 0.008 && histogram.meanLuminance < 0.99, 'Empty picture: ' + id)
  check(canvas.getContext('webgl2')!.isContextLost() === false, 'Lost GPU context')
  if (patch.hdr === 'range' && !patch.hdrEach)
    check(s.state.hdr === 'off', 'One shot HDR remained active')
  return {
    thumb,
    fps,
    liveWidth,
    ms,
    largestGap: Math.round(largestGap),
    blur: +frame.motionPx.toFixed(2),
    luma: +histogram.meanLuminance.toFixed(3),
    high: +histogram.clippedHighlights.toFixed(4),
  }
}

// Compare decoded stills so menu changes must reach the developed JPEG.
export async function reductionTest() {
  const pixels = async (id: SceneId, patch: Partial<CameraState>) => {
    const initial = setup(id)
    Object.assign(initial.state, patch)
    const picture = await s.reference(initial)
    const image = await createImageBitmap(picture.image)
    const ctx = new OffscreenCanvas(image.width, image.height).getContext('2d')!
    ctx.drawImage(image, 0, 0)
    image.close()
    return ctx.getImageData(0, 0, picture.width, picture.height)
  }
  await s.load('night-portrait')
  const grain: number[] = []
  for (const highIsoNR of ['off', 'low', 'standard', 'high'] as const) {
    const { data, width } = await pixels('night-portrait', {
      mode: 'M',
      shutterSeconds: 1 / 250,
      iso: 6400,
      aperture: 2.8,
      highIsoNR,
    })
    let variation = 0
    for (let i = 4; i < data.length; i += 4) {
      if (i % (4 * width) !== 0) variation += Math.abs(data[i + 1]! - data[i - 3]!)
    }
    grain.push((variation * 4) / data.length)
  }
  check(
    grain.every((v, i) => !i || v < grain[i - 1]!),
    'High ISO NR should progressively reduce pixel variation',
  )
  await s.load('skyline')
  const options = { mode: 'M', shutterSeconds: 2, aperture: 8, iso: 100, tripod: true } as const
  const off = await pixels('skyline', { ...options, longExposureNR: 'off' })
  const on = await pixels('skyline', { ...options, longExposureNR: 'on' })
  let dots = 0
  for (let i = 0; i < off.data.length; i += 4) if (off.data[i]! - on.data[i]! > 40) dots++
  check(
    dots > 0 && dots < 0.005 * off.width * off.height,
    'Long exposure NR should remove isolated bright specks',
  )
  return { grain, dots }
}

export async function focusTest() {
  await s.load('depth-row')
  s.set({
    mode: 'Av',
    lens: 'standard',
    focalLengthMm: 50,
    aperture: 5.6,
    tripod: true,
    iso: 100,
    af: 'oneShot',
    focusBracket: true,
    focusCount: 3,
    focusComposite: true,
    focusCrop: false,
    focusIncrement: 10,
  })
  s.play(false)
  const results: { focus: number; thumb: string; merged: boolean; mean: number }[] = []
  const start = performance.now()
  await new Promise<void>((resolve, reject) => {
    const release = new Release(s, {
      display: s.notify,
      failed: reject,
      async save(shot) {
        const { frame: f, histogram: h } = shot
        check(shot.width === 6000 && shot.height === 4000, 'Compositing requires L')
        check(h.meanLuminance > 0.12 && h.meanLuminance < 0.92, 'Empty focus frame')
        results.push({
          focus: f.settings.focusDistanceM,
          thumb: shot.thumb,
          merged: f.layer!.merged,
          mean: h.meanLuminance,
        })
        return { id: results.length, video: shot.video }
      },
      review() {
        resolve()
      },
    })
    release.down()
    release.up()
  })
  check(
    results.length === 4 && results[3]!.merged,
    'Three individual shots and one composite required',
  )
  check(
    results[0]!.focus < results[1]!.focus && results[1]!.focus < results[2]!.focus,
    'Farther focus at each step',
  )
  const composite = results[3]!
  for (const photo of results.slice(0, 3)) {
    check(photo.thumb !== composite.thumb, 'Focus stack selected only one layer')
    check(Math.abs(photo.mean - composite.mean) < 0.04, 'Composite brightness mismatch')
  }
  return { elapsed: Math.round(performance.now() - start), results }
}

export function dispose() {
  s.dispose()
}
