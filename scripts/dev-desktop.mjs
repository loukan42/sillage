// Dev environment shaped like Sillage Desktop: the API runs with the desktop profile (no password,
// one local account, session handed over on descriptor 3) and the UI is Vite with hot reload,
// shown in an Electron window that carries the session cookie. Closing the window stops everything.
//
// The server is not watched: restart `pnpm dev:desktop` after changing apps/server. The UI reloads
// by itself. Use `pnpm dev` instead for a watched server behind the normal login page.
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const require = createRequire(resolve(root, 'apps/desktop/package.json'))
const electronBin = require('electron')
const dataDir = process.env.SILLAGE_DATA_DIR || resolve(root, 'data/dev')
const API_PORT = 7317
const WEB_URL = process.env.SILLAGE_DEV_URL || 'http://localhost:5317'

let web = null

// Node runs the server itself, tsx as a loader: a wrapper process would not pass descriptor 3 on.
const server = spawn(process.execPath, ['--import', 'tsx', 'src/main.ts'], {
  cwd: resolve(root, 'apps/server'),
  env: {
    ...process.env,
    NODE_ENV: 'development',
    SILLAGE_PROFILE: 'desktop',
    SILLAGE_HANDSHAKE_FD: '3',
    SILLAGE_DATA_DIR: dataDir,
    SILLAGE_HOST: '127.0.0.1',
    SILLAGE_PORT: String(API_PORT),
  },
  stdio: ['pipe', 'inherit', 'inherit', 'pipe'],
})

let win = null
let done = false
function stop() {
  if (done) return
  done = true
  server.stdin?.end() // the server shuts down cleanly when its stdin closes
  win?.kill()
  if (process.platform === 'win32') {
    if (web) spawn('taskkill', ['/pid', String(web.pid), '/T', '/F'], { stdio: 'ignore' })
    setTimeout(() => spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' }), 4000)
  } else {
    web?.kill('SIGTERM')
    setTimeout(() => server.kill('SIGKILL'), 4000)
  }
  setTimeout(() => process.exit(0), 4500)
}

let buffer = ''
server.stdio[3].setEncoding('utf8')
server.stdio[3].on('data', (chunk) => {
  buffer += chunk
  const end = buffer.indexOf('\n')
  if (end === -1 || win) return
  const { session } = JSON.parse(buffer.slice(0, end))
  // Vite starts once the session exists: its proxy presents it to the API for any browser tab, so
  // http://localhost:5317 is signed in too, not only the Electron window.
  web = spawn('pnpm --filter ./apps/web dev', {
    cwd: root,
    env: { ...process.env, NODE_ENV: 'development', SILLAGE_DEV_PROFILE: 'desktop', SILLAGE_DEV_SESSION: session },
    stdio: 'inherit',
    shell: true,
  })
  web.on('exit', stop)
  win = spawn(electronBin, [resolve(root, 'apps/desktop/dev-shell.cjs')], {
    env: { ...process.env, SILLAGE_DEV_URL: WEB_URL, SILLAGE_DEV_SESSION: session },
    stdio: 'inherit',
  })
  win.on('exit', stop)
})

server.on('exit', stop)
process.on('SIGINT', stop)
