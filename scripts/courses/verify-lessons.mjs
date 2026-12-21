import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { styleLessons, landscapeLessons, lessonsTotal, scenesTotal } from './course-coverage.mjs'
import { withRenderer } from '../render/renderer.mjs'

const publish = process.argv.includes('--write')
const render = publish || process.argv.includes('--render')
const out = 'test-results/lessons'
await withRenderer('courses/verify-lessons', async ({ page, errors }) => {
  const scenes = await page.evaluate(async () => {
    return (await import('/scripts/courses/verify-lessons.ts')).scenes
  })
  const report = []
  await mkdir(out, { recursive: true })
  if (publish) await mkdir('public/examples', { recursive: true })
  for (const id of scenes) {
    const rows = await page.evaluate(
      async ([scene, render]) => {
        const { verifyScene } = await import('/scripts/courses/verify-lessons.ts')
        return verifyScene(scene, render)
      },
      [id, render],
    )
    for (const { preview, clip, ...row } of rows) {
      if (publish && clip)
        await writeFile(
          'public/examples/' + row.lesson + '.webm',
          Buffer.from(clip.split(',')[1], 'base64'),
        )
      if (preview) {
        const filename = String(row.lesson).padStart(3, '0') + '.jpg'
        const photo = Buffer.from(preview.split(',')[1], 'base64')
        await writeFile(out + '/' + filename, photo)
        if (publish && (landscapeLessons.includes(row.lesson) || styleLessons.includes(row.lesson)))
          await writeFile('public/examples/' + filename, photo)
      }
      report.push({ scene: id, ...row })
      for (const failure of row.errors) errors.push(id + ' #' + row.lesson + ' ' + failure)
    }
    console.log(id, rows.length + ' lessons')
  }
  await page.evaluate(async () => (await import('/scripts/courses/verify-lessons.ts')).dispose())
  report.sort((a, b) => a.lesson - b.lesson)
  await writeFile(
    out + '/' + (render ? 'render' : 'projection') + '.json',
    JSON.stringify(report, null, 2),
  )
  if (errors.length) throw new Error(errors.join('\n'))
  assert.equal(scenes.length, scenesTotal)
  assert.deepEqual(
    report.map((row) => row.lesson),
    Array.from({ length: lessonsTotal }, (_, i) => i + 1),
  )
  console.log(
    report.length + ' demonstrations earned full marks in ' + scenes.length + ' loaded scenes.',
  )
})
