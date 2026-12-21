import { withRenderer } from '../render/renderer.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const args = process.argv.slice(2)
const sites = args.filter((a) => !a.startsWith('--'))
const folder = 'test-results/surround'
await mkdir(folder, { recursive: true })
await withRenderer('render/preview', async ({ page }) => {
  const ids = await page.evaluate(async () => {
    const { SCENES } = await import('/src/world/catalog.ts')
    return Object.values(SCENES)
      .filter((s) => s.theme === 'landscape')
      .map((s) => s.id)
  })
  assert.equal(ids.length, 8)
  for (const id of sites.length ? sites : ids) {
    const { image, depths, elapsed, checked } = await page.evaluate(async (id) => {
      const { Sensor } = await import('/src/studio/sensor.ts')
      const { SCENES } = await import('/src/world/catalog.ts')
      const { computeFrame, preset, viewpoint, freshFocus } = await import('/src/studio/frame.ts')
      const canvas = document.createElement('canvas')
      const sensor = new Sensor(canvas)
      const { lookouts } = await import('/src/world/lookouts.ts')
      const info = SCENES[id]
      await sensor.load(id)
      const t = performance.now()
      const start = viewpoint(info)
      const sheet = document.createElement('canvas'),
        ctx = sheet.getContext('2d')
      sheet.width = 1152
      sheet.height = 576
      const depths = []
      const state = preset(info, {
        mode: 'Av',
        aperture: info.ev100 < 0 ? 2.8 : 8,
        focalLengthMm: 28,
        iso: info.ev100 < 0 ? 1600 : 100,
        tripod: true,
      })
      for (let i = 0; i < 12; i++) {
        const yaw = ((i % 8) * Math.PI) / 4,
          pitch = i < 8 ? -0.075 : [-0.76, -1.49, -0.64, 0.57][i - 8]
        const pose = { ...start, yaw: -yaw, pitch }
        const focus = freshFocus()
        const frame = () =>
          computeFrame(sensor.camera, state, info, pose, sensor.subject(4), 4, focus, null)
        frame()
        focus.depth = sensor.depthAt({ x: 0.5, y: 0.5 })
        depths.push(focus.depth === null ? null : +focus.depth.toFixed(1))
        const f = frame()
        if (!(f.subjectDistanceM > 0 && f.settings.focusDistanceM > 0))
          throw Error('Invalid distance at ' + id + ' ' + i)
        sensor.live(f, 576, false, false)
        ctx.drawImage(canvas, (i % 4) * 288, Math.floor(i / 4) * 192, 288, 192)
      }
      const { halfWidth, front, back, floor } = lookouts[id]
      let checked = 0
      for (const [x, z] of [
        [0, 0],
        [-halfWidth, front],
        [halfWidth, front],
        [-halfWidth, back],
        [halfWidth, back],
      ]) {
        for (const height of [0.65, 1.64, 2.65])
          for (let j = 0; j < 13; j++) {
            const pose = {
              ...start,
              x,
              z,
              y: floor + height,
              yaw: (j * Math.PI) / 6,
              pitch: j === 12 ? -1.475 : -0.38,
            }
            computeFrame(sensor.camera, state, info, pose, sensor.subject(0), 0, freshFocus(), null)
            const ray = sensor.depthAt({ x: 0.5, y: 0.5 })
            if (ray === null || ray < sensor.camera.near || ray > (j === 12 ? 4.1 : 920))
              throw Error(
                id +
                  ' uncovered surface or camera clipping at ' +
                  JSON.stringify({ pose, ray, near: sensor.camera.near }),
              )
            checked++
          }
      }
      sensor.dispose()
      return {
        depths,
        checked,
        elapsed: Math.round(performance.now() - t),
        image: sheet.toDataURL('image/jpeg', 0.94),
      }
    }, id)
    await writeFile(folder + '/' + id + '.jpg', Buffer.from(image.split(',')[1], 'base64'))
    console.log(id, elapsed + 'ms', checked + ' surface checks', JSON.stringify(depths))
  }
})
