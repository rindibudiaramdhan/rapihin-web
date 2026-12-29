import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { Client } from 'pg'

const digest = () => randomBytes(32).toString('hex')
const email = () => randomUUID() + '@example.test'

test('the local runner rejects cloud targets before connecting', () => {
  const run = spawnSync(process.execPath, ['scripts/migrate-local.mjs', 'production'], { encoding: 'utf8' })
  assert.equal(run.status, 1)
  assert.match(run.stderr, /Expected exactly one local target/)
})

// Each test acts as the application, with no persistent fixtures.
function scenario(name, body) {
  test(name, async () => {
    const db = new Client({
      host: '127.0.0.1', port: Number(process.env.IDENTITY_TEST_PORT || 5433), database: 'rapihin_test',
      user: 'rapihin_test_app', ssl: false, connectionTimeoutMillis: 5000,
      password: readFileSync(new URL('../../.local-db/test/app', import.meta.url), 'utf8'),
    })
    await db.connect()
    const query = db.query.bind(db)
    async function reject(code, sql, params) {
      await query('SAVEPOINT invalid')
      await assert.rejects(query(sql, params), { code })
      await query('ROLLBACK TO invalid')
      await query('RELEASE invalid')
    }
    try {
      await query('BEGIN')
      const address = email()
      const { rows: [{ id }] } = await query(
        "INSERT INTO app.users (display_name,email_normalized) VALUES ('Demo',$1) RETURNING id", [address])
      await body({ query, reject, id, address })
    } finally {
      try { await query('ROLLBACK') } finally { await db.end() }
    }
  })
}

scenario('contact shape, uniqueness and re-verification', async ({ query, reject, id, address }) => {
  const add = "INSERT INTO app.users (display_name,email_normalized,phone_e164) VALUES ('Demo',$1,$2)"
  await reject('23514', add, [null, null])
  await reject('23514', add, ['Demo@example.test', null])
  await reject('23514', add, [null, '08123'])
  await reject('23505', add, [address, null])
  await query(add, [null, '+12025550123'])
  await reject('23505', add, [null, '+12025550123'])
  await reject('23514', "UPDATE app.users SET status='active' WHERE id=$1", [id])
  await query("UPDATE app.users SET status='active', email_verified_at=now() WHERE id=$1", [id])
  const result = await query(`UPDATE app.users SET status='pending', email_normalized=$2
    WHERE id=$1 RETURNING email_verified_at, version`, [id, email()])
  assert.deepEqual(result.rows, [{ email_verified_at: null, version: 3 }])
})

scenario('public grants, staff denial, foreign keys and unique membership', async ({ query, reject, id }) => {
  const roles = await query('SELECT code FROM app.roles ORDER BY code')
  assert.deepEqual(roles.rows.map(r => r.code), ['admin', 'customer', 'hr', 'mitra'])
  const add = 'INSERT INTO app.user_roles(user_id,role_id) SELECT $1,id FROM app.roles WHERE code=$2'
  for (const code of ['customer', 'mitra']) assert.equal((await query(add, [id, code])).rowCount, 1)
  await reject('23505', add, [id, 'customer'])
  await reject('23503', add, [randomUUID(), 'customer'])
  for (const code of ['admin', 'hr']) await reject('42501', add, [id, code])
  await reject('42501', 'UPDATE app.roles SET code=code')
  await reject('42501', 'UPDATE app.user_roles SET role_id=role_id')
})

scenario('session digest, expiry and irreversible revocation', async ({ query, reject, id }) => {
  const add = `INSERT INTO app.sessions(user_id,token_hash,expires_at)
    VALUES ($1,$2,now()+$3::interval) RETURNING id`
  const args = [id, digest(), '1 hour']
  const { rows: [session] } = await query(add, args)
  await reject('23505', add, args)
  await reject('23514', add, [id, 'invalid', '1 hour'])
  await reject('23514', add, [id, digest(), '-1 hour'])
  await query('UPDATE app.sessions SET revoked_at=now() WHERE id=$1', [session.id])
  await reject('23514', 'UPDATE app.sessions SET revoked_at=NULL WHERE id=$1', [session.id])
  await reject('42501', 'UPDATE app.sessions SET expires_at=now()')
})

scenario('challenge attempt limit and single consumption', async ({ query, reject }) => {
  const add = `INSERT INTO app.auth_challenges
    (purpose,channel,destination_hash,provider_ref,max_attempts,expires_at)
    VALUES ('register','phone',$1,$2,2,now()+$3::interval) RETURNING id`
  const create = async () => (await query(add, [digest(), randomUUID(), '5 minutes'])).rows[0].id
  await reject('23514', add, [digest(), randomUUID(), '-1 minute'])
  const attempt = 'UPDATE app.auth_challenges SET attempts=attempts+1 WHERE id=$1'
  const consume = 'UPDATE app.auth_challenges SET consumed_at=now() WHERE id=$1'
  const blocked = await create()
  await query(attempt, [blocked])
  await reject('23514', 'UPDATE app.auth_challenges SET attempts=0 WHERE id=$1', [blocked])
  await query(attempt, [blocked])
  await reject('23514', attempt, [blocked])
  await reject('23514', consume, [blocked])
  const fresh = await create()
  await query(consume, [fresh])
  await reject('23514', consume, [fresh])
})

scenario('insert-only audit and rollback on failed registration', async ({ query, reject, id }) => {
  const log = `INSERT INTO app.audit_logs(actor_id,action,object_type,object_id,request_id,outcome)
    VALUES ($1,'register','user',$1,$2,'success')`
  await query(log, [id, randomUUID()])
  for (const sql of ['SELECT * FROM app.audit_logs', 'DELETE FROM app.audit_logs',
    'UPDATE app.audit_logs SET action=action', 'SELECT * FROM drizzle.__drizzle_migrations']) {
    await reject('42501', sql)
  }
  await query('SAVEPOINT registration')
  const contact = email()
  await query("INSERT INTO app.users(display_name,email_normalized) VALUES ('Demo',$1)", [contact])
  await assert.rejects(query(log, [randomUUID(), randomUUID()]), { code: '23503' })
  await query('ROLLBACK TO registration')
  assert.equal((await query('SELECT id FROM app.users WHERE email_normalized=$1', [contact])).rowCount, 0)
})
