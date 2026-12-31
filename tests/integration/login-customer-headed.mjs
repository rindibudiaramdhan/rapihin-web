import assert from 'node:assert/strict'
import { runCustomerDemo } from './customer-demo.mjs'

const phone = '081200000002'
const displayName = 'Laras Contoh'

async function setup(db) {
  const { rows: [user] } = await db.query(`
    INSERT INTO app.users(phone_e164, display_name, status, phone_verified_at)
    VALUES ($1, $2, 'active', now()) RETURNING id`, ['+62' + phone.slice(1), displayName])
  const membership = await db.query(`
    INSERT INTO app.user_roles(user_id, role_id)
    SELECT $1, id FROM app.roles WHERE code='customer'`, [user.id])
  assert.equal(membership.rowCount, 1)
  assert.equal((await db.query('SELECT 1 FROM app.sessions')).rowCount, 0)
  return user.id
}

async function login({ page, origin, db, inbox, fixture: userId, complete, snap, type }) {
  const response = endpoint => page.waitForResponse(origin + '/api/auth/' + endpoint)
  async function submit(button, endpoint, status) {
    const [res] = await Promise.all([
      response(endpoint),
      page.getByRole('button', { name: button, exact: true }).click(),
    ])
    assert.equal(res.status(), status)
    // The portal only reads the status on errors. Chromium can discard the unread body.
    if (res.ok()) return res.json()
  }

  async function state(deliveries, challenge, authenticated = false) {
    assert.equal(inbox.deliveries, deliveries)
    assert.deepEqual((await db.query('SELECT id FROM app.users')).rows, [{ id: userId }])
    const challenges = await db.query(`
      SELECT id, purpose, attempts, consumed_at IS NOT NULL AS consumed FROM app.auth_challenges`)
    assert.deepEqual(challenges.rows, challenge ? [{ purpose: 'login', ...challenge }] : [])
    const cookies = (await page.context().cookies()).filter(c => c.name === 'rapihin_session')
    const { rows } = await db.query(`
      SELECT id, user_id, revoked_at IS NULL AND expires_at > now() AS active FROM app.sessions`)
    assert.equal(cookies.length, Number(authenticated))
    assert.equal(rows.length, Number(authenticated))
    if (authenticated) {
      assert.ok(cookies[0].httpOnly)
      assert.equal(rows[0].user_id, userId)
      assert.ok(rows[0].active)
      return rows[0].id
    }
  }

  const dashboard = async me => {
    assert.equal(me.status(), 200)
    assert.deepEqual(await me.json(), { id: userId, displayName, roles: ['customer'] })
    await page.locator('#customer-title').filter({ hasText: 'Halo, Laras!' }).waitFor()
    assert.equal(page.url(), origin + '/customer')
  }

  const [guest] = await Promise.all([response('me'), page.goto(origin + '/customer')])
  assert.equal(guest.status(), 401)
  await page.getByRole('heading', { name: 'Masuk sebagai Customer' }).waitFor()
  assert.equal(page.url(), origin + '/customer/login')
  await state(0)
  await snap('T01')
  complete('me 401, dialihkan ke formulir login, sesi = 0', 'T02')

  await type('#identifier', '081')
  await submit('Minta kode OTP', 'login', 400)
  await page.getByRole('alert').filter({ hasText: 'Periksa format' }).waitFor()
  await state(0)
  await snap('T02')
  complete('400, peringatan format, pesan = 0, challenge = 0, sesi = 0', 'T03')

  await type('#identifier', phone)
  const issued = await submit('Minta kode OTP', 'login', 202)
  assert.ok(issued.challengeId)
  assert.deepEqual(issued, { challengeId: issued.challengeId, delivery: 'whatsapp', expiresIn: 300 })
  await page.getByText('Periksa WhatsApp Anda', { exact: false }).waitFor()
  const challenge = { id: issued.challengeId, attempts: 0, consumed: false }
  await state(1, challenge)
  const otp = inbox.takeCode()
  await snap('T03')
  complete('202 tanpa OTP, satu pesan ke nomor fixture, satu challenge login', 'T04')

  await type('#otp', otp === '000000' ? '111111' : '000000')
  await submit('Verifikasi', 'verify-otp', 401)
  await page.getByRole('alert').filter({ hasText: 'Verifikasi gagal' }).waitFor()
  assert.equal(await page.locator('#otp').inputValue(), '')
  challenge.attempts++
  await state(1, challenge)
  await snap('T04')
  complete('401, peringatan terlihat, kolom kosong, satu percobaan, sesi = 0', 'T05')

  await type('#otp', otp)
  const [verified, me] = await Promise.all([
    submit('Verifikasi', 'verify-otp', 200),
    response('me'),
  ])
  assert.deepEqual(verified, { authenticated: true })
  await dashboard(me)
  challenge.consumed = true
  const sessionId = await state(1, challenge, true)
  await snap('T05')
  complete('200, dashboard Laras, satu sesi Customer aktif, cookie HttpOnly, OTP terpakai', 'T06')

  const [refreshed] = await Promise.all([response('me'), page.reload()])
  await dashboard(refreshed)
  assert.equal(await state(1, challenge, true), sessionId)
  await snap('T06')
  complete('me 200, dashboard tetap aktif, satu akun dan sesi yang sama, satu pesan')
}

await runCustomerDemo({ phone, setup, test: login })
