import { createRoot } from 'react-dom/client'
import { Studio } from './studio/Studio'
import { App } from './App'
import './ui/theme.css'
import './ui/studio.css'
import './ui/inspector.css'
import './ui/body/body-menu.css'
import './ui/gallery/library.css'
import './ui/portrait/portraits.css'

const element = document.getElementById('root')!
const root = createRoot(element)
const canvas = document.createElement('canvas')
try {
  const studio = new Studio(canvas)
  root.render(<App studio={studio} />)
} catch (error) {
  console.error(error)
  root.render(
    <div className="startup-error">
      <h1>R8 Photo Lab</h1>
      <p>无法启动三维取景器。请确认电脑支持 WebGL 2 并更新显卡驱动。</p>
      <p>WebGL 2 could not start. Check your graphics driver and hardware acceleration.</p>
    </div>,
  )
}
