import assert from 'node:assert/strict'
import { join } from 'node:path'

export async function movieLessons(w, out) {
  const q = (selector) => w.locator(selector)
  const click = (label) =>
    w.getByText(label, { exact: true }).filter({ visible: true }).first().click()
  const press = (key) => w.keyboard.press(key)
  const photo = (name) =>
    w.screenshot({ path: join(out, name + '.png'), scale: 'css', animations: 'disabled' })
  const example = async () => {
    await w.waitForFunction(() => {
      const video = document.querySelector('.demo video')
      if (video?.error) throw Error(video.src + ' ' + video.error.message)
      return video?.videoWidth === 960
    })
    const example = await q('.demo video').evaluate((el) => ({
      duration: el.duration,
      name: el.src.split('/').pop(),
    }))
    return example
  }
  const record = async (ms, button = false) => {
    const toggle = () => (button ? q('[data-body-key="record"]').click() : press('Space'))
    await toggle()
    await q('.record-pill').waitFor()
    await w.waitForTimeout(ms)
    await toggle()
    await q('.score-head b').waitFor({ timeout: 60000 })
    await w.waitForFunction(() => document.querySelector('.playback video')?.readyState >= 2)
    return {
      score: +(await q('.score-head b').textContent()),
      duration: await q('.playback video').evaluate((el) => el.duration),
    }
  }
  await q('.topbar nav button').nth(1).click()
  await q('.chapter-list button').nth(16).click()
  assert.equal(await q('.lesson-row').count(), 8)
  await q('.lesson-row').first().click()
  for (let i = 145; i <= 152; i++) {
    await q('.lesson-guide').waitFor()
    await q('.finder .loading').waitFor({ state: 'hidden' })
    assert.equal(await q('.shoot-switch button').last().getAttribute('aria-pressed'), 'true')
    await q('.task-bar .subtle').click()
    const demo = await example()
    assert.equal(demo.name, i + '.webm')
    assert.ok(Math.abs(demo.duration - (i === 148 ? 4 : 2)) < 0.05)
    if (i === 146 || i === 152) await photo('example-' + i)
    if (i === 145) {
      // Set the recording size and rate without applying the example.
      await click('自己试试')
      await q('.guide-actions .primary').click()
      await q('.inspector-tabs button').first().click()
      await q('.submode').click()
      await q('select[data-field=resolution]').selectOption('4K')
      await q('select[data-field=fps]').selectOption('25')
      await click('完成')
      const early = await record(350)
      assert.ok(early.score < 80)
      assert.match(await q('.review-info').innerText(), /录满 2 秒/)
      await click('再练一次')
      await click('机身操作')
    } else await click('应用示范设置')
    const elapsed = i === 148 ? 1100 : i === 152 ? 10100 : 2100
    const result = await record(elapsed, i === 145)
    assert.equal(result.score, 100, 'Movie lesson ' + i)
    assert.ok(result.duration >= demo.duration - 0.05)
    assert.ok(result.duration < demo.duration + (i === 148 ? 2 : 1))
    console.log('PASS', i, demo, result)
    if (i === 148) {
      await photo('score-slow')
      await click('查看示范')
      await example()
      await click('回看本次')
      await w.waitForFunction(() => document.querySelector('.demo video')?.videoWidth === 1280)
      await click('切回示范')
      await example()
      await press('Escape')
    }
    if (i === 152) {
      await click('参数')
      assert.ok((await q('.review-info').innerText()).includes('5×'))
      await photo('playback-miniature')
    }
    if (i < 152) await click('下一课')
  }
  await press('f')
  await q('.task-bar button').last().click()
  await q('.shoot-switch button').first().click()
  assert.equal(await q('.shoot-switch button').first().getAttribute('aria-pressed'), 'true')
  await q('.topbar nav button').last().click()
  await q('.album-card').first().waitFor()
  assert.equal(await q('.album-card .score-badge.pass').count(), 8)
  assert.equal(await q('.album-card').count(), 9)
  await photo('movie-lessons')
  console.log('All eight movie lessons completed. One short take correctly failed.')
}
