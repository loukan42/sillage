// Fenêtre Electron de développement : affiche le serveur Vite (HMR) dans une
// vraie fenêtre desktop, sans passer par le runtime packagé (stage/).
// Lancé par `pnpm dev:desktop` (scripts/dev-desktop.mjs).
const { app, BrowserWindow, session, shell } = require('electron')
const { join } = require('node:path')

const url = process.env.SILLAGE_DEV_URL || 'http://localhost:5317'

// Données Electron séparées : ne pas se mélanger à Sillage installé.
app.setPath('userData', join(process.env.LOCALAPPDATA || app.getPath('appData'), 'Sillage-dev-shell'))

async function waitFor(target, tries = 120) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(`${target}/api/health`).catch(() => fetch(target))
      if (r.status < 500) return true
    } catch {}
    await new Promise((r) => setTimeout(r, 1000))
  }
  return false
}

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 1400, height: 900, title: 'Sillage (dev)', backgroundColor: '#111111', autoHideMenuBar: true })
  win.webContents.setWindowOpenHandler(({ url: u }) => {
    shell.openExternal(u)
    return { action: 'deny' }
  })
  await win.loadURL(`data:text/html,<body style="background:#111;color:#aaa;font:16px sans-serif;display:grid;place-items:center;height:100vh">Démarrage du serveur de dev…</body>`)
  if (!(await waitFor(url))) return app.quit()
  // Profil desktop : le serveur a ouvert une session sans mot de passe, on la pose en cookie.
  if (process.env.SILLAGE_DEV_SESSION) {
    await session.defaultSession.cookies.set({
      url,
      name: 'sillage_session',
      value: process.env.SILLAGE_DEV_SESSION,
      httpOnly: true,
      sameSite: 'lax',
    })
  }
  win.loadURL(url)
  // Si le serveur redémarre (tsx watch), recharger quand il revient.
  win.webContents.on('did-fail-load', () => setTimeout(() => win.loadURL(url), 1500))
})
app.on('window-all-closed', () => app.quit())
