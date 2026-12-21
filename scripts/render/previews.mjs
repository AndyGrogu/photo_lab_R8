import { withRenderer } from './renderer.mjs'
import { mkdir, writeFile } from 'node:fs/promises'

const makeThumbs = process.argv.includes('--write')
const requested = process.argv.slice(2).filter((name) => !name.startsWith('--'))
const checkSizes = process.argv.includes('--formats')
const root = makeThumbs
  ? 'public/thumbs'
  : checkSizes
    ? 'test-results/formats'
    : 'test-results/scenes'
await mkdir(root, { recursive: true })
await withRenderer('render/preview', async ({ page, browser, errors }) => {
  const { ids, formats } = await page.evaluate(async () => {
    const { ids, formats } = await import('/scripts/render/preview.ts')
    return { ids, formats }
  })
  if (checkSizes) {
    const session = await browser.newBrowserCDPSession()
    const { gpu } = await session.send('SystemInfo.getInfo')
    console.log('Renderer', gpu.auxAttributes.glRenderer)
    const { processInfo } = await session.send('SystemInfo.getProcessInfo')
    console.log(
      'Test processes',
      processInfo.filter((p) => p.type === 'renderer' || p.type === 'GPU').map((p) => p.id),
    )
    for (const format of formats) {
      const { area, size } = format
      const id = area.replace(':', '-') + '-' + size + (format.portrait ? '-portrait' : '')
      const { thumb, ...result } = await page.evaluate(
        async (format) => (await import('/scripts/render/preview.ts')).verifyFormat(format),
        format,
      )
      console.log(id, JSON.stringify(result))
      if (result.luma < 0.05 || result.luma > 0.95) errors.push(id)
      await writeFile(root + '/' + id + '.jpg', Buffer.from(thumb.split(',')[1], 'base64'))
    }
  } else
    for (const id of requested.length ? requested : ids) {
      const shot = await page.evaluate(
        async (id) => (await import('/scripts/render/preview.ts')).preview(id, 1080),
        id,
      )
      const { url, thumb, ...data } = shot
      console.log(id, JSON.stringify(data))
      if (data.luma < 0.012 || data.luma > 0.98) errors.push(id)
      await writeFile(
        root + '/' + id + '.jpg',
        Buffer.from((makeThumbs ? thumb : url).split(',')[1], 'base64'),
      )
    }
})
