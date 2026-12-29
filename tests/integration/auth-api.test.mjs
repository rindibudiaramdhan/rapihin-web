import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { Client } from 'pg'
import { createServer } from 'vite'
import { startApi } from '../../scripts/dev-api.mjs'
import { localCode } from '../../server/auth/local-code.mjs'

const secret = role => readFileSync(new URL('../../.local-db/test/' + role, import.meta.url), 'utf8')
const key = randomBytes(32).toString('hex')
const email = () => randomUUID() + '@example.test'
const ids = []

test('local authentication on rapihin_test', async t => {
  const db = new Client({ host: '127.0.0.1', port: 5433, database: 'rapihin_test',
    user: 'rapihin_test_migrator', password: secret('migrator'), ssl: false })
  await db.connect()
  t.after(async () => {
    try {
      // Only identities created by this test's successful registration events.
      const { rows } = await db.query(`SELECT actor_id FROM app.audit_logs WHERE action='register'
        AND outcome='success' AND object_id=ANY($1::uuid[])`, [ids])
      const users = rows.map(row => row.actor_id)
      await db.query('BEGIN')
      await db.query('DELETE FROM app.audit_logs WHERE actor_id=ANY($1) OR object_id=ANY($2)', [users, ids])
      await db.query('DELETE FROM app.auth_challenges WHERE id=ANY($1)', [ids])
      await db.query('DELETE FROM app.sessions WHERE user_id=ANY($1)', [users])
      await db.query('DELETE FROM app.user_roles WHERE user_id=ANY($1)', [users])
      await db.query('DELETE FROM app.users WHERE id=ANY($1)', [users])
      await db.query('COMMIT')
    } finally { await db.end() }
  })
  const bindings = { APP_ENV: 'test', LOCAL_DB_PASSWORD: secret('app'), LOCAL_OTP_KEY: key }
  const api = await startApi({ port: 0, watch: false, bindings })
  t.after(() => api.stop())
  const proxy = await createServer({
    logLevel: 'silent',
    server: { host: '127.0.0.1', port: 5197, proxy: { '^/api(?:/|\\?|$)': 'http://127.0.0.1:' + api.port } },
  })
  t.after(() => proxy.close())
  await proxy.listen()
  const call = (path, body, cookie = '', extra = {}) => fetch(
    new URL('/api/auth/' + path, proxy.resolvedUrls.local[0]), {
      method: body === undefined ? 'GET' : 'POST',
      headers: { Origin: 'http://127.0.0.1:5173', 'Content-Type': 'application/json',
        'X-Rapihin-Request': '1', Cookie: cookie, ...extra },
      body: JSON.stringify(body),
    })
  async function issue(identifier, role = 'customer', purpose = 'register') {
    const response = await call(purpose, { identifier, role })
    assert.equal(response.status, 202)
    const result = await response.json()
    assert.deepEqual(Object.keys(result).sort(), ['challengeId', 'expiresIn'])
    ids.push(result.challengeId)
    return { identifier, challengeId: result.challengeId, code: localCode(key, result.challengeId) }
  }
  async function verify(payload) {
    const response = await call('verify-otp', payload)
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { authenticated: true })
    const header = response.headers.get('set-cookie')
    assert.ok(header.includes('HttpOnly') && header.includes('SameSite=Strict') && header.includes('Path=/api'))
    return header.split(';')[0]
  }

  await t.test('registration, session, logout, login and revoked access', async () => {
    const identifier = email()
    const registration = await issue(identifier.toUpperCase())
    const cookie = await verify({ ...registration, displayName: 'Demo' })
    const me = await call('me', undefined, cookie)
    assert.equal(me.status, 200)
    assert.equal(me.headers.get('cache-control'), 'no-store')
    const user = await me.json()
    assert.equal(user.displayName, 'Demo')
    assert.deepEqual(user.roles, ['customer'])
    assert.equal((await call('logout', {}, cookie)).status, 204)
    assert.equal((await call('me', undefined, cookie)).status, 401)
    const second = await verify(await issue(identifier, 'customer', 'login'))
    assert.ok(second !== cookie)
    await db.query("UPDATE app.users SET status='suspended' WHERE id=$1", [user.id])
    assert.equal((await call('me', undefined, second)).status, 401)
    await db.query("UPDATE app.users SET status='active' WHERE id=$1", [user.id])
    await db.query('DELETE FROM app.user_roles WHERE user_id=$1', [user.id])
    assert.equal((await call('me', undefined, second)).status, 401)
    const audit = await db.query('SELECT action FROM app.audit_logs WHERE actor_id=$1', [user.id])
    assert.deepEqual(audit.rows.map(r => r.action).sort(), ['login', 'logout', 'register'])
  })

  await t.test('phone normalization and one winner for concurrent OTP verification', async () => {
    const phone = '0812' + String(randomBytes(4).readUInt32BE()).padStart(10, '0').slice(0, 8)
    const challenge = await issue(phone, 'mitra')
    const payload = { ...challenge, identifier: '+62' + phone.slice(1), role: 'admin' }
    const responses = await Promise.all([call('verify-otp', payload), call('verify-otp', payload)])
    assert.deepEqual(responses.map(r => r.status).sort(), [200, 401])
    const cookie = responses.find(r => r.ok).headers.get('set-cookie').split(';')[0]
    const user = await (await call('me', undefined, cookie)).json()
    assert.deepEqual(user.roles, ['mitra'])
    const wrongRole = await issue(phone, 'admin', 'login')
    assert.equal((await call('verify-otp', wrongRole)).status, 401)
    const duplicate = await issue(phone, 'customer')
    assert.equal((await call('verify-otp', duplicate)).status, 401)
    assert.equal((await call('login', { identifier: phone, role: 'mitra' })).status, 429)
  })

  await t.test('destination binding, failed attempts and expiry', async () => {
    const challenge = await issue(email())
    const wrong = challenge.code === '000000' ? '111111' : '000000'
    assert.equal((await call('verify-otp', { ...challenge, identifier: email() })).status, 401)
    for (let i = 0; i < 4; i++) {
      assert.equal((await call('verify-otp', { ...challenge, code: wrong })).status, 401)
    }
    assert.equal((await call('verify-otp', challenge)).status, 401)
    const expired = randomUUID()
    ids.push(expired)
    await db.query(`INSERT INTO app.auth_challenges
      (id,purpose,channel,destination_hash,provider_ref,max_attempts,created_at,expires_at)
      SELECT $1,purpose,channel,destination_hash,$2,5,now()-interval '10 minutes',now()-interval '1 minute'
      FROM app.auth_challenges WHERE id=$3`, [expired, 'customer:' + randomUUID(), challenge.challengeId])
    assert.equal((await call('verify-otp', { ...challenge, challengeId: expired, code: localCode(key, expired) })).status, 401)
  })

  await t.test('no public staff provisioning, invalid input or cross-origin mutations', async () => {
    const input = { identifier: email(), role: 'customer' }
    for (const role of ['admin', 'hr']) assert.equal((await call('register', { ...input, role })).status, 403)
    assert.equal((await call('register', input, '', { Origin: 'https://example.test' })).status, 403)
    assert.equal((await call('login', input, '', { 'X-Rapihin-Request': '' })).status, 403)
    assert.equal((await call('verify-otp', null)).status, 400)
    assert.equal((await call('me')).status, 401)
    const unknown = await issue(email(), 'hr', 'login')
    assert.equal((await call('verify-otp', unknown)).status, 401)
    assert.equal((await call('register', { ...input, identifier: 'a'.repeat(5000) })).status, 413)
    const other = await startApi({ port: 0, watch: false, bindings: { ...bindings, APP_ENV: 'production' } })
    try {
      assert.equal((await fetch('http://127.0.0.1:' + other.port + '/api/auth/me')).status, 404)
    } finally { await other.stop() }
  })
})
