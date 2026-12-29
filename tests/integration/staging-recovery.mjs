import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import test from 'node:test'
import { Client } from 'pg'
import { createServer } from 'vite'
import target from '../../server/staging-target.json' with { type: 'json' }

const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8' }).trim()

test('isolated PostgreSQL outage and recovery through Hono', async t => {
  const vite = await createServer({ configFile: false, envFile: false, logLevel: 'error',
    server: { middlewareMode: true, hmr: false, watch: null } })
  t.after(() => vite.close())
  const { default: worker } = await vite.ssrLoadModule('/server/staging.ts')
  const id = docker('run', '--rm', '-d', '-p', '127.0.0.1::5432',
    '-e', 'POSTGRES_DB=neondb', '-e', 'POSTGRES_PASSWORD_FILE=/run/secrets/admin',
    '-v', resolve('.local-db/test') + ':/run/secrets:ro', 'postgres:18-alpine')
  assert.match(id, /^[a-f0-9]{64}$/)
  t.after(() => docker('stop', id))
  const port = Number(docker('port', id, '5432/tcp').split(':').at(-1))
  assert.ok(port > 0 && port !== 5432 && port !== 5433)
  for (let i = 0; i < 60; i++) {
    try {
      docker('exec', id, 'pg_isready', '-h', '127.0.0.1', '-U', 'postgres', '-d', 'neondb')
      break
    } catch (e) {
      if (i === 59) throw e
      await delay(1000)
    }
  }
  const admin = new Client({ host: '127.0.0.1', port, user: 'postgres', database: 'neondb',
    password: readFileSync('.local-db/test/admin', 'utf8'), ssl: false })
  await admin.connect()
  try {
    await admin.query(`CREATE ROLE neon_superuser NOLOGIN;
      CREATE ROLE rapihin_staging_app LOGIN;
      DO $$ BEGIN EXECUTE format('ALTER ROLE rapihin_staging_app PASSWORD %L', pg_read_file('/run/secrets/app')); END $$;
      CREATE SCHEMA app;
      GRANT USAGE ON SCHEMA app TO rapihin_staging_app`)
    for (const [key, value] of [['project_id', target.project], ['branch_id', target.branch],
      ['endpoint_id', target.host.split('.')[0]]]) {
      assert.match(value, /^[a-z0-9-]+$/)
      await admin.query(`ALTER ROLE rapihin_staging_app SET neon.${key} = '${value}'`)
    }
  } finally { await admin.end() }

  const secret = readFileSync('.local-db/test/app', 'utf8')
  const probe = async (localPort, path, status, expected, authorized = true) => {
    const connectionString = `postgres://rapihin_staging_app:${secret}@127.0.0.1:${localPort}/neondb`
    const headers = authorized ? { 'Cf-Access-Jwt-Assertion': 'local-fixture' } : {}
    const response = await worker.request('https://' + target.hostname + '/api/' + path, { headers },
      { APP_ENV: 'staging', HYPERDRIVE: { connectionString } })
    assert.equal(response.status, status)
    assert.equal(response.headers.get('Cache-Control'), 'no-store')
    assert.deepEqual(await response.json(), { status: expected })
    t.diagnostic(path + ' ' + status + ' ' + expected)
  }
  await probe(port, 'ready', 503, 'unavailable', false)
  await probe(port, 'ready', 200, 'ready')
  await probe(1, 'ready', 503, 'unavailable')
  await probe(1, 'health', 200, 'ok')
  await probe(port, 'ready', 200, 'ready')
})
