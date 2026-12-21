import { controls } from './controls.mjs'
import { _electron as electron } from 'playwright'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { strict as assert } from 'node:assert'
const dir = resolve('test-results/desktop')
await mkdir(dir, { recursive: true })
const packed = process.argv[2]
const executable = packed ? { executablePath: resolve(packed) } : {}
const profile = await mkdtemp(dir + '/capture-timing-')
const started = Date.now()
const app = await electron.launch({
  timeout: 90000,
  ...executable,
  args: [...(packed ? [] : ['.']), '--user-data-dir=' + profile, '--no-first-run'],
})
const report = []
try {
  const w = await app.firstWindow()
  const errs = []
  w.on('pageerror', (e) => errs.push(e.message))
  const q = controls(w)
  const loaded = async () => {
    await q('.finder .loading').waitFor({ state: 'hidden' })
    await w.waitForFunction(() => document.querySelector('.canvas-host canvas')?.width > 450)
    await w.waitForTimeout(420)
  }
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0].setContentSize(1366, 768),
  )
  await loaded()
  console.log('Cold start including 420ms settle', Date.now() - started)
  await w.getByText('机身操作', { exact: true }).first().click()
  for (const scene of [
    'lake',
    'keyboard',
    'tram',
    'portrait',
    'race',
    'bird',
    'street',
    'yuyuantan',
    'summer-palace',
    'ditan',
    'palace-snow',
    'beidaihe',
    'gallery-798',
    'sanlitun',
    'hutong-cafe',
    'orchard',
    'book-aisle',
    'sunset-court',
    'atelier',
    'keyboard',
    'lake',
  ]) {
    const load = !report.length
      ? { ready: 0, maxFrame: 0, over50: 0 }
      : await (async () => {
          await q('.scene-name').click()
          const button = q('.scene-option')
            .filter({ has: q('.scene-practice[data-scene="' + scene + '"]') })
            .locator('.scene-card')
          await button.scrollIntoViewIfNeeded()
          return button.evaluate(async (element) => {
            const start = performance.now()
            element.click()
            const gaps = []
            let last = start,
              settled = 0
            const finder = document.querySelector('.finder')
            while (settled < 4) {
              await new Promise((resolve) => requestAnimationFrame(resolve))
              const t = performance.now()
              gaps.push(t - last)
              last = t
              if (finder.querySelector('.loading')) settled = 0
              else settled++
              if (last - start > 25000) throw Error('Scene load timed out')
            }
            return {
              ready: Math.round(last - start),
              maxFrame: Math.round(Math.max(...gaps)),
              over50: gaps.filter((n) => n > 50).length,
            }
          })
        })()
    if (report.length) await loaded()
    if (await q('.direction-panel').count())
      await w.getByText('机身操作', { exact: true }).first().click()
    // Aim at a new part of the scene throughout the animation window.
    await w.keyboard.down('d')
    await w.waitForTimeout(250)
    const moving = await w.evaluate(async () => {
      const costs = []
      const widths = []
      const c = document.querySelector('.canvas-host canvas')
      const start = performance.now()
      let last = start
      do {
        const t = await new Promise((r) => requestAnimationFrame(r))
        if (t > last) costs.push(t - last)
        last = t
        widths.push(c.width)
      } while (last - start < 1800)
      costs.sort((a, b) => a - b)
      return {
        Hz: +((costs.length * 1000) / (last - start)).toFixed(1),
        p95: +costs[Math.floor(costs.length * 0.95)].toFixed(2),
        slow50: costs.filter((n) => n > 50).length,
        preview: [...new Set(widths)],
      }
    })
    await w.keyboard.up('d')
    await w.waitForTimeout(230)
    await q('[data-body-key="set"]').click()
    await q('.qc-col').first().waitFor()
    const response = await w.evaluate(async () => {
      const p = () => document.querySelector('.finder .qc-col [aria-pressed=true]')?.dataset.q
      const timings = []
      for (let i = 0; i < 24; i++) {
        const before = p()
        const t = performance.now()
        document.querySelector('.pair-dials [aria-label="quick +"]').click()
        await new Promise((r) => requestAnimationFrame(() => r()))
        if (p() === before) throw Error('No selector update for ' + before)
        timings.push(performance.now() - t)
      }
      timings.sort((a, b) => a - b)
      return {
        median: +timings[12].toFixed(2),
        p95: +timings[22].toFixed(2),
        worst: +timings[23].toFixed(2),
      }
    })
    await q('.qc-return').click()
    const result = { scene, load, moving, response }
    console.log(result)
    report.push(result)
  }
  assert.deepEqual(errs, [])
  await writeFile(
    dir + '/performance-' + (packed ? 'release' : 'live') + '.json',
    JSON.stringify(report, null, 2),
  )
} finally {
  await app.close()
}
