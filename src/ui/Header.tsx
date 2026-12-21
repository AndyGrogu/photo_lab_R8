import { edition } from '../edition'
import { Aperture, BookOpen, Camera, CircleHelp, Globe2, Images, Settings2 } from 'lucide-react'
import { IconButton, useLocale } from './shared'

export type Page = 'studio' | 'courses' | 'gallery' | 'playback'
export function Header({
  page,
  navigate,
  completed,
  count,
  album,
  language,
  settings,
  help,
  disabled,
}: {
  page: Page
  navigate: (p: Page) => void
  completed: number
  count: number
  album: number
  language: () => void
  settings: () => void
  help: () => void
  disabled: boolean
}) {
  const { lang, t } = useLocale()
  return (
    <header className="topbar">
      <button
        className="brand"
        onClick={() => navigate('studio')}
        disabled={disabled}
        title="R8 Photo Lab"
      >
        <span className="logo">
          <Aperture size={29} strokeWidth={2.4} />
        </span>
        <strong>
          R8 <span>Photo Lab</span>
        </strong>
        <i>{edition}</i>
      </button>
      <nav>
        <button
          disabled={disabled}
          aria-current={page === 'studio' ? 'page' : undefined}
          onClick={() => navigate('studio')}
        >
          <Camera size={17} />
          {t('拍摄台', 'Studio')}
        </button>
        <button
          disabled={disabled}
          aria-current={page === 'courses' ? 'page' : undefined}
          onClick={() => navigate('courses')}
        >
          <BookOpen size={17} />
          {t('摄影课程', 'Courses')}
        </button>
        <button
          disabled={disabled}
          aria-current={page === 'gallery' || page === 'playback' ? 'page' : undefined}
          onClick={() => navigate('gallery')}
        >
          <Images size={17} />
          {t('相册', 'Album')}
          {album > 0 && <small>{album}</small>}
        </button>
      </nav>
      <div className="app-tools">
        <button className="progress-link" onClick={() => navigate('courses')} disabled={disabled}>
          <span style={{ '--done': (100 * completed) / count + '%' } as React.CSSProperties} />
          <span>{completed ? t('学习进度', 'Progress') : t('开始学习', 'Start learning')}</span>
          <b className="mono">
            {completed}
            <i>/{count}</i>
          </b>
        </button>
        <span className="vline" />
        <button
          className="language"
          title={t('切换到英文', 'Switch to Chinese')}
          onClick={language}
        >
          <Globe2 size={16} />
          {lang === 'zh' ? 'EN' : '中文'}
        </button>
        <IconButton
          icon={CircleHelp}
          label={t('操作指南 (?)', 'Help (?)')}
          onClick={help}
          disabled={disabled}
        />
        <IconButton
          icon={Settings2}
          label={t('偏好设置', 'Preferences')}
          onClick={settings}
          disabled={disabled}
        />
      </div>
    </header>
  )
}
