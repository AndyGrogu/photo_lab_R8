import { guides, writeGuide } from '../edition.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { paths } from './paths.mjs'
const take = (name) => readFile(new URL(name, import.meta.url), 'utf8')
const captures = 'test-results/pocket/'
const manifest = async (lang) => JSON.parse(await readFile(captures + lang + '.json', 'utf8'))
const [template, style, js, zh, en] = await Promise.all([
  take('page.html'),
  take('style.css'),
  take('drill.js'),
  manifest('zh'),
  manifest('en'),
])
let n = 0
const items = await Promise.all(
  Object.entries(paths).map(async ([key, lesson]) => {
    n += lesson.steps.length
    assert.equal(lesson.steps.length + 1, zh[key].length, key)
    assert.equal(lesson.steps.length + 1, en[key].length, key)
    const frames = await Promise.all(
      [zh, en].map(async (descriptions) =>
        Promise.all(
          descriptions[key].map(async ({ file, view, zone }, index) => {
            assert.ok(index === lesson.steps.length ? !zone : zone.length === 4)
            return {
              view,
              zone,
              src: 'data:image/jpeg;base64,' + (await readFile(captures + file, 'base64')),
            }
          }),
        ),
      ),
    )
    return { ...lesson, frames }
  }),
)
const [notice, lucide] = await Promise.all([
  readFile('LICENSE', 'utf8'),
  readFile('node_modules/lucide-react/LICENSE', 'utf8'),
])
const html = template
  .replace(
    '</body>',
    () =>
      '<!-- Learn Photography\n' +
      notice +
      '\n-->\n' +
      lucide
        .split(/\r?\n---\r?\n/)
        .map((part) => '<!-- Lucide icons\n' + part + '\n-->')
        .join('\n') +
      '\n</body>',
  )
  .replace('/* pocket-css */', () => style)
  .replace('/* pocket-data */', () => JSON.stringify(items).replaceAll('<', '\\u003c'))
  .replace('/* pocket-js */', () => js)
await writeGuide(guides.pocket, html, process.argv[2])
console.log(
  items.length,
  'routes,',
  n,
  'actions,',
  2 * (n + items.length),
  'screens,',
  (Buffer.byteLength(html) / 1e6).toFixed(2),
  'MB',
)
