import test from 'node:test'
import assert from 'node:assert/strict'
import { createHmac, randomInt, randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { authFixture } from './auth-fixture.mjs'
import { createServer as createHttpServer } from 'node:http'
import { unstable_dev } from 'wrangler'

const dir = process.env.QA_DIR || 'test-results/saga-otp'
mkdirSync(dir, { recursive: true })

test('OTP crosses the local Worker service binding', async t => {
  const options = {
    local: true, ip: '127.0.0.1', port: 0, inspectorPort: 0, envFiles: [], persist: false, logLevel: 'error',
    experimental: { forceLocal: true, watch: false, disableExperimentalWarning: true },
  }
  const token = randomUUID()
  const notification = await unstable_dev('tests/integration/fixtures/notification-stub.mjs', {
    ...options, config: 'services/notification/wrangler.jsonc',
    vars: { NOTIFICATION_TOKEN: token, SAGA_API_KEY: randomUUID() },
  })
  t.after(() => notification.stop())
  assert.equal((await notification.fetch('/v1/otp')).status, 403)
  const client = await unstable_dev('tests/integration/fixtures/notification-client.mjs', {
    ...options, config: 'server/wrangler.local.jsonc', vars: { NOTIFICATION_TOKEN: token },
    services: [{ binding: 'NOTIFICATIONS', service: 'rapihin-notification-local' }],
  })
  t.after(() => client.stop())
  assert.deepEqual(await (await client.fetch('/')).json(), { sent: true })
})

test('workerd accepts the Saga POST and never follows redirects', async t => {
  const calls = []
  const stub = createHttpServer((req, res) => {
    calls.push([req.method, req.url, req.headers.authorization === 'Bearer test-only'])
    req.resume()
    if (req.url === '/redirect') {
      res.writeHead(307, { Location: '/unexpected' }).end()
    } else {
      res.writeHead(200, { 'Content-Type': 'application/json' })
        .end(JSON.stringify({ message: 'Message sent successfully' }))
    }
  })
  await new Promise(resolve => stub.listen(0, '127.0.0.1', resolve))
  t.after(() => stub.close())
  const worker = await unstable_dev('tests/integration/fixtures/saga-worker.mjs', {
    config: 'server/wrangler.local.jsonc', local: true, ip: '127.0.0.1', port: 0, inspectorPort: 0,
    vars: { STUB: 'http://127.0.0.1:' + stub.address().port },
    envFiles: [], persist: false, logLevel: 'error',
    experimental: { forceLocal: true, watch: false, disableDevRegistry: true, disableExperimentalWarning: true },
  })
  t.after(() => worker.stop())
  assert.deepEqual(await (await worker.fetch('/accepted')).json(), { queued: true })
  assert.deepEqual(await (await worker.fetch('/redirect')).json(), { queued: false })
  assert.deepEqual(calls, [['POST', '/accepted', true], ['POST', '/redirect', true]])
})

test('Customer OTP through Hono with intercepted Saga transport', async t => {
  const ids = []
  const { db, bindings, cleanup } = await authFixture(ids)
  t.after(cleanup)
  const server = await createServer({ mode: 'auth', server: { host: '127.0.0.1', port: 0 } })
  t.after(() => server.close())
  await server.listen()
  const app = (await server.ssrLoadModule('/server/index.ts')).default
  const apiKey = randomUUID()
  const worker = (await server.ssrLoadModule('/services/notification/index.ts')).default
  const secrets = { SAGA_API_KEY: apiKey, NOTIFICATION_TOKEN: randomUUID() }
  let emailCode
  let accepted = true
  const deliver = async message => {
    if (!message.email.endsWith('@example.test')) return false
    emailCode = message.code
    return accepted
  }
  const env = { ...bindings, NOTIFICATION_TOKEN: secrets.NOTIFICATION_TOKEN,
    NOTIFICATIONS: { fetch: request => worker.fetch(request, secrets, deliver) } }
  const url = 'https://notification.internal/v1/otp'
  assert.equal((await worker.fetch(new Request(url), secrets)).status, 403)
  assert.equal((await worker.fetch(new Request(url, {
    method: 'POST', headers: { Authorization: 'Bearer ' + secrets.NOTIFICATION_TOKEN,
      'Content-Type': 'application/json' }, body: '{}',
  }), secrets)).status, 400)
  const identifier = '08' + randomInt(100000000, 999999999)
  const origin = 'http://127.0.0.1:5173'
  const post = async (path, body) => {
    const response = await app.request('/api/auth/' + path, {
      method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'X-Rapihin-Request': '1' },
      body: JSON.stringify(body),
    }, env)
    return { status: response.status, json: await response.json() }
  }
  const calls = []
  let mode = 'queued'
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, options })
    if (mode === 'timeout') throw new Error('timeout')
    if (mode === 'redirect') return Response.redirect('https://example.invalid/', 307)
    if (mode === 'reject') return Response.json({ message: 'Invalid Token' }, { status: 401 })
    return Response.json({ message: 'Message sent successfully' })
  })
  for (const [path, expected] of [['register', 200], ['login', 200], ['register', 409]]) {
    const result = await post(path, { identifier, role: 'customer' })
    assert.equal(result.status, 202)
    const { challengeId } = result.json
    ids.push(challengeId)
    assert.deepEqual(Object.keys(result.json).sort(), ['challengeId', 'delivery', 'expiresIn'])
    assert.equal(result.json.delivery, 'whatsapp')
    assert.equal(calls.length, 1)
    const { url, options } = calls.pop()
    assert.equal(url, 'https://api.saga-gateway.id/whatsapp/send')
    assert.equal(options.method, 'POST')
    assert.equal(options.redirect, 'manual')
    assert.ok(options.headers.Authorization === 'Bearer ' + apiKey)
    const payload = JSON.parse(options.body)
    assert.deepEqual(Object.keys(payload).sort(), ['text', 'to', 'type'])
    assert.equal(payload.to, '62' + identifier.slice(1))
    assert.equal(payload.type, 'text')
    const code = payload.text.match(/\b\d{6}\b/)?.[0]
    assert.ok(code)
    const verify = () => post('verify-otp', { identifier, challengeId, code, displayName: 'Nama Uji' })
    if (expected === 409) {
      const wrong = code === '000000' ? '111111' : '000000'
      assert.equal((await post('verify-otp', { identifier, challengeId, code: wrong })).status, 401)
    }
    const verified = await verify()
    assert.equal(verified.status, expected)
    if (expected === 409) assert.deepEqual(verified.json, { error: 'customer_exists' })
    assert.equal((await verify()).status, 401)
    t.diagnostic(path + ' queued once, verification ' + expected + ', replay 401')
  }
  const second = '089' + randomInt(100000000, 999999999)
  for (mode of ['reject', 'timeout', 'redirect']) {
    const result = await post('register', { identifier: second, role: 'customer' })
    assert.deepEqual(result, { status: 503, json: { error: 'otp_unavailable' } })
    assert.equal(calls.length, 1)
    calls.pop()
  }
  const email = randomUUID() + '@example.test'
  for (const path of ['register', 'login']) {
    const ticket = await post(path, { identifier: email, role: 'customer' })
    assert.equal(ticket.status, 202)
    assert.equal(ticket.json.delivery, 'email')
    const { challengeId } = ticket.json
    ids.push(challengeId)
    const verify = () => post('verify-otp', { identifier: email, challengeId, code: emailCode, displayName: 'Uji Email' })
    assert.equal((await verify()).status, 200)
    assert.equal((await verify()).status, 401)
  }
  accepted = false
  assert.equal((await post('login', { identifier: email, role: 'customer' })).status, 503)
  const rejected = await db.query('SELECT id FROM app.auth_challenges WHERE destination_hash=$1 AND consumed_at IS NOT NULL',
    [createHmac('sha256', bindings.LOCAL_OTP_KEY).update('contact:' + email).digest('hex')])
  assert.equal(rejected.rows.length, 3)
  ids.push(...rejected.rows.map(row => row.id))
  assert.equal((await post('login', { identifier: email + '\r\nBcc:invalid', role: 'customer' })).status, 400)
  assert.equal(calls.length, 0)
  t.diagnostic('email registration and login verified, replay rejected, failed delivery closed without WhatsApp fallback')
  mode = 'queued'
  for (const role of ['mitra', 'hr', 'admin']) {
    const phone = '08' + randomInt(100000000, 999999999)
    const registration = await post('register', { identifier: phone, role: 'customer' })
    assert.equal(registration.status, 202)
    const verifyPhone = async ticket => {
      ids.push(ticket.challengeId)
      assert.equal(ticket.delivery, 'whatsapp')
      assert.equal(calls.length, 1)
      const code = JSON.parse(calls.pop().options.body).text.match(/\b\d{6}\b/)?.[0]
      const verified = await post('verify-otp', { identifier: phone, challengeId: ticket.challengeId, code, displayName: 'Uji Peran' })
      assert.equal(verified.status, 200)
    }
    await verifyPhone(registration.json)
    await db.query(`INSERT INTO app.user_roles(user_id,role_id)
      SELECT actor_id,r.id FROM app.audit_logs a CROSS JOIN app.roles r
      WHERE a.action='register' AND a.object_id=$1 AND r.code=$2`, [registration.json.challengeId, role])
    const result = await post(role === 'admin' ? 'admin/login' : 'login', { identifier: phone, role })
    assert.equal(result.status, 202)
    await verifyPhone(result.json)
  }
  t.diagnostic('WhatsApp enabled for all roles')
  secrets.SAGA_API_KEY = ''
  const missing = '08' + randomInt(100000000, 999999999)
  assert.equal((await post('register', { identifier: missing, role: 'customer' })).status, 503)
  const failed = await db.query('SELECT id FROM app.auth_challenges WHERE destination_hash=$1 AND consumed_at IS NOT NULL',
    [createHmac('sha256', bindings.LOCAL_OTP_KEY).update('contact:+62' + missing.slice(1)).digest('hex')])
  assert.equal(failed.rows.length, 1)
  ids.push(failed.rows[0].id)
  assert.equal(calls.length, 0)
  const { rows } = await db.query(`SELECT id, consumed_at IS NOT NULL AS closed FROM app.auth_challenges
    WHERE destination_hash=$1`, [createHmac('sha256', bindings.LOCAL_OTP_KEY)
      .update('contact:+62' + second.slice(1)).digest('hex')])
  ids.push(...rows.map(row => row.id))
  assert.equal(rows.length, 3)
  assert.ok(rows.every(row => row.closed))
  t.diagnostic('401, timeout and redirect closed all challenges, no retry or fallback, missing key failed closed')
  delete env.NOTIFICATIONS
  assert.equal((await post('login', { identifier, role: 'customer' })).status, 503)
  assert.equal(calls.length, 0)
  t.mock.restoreAll()

  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'msedge' })
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  page.setDefaultTimeout(10000)
  const base = server.resolvedUrls.local[0]
  const external = []
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== new URL(base).origin) {
      external.push(url.hostname)
      return route.abort()
    }
    if (url.pathname === '/api/auth/me') return route.fulfill({ status: 401 })
    if (url.pathname.startsWith('/api/auth/')) return route.fulfill({
      status: 202, json: { challengeId: randomUUID(), delivery: route.request().postDataJSON().identifier.includes('@') ? 'email' : 'whatsapp', expiresIn: 300 },
    })
    return route.continue()
  })
  for (const path of ['register', 'login']) {
    await page.goto(base + 'customer/' + path)
    if (path === 'register') {
      await page.fill('#name', 'Nama Uji')
      await page.fill('#phone', identifier)
      await page.fill('#address', 'Jalan Uji 5')
      await page.fill('#password', randomUUID())
      await page.check('#consent')
      await page.click('.signup button[type=submit]')
    } else {
      await page.fill('#identifier', identifier)
      await page.getByRole('button', { name: 'Minta kode OTP' }).click()
    }
    await page.getByText(/Periksa WhatsApp Anda/).waitFor()
    assert.equal(await page.locator('.terminal').count(), 0)
    await page.screenshot({ path: dir + '/' + path + '.png', fullPage: true, mask: [page.locator('#otp')] })
  }
  await page.goto(base + 'customer/login')
  await page.getByRole('link', { name: 'Daftar via email' }).click()
  await page.fill('#display-name','Nama Uji')
  await page.fill('#identifier','qa@example.test')
  await page.getByRole('button', { name: 'Minta kode OTP' }).click()
  await page.getByText(/Periksa email Anda/).waitFor()
  await page.screenshot({ path: dir + '/email.png', fullPage: true })
  assert.deepEqual(external, [])
  t.diagnostic('Edge ' + browser.version() + ' register/login, no terminal and no external browser requests')
})
