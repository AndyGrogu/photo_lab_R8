import { withRenderer } from '../render/renderer.mjs'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'

const cases = [
  ['huangshan', 'gust', 0, 70, [0, 3.9, 4.8, 8.8]],
  ['zhangjiajie', 'raven', 0, 70, [1, 5, 5.6, 6.2]],
  ['tiantan', 'swift', 0, 55, [1, 5, 5.6, 6.1]],
  ['golden-gate', 'gull', 0, 70, [1, 6.6, 7.3, 8.1]],
  ['yellowstone', 'raven', 0, 58, [1, 5.4, 6.7, 7.4]],
  ['yellowstone', 'wapiti', 2, 300, [1, 9, 12, 15]],
  ['bund', 'ferry', 0, 42, [0, 9, 15, 22]],
  ['manhattan', 'avenue', 2, 100, [0, 0.6, 1.2, 2.4]],
]
const args = process.argv.slice(2)
const selected = args.filter((a) => !a.startsWith('--'))
const out = 'test-results/conditions/'
await mkdir(out, { recursive: true })
await withRenderer('render/preview', async ({ page }) => {
  for (const options of cases) {
    const [id, kind] = options
    if (selected.length && !selected.includes(kind) && !selected.includes(id)) continue
    const key = id + '-' + kind
    const result = await page.evaluate(
      async ({ options, stills }) => {
        const [id, kind, index, mm, times] = options
        const { Studio, setup } = await import('/src/studio/Studio.ts')
        const { vistas } = await import('/src/world/lookouts.ts')
        const { shutterLabel } = await import('/src/camera/labels.ts')
        const canvas = document.createElement('canvas')
        const s = new Studio(canvas)
        s.active = false
        await s.load(id)
        const view = { ...vistas(s.scene)[index], mm }
        if (kind === 'ferry') view.elevation = 1
        if (kind === 'avenue') {
          view.bearing = 160
          view.elevation = -17
        }
        s.visit(view)
        const animalAF = !['gust', 'ferry', 'avenue'].includes(kind)
        if (animalAF) s.set({ subject: 'animals', afArea: 'whole', af: 'servo' })
        s.set({
          mode: 'Av',
          aperture: id === 'bund' ? 4 : 5.6,
          iso: id === 'bund' ? 800 : 200,
          tripod: true,
        })
        const { world, camera } = s.sensor
        const sheet = document.createElement('canvas'),
          ctx = sheet.getContext('2d', { willReadFrequently: true })
        sheet.width = 1200
        sheet.height = 800
        const rates = [],
          coords = [],
          frames = []
        let first
        for (const [i, seconds] of [...times, times[0]].entries()) {
          s.seconds = seconds
          s.startHalf()
          if (animalAF && i === 2 && !(s.frame.targetIndex > 0))
            throw Error('Missed ' + kind + ' in animal AF')
          rates.push(+world.motionRate?.(camera, seconds)?.toFixed(4))
          const animal = world.scene.getObjectByName(kind)
          if (animal) {
            const p = animal.position.clone()
            if (kind === 'wapiti') p.y += 1
            p.project(camera)
            coords.push([+p.x.toFixed(2), +p.y.toFixed(2)])
          }
          s.sensor.live(s.frame, 1080, false, false)
          const url = canvas.toDataURL('image/jpeg', 0.94)
          if (!i) first = url
          if (i === times.length && url !== first) throw Error(kind + ' inconsistent on replay')
          if (i < 4) {
            ctx.drawImage(canvas, (i % 2) * 600, Math.floor(i / 2) * 400, 600, 400)
            frames.push(url)
          }
          s.endHalf()
        }
        const samples = []
        if (stills) {
          const seconds = times[2]
          const pose = s.pose
          for (const aperture of [4, 22]) {
            s.set({ aperture, iso: aperture === 4 ? 800 : 100 })
            const picture = await s.reference({ ...setup(id), pose, state: s.state, seconds })
            const url = await new Promise((resolve) => {
              const reader = new FileReader()
              reader.onload = () => resolve(reader.result)
              reader.readAsDataURL(picture.image)
            })
            const a = picture.frame.settings
            samples.push({
              url,
              label: [
                a.focalLengthMm + ' mm',
                'f/' + a.aperture,
                shutterLabel(a.shutterSeconds),
                'ISO ' + a.iso,
              ].join(' · '),
            })
          }
        }
        s.dispose()
        return { frames, rates, coords, contact: sheet.toDataURL('image/jpeg', 0.93), samples }
      },
      { options, stills: args.includes('--stills') },
    )
    const save = (name, url) =>
      writeFile(out + name + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
    await save(key, result.contact)
    const { frames, rates, coords, samples } = result
    for (const [i, frame] of frames.entries()) await save(key + '-' + i, frame)
    for (const [i, { url }] of samples.entries()) await save(key + '-shutter-' + i, url)
    if (samples.length)
      await writeFile(out + key + '.json', JSON.stringify(samples.map((s) => s.label)))
    console.log(key, JSON.stringify(coords), JSON.stringify(rates))
    assert.notEqual(frames[0], frames[2], key)
    if (!['ferry', 'avenue'].includes(kind))
      assert.ok(
        rates.some((r) => r > 0),
        key,
      )
  }
})
