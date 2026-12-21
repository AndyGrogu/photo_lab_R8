import { readFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as icons from 'lucide-react'

const content = (file) => readFile(new URL(file, import.meta.url), 'utf8')

export async function renderCards({
  locations,
  cast,
  stories,
  alternatives,
  photo,
  portraitGuide,
  lightPair,
  studyStyle,
}) {
  const [template, css, script, upstream, lucide, sessions] = await Promise.all([
    content('page.html'),
    content('style.css'),
    content('reader.js'),
    readFile('LICENSE', 'utf8'),
    readFile('node_modules/lucide-react/LICENSE', 'utf8'),
    Promise.all(
      locations.map(async (id, n) => {
        const { place, name } = cast[id]
        const { welcome, close, looks } = stories[id]
        const cards = await Promise.all(
          looks.map(async (look, i) => {
            const lesson = 217 + n * 4 + i
            const { framing, ...guide } = portraitGuide(id, look)
            return {
              ...look,
              framing,
              guide,
              study: await lightPair(lesson),
              change: alternatives[id][i],
              lesson,
              src: 'data:image/jpeg;base64,' + (await photo(lesson)),
            }
          }),
        )
        return { id, place, name, welcome, close, cards }
      }),
    ),
  ])
  const credits = ['Learn Photography\n' + upstream, ...lucide.split(/\r?\n---\r?\n/)]
  return template
    .replace(/\{\{(\w+)\}\}/g, (_, key) =>
      renderToStaticMarkup(createElement(icons[key], { size: 20, 'aria-hidden': true })),
    )
    .replace('/* cards-css */', () => css + '\n' + studyStyle)
    .replace('/* cards-script */', () => script)
    .replace('/* cards-data */', () => JSON.stringify(sessions).replaceAll('<', '\\u003c'))
    .replace(
      '</body>',
      () => credits.map((note) => '<!-- ' + note + '\n-->').join('\n') + '\n</body>',
    )
}
