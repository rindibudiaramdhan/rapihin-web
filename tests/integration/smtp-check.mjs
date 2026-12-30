import { randomUUID } from 'node:crypto'
import { unstable_dev } from 'wrangler'
import { mailBindings } from '../../scripts/notification-mail.mjs'

const mail = mailBindings()
if (!mail.MAIL_PASSWORD) throw new Error('Missing Gmail configuration')
const token = randomUUID()
const worker = await unstable_dev('tests/integration/fixtures/smtp-check.mjs', {
  config: 'services/notification/wrangler.jsonc', local: true, ip: '127.0.0.1', port: 0, inspectorPort: 0,
  vars: { ...mail, CHECK_TOKEN: token }, envFiles: [], persist: false, logLevel: 'error',
  experimental: { forceLocal: true, watch: false, disableDevRegistry: true, disableExperimentalWarning: true },
})
try {
  const result = await worker.fetch('/', { headers: { Authorization: 'Bearer ' + token } })
  console.log('SMTP STARTTLS + AUTH', result.status, 'no message sent')
  if (result.status !== 204) process.exitCode = 1
} finally {
  await worker.stop()
}
