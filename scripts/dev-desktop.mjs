// Lance le serveur + l'UI Vite (pnpm dev) et ouvre une fenêtre Electron dessus.
// Fermer la fenêtre arrête tout.
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const require = createRequire(resolve(root, 'apps/desktop/package.json'))
const electronBin = require('electron')
const env = { ...process.env, NODE_ENV: 'development', SILLAGE_DATA_DIR: process.env.SILLAGE_DATA_DIR || resolve(root, 'data/dev') }

const server = spawn('pnpm --filter ./apps/server dev', { cwd: root, env, stdio: 'inherit', shell: true })
const web = spawn('pnpm --filter ./apps/web dev', { cwd: root, env, stdio: 'inherit', shell: true })
const dev = { pids: [server.pid, web.pid] }
const win = spawn(electronBin, [resolve(root, 'apps/desktop/dev-shell.cjs')], { env, stdio: 'inherit' })

let done = false
function stop() {
  if (done) return
  done = true
  if (process.platform === 'win32') {
    for (const pid of dev.pids) spawn('taskkill', ['/pid', String(pid), '/T', '/F'], { stdio: 'ignore' })
  } else { server.kill('SIGTERM'); web.kill('SIGTERM') }
  win.kill()
  setTimeout(() => process.exit(0), 500)
}
win.on('exit', stop)
server.on('exit', stop)
web.on('exit', stop)
process.on('SIGINT', stop)
