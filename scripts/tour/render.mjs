import { withRenderer } from '../render/renderer.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const folder = 'test-results/tour'
const selected = process.argv.slice(2)
await mkdir(folder, { recursive: true })
await withRenderer('render/preview', async ({ page }) => {
  const ids = await page.evaluate(async () =>
    Object.keys((await import('/src/world/lookouts.ts')).lookouts),
  )
  for (const id of selected.length ? selected : ids) {
    const { faces, name } = await page.evaluate(async (id) => {
      const { Sensor } = await import('/src/studio/sensor.ts')
      const { SCENES } = await import('/src/world/catalog.ts')
      const { computeFrame, preset, viewpoint, frameCamera, freshFocus } =
        await import('/src/studio/frame.ts')
      const info = SCENES[id]
      const canvas = document.createElement('canvas')
      const s = new Sensor(canvas)
      await s.load(id)
      const state = preset(info, {
        mode: 'Av',
        focalLengthMm: 28,
        aperture: id === 'arches' ? 2.8 : 16,
        af: 'mf',
        focusDistanceM: id === 'huangshan' ? 2.9 : 12,
        tripod: true,
        iso: id === 'arches' ? 1600 : 100,
      })
      const faces = []
      // Six square 90-degree projections from a single optical centre.
      // Keep exposure, focus, time and camera position identical at every seam.
      for (let i = 0; i < 6; i++) {
        const pose = {
          ...viewpoint(info),
          yaw: i < 4 ? (-i * Math.PI) / 2 : 0,
          pitch: i < 4 ? 0 : i === 4 ? Math.PI / 2 : -Math.PI / 2,
        }
        const frame = computeFrame(s.camera, state, info, pose, s.subject(0), 0, freshFocus(), null)
        frameCamera(s.camera, pose, 18, 1)
        s.live(frame, 1152, false, false)
        faces.push(canvas.toDataURL('image/jpeg', 0.92).split(',')[1])
      }
      s.dispose()
      return { faces, name: info.name.zh }
    }, id)
    await Promise.all(
      faces.map((f, i) =>
        writeFile(folder + '/' + id + '-' + i + '.jpg', Buffer.from(f, 'base64')),
      ),
    )
    assert.equal(faces.length, 6)
    console.log(id, name)
  }
})
