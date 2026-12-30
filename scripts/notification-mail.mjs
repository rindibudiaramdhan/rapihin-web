import { existsSync, readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'

// Read only in the development launcher. Never pass the source env to Vite or Hono.
export function mailBindings() {
  const file = process.env.RAPIHIN_MAIL_ENV || new URL('../../kresekin-api/.env', import.meta.url)
  if (!existsSync(file)) return {}
  const m = parseEnv(readFileSync(file, 'utf8'))
  if (m.MAIL_HOST !== 'smtp.gmail.com' || m.MAIL_PORT !== '587' || m.MAIL_MAILER !== 'smtp' ||
      !m.MAIL_USERNAME || !m.MAIL_PASSWORD || !m.MAIL_FROM_ADDRESS) return {}
  return { MAIL_USERNAME: m.MAIL_USERNAME, MAIL_PASSWORD: m.MAIL_PASSWORD, MAIL_FROM_ADDRESS: m.MAIL_FROM_ADDRESS }
}
