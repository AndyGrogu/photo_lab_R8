// Record the live desktop controls, not manually positioned mock hotspots.
import { _electron as electron } from 'playwright'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import assert from 'node:assert/strict'
import { controls } from '../desktop/controls.mjs'

const dir = resolve('test-results/pocket')
await mkdir(dir, { recursive: true })
// Capture the rebuilt application before embedding this guide in the installer.
const fromBuild = process.argv[2] === '.'
const executablePath = resolve(process.argv[2] ?? 'release/win-unpacked/R8 Photo Lab.exe')
for (const lang of ['zh', 'en']) {
  const profile = await mkdtemp(join(dir, 'profile-'))
  const app = await electron.launch({
    ...(!fromBuild && { executablePath }),
    args: [...(fromBuild ? ['.'] : []), '--user-data-dir=' + profile, '--no-first-run'],
    timeout: 90000,
  })
  const w = await app.firstWindow()
  const errors = []
  w.on('pageerror', (e) => errors.push(e.message))
  w.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  try {
    await app.evaluate(({ BrowserWindow }) => {
      const window = BrowserWindow.getAllWindows()[0]
      window.webContents.setBackgroundThrottling(false)
      window.setContentSize(1460, 915)
    })
    w.setDefaultTimeout(30000)
    const q = controls(w)
    const click = (sel) => q(sel).click()
    const key = (k) => click('[data-body-key="' + k + '"]')
    const loaded = async () => {
      await q('.finder canvas').waitFor()
      await q('.finder .loading').waitFor({ state: 'hidden' })
      await q('.body-panel').waitFor()
    }
    await loaded()
    if (lang === 'en') await click('.topbar .language')
    async function enlarge(on) {
      if ((await q('.toggle-rear').getAttribute('aria-pressed')) !== String(on))
        await click('.toggle-rear')
      await q('.enhanced-back').waitFor({ state: on ? 'visible' : 'hidden' })
    }
    const dial = async (name, n) => {
      for (let i = 0; i < n; i++) await click('[aria-label="' + name + ' +"]')
    }
    const groups = {}
    let name
    async function start(group, id) {
      name = group
      groups[group] = []
      if (id) {
        await q('.topbar nav button').nth(1).click()
        await q('.course-view input').fill(String(id).padStart(3, '0'))
        await q('.lesson-row .row-n')
          .filter({ hasText: new RegExp('^0*' + id + '$') })
          .click()
        await q('.lesson-guide').waitFor()
        await q('.finder .loading').waitFor({ state: 'hidden' })
        await click('.guide-actions .primary')
        await loaded()
      }
    }
    async function snap(view, control) {
      await enlarge(view === 'back')
      const frame = q(view === 'screen' ? '.finder' : '.r8-body-' + view)
      await frame.scrollIntoViewIfNeeded()
      await w.mouse.move(2, 2)
      if (control) await control.waitFor()
      await w.waitForTimeout(165)
      const file = lang + '-' + name + '-' + groups[name].length + '.jpg'
      // Use one rectangle for the screenshot and the normalized touch target.
      // A locator screenshot would scroll and resample the animated LCD again.
      const a = await frame.boundingBox()
      await w.screenshot({
        clip: a,
        path: join(dir, file),
        type: 'jpeg',
        quality: 92,
        animations: 'disabled',
        scale: view === 'top' ? 'device' : 'css',
        style:
          '.r8-body-key[data-highlight]{box-shadow:none!important;background:none!important;outline:none!important}.r8-body-tip{display:none!important}',
      })
      const record = { view, file }
      if (control) {
        const b = await control.boundingBox()
        const x = (b.x - a.x) / a.width,
          y = (b.y - a.y) / a.height,
          width = b.width / a.width,
          height = b.height / a.height
        assert.ok(
          x >= -0.01 &&
            y >= -0.01 &&
            x + width <= 1.01 &&
            y + height <= 1.01 &&
            width > 0 &&
            height > 0,
          file + ' ' + [x, y, width, height].join(','),
        )
        record.zone = [x, y, width, height].map((v) => +v.toFixed(5))
      }
      groups[name].push(record)
      if (!control) console.log('PASS', lang, name, groups[name].length - 1, 'actions')
    }
    const tap = async (locator) => {
      await snap('screen', locator)
      await locator.click()
    }
    const pos = async (view, button, action) => {
      await snap(view, q('[data-body-key="' + button + '"]'))
      if (action) await action()
      else await key(button)
    }
    const rear = (button, action) => pos('back', button, action)
    const top = (button, action) => pos('top', button, action)
    const half = () => top('shutter', () => click('.half-button'))
    const page = (n) => tap(q('.firmware-tabs button').nth(n - 1))
    const row = (id) => tap(q('[data-item="' + id + '"]'))
    const choose = (n) => tap(q('[data-option="' + n + '"]'))
    const tile = (id) => tap(q('.qc-col [data-q="' + id + '"]'))
    const pick = (value) => tap(q('.qc-strip [data-value="' + value + '"]'))
    const end = () => snap('screen')

    await start('review')
    await top('shutter')
    await q('.review-info').waitFor({ timeout: 40000 })
    await w
      .getByText(lang === 'zh' ? '继续拍摄' : 'Keep shooting', { exact: true })
      .first()
      .click()
    await loaded()
    await rear('play')
    await rear('info')
    await q('.play-chart').waitFor()
    await rear('afPoint')
    await top('main', () => dial('main', 1))
    await q('.play-map').waitFor()
    await end()
    await key('play')

    await start('subject')
    await click('.scene-name')
    await q('.scene-option')
      .filter({ has: q('.scene-practice[data-scene="keyboard"]') })
      .locator('.scene-card')
      .click()
    await loaded()
    await key('set')
    for (const [id, value] of [
      ['jpeg', 'FL'],
      ['metering', 'center'],
      ['style', 'portrait'],
      ['antiFlicker', 'true'],
      ['af', 'oneShot'],
      ['wb', 'auto'],
      ['subject', 'auto'],
      ['afArea', 'point'],
    ]) {
      await click('.qc-col [data-q="' + id + '"]')
      await click('.qc-strip [data-value="' + value + '"]')
    }
    await key('set')
    await rear('set')
    await tile('subject')
    await pick('animals')
    await q('.qc-strip [data-value=animals][aria-pressed=true]').waitFor()
    await rear('set')
    await q('.finder .qc-col').first().waitFor({ state: 'hidden' })
    await end()

    for (const [group, id, n] of [
      ['grid', 153, 9],
      ['auto', 195, 3],
    ]) {
      await start(group, id)
      await rear('menu')
      await page(n)
      await row('shootingInfo')
      await row('grid')
      await choose(1)
      await half()
      await q('.finder .grid-overlay.grid-1').waitFor()
      await end()
    }

    await start('focus', 160)
    await rear('afPoint')
    await rear('right', async () => {
      for (let i = 0; i < 8; i++) await key('right')
    })
    await rear('erase')
    await rear('afOn')
    await q('.finder .af-box.locked, .finder .af-box.tracking').waitFor()
    await end()

    await start('iso', 161)
    await top('mfn', async () => {
      for (let i = 0; i < 3; i++) await key('mfn')
    })
    await top('quick', () => dial('quick', 9))
    assert.match(await q('.mfn-readout').innerText(), /800/)
    await end()

    await start('white', 74)
    await rear('menu')
    await page(4)
    await row('wb')
    await rear('afPoint')
    await rear('right')
    await q('.wb-popup [data-balance=white][aria-pressed=true]').waitFor()
    await rear('set')
    await q('[data-item=wb]').waitFor()
    await end()
    await key('menu')

    await start('guide', 56)
    await rear('menu')
    await tap(q('.firmware-groups .af'))
    await page(5)
    await row('focusGuide')
    await choose(0)
    await half()
    await q('.finder [data-guide=near]').waitFor()
    await top('lens', async () => {
      await click('.glass .focus-range .plain')
      await q('dialog input[type=number]').fill('3')
      await click('dialog .primary')
    })
    await q('.finder [data-guide=focused]').waitFor()
    await tap(q('.lcd-magnify'))
    await q('.focus-map').waitFor()
    await end()
    await click('.lcd-magnify')
    await click('.lcd-magnify')

    await start('flicker', 200)
    await rear('set')
    await tile('antiFlicker')
    await rear('info')
    await q('.qc-banner').waitFor()
    await pick('true')
    await q('.qc-strip [data-value=true][aria-pressed=true]').waitFor()
    await end()
    assert.deepEqual(errors, [])
    await writeFile(join(dir, lang + '.json'), JSON.stringify(groups, null, 2))
  } catch (e) {
    await w.screenshot({ path: join(dir, 'failed.png'), scale: 'css' }).catch(() => {})
    throw e
  } finally {
    await app.close()
  }
}
