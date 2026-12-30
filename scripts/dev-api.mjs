import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import { pathToFileURL } from 'node:url'
import { unstable_dev } from 'wrangler'
import { localOtpKey } from './local-otp.mjs'
import { mailBindings } from './notification-mail.mjs'

function sagaBindings() {
  const file = new URL('../.local-db/saga.env', import.meta.url)
  if (!existsSync(file)) return {}
  const { SAGA_API_KEY } = parseEnv(readFileSync(file, 'utf8'))
  return { SAGA_API_KEY: SAGA_API_KEY?.trim() || '' }
}

export function localBindings() {
  const password = readFileSync(new URL('../.local-db/dev/app', import.meta.url), 'utf8')
  if (!/^[a-f0-9]{64}$/.test(password)) throw new Error('Invalid local database credential')
  return { APP_ENV: 'local', LOCAL_DB_PASSWORD: password, LOCAL_OTP_KEY: localOtpKey() }
}

export async function startApi({ port = 8787, bindings = localBindings(), watch = true, sagaMock } = {}) {
  const options = {
    local: true, ip: '127.0.0.1', port: 0, inspectorPort: 0,
    envFiles: [], persist: false, logLevel: 'error',
    experimental: { forceLocal: true, watch, disableExperimentalWarning: true },
  }
  if (sagaMock && bindings.APP_ENV !== 'test') throw new Error('Mock Saga hanya tersedia untuk test')
  const providers = sagaMock ? { SAGA_API_KEY: sagaMock.apiKey, MOCK_PORT: String(sagaMock.port) }
    : bindings.APP_ENV === 'local' ? { ...sagaBindings(), ...mailBindings() } : {}
  if (!providers.SAGA_API_KEY && !providers.MAIL_USERNAME) {
    return unstable_dev('server/index.ts', {
      ...options, config: 'server/wrangler.local.jsonc', port, vars: bindings,
      experimental: { ...options.experimental, disableDevRegistry: true },
    })
  }
  const NOTIFICATION_TOKEN = randomBytes(32).toString('hex')
  const entry = sagaMock ? 'tests/integration/fixtures/notification-loopback.mjs' : 'services/notification/worker.mjs'
  const config = sagaMock ? 'tests/integration/fixtures/wrangler.notification.jsonc' : 'services/notification/wrangler.jsonc'
  const notification = await unstable_dev(entry, {
    ...options, config,
    vars: { NOTIFICATION_TOKEN, ...providers },
  })
  try {
    const api = await unstable_dev('server/index.ts', {
      ...options, config: 'server/wrangler.local.jsonc', port,
      vars: { ...bindings, NOTIFICATION_TOKEN },
      services: [{ binding: 'NOTIFICATIONS', service: sagaMock ? 'rapihin-notification-demo' : 'rapihin-notification-local' }],
    })
    return { ...api, async stop() {
      try { await api.stop() } finally { await notification.stop() }
    } }
  } catch (error) {
    await notification.stop()
    throw error
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const worker = await startApi()
  console.log(`API lokal http://127.0.0.1:${worker.port}/api/health`)
  process.once('SIGINT', () => worker.stop())
  process.once('SIGTERM', () => worker.stop())
  await worker.waitUntilExit()
}
