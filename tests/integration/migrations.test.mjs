import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import test from 'node:test'
import { Client } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'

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
      assert.equal(await count(), 15)
      const { rows } = await client.query("SELECT count(*)::int AS n FROM information_schema.tables WHERE table_schema='app'")
      assert.equal(rows[0].n, 41)
    } finally { await client.end() }
    const env = { ...process.env, IDENTITY_TEST_PORT: String(port) }
    delete env.NODE_TEST_CONTEXT
    const result = execFileSync(process.execPath, ['--test', '--test-reporter=tap', 'tests/integration/identity.test.mjs'],
      { encoding: 'utf8', env })
    assert.match(result, /# pass 6\b/)
    t.diagnostic('15 migrations, 41 tables, 6 identity tests passed')
  })
}
