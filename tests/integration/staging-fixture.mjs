import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { Client } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import target from '../../server/staging-target.json' with { type: 'json' }
import { stagingMigration } from '../../scripts/staging-migration.mjs'

export const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8' }).trim()
const batch = stagingMigration({ ...target, role: target.migrator })

export async function stagingFixture(t) {
  const id = docker('run', '--rm', '-d', '-p', '127.0.0.1::5432',
    '-e', 'POSTGRES_PASSWORD_FILE=/run/secrets/admin',
    '-v', resolve('.local-db/test') + ':/run/secrets:ro', 'postgres:18-alpine')
  assert.match(id, /^[a-f0-9]{64}$/)
  const clients = []
  t.after(async () => {
    try { await Promise.all(clients.map(client => client.end())) }
    finally { docker('stop', id) }
  })
  const port = Number(docker('port', id, '5432/tcp').split(':').at(-1))
  assert.ok(port > 0 && port !== 5432 && port !== 5433)
  for (let i = 0; i < 60; i++) {
    try {
      docker('exec', id, 'pg_isready', '-h', '127.0.0.1', '-U', 'postgres')
      break
    } catch (e) {
      if (i === 59) throw e
      await delay(1000)
    }
  }
  async function connect(database) {
    const db = new Client({ host: '127.0.0.1', port, user: 'postgres', database, ssl: false,
      password: readFileSync('.local-db/test/admin', 'utf8'), connectionTimeoutMillis: 5000 })
    await db.connect()
    clients.push(db)
    return db
  }
  const admin = await connect('postgres')
  await admin.query(`CREATE ROLE neondb_owner;
    CREATE ROLE rapihin_staging_app;
    CREATE ROLE rapihin_staging_migrator;
    GRANT rapihin_staging_migrator TO neondb_owner WITH INHERIT FALSE, SET TRUE;`)
  for (const name of ['neondb','legacy','restored']) {
    await admin.query('CREATE DATABASE ' + name + ' OWNER neondb_owner')
  }
  const local = await connect('legacy')
  await local.query("SET rapihin.app_role = 'rapihin_staging_app'")
  await migrate(drizzle(local), { migrationsFolder: 'db/migrations' })
  const db = await connect('neondb')
  await db.query(`CREATE SCHEMA app AUTHORIZATION rapihin_staging_migrator;
    GRANT USAGE ON SCHEMA app TO rapihin_staging_app;
    SET ROLE neondb_owner`)
  async function run() {
    await db.query('BEGIN')
    try {
      let result
      for (const sql of batch) result = await db.query(sql)
      await db.query('COMMIT')
      return result.rows
    } catch (e) {
      await db.query('ROLLBACK')
      throw e
    }
  }
  for (const [k,v] of [['project_id','dry-lake-10512710'],['branch_id',target.branch],
    ['endpoint_id',target.host.split('.')[0]]]) await db.query('SELECT set_config($1,$2,false)', ['neon.' + k,v])
  return { id, db, port, connect, local, run }
}
