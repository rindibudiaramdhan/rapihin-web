import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import { pathToFileURL } from 'node:url'
import { unstable_dev } from 'wrangler'
import { localOtpKey } from './local-otp.mjs'

function sagaBindings() {
  const file = new URL('../.local-db/saga.env', import.meta.url)
  if (!existsSync(file)) return {}
  const { SAGA_API_KEY } = parseEnv(readFileSync(file, 'utf8'))
  // A present but incomplete file must never silently enable terminal OTP.
  return { SAGA_API_KEY: SAGA_API_KEY?.trim() || '' }
}

export function localBindings() {
  const password = readFileSync(new URL('../.local-db/dev/app', import.meta.url), 'utf8')
  if (!/^[a-f0-9]{64}$/.test(password)) throw new Error('Invalid local database credential')
  return { APP_ENV: 'local', LOCAL_DB_PASSWORD: password, LOCAL_OTP_KEY: localOtpKey(),
    LOCAL_PAYMENT_KEY: randomBytes(32).toString('hex'), ...sagaBindings() }
}

export function startApi({ port = 8787, bindings = localBindings(), watch = true } = {}) {
  return unstable_dev('server/index.ts', {
    config: 'server/wrangler.local.jsonc',
    local: true, ip: '127.0.0.1', port, inspectorPort: 0,
    vars: bindings, envFiles: [], persist: false, logLevel: 'error',
    experimental: { forceLocal: true, watch, disableDevRegistry: true, disableExperimentalWarning: true },
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const worker = await startApi()
  console.log(`API lokal http://127.0.0.1:${worker.port}/api/health`)
  process.once('SIGINT', () => worker.stop())
  process.once('SIGTERM', () => worker.stop())
  await worker.waitUntilExit()
}
