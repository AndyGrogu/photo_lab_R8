const { app, BrowserWindow, Menu, shell, protocol, screen } = require('electron')
const { join } = require('node:path')

// Stable local origin even when the portable executable extracts elsewhere.
// Electron serves bundled models and seekable WebM directly from the archive.
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'r8',
    privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true },
  },
])

function openStudio() {
  protocol.registerSource('r8', {
    routes: [
      {
        match: { host: 'studio' },
        source: { type: 'directory', root: join(__dirname, '..', 'dist') },
      },
    ],
  })
  const { width, height } = screen.getPrimaryDisplay().workAreaSize
  const window = new BrowserWindow({
    width: Math.min(width, 1540),
    height: Math.min(height, 980),
    minWidth: Math.min(width, 1000),
    minHeight: Math.min(height, 700),
    title: 'R8 Photo Lab',
    backgroundColor: '#101113',
    show: false,
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false },
  })
  Menu.setApplicationMenu(null)
  window.webContents.setWindowOpenHandler(({ url }) => {
    const link = new URL(url)
    if (
      link.protocol === 'https:' &&
      [
        'cam.start.canon',
        'filmtone.pictures',
        'www.canon.com.cn',
        'm.canon.com.cn',
        'www.usa.canon.com',
        'www.canon.co.uk',
        'personal.canon.jp',
        'gdlp01.c-wss.com',
        'files.canon-europe.com',
        'cdn.marketing-cloud.io',
        'www.the-digital-picture.com',
      ].includes(link.hostname)
    ) {
      void shell.openExternal(url)
    }
    return { action: 'deny' }
  })
  window.webContents.on('will-navigate', (event) => event.preventDefault())
  window.once('ready-to-show', () => window.show())
  void window.loadURL('r8://studio/')
}
app.whenReady().then(openStudio)
app.on('window-all-closed', () => app.quit())
