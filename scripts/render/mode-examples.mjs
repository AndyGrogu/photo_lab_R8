// Offline C013 mode guide samples, photographed by this simulator.
import { mkdir, writeFile } from 'node:fs/promises'
import { withRenderer } from './renderer.mjs'

const dir = 'public/modes/'
await mkdir(dir, { recursive: true })
await withRenderer('render/preview', async ({ page }) => {
  const images = await page.evaluate(async () => {
    const { Studio, setup } = await import('/src/studio/Studio.ts')
    const { lessons } = await import('/src/courses/index.ts')
    const s = new Studio(document.createElement('canvas'))
    s.active = false
    const results = {}
    for (const lesson of lessons.filter((l) => l.id >= 82 && l.id <= 104)) {
      const initial = setup(lesson.scene, lesson, true)
      await s.load(lesson.scene)
      if (!s.ready) throw new Error('Scene failed: ' + lesson.scene)
      const name = initial.state.mode === 'SCN' ? initial.state.scn : initial.state.filter
      results[name] = (await s.reference(initial)).thumb
    }
    for (const [movieFilter, scene] of Object.entries({
      dream: 'portrait',
      old: 'tram',
      memory: 'lake',
      dramatic: 'street',
      miniature: 'skyline',
    })) {
      await s.load(scene)
      if (!s.ready) throw new Error('Scene failed: ' + scene)
      const initial = setup(scene)
      initial.state.mode = 'Filter'
      initial.movie = {
        ...setup(
          'skyline',
          lessons.find((l) => l.id === 152),
          true,
        ).movie,
        movieFilter,
      }
      results['movie-' + movieFilter] = (await s.reference(initial)).thumb
    }
    s.dispose()
    return results
  })
  for (const [name, photo] of Object.entries(images)) {
    await writeFile(dir + name + '.jpg', Buffer.from(photo.split(',')[1], 'base64'))
  }
  console.log('Rendered', Object.keys(images).length, 'scene and creative filter examples.')
})
