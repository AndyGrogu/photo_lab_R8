import assert from 'node:assert/strict'
import { join } from 'node:path'
import { controls } from './controls.mjs'

export async function modeScreens(app, w, out) {
  const q = controls(w)
  const key = (k) => q('[data-body-key="' + k + '"]').click()
  const resized = (width, height) =>
    app.evaluate(
      ({ BrowserWindow }, size) => BrowserWindow.getAllWindows()[0].setContentSize(...size),
      [width, height],
    )
  const photo = (name) =>
    w.screenshot({ path: join(out, 'lcd-' + name + '.png'), scale: 'css', animations: 'disabled' })
  const missing = []
  async function inspect(name, selector) {
    const bounds = await q('.finder ' + selector).evaluate(async (el) => {
      const pictures = [...el.querySelectorAll('img')]
      await Promise.all(pictures.map((img) => img.decode()))
      const ok = el.querySelector('.mg-ok').getBoundingClientRect()
      const top = pictures[0].getBoundingClientRect().top
      const covered = []
      for (const node of el.querySelectorAll('strong,p')) {
        const range = document.createRange()
        range.selectNodeContents(node)
        for (const box of range.getClientRects()) {
          if (box.bottom > top + 1 || (box.bottom > ok.top + 1 && box.right > ok.left + 1))
            covered.push(node.innerText)
        }
      }
      return { covered, pictures: pictures.length }
    })
    if (bounds.covered.length || !bounds.pictures) {
      missing.push([name, bounds.covered[0]])
      await photo(name + '-check')
    }
  }
  async function mode(m) {
    await key('mode')
    await q('.choice-grid .mode-' + m).click()
  }
  async function list(name, count) {
    const seen = new Set()
    for (let i = 0; i < count; i++) {
      const value = await q('.ms-column button[aria-pressed=true]').getAttribute('data-value')
      seen.add(value)
      await inspect(name + '-' + value, '.mode-selector')
      if (i === 0 || value === 'panning' || value === 'miniature') await photo(name + '-' + value)
      await q('[aria-label="main +"]').click()
    }
    assert.equal(seen.size, count)
    await key('menu')
  }
  for (const [lang, width, height] of [
    ['zh', 1000, 680],
    ['en', 1080, 700],
  ]) {
    await resized(width, height)
    if (lang === 'en') await q('.topbar .language').click()
    await q('.icon-quiz').click()
    await q('.quiz-lcd img').evaluate((img) => img.decode())
    await photo(lang + '-quiz')
    await q('.quiz-begin').click()
    await q('.quiz-lcd [data-q=subject]').click()
    await q('.quiz-lcd [data-value=animals]').click()
    await photo(lang + '-answer')
    await q('.icon-practice .dialog-head .icon-button').click()
    for (const code of ['P', 'Fv', 'Tv', 'Av', 'M', 'B', 'auto', 'Hybrid', 'SCN', 'Filter']) {
      await mode(code)
      await inspect(lang + '-' + code, '.mode-guide')
      if (['M', 'SCN', 'Filter'].includes(code)) await photo(lang + '-' + code)
      await key('set')
      if (code === 'SCN') await list(lang + '-scn', 13)
      if (code === 'Filter') await list(lang + '-filter', 10)
    }
    await mode('Av')
    await key('set')
    await key('movie')
    await mode('Filter')
    await key('set')
    await key('set')
    await list(lang + '-movie', 5)
    await key('movie')
    console.log(
      'PASS ' + lang + ' · 10 guided dial positions, 13 scenes, 10 still filters, 5 movie filters',
    )
  }
  assert.deepEqual(missing, [], 'Text must be clear of both OK and example images')
  console.log('PASS All 76 layouts show the sample and description without overlap')
}
