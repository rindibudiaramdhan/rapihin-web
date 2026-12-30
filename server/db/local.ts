import { sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Client } from 'pg'
import * as schema from './schema'
import { localTarget } from './target'

export type LocalBindings = {
  APP_ENV: string
  LOCAL_TEST_ORIGIN?: string
  LOCAL_TEST_DB_PORT?: string
  LOCAL_DB_PASSWORD: string
  LOCAL_OTP_KEY?: string
  NOTIFICATIONS?: { fetch(request: Request): Promise<Response> }
  NOTIFICATION_TOKEN?: string
  LOCAL_PAYMENT_KEY?: string
}

export async function withDatabase<T>(env: LocalBindings, action: (client: Client) => Promise<T>) {
  const target = localTarget(env)
  if (!target || !/^[a-f0-9]{64}$/.test(env.LOCAL_DB_PASSWORD)) {
    throw new Error('Local database unavailable')
  }
  const client = new Client({
    ...target, user: target.database + '_app',
    password: env.LOCAL_DB_PASSWORD, ssl: false,
    connectionTimeoutMillis: 2500, query_timeout: 2500,
  })
  try {
    await client.connect()
    return await action(client)
  } finally {
    await client.end()
  }
}

export async function checkLocalDatabase(env: LocalBindings) {
  if (env.APP_ENV !== 'local') return false
  return withDatabase(env, async client => {
    const db = drizzle(client, { schema })
    const result = await db.execute(sql`
      SELECT current_database() = 'rapihin_dev'
        AND current_user = 'rapihin_dev_app'
        AND has_schema_privilege('app', 'USAGE') AS ready
    `)
    return result.rows[0]?.ready === true
  })
}
