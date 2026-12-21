import { useState } from 'react'
import { Search } from 'lucide-react'
import { Modal, useLocale } from '../shared'
import { ReferenceSections } from './ReferenceSections'
import './reference.css'

export default function Reference({ close }: { close: () => void }) {
  const { lang, t } = useLocale()
  const [query, search] = useState('')
  const label = t('搜索机身、按键或镜头', 'Search controls, settings or lenses')
  return (
    <Modal
      className="manual"
      title={t('EOS R8 机身与镜头速查', 'EOS R8 camera reference')}
      subtitle={t(
        '先在机身图找按键，再查拨盘与菜单路径。依据初代 EOS R8 指南 C013，正文离线可读，来源链接需联网。',
        'Find the button on the body, then look up dial and menu steps. Offline notes for the original EOS R8 (C013). Sources open online.',
      )}
      close={close}
    >
      <div className="manual-search">
        <label className="search">
          <Search size={16} />
          <input
            type="search"
            placeholder={t('试试 Q/SET、网格线、M-Fn 或 RF85mm', 'Try Q/SET, grid, M-Fn or RF85mm')}
            aria-label={label}
            autoFocus
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      <div key={query} className="manual-notes scroll">
        <ReferenceSections lang={lang} query={query} />
      </div>
    </Modal>
  )
}
