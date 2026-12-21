import assert from 'node:assert/strict'
import { controls } from './controls.mjs'
import { Input, BufferSource, WEBM } from 'mediabunny'
import { saveDownload } from './download.mjs'
import { join } from 'node:path'

/** Test the real Chromium decoder against files the user can save from playback. */
export async function media(app, w, out) {
  const q = controls(w)
  const click = (name) =>
    w.getByText(name, { exact: true }).filter({ visible: true }).first().click()
  const press = (key) => w.keyboard.press(key)
  const photo = (name) =>
    w.screenshot({ path: join(out, name + '.png'), scale: 'css', animations: 'disabled' })
  async function checkSlowMotionPlayback() {
    const key = (id) => q('[data-body-key="' + id + '"]').click()
    const dial = (id, sign) => q('[aria-label="' + id + ' ' + sign + '"]').click()
    await q('.inspector-tabs button').nth(1).click()
    await key('menu')
    await q('.firmware-groups button.play').click()
    await q('.firmware-tabs button').nth(3).click()
    await q('[data-item=playGrid]').click()
    await q('[data-option="1"]').click()
    await key('menu')
    await key('play')
    await q('.body-playback .play-film').waitFor()

    // The two latest captures are movies. Check the preceding still first
    // so a disabled grid cannot make the movie assertion pass by accident.
    await dial('quick', '−')
    await dial('quick', '−')
    await q('.body-playback .play-photo .grid-1').waitFor()
    await dial('quick', '+')
    await dial('quick', '+')
    await q('.body-playback .play-film').waitFor()
    assert.equal(
      await q('.body-playback .grid-overlay').count(),
      0,
      'Movie poster omits the stills grid',
    )
    await key('set')
    const player = q('.body-playback video')
    await w.waitForFunction(() => {
      const v = document.querySelector('.body-playback video')
      return v?.readyState >= 2 && Number.isFinite(v.duration)
    })
    assert.equal(await player.evaluate((v) => v.videoWidth), 1920)
    assert.equal(await player.evaluate((v) => v.paused), true)
    // PAL 150p is stored as sixfold slow motion at 25p. Both controls
    // should move one encoded frame, in opposite directions.
    async function frameStep(which, seconds) {
      const before = await player.evaluate((v) => v.currentTime)
      await dial(which, '+')
      await w.waitForFunction((previous) => {
        const v = document.querySelector('.body-playback video')
        return v.paused && !v.seeking && v.currentTime !== previous
      }, before)
      const after = await player.evaluate((v) => v.currentTime)
      assert.ok(
        Math.abs(after - before - seconds) < 0.002,
        which + ' dial should move ' + seconds + ' s, got ' + (after - before),
      )
    }
    await frameStep('quick', 1 / 25)
    await frameStep('main', -1 / 25)
    await key('play')
    await q('.inspector-tabs button').first().click()
    console.log('PASS 150p slow-motion frame steps and still-only playback grid')
  }
  async function review(name, width) {
    await w.waitForFunction(
      () => document.querySelector('.playback video')?.readyState >= 2,
      undefined,
      { timeout: 30000 },
    )
    const clip = await q('.playback video').evaluate(async (player) => {
      player.pause()
      const startTime = player.duration * 0.65
      const seek = new Promise((resolve) =>
        player.addEventListener('seeked', resolve, { once: true }),
      )
      player.currentTime = startTime
      await seek
      const { duration, videoWidth, videoHeight, currentTime } = player
      return { duration, videoWidth, videoHeight, currentTime }
    })
    console.log(name, clip)
    assert.equal(clip.videoWidth, width)
    assert.equal(clip.videoHeight, (width * 9) / 16)
    assert.ok(Number.isFinite(clip.duration) && clip.duration > 0.25)
    assert.ok(Math.abs(clip.duration * 0.65 - clip.currentTime) < 0.12, 'Seek into saved clip')
    const bytes = await saveDownload(app, join(out, name + '.webm'), () => click('导出短片'))
    assert.equal(bytes.readUInt32BE(0), 0x1a45dfa3)
    assert.ok(bytes.length > 5000)
    const input = new Input({ source: new BufferSource(bytes), formats: [WEBM] })
    try {
      assert.equal((await input.getAudioTracks()).length, 0)
      const track = await input.getPrimaryVideoTrack()
      assert.equal(await track.getCodec(), width === 3840 ? 'vp9' : 'vp8')
      if (name.startsWith('film-')) {
        const stats = await track.computePacketStats()
        const expected = Math.round(clip.duration * 25)
        assert.equal(stats.packetCount, expected, 'Every PAL output frame was encoded at ' + width)
        console.log(
          'PASS',
          width + ' px',
          stats.packetCount,
          'frames, codec',
          await track.getCodec(),
        )
      }
    } finally {
      input.dispose()
    }
    return clip
  }

  await q('[data-field=mode]').click()
  await q('dialog .choice-grid').getByText('混合式自动', { exact: true }).click()
  await press('Space')
  await q('.review-info').waitFor()
  assert.equal(
    await q('.clip-button').count(),
    0,
    'Early shutter keeps the still without an empty clip',
  )
  await click('继续拍摄')
  for (const ms of [350, 2960, 5080]) {
    await q('.digest-on').waitFor()
    await w.waitForTimeout(ms)
    await press('Space')
    await click('摘要片段')
    const clip = await review('buffer-' + ms, 1280)
    assert.ok(clip.duration >= 1.99 && clip.duration <= 4.22, 'Rolling digest contains 2–4 seconds')
    await click('继续拍摄')
  }
  await q('.scene-name').click()
  await q('.scene-card').filter({ hasText: '赛道疾驰' }).click()
  await q('.finder .loading').waitFor({ state: 'hidden' })
  await q('[data-field=mode]').click()
  await q('.choice-grid .mode-code').filter({ hasText: 'Av' }).click()
  await q('.shoot-switch button').last().click()
  for (const width of [1280, 1920, 3840]) {
    if (width === 1920) {
      await q('button[title="偏好设置"]').click()
      await q('[data-field=videoOutput]').selectOption('native')
      await click('完成')
    }
    if (width > 1280) {
      await q('.bottom-menu').click()
      await q('select[data-field=resolution]').selectOption(width === 1920 ? 'FHD' : '4K')
      await q('select[data-field=fps]').selectOption(width === 1920 ? '150' : '25')
      await photo('settings-' + width)
      await click('完成')
    }
    await press('Space')
    await q('.record-pill').waitFor()
    assert.ok(
      await q('.finder canvas').evaluate((c) => c.width < 3840),
      'Recording keeps the adaptive preview',
    )
    await w.waitForTimeout(1600)
    await press('Space')
    await q('.video-progress').waitFor({ state: 'visible' })
    if (width === 3840) await photo('film-render')
    await q('.review-info').waitFor({ timeout: 120000 })
    await review('film-' + width, width)
    await photo('film-' + width)
    await click('继续拍摄')
    if (width === 1920) await checkSlowMotionPlayback()
  }
  await press('Space')
  await q('.record-pill').waitFor()
  await w.waitForTimeout(700)
  await press('Space')
  await q('.video-progress').waitFor()
  await press('Escape')
  await q('.video-progress').waitFor({ state: 'hidden' })
  assert.equal(await q('.topbar nav small').innerText(), '7', 'Cancel leaves the album intact')
  console.log(
    'PASS cancel, early shutter, 3 rolling windows, 3 video sizes, native seek and export',
  )
}
