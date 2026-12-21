import { guides, writeGuide } from '../edition.mjs'
import { readFile } from 'node:fs/promises'
import { createServer } from 'vite'
import { renderCards } from './render.mjs'
import { lightPair, studyStyle } from '../handbook/light-study.mjs'

const vite = await createServer({
  cacheDir: 'test-results/portrait-cards/.vite',
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
})

try {
  const [{ locations }, { CAST }, { stories }, { alternatives }, { portraitGuide }] =
    await Promise.all([
      vite.ssrLoadModule('/src/portrait/types.ts'),
      vite.ssrLoadModule('/src/portrait/catalog.ts'),
      vite.ssrLoadModule('/src/portrait/stories/index.ts'),
      vite.ssrLoadModule('/src/portrait/direction/alternatives.ts'),
      vite.ssrLoadModule('/scripts/handbook/portrait.ts'),
    ])
  const photos = (lesson) => readFile('public/examples/' + lesson + '.jpg', 'base64')
  const html = await renderCards({
    locations,
    cast: CAST,
    stories,
    alternatives,
    photo: photos,
    portraitGuide,
    lightPair,
    studyStyle: await studyStyle,
  })
  const output = 'public/' + guides.portraits
  await writeGuide(guides.portraits, html, process.argv[2])
  console.log(
    locations.length +
      ' sessions · ' +
      locations.length * 4 +
      ' cards · ' +
      (Buffer.byteLength(html) / 1e6).toFixed(2) +
      ' MB · ' +
      output,
  )
} finally {
  await vite.close()
}
