import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { Client } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import target from '../../server/staging-target.json' with { type: 'json' }
import { stagingMigration, digest } from '../../scripts/staging-migration.mjs'

const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8' }).trim()
const batch = stagingMigration({ ...target, role: target.migrator })
const columns = `SELECT table_name, column_name, udt_name, is_nullable
  FROM information_schema.columns WHERE table_schema='app'
  ORDER BY table_name,column_name`
const constraints = `SELECT conrelid::regclass::text AS tab, conname, pg_get_constraintdef(oid) AS definition
  FROM pg_constraint WHERE connamespace='app'::regnamespace AND contype IN ('f','p','u','x')
  ORDER BY tab, conname`

test('clean baseline, local comparison, permissions, replay and restore', async t => {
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
  await assert.rejects(run(), /Staging identity rejected/)
  await db.query("SELECT set_config('neon.project_id',$1,false)", [target.project])
  const applied = await run()
  assert.deepEqual(applied, [{ version: 0, checksum: digest }])
  assert.deepEqual(await run(), applied)
  await db.query('RESET ROLE')
  await db.query("UPDATE rapihin_migrations.history SET checksum = 'unexpected'")
  await db.query('SET ROLE neondb_owner')
  await assert.rejects(run(), /Unknown migration history/)
  await db.query('RESET ROLE')
  await db.query('UPDATE rapihin_migrations.history SET checksum = $1', [digest])
  const excluded = ['complaint_files','refunds']
  const localColumns = (await local.query(columns)).rows
  assert.equal(new Set(localColumns.map(r => r.table_name)).size, 41)
  assert.deepEqual((await db.query(columns)).rows, localColumns.filter(r => !excluded.includes(r.table_name)))
  assert.deepEqual((await db.query(constraints)).rows,
    (await local.query(constraints)).rows.filter(r => !excluded.includes(r.tab.replace('app.', ''))))
  t.diagnostic('41 local -> 39 cloud, matching names/types/nullability and PK, FK, unique, exclusion constraints')
  const names = (await db.query("SELECT tablename FROM pg_tables WHERE schemaname='app'")).rows
  for (const { tablename } of names) {
    assert.equal((await db.query('SELECT count(*)::int AS n FROM app.' + tablename)).rows[0].n,
      tablename === 'roles' ? 4 : 0, tablename)
  }
  await db.query('SET ROLE rapihin_staging_app')
  await db.query("INSERT INTO app.users(display_name,email_normalized) VALUES ('Uji','test@example.invalid')")
  await db.query("INSERT INTO app.customer_profiles SELECT id,'Uji' FROM app.users")
  await db.query("INSERT INTO app.user_roles(user_id,role_id) SELECT u.id,r.id FROM app.users u, app.roles r WHERE r.code='customer'")
  for (const sql of ['SELECT * FROM app.payments','SELECT * FROM rapihin_migrations.history',
    'CREATE TABLE app.forbidden(id int)', "INSERT INTO app.user_roles(user_id,role_id) SELECT u.id,r.id FROM app.users u, app.roles r WHERE r.code='admin'"]) {
    await assert.rejects(db.query(sql), { code: '42501' })
  }
  await db.query('RESET ROLE')
  await db.query('SET ROLE neondb_owner')
  assert.deepEqual(await run(), applied)
  await db.query('RESET ROLE')
  docker('exec',id,'pg_dump','-U','postgres','-Fc','-f','/tmp/cloud.dump','neondb')
  docker('exec',id,'pg_restore','--exit-on-error','-U','postgres','-d','restored','/tmp/cloud.dump')
  const restored = await connect('restored')
  for (const sql of [columns,constraints,'SELECT * FROM rapihin_migrations.history',
    "SELECT table_name,grantee,privilege_type FROM information_schema.role_table_grants WHERE table_schema='app' ORDER BY 1,2,3",
    "SELECT table_name,column_name,grantee,privilege_type FROM information_schema.column_privileges WHERE table_schema='app' ORDER BY 1,2,3,4",
    ...names.map(({tablename}) => 'SELECT * FROM app.' + tablename + ' ORDER BY 1')]) {
    assert.deepEqual((await restored.query(sql)).rows, (await db.query(sql)).rows)
  }
  t.diagnostic('replay before and after fixture, role isolation, restore and data comparison passed')
})
