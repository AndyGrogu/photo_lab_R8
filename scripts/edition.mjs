// Native Node ESM exposes a default export for JSON.
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import manifest from '../package.json' with { type: 'json' }
import { publications } from '../src/publications.ts'

export const version = manifest.version
export const { edition, guides } = publications(version)
export const guideDir = 'release/guides'

// Build the embedded copy and its standalone companion from the same bytes.
// A staging directory keeps the installed edition intact during verification.
export async function writeGuide(name, html, destination = guideDir) {
  await mkdir(destination, { recursive: true })
  await Promise.all(['public', destination].map((dir) => writeFile(join(dir, name), html)))
}
