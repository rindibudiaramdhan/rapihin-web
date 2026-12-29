import { sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Client } from 'pg'
import * as schema from './schema'

export type LocalBindings = {
  APP_ENV: string
  LOCAL_DB_PASSWORD: string
}

export async function checkLocalDatabase(env: LocalBindings) {
  if (env.APP_ENV !== 'local' || !/^[a-f0-9]{64}$/.test(env.LOCAL_DB_PASSWORD)) return false
  const client = new Client({
    host: '127.0.0.1', port: 5432, database: 'rapihin_dev', user: 'rapihin_dev_app',
    password: env.LOCAL_DB_PASSWORD, ssl: false,
    connectionTimeoutMillis: 2500, query_timeout: 2500,
  })
  try {
    await client.connect()
    const db = drizzle(client, { schema })
    const result = await db.execute(sql`
      SELECT current_database() = 'rapihin_dev'
        AND current_user = 'rapihin_dev_app'
        AND has_schema_privilege('app', 'USAGE') AS ready
    `)
    return result.rows[0]?.ready === true
  } finally {
    await client.end()
  }
}
