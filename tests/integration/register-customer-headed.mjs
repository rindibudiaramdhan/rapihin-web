import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { setTimeout as pause } from 'node:timers/promises'
import { runCustomerDemo } from './customer-demo.mjs'

const name = 'Laras Contoh'
const phone = '081200000001'
const street = 'Jl. Contoh 1, Cilandak'
const countUsers = async db => (await db.query('SELECT count(*)::int AS n FROM app.users')).rows[0].n

async function register({ page, origin, db, inbox, complete, snap, type }) {
  const submit = async (endpoint, status) => {
    const [response] = await Promise.all([
      page.waitForResponse(origin + '/api/auth/' + endpoint),
      page.locator('.signup button[type=submit]').click(),
    ])
    assert.equal(response.status(), status)
    if (endpoint === 'register') return response.json()
  }
  await page.goto(origin + '/customer/login')
  await page.getByRole('link', { name: 'Daftar', exact: true }).click()
  await type('#name', name)
  await type('#phone', phone)
  await type('#address', street)
  await type('#password', randomUUID().slice(0, 12))
  await page.locator('#consent').check()
  await snap('R2-form')
  complete('Formulir terisi dan persetujuan dicentang', 'T02')
  const issued = await submit('register', 202)
  assert.deepEqual(Object.keys(issued).sort(), ['challengeId', 'delivery', 'expiresIn'])
  assert.ok(issued.challengeId)
  assert.equal(issued.delivery, 'whatsapp')
  const otp = inbox.takeCode()
  complete('Notification Service → Saga lokal, 1 pesan WhatsApp diterima, register 202 tanpa OTP', 'T03')
  await type('#otp', otp === '000000' ? '111111' : '000000')
  await submit('verify-otp', 401)
  await page.getByRole('alert').filter({ hasText: 'Kode salah' }).waitFor()
  assert.equal(await countUsers(db), 0)
  await snap('R2-ditolak')
  complete('HTTP 401, peringatan terlihat, pengguna = 0', 'T04')
  await type('#otp', otp)
  await submit('verify-otp', 200)
  const open = page.getByText('Buka Akun Saya')
  await open.waitFor()
  await snap('R3-sukses')
  complete('HTTP 200 dan tombol Buka Akun Saya terlihat', 'T05')
  await open.click()
  const greeting = page.locator('#customer-title').filter({ hasText: 'Halo, Laras!' })
  await greeting.waitFor()
  await page.reload()
  await greeting.waitFor()
  assert.equal(page.url(), origin + '/customer')
  assert.ok((await page.context().cookies()).some(c => c.name === 'rapihin_session' && c.httpOnly))
  await snap('R3-dashboard')
  complete('Dashboard tetap aktif setelah reload, cookie HttpOnly', 'T06')
  assert.equal(await countUsers(db), 1)
  const result = await db.query(`
    SELECT 1 FROM app.users u JOIN app.user_roles ur ON ur.user_id=u.id
    JOIN app.roles r ON r.id=ur.role_id JOIN app.addresses a ON a.customer_id=u.id
    WHERE u.display_name=$1 AND u.status='active' AND u.phone_verified_at IS NOT NULL
      AND r.code='customer' AND a.is_main AND a.street=$2`, [name, street])
  assert.equal(result.rowCount, 1)
  assert.equal(inbox.deliveries, 1)
  complete('1 customer aktif terverifikasi, alamat utama cocok, 1 pesan')
  await pause(3000)
}

await runCustomerDemo({ phone, test: register })
