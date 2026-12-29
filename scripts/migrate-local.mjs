import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { Client } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'

// Deliberately ignore connection URLs. The local bootstrap owns these targets.
const target = process.argv[2]
if (process.argv.length !== 3 || !['dev', 'test'].includes(target)) {
  throw new Error('Expected exactly one local target: dev or test')
}
const database = 'rapihin_' + target
const user = database + '_migrator'
const client = new Client({
  host: '127.0.0.1', port: target === 'dev' ? 5432 : 5433,
  database, user, ssl: false, connectionTimeoutMillis: 5000,
  password: readFileSync(new URL(`../.local-db/${target}/migrator`, import.meta.url), 'utf8'),
})

try {
  await client.connect()
  const { rows: [identity] } = await client.query(`
    SELECT current_database() AS db, current_user AS role,
           pg_get_userbyid(nspowner) AS owner
    FROM pg_namespace WHERE nspname = 'app'`)
  if (identity?.db !== database || identity.role !== user || identity.owner !== user) {
    throw new Error('Invalid local database or schema owner')
  }
  // Session-level lock spans Drizzle's metadata check and its transaction.
  await client.query('SELECT pg_advisory_lock(9102501)')
  await client.query("SELECT set_config('rapihin.app_role', $1, false)", [database + '_app'])
  await migrate(drizzle(client), {
    migrationsFolder: fileURLToPath(new URL('../db/migrations/', import.meta.url)),
  })
  const { rows: [summary] } = await client.query(`
    SELECT (SELECT count(*) FROM drizzle.__drizzle_migrations) AS migrations,
           (SELECT count(*) FROM information_schema.tables WHERE table_schema = 'app') AS tables,
           (SELECT count(*) FROM app.roles) AS roles`)
  console.log(database, summary)
} finally {
  await client.end()
}
