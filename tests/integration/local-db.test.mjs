import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { Client } from 'pg'

// Explicit endpoints and local secret files only, even if production env vars exist.
async function connect(t, target, role) {
  const database = 'rapihin_' + target
  const user = database + '_' + role
  const client = new Client({
    host: '127.0.0.1', port: target === 'dev' ? 5432 : 5433,
    database, user, ssl: false, connectionTimeoutMillis: 5000,
    password: readFileSync(new URL(`../../.local-db/${target}/${role}`, import.meta.url), 'utf8'),
  })
  await client.connect()
  t.after(() => client.end())
  const { rows: [identity] } = await client.query(`
    SELECT current_database() AS db, current_user AS role,
           current_setting('server_version_num')::int / 10000 AS major,
           rolsuper OR rolcreatedb OR rolcreaterole AS privileged
    FROM pg_roles WHERE rolname = current_user`)
  assert.deepEqual(identity, { db: database, role: user, major: 18, privileged: false })
  return client
}

for (const target of ['dev', 'test']) {
  test(`PostgreSQL 18 rapihin_${target}: isolated database, migrator DDL, app DML only`, async t => {
    const migrator = await connect(t, target, 'migrator')
    const app = await connect(t, target, 'app')
    const other = target === 'dev' ? 'rapihin_test' : 'rapihin_dev'
    const databases = await app.query('SELECT 1 FROM pg_database WHERE datname = $1', [other])
    assert.equal(databases.rowCount, 0)
    const table = 'app.probe_' + randomUUID().replaceAll('-', '')
    await migrator.query(`CREATE TABLE ${table} (n integer)`)
    try {
      await assert.rejects(app.query(`SELECT * FROM ${table}`), { code: '42501' })
      await migrator.query(`GRANT INSERT, SELECT ON ${table} TO rapihin_${target}_app`)
      await app.query(`INSERT INTO ${table} VALUES (42)`)
      assert.deepEqual((await app.query(`SELECT n FROM ${table}`)).rows, [{ n: 42 }])
      await assert.rejects(app.query(`DELETE FROM ${table}`), { code: '42501' })
      await app.query('BEGIN')
      try {
        await assert.rejects(app.query(`CREATE TABLE ${table}_blocked (n integer)`), { code: '42501' })
      } finally {
        await app.query('ROLLBACK')
      }
    } finally {
      await migrator.query(`DROP TABLE ${table}`)
    }
  })
}
