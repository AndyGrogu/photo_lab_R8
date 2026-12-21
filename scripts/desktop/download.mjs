import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

export async function saveDownload(app, destination, click) {
  await app.evaluate(({ BrowserWindow }, path) => {
    globalThis.savedFile = new Promise((resolve) => {
      const session = BrowserWindow.getAllWindows()[0].webContents.session
      session.once('will-download', (_event, item) => {
        item.setSavePath(path)
        item.once('done', (_, state) => resolve(state))
      })
    })
  }, destination)
  await click()
  assert.equal(await app.evaluate(() => globalThis.savedFile), 'completed')
  return readFile(destination)
}
