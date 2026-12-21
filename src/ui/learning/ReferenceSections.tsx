import { marked } from 'marked'
import type { Lang } from '../../i18n'
import zh from '../../../docs/camera.md?raw'
import en from '../../../docs/camera.en.md?raw'

// Only the two bundled, project-authored Markdown files enter this renderer.
function sections(markdown: string) {
  return markdown
    .split(/^#{2,3} /m)
    .slice(1)
    .map((section) => {
      const newline = section.indexOf('\n')
      const title = section.slice(0, newline).trim()
      const html = marked
        .parse(section.slice(newline + 1), { async: false })
        .replaceAll('<a href=', '<a target="_blank" rel="noreferrer" href=')
      return { title, html, terms: section.toLowerCase().replace(/\s+/g, '') }
    })
}
const manual = { zh: sections(zh), en: sections(en) }
export function ReferenceSections({ lang, query = '' }: { lang: Lang; query?: string }) {
  const term = query.toLowerCase().replace(/\s+/g, '')
  const filtered = manual[lang].filter((part) => part.terms.includes(term))
  return (
    <div lang={lang === 'zh' ? 'zh-CN' : 'en'} className="reference-sections">
      {filtered.map(({ title, html }) => (
        <details key={title} open={filtered.length === 1}>
          <summary>{title}</summary>
          <div className="reference-text" dangerouslySetInnerHTML={{ __html: html }} />
        </details>
      ))}
      {!filtered.length && (
        <p>
          {lang === 'zh'
            ? '没有匹配的章节。要找速控，试试机背十字键中央的 Q/SET。要找构图辅助线，搜「网格」。'
            : 'No matching section. Try Q/SET at the centre of the rear cross keys for Quick Control, or search for grid to help with framing.'}
        </p>
      )}
    </div>
  )
}
