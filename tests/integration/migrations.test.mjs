import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import test from 'node:test'
import { Client } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { resetLocal } from '../../scripts/reset-local.mjs'

const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8' }).trim()
const current = 'db/migrations'
mkdirSync('test-results', { recursive: true })
const previous = mkdtempSync(resolve('test-results/migrations-'))
cpSync(current, previous, { recursive: true })
const meta = previous + '/meta/_journal.json'
const journal = JSON.parse(readFileSync(meta, 'utf8'))
journal.entries = journal.entries.slice(0, 12)
assert.match(journal.entries.at(-1).tag, /^0011_/)
writeFileSync(meta, JSON.stringify(journal))

test('reset CLI rejects non-local targets and unknown arguments', () => {
  for (const args of [['production'], ['staging'], ['dev', '--force'], ['test', '--dry-run', 'dev']]) {
    const result = spawnSync(process.execPath, ['scripts/reset-local.mjs', ...args], { encoding: 'utf8' })
    assert.equal(result.status, 1)
    assert.match(result.stderr, /Target lokal|Hanya opsi/)
  }
})

// Only called on the disposable container created below, never on the shared project databases.
async function checkReset(client, t) {
  const references = async () => (await client.query(`
    SELECT (SELECT count(*) FROM drizzle.__drizzle_migrations) AS migrations,
      (SELECT count(*) FROM app.roles) AS roles,
      (SELECT count(*) FROM app.services) AS services,
      (SELECT count(*) FROM app.service_areas) AS areas,
      (SELECT count(*) FROM app.tariffs) AS tariffs,
      (SELECT count(*) FROM app.perfume_options) AS perfumes,
      (SELECT count(*) FROM app.training_materials) AS materials`)).rows[0]
  const before = await references()
  const register = () => client.query(`INSERT INTO app.users(phone_e164,display_name)
    VALUES ('+628000000000','Pelanggan Uji') RETURNING id`)
  const { rows: [user] } = await register()
  await client.query(`INSERT INTO app.addresses(customer_id,area_id,label,recipient,phone,street,is_main)
    SELECT $1,id,'Rumah','Pelanggan Uji','+628000000000','Jalan Uji',true FROM app.service_areas WHERE code='CIL'`, [user.id])
  await client.query(`INSERT INTO app.sessions(user_id,token_hash,expires_at)
    VALUES ($1,repeat('a',64),now()+interval '1 hour')`, [user.id])
  await client.query(`INSERT INTO app.auth_challenges(purpose,channel,destination_hash,provider_ref,max_attempts,expires_at)
    VALUES ('register','phone',repeat('b',64),'test-only',5,now()+interval '5 minutes')`)
  const count = async () => (await client.query(`SELECT
    (SELECT count(*) FROM app.users) + (SELECT count(*) FROM app.addresses) +
    (SELECT count(*) FROM app.sessions) + (SELECT count(*) FROM app.auth_challenges) AS n`)).rows[0].n
  assert.equal(await count(), '4')
  await assert.rejects(resetLocal(client, 'dev', () => true), /Identitas/)
  assert.equal(await resetLocal(client, 'test', () => false), false)
  assert.equal(await count(), '4')
  await client.query('CREATE TABLE app.reset_guard (owner_id uuid REFERENCES app.users(id))')
  await assert.rejects(resetLocal(client, 'test', () => true), { code: '0A000' })
  assert.equal(await count(), '4')
  await client.query('DROP TABLE app.reset_guard')
  for (let i = 0; i < 2; i++) {
    assert.equal(await resetLocal(client, 'test', () => true), true)
    assert.equal(await count(), '0')
    assert.deepEqual(await references(), before)
  }
  assert.equal((await register()).rowCount, 1)
  t.diagnostic('Reset: target mismatch, cancel and FK rejection preserved 4 rows. Two resets cleared data, retained six reference tables and migrations. Phone reused.')
}

for (const upgrade of [false, true]) {
  test(upgrade ? 'upgrade from 0011' : 'fresh PostgreSQL 18', async t => {
    const id = docker('run', '--rm', '-d', '-p', '127.0.0.1::5432',
      '-e', 'POSTGRES_DB=rapihin_test', '-e', 'POSTGRES_PASSWORD_FILE=/run/secrets/admin',
      '-v', resolve('.local-db/test') + ':/run/secrets:ro',
      '-v', resolve('db/local/init.sql') + ':/docker-entrypoint-initdb.d/init.sql:ro',
      'postgres:18-alpine')
    assert.match(id, /^[a-f0-9]{64}$/)
    t.after(() => docker('stop', id))
    const port = Number(docker('port', id, '5432/tcp').split(':').at(-1))
    assert.ok(port > 0 && port !== 5433 && port !== 5432)
    for (let i = 0; i < 60; i++) {
      try {
        docker('exec', id, 'pg_isready', '-h', '127.0.0.1', '-U', 'postgres', '-d', 'rapihin_test')
        break
      } catch (error) {
        if (i === 59) throw error
        await delay(1000)
      }
    }
    const client = new Client({ host: '127.0.0.1', port, database: 'rapihin_test',
      user: 'rapihin_test_migrator', password: readFileSync('.local-db/test/migrator', 'utf8'),
      ssl: false, connectionTimeoutMillis: 5000 })
    await client.connect()
    try {
      await client.query("SET rapihin.app_role = 'rapihin_test_app'")
      const db = drizzle(client)
      const count = async () => (await client.query(
        'SELECT count(*)::int AS n FROM drizzle.__drizzle_migrations')).rows[0].n
      if (upgrade) {
        await migrate(db, { migrationsFolder: previous })
        assert.equal(await count(), 12)
      }
      await migrate(db, { migrationsFolder: current })
      await migrate(db, { migrationsFolder: current })
      assert.equal(await count(), 17)
      const { rows } = await client.query("SELECT count(*)::int AS n FROM information_schema.tables WHERE table_schema='app'")
      assert.equal(rows[0].n, 41)
      await checkReset(client, t)
    } finally { await client.end() }
    const env = { ...process.env, IDENTITY_TEST_PORT: String(port) }
    delete env.NODE_TEST_CONTEXT
    const result = execFileSync(process.execPath, ['--test', '--test-reporter=tap', 'tests/integration/identity.test.mjs'],
      { encoding: 'utf8', env })
    assert.match(result, /# pass 6\b/)
    t.diagnostic('17 migrations, 41 tables, 6 identity tests passed')
  })
}
