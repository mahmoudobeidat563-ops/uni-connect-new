import { randomBytes } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { application } from './http.js'

// Development and demo use separate ports and database folders.
const mode = process.env.APP_MODE ?? 'dev'
if (!['dev', 'demo'].includes(mode)) {
  throw Error('APP_MODE must be dev or demo.')
}

const port = Number(process.env.PORT || (mode === 'demo' ? 8080 : 4000))
const dir = resolve(process.env.DATA_DIR || 'data', mode)
mkdirSync(dir, { recursive: true })

const pass = process.env.DEMO_PASSWORD || randomBytes(6).toString('hex')
if (pass.length < 10) {
  throw Error('Use at least 10 characters for DEMO_PASSWORD.')
}

const { server } = application({ path: resolve(dir, 'cases.sqlite'), pass, mode })

server.listen(port, process.env.HOST || '127.0.0.1', () => {
  console.log('UniConnect ' + mode + '  http://127.0.0.1:' + port)
  if (!process.env.DEMO_PASSWORD) {
    console.log('Temporary demo password for all sample accounts: ' + pass)
  }
})
