import { guides, writeGuide } from '../edition.mjs'
import { lightPair, studyStyle } from './light-study.mjs'
import { readFile } from 'node:fs/promises'
import { createServer } from 'vite'

const folder = 'scripts/handbook/'
const renders = 'test-results/lessons/'
const out = 'public/' + guides.field

const vite = await createServer({
  cacheDir: 'test-results/.vite-handbook',
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
})
try {
  const [report, style, script, view, upstream, icons, referenceStyle, quickStyle] =
    await Promise.all([
      readFile(renders + 'render.json', 'utf8'),
      readFile(folder + 'style.css', 'utf8'),
      readFile(folder + 'reader.js', 'utf8'),
      vite.ssrLoadModule('/scripts/handbook/page.tsx'),
      readFile('LICENSE', 'utf8'),
      readFile('node_modules/lucide-react/LICENSE', 'utf8'),
      readFile('src/ui/learning/reference.css', 'utf8'),
      readFile('src/ui/quick/quick.css', 'utf8'),
    ])
  const { pictureStyles, isUserStyle } = await vite.ssrLoadModule('/src/camera/pictureStyles.ts')
  const rows = JSON.parse(report)
  view.verifyReport(rows)
  const photos = await Promise.all(
    rows.map(async (row) => {
      const [photo, clip] = await Promise.all([
        readFile(renders + String(row.lesson).padStart(3, '0') + '.jpg', 'base64'),
        row.movie && readFile('public/examples/' + row.lesson + '.webm', 'base64'),
      ])
      if (isUserStyle(row.settings.style))
        row.pf3 = await readFile(
          'public/styles/' + pictureStyles[row.settings.style].file,
          'base64',
        )
      if (clip) row.clip = clip
      if (row.portrait) row.study = await lightPair(row.lesson)
      return photo
    }),
  )
  const html = [
    '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
    '<meta name="theme-color" content="#101215">',
    '<meta name="referrer" content="no-referrer">',
    '<title>EOS R8 随身练习册 · R8 Photo Lab</title>',
    '<!-- Original project · learn-photography\n',
    upstream,
    '\n-->',
    ...icons.split(/\r?\n---\r?\n/).map((part) => '<!-- Lucide React icons\n' + part + '\n-->'),
    '<style>',
    referenceStyle,
    quickStyle,
    style,
    await studyStyle,
    '</style></head><body>',
    view.renderGuide(rows, photos),
    '<script>',
    script,
    '</script></body></html>',
  ].join('')
  await writeGuide(guides.field, html, process.argv[2])
  console.log(
    rows.length + ' lessons · ' + (Buffer.byteLength(html) / 1e6).toFixed(2) + ' MB · ' + out,
  )
} finally {
  await vite.close()
}
