import test from 'node:test'
import assert from 'node:assert/strict'
import { checkStagingDatabase } from '../server/db/staging.mjs'
import target from '../server/staging-target.json' with { type: 'json' }

const env = { APP_ENV: 'staging', HYPERDRIVE: { connectionString: 'test-only' } }
const row = { project: target.project, branch: target.branch, endpoint: target.host.split('.')[0],
  database: target.database, role: target.application, can_use: true, can_create: false,
  can_create_schema: false, admin: false }

test('readiness only accepts the staging application identity and limited grants', async () => {
  for (const change of [{}, { project: 'dry-lake-10512710' }, { branch: null }, { endpoint: 'other' },
    { database: 'postgres' }, { role: target.migrator }, { can_use: false }, { can_create: true },
    { can_create_schema: true }, { admin: true }]) {
    let closed = false
    class Fake {
      async connect() {}
      async query() { return { rows: [{ ...row, ...change }] } }
      async end() { closed = true }
    }
    assert.equal(await checkStagingDatabase(env, Fake), !Object.keys(change).length)
    assert.ok(closed)
  }
})

test('missing binding, wrong environment and connection failures stay unavailable', async () => {
  let closed = 0
  class Offline {
    async connect() { throw new Error('sensitive connection error') }
    async end() { closed++ }
  }
  assert.equal(await checkStagingDatabase({ ...env, APP_ENV: 'production' }, Offline), false)
  assert.equal(await checkStagingDatabase({ APP_ENV: 'staging' }, Offline), false)
  assert.equal(closed, 0)
  assert.equal(await checkStagingDatabase(env, Offline), false)
  assert.equal(closed, 1)
})
