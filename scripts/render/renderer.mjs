import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { createServer } from 'vite'

export async function withRenderer(entry, check) {
  const server = await createServer({
    cacheDir: resolve('test-results/.vite-' + entry),
    server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
    optimizeDeps: { entries: ['scripts/' + entry + '.ts'] },
  })
  await server.listen()
  let browser
  try {
    browser = await chromium.launch({
      channel: 'msedge',
      headless: true,
      args: ['--enable-unsafe-swiftshader'],
    })
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    await page.goto(server.resolvedUrls.local[0] + 'scripts/render/check.html')
    await page.evaluate(() => history.replaceState({}, '', '/'))
    await check({ browser, page, errors })
    if (errors.length) throw new Error(errors.join('\n'))
  } finally {
    await browser?.close()
    await server.close()
  }
}
