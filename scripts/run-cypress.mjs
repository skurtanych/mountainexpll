import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const cypressBin = require.resolve('cypress/bin')

const env = { ...process.env }
// Electron-based IDE terminals set ELECTRON_RUN_AS_NODE=1, which breaks Cypress.exe startup.
delete env.ELECTRON_RUN_AS_NODE

const child = spawn(process.execPath, [cypressBin, ...process.argv.slice(2)], {
  stdio: 'inherit',
  env,
})

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal)
    return
  }
  process.exit(code ?? 1)
})
