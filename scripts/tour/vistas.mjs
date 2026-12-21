import { withRenderer } from '../render/renderer.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const args = process.argv.slice(2)
const sites = args.filter((a) => !a.startsWith('--'))
const folder = 'test-results/vistas'
const stills = args.includes('--stills')
await mkdir(folder, { recursive: true })
await withRenderer('render/preview', async ({ page }) => {
  const all = await page.evaluate(async () =>
    Object.keys((await import('/src/world/lookouts.ts')).lookouts),
  )
  for (const id of sites.length ? sites : all) {
    const { image, frames, motion } = await page.evaluate(
      async ({ id, stills }) => {
        const { Studio, setup } = await import('/src/studio/Studio.ts')
        const { vistas } = await import('/src/world/lookouts.ts')
        const { shutterLabel } = await import('/src/camera/labels.ts')
        const { inside } = await import('/src/studio/frame.ts')
        const canvas = document.createElement('canvas')
        const s = new Studio(canvas)
        s.active = false
        await s.load(id)
        if (s.failed) throw Error(id + ' failed to load')
        const settings = {
          mode: 'Av',
          iso: s.scene.ev100 < 0 ? 1600 : s.scene.ev100 < 9 ? 400 : 100,
          aperture: s.scene.ev100 < 0 ? 2.8 : s.scene.ev100 < 9 ? 5.6 : 8,
          tripod: true,
        }
        s.set(settings)
        const motion = { playing: s.playing, canPlay: s.canPlay }
        const sheet = document.createElement('canvas'),
          ctx = sheet.getContext('2d')
        sheet.width = 1200
        sheet.height = 800
        const frames = []
        const views = vistas(s.scene)
        for (const [i, view] of views.entries()) {
          s.visit(view)
          s.startHalf()
          const { frame, pose, state, seconds } = s
          const { settings: a } = frame
          const label =
            a.focalLengthMm +
            ' mm   f/' +
            a.aperture +
            '   ' +
            shutterLabel(a.shutterSeconds) +
            '   ISO ' +
            a.iso
          const x = (i % 2) * 600,
            y = Math.floor(i / 2) * 400
          let url
          if (stills) {
            const shot = await s.reference({ ...setup(id), pose, state, seconds })
            const photo = await createImageBitmap(shot.image)
            ctx.drawImage(photo, x, y, 600, 400)
            photo.close()
            url = await new Promise((resolve) => {
              const reader = new FileReader()
              reader.onload = () => resolve(reader.result)
              reader.readAsDataURL(shot.image)
            })
          } else {
            s.sensor.live(frame, 900, false, false)
            ctx.drawImage(canvas, x, y, 600, 400)
            url = canvas.toDataURL('image/jpeg', 0.93)
          }
          frames.push({
            view,
            label,
            url,
            subject: frame.subjectDistanceM,
            dist: a.focusDistanceM,
            inside: inside(frame),
            tooClose: frame.tooClose,
            mm: a.focalLengthMm,
          })
          s.endHalf()
        }
        s.dispose()
        return { frames, motion, image: sheet.toDataURL('image/jpeg', 0.94) }
      },
      { id, stills },
    )
    await writeFile(folder + '/' + id + '.jpg', Buffer.from(image.split(',')[1], 'base64'))
    assert.equal(frames.length, 4)
    assert.ok(frames[0].inside, id)
    assert.equal(motion.canPlay, true)
    assert.equal(motion.playing, id !== 'arches')
    for (const [i, f] of frames.entries()) {
      await writeFile(
        folder + '/' + id + '-' + i + '.jpg',
        Buffer.from(f.url.split(',')[1], 'base64'),
      )
      assert.equal(f.mm, f.view.mm)
      assert.ok(
        f.subject > 0 && f.dist > 0 && !f.tooClose,
        id + ' ' + i + ' ' + f.subject + ' ' + f.dist,
      )
    }
    await writeFile(
      folder + '/' + id + '.json',
      JSON.stringify(frames.map(({ view, label }) => ({ view, label }))),
    )
    console.log(id, ...frames.map((f) => f.view.name.zh + ' ' + f.dist.toFixed(1) + 'm'))
  }
})
