import { mkdir, writeFile } from 'node:fs/promises'
import { withRenderer } from './renderer.mjs'

const root = 'test-results/camera'
await mkdir(root, { recursive: true })
const shots = [
  ['day', 'lake', { mode: 'Av', aperture: 5.6 }, true],
  ['assist', 'lake', { mode: 'A+', assistContrast: 3, assistMono: 'sepia', assistBlur: 2 }],
  ['star-trails', 'stars', { mode: 'B', aperture: 8, shutterSeconds: 60, iso: 800, tripod: true }],
  ['aeb-hdr', 'dusk', { mode: 'Av', aperture: 8, hdr: 'range', hdrRange: 3 }],
  ['hdr-backlight', 'backlit-portrait', { mode: 'SCN', scn: 'hdrBacklight' }],
  ['night', 'night-portrait', { mode: 'SCN', scn: 'handheldNight' }],
  ['fast-fox', 'wildlife', { mode: 'Tv', shutterSeconds: 1 / 2000 }, true],
  ['portrait', 'portrait', { mode: 'Av', aperture: 2.8, eye: 'left' }, true],
  ['soft', 'portrait', { mode: 'Filter', filter: 'soft', filterLevel: 1 }],
  ['macro', 'flower', { mode: 'Av', aperture: 4 }, true],
  ['motion', 'race', { mode: 'Tv', shutterSeconds: 1 / 30 }, true],
  ['pan', 'race', { mode: 'SCN', scn: 'panning' }],
  ['panorama', 'lake', { mode: 'SCN', scn: 'panorama' }],
  ['pan-high', 'dusk', { mode: 'SCN', scn: 'panorama', panoDirection: 'up' }],
  [
    'falls',
    'waterfall',
    { mode: 'M', aperture: 16, iso: 100, shutterSeconds: 0.5, tripod: true },
    true,
  ],
  ['sky', 'skyline', { mode: 'M', aperture: 11, iso: 100, shutterSeconds: 4, tripod: true }, true],
  ['neon', 'neon', { mode: 'Tv', shutterSeconds: 1 / 8, tripod: true }, true],
]
const names = process.argv.slice(2)
await withRenderer('render/check-camera', async ({ page }) => {
  const last = await page.evaluate(async () =>
    (await import('/scripts/render/check-camera.ts')).switching(),
  )
  console.log('Rapid switching kept the final scene:', last)
  const meter = await page.evaluate(async () =>
    (await import('/scripts/render/check-camera.ts')).metering(),
  )
  console.log('Spot, DOF and AE lock:', meter)
  if (!names.length || names.includes('nr')) {
    const stats = await page.evaluate(async () =>
      (await import('/scripts/render/check-camera.ts')).reductionTest(),
    )
    console.log('JPEG noise reduction:', stats)
  }
  if (!names.length || names.includes('focus')) {
    const { elapsed, results } = await page.evaluate(async () =>
      (await import('/scripts/render/check-camera.ts')).focusTest(),
    )
    console.log(
      'Focus bracket and composite:',
      elapsed,
      results.map((x) => [x.focus, x.mean]),
    )
    for (const [i, result] of results.entries())
      await writeFile(
        root + '/focus-' + i + '.jpg',
        Buffer.from(result.thumb.split(',')[1], 'base64'),
      )
  }
  const rows = []
  for (const [name, ...values] of shots) {
    if (names.length && !names.includes(name)) continue
    const { thumb, ...result } = await page.evaluate(
      async (v) => (await import('/scripts/render/check-camera.ts')).testFrame(...v),
      values,
    )
    await writeFile(root + '/' + name + '.jpg', Buffer.from(thumb.split(',')[1], 'base64'))
    console.log(name, JSON.stringify(result))
    rows.push({ name, ...result })
  }
  await writeFile(root + '/results.json', JSON.stringify({ meter, rows }, null, 2))
  await page.evaluate(async () => (await import('/scripts/render/check-camera.ts')).dispose())
})
