import assert from 'node:assert/strict'
import { randomUUID, randomInt } from 'node:crypto'
import { existsSync, mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { startAuth } from '../../scripts/dev-auth.mjs'
import { localCode } from '../../server/auth/local-code.mjs'
import { authFixture } from './auth-fixture.mjs'

const ids = []
const fixture = await authFixture(ids)
const dir = process.env.QA_DIR || 'docs/testing/m03-dispatch/bukti/' + Date.now()
mkdirSync(dir, { recursive: true })
const base = 'http://127.0.0.1:5173'
let browser, demo, server
try {
  const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ||
    (existsSync(chromium.executablePath()) ? chromium.executablePath() : edge) })
  console.log('Browser', browser.version())
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror', error => errors.push(error.name))
  await page.route('**/*', route => new URL(route.request().url()).hostname === '127.0.0.1'
    ? route.continue() : route.abort())
  const button = name => page.getByRole('button', { name, exact: true })
  const snap = async (name, target = page) => {
    await target.evaluate(() => document.fonts.ready)
    assert.equal(await target.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
    await target.screenshot({
      path: dir + '/' + name + '.png', fullPage: true, animations: 'disabled',
      mask: [target.locator('.terminal code'), target.locator('#otp')], maskColor: '#b6c8cb',
    })
  }
  const issue = async identifier => {
    await page.locator('#identifier').fill(identifier)
    const response = page.waitForResponse(r => /\/api\/auth\/(login|register)$/.test(r.url()))
    await button('Minta kode OTP').click()
    const { challengeId } = await (await response).json()
    assert.ok(challengeId)
    ids.push(challengeId)
    await page.locator('#otp').waitFor()
    assert.ok((await page.locator('.terminal code').innerText()).endsWith(challengeId))
    return localCode(fixture.bindings.LOCAL_OTP_KEY, challengeId)
  }
  const verify = async code => {
    await page.locator('#otp').fill(code)
    await button('Verifikasi').click()
  }
  const signedIn = async name => {
    await page.getByText('Halo, ' + name + '!', { exact: true }).waitFor()
    assert.ok((await page.context().cookies()).some(c => c.name === 'rapihin_session' && c.httpOnly))
  }

  demo = await createServer({ server: { host: '127.0.0.1', port: 5198, strictPort: true } })
  await demo.listen()
  await page.goto('http://127.0.0.1:5198/customer/login')
  await page.locator('.login-form').waitFor()
  assert.equal(await page.locator('.local-auth').count(), 0)
  await snap('U1-demo')
  await demo.close()
  demo = null

  server = await startAuth({ watch: false, bindings: fixture.bindings })
  await page.addInitScript(() => sessionStorage.setItem('rapih.in.login-demo', 'admin'))
  await page.goto(base + '/customer')
  await page.locator('#identifier').waitFor()
  assert.equal(page.url(), base + '/customer/login')
  assert.equal(await page.getByText('Gunakan akun demo').count(), 0)
  await snap('U1-login')
  console.log('U1 demo isolation ok')

  await page.getByRole('link', { name: 'Daftar', exact: true }).click()
  await page.locator('#display-name').fill('Laras Contoh')
  const email = 'laras-' + randomUUID().slice(0, 8) + '@example.test'
  await snap('U2-register')
  const otp = await issue(email)
  await verify(otp === '000000' ? '111111' : '000000')
  await page.getByRole('alert').waitFor()
  await snap('U2-invalid')
  await verify(otp)
  await signedIn('Laras Contoh')
  await page.reload()
  await signedIn('Laras Contoh')
  await page.goto(base + '/admin')
  await signedIn('Laras Contoh')
  assert.equal(page.url(), base + '/customer')
  await page.getByLabel('Nama panggilan').fill('Laras')
  await button('Simpan profil').click()
  await page.getByText('Perubahan tersimpan.').waitFor()
  await page.reload()
  await page.getByLabel('Nama panggilan').waitFor()
  assert.equal(await page.getByLabel('Nama panggilan').inputValue(), 'Laras')
  await snap('U2-account')
  await button('Tambah alamat').click()
  await page.getByLabel('Label alamat').fill('Rumah')
  await page.getByLabel('Penerima', { exact: true }).fill('Laras')
  await page.getByLabel('Nomor HP penerima').fill('081200000001')
  await page.getByLabel('Alamat lengkap').fill('Jl. Contoh 1')
  await snap('alamat-form')
  await button('Simpan alamat').click()
  await page.getByText('Utama', { exact: true }).waitFor()
  await button('Ubah').click()
  await page.getByLabel('Petunjuk (opsional)').fill('Pagar putih')
  await button('Simpan alamat').click()
  await page.getByText('Pagar putih').waitFor()
  await page.reload()
  await page.getByText('Pagar putih').waitFor()
  await snap('alamat')
  await button('Pesan setrika').click()
  await page.getByLabel('Estimasi berat (kg)').fill('0.5')
  await page.getByLabel('Parfum').selectOption({ label: 'Lavender Segar' })
  await button('Hitung estimasi').click()
  await page.getByText('Rp17.000', { exact: true }).waitFor()
  await snap('estimasi')
  // Lose the first response after the API has already committed the order.
  await page.route('**/api/auth/orders/create', async route => {
    const response = await route.fetch()
    assert.equal(response.status(), 201)
    await route.abort()
  }, { times: 1 })
  await button('Konfirmasi pesanan').click()
  await page.getByText(/Periksa koneksi dan sesi/).waitFor()
  await button('Konfirmasi pesanan').click()
  await button('Batalkan pesanan').waitFor()
  await page.reload()
  await button('Batalkan pesanan').waitFor()
  assert.equal(await page.locator('.checkout article').count(), 1)
  await page.locator('.checkout summary').click()
  await page.getByText('0.5 kg · Lavender Segar').waitFor()
  await snap('pesanan')
  await page.setViewportSize({ width: 1366, height: 900 })
  await snap('riwayat')
  await button('Batalkan pesanan').click()
  await button('Ya, batalkan').click()
  await page.locator('.checkout strong').filter({ hasText: 'Dibatalkan' }).waitFor()
  await page.reload()
  await page.locator('.checkout strong').filter({ hasText: 'Dibatalkan' }).waitFor()
  await page.locator('.checkout summary').click()
  await snap('batal')
  await page.setViewportSize({ width: 390, height: 844 })
  console.log('O4 quote, lost response, single order, history and cancellation ok')
  await page.route('**/api/auth/logout', route => route.abort())
  await button('Keluar').click()
  await page.getByRole('alert').waitFor()
  await snap('U2-logout-failed')
  await page.unroute('**/api/auth/logout')
  await button('Keluar').click()
  await page.locator('#identifier').waitFor()
  assert.equal((await page.request.get(base + '/api/auth/me')).status(), 401)
  console.log('U2 registration, wrong OTP, refresh, role redirect, logout ok')

  await verify(await issue(email))
  await signedIn('Laras Contoh')
  const { id: customerId } = await (await page.request.get(base + '/api/auth/me')).json()
  const revoked = await page.request.post(base + '/api/auth/logout', {
    data: {}, headers: { Origin: base, 'X-Rapihin-Request': '1' },
  })
  assert.equal(revoked.status(), 204)
  await page.reload()
  await page.locator('#identifier').waitFor()
  await page.setViewportSize({ width: 1366, height: 900 })
  for (const role of ['hr', 'admin']) {
    await page.goto(base + '/' + role + '/login')
    await page.locator('#identifier').waitFor()
    assert.equal(await page.getByRole('link', { name: 'Daftar' }).count(), 0)
  }
  await snap('U3-admin')
  // Provision one staff role on this test account only. No public staff registration.
  await fixture.db.query(`INSERT INTO app.user_roles(user_id,role_id)
    SELECT $1,id FROM app.roles WHERE code='admin'`, [customerId])
  await verify(await issue(email))
  await signedIn('Laras Contoh')
  assert.equal(page.url(), base + '/admin')
  await button('Keluar').click()
  await page.locator('#identifier').waitFor()
  await page.goto(base + '/mitra/register')
  await page.locator('#display-name').fill('Raka Contoh')
  await snap('U3-mitra')
  await verify(await issue('0812' + randomInt(10000000, 99999999)))
  await signedIn('Raka Contoh')
  await page.getByLabel('Pengalaman menyetrika').fill('Satu tahun')
  await page.getByLabel('Kendaraan').fill('Motor')
  await snap('U3-account')
  await button('Ajukan profil').click()
  await page.getByText('Menunggu verifikasi HR').waitFor()

  // Isolated HR session on a freshly registered synthetic account.
  const hr = await browser.newPage({ viewport: { width: 1366, height: 900 } })
  hr.setDefaultTimeout(12000)
  hr.on('pageerror', error => errors.push(error.name))
  await hr.route('**/*', route => new URL(route.request().url()).hostname === '127.0.0.1'
    ? route.continue() : route.abort())
  const headers = { Origin: base, 'X-Rapihin-Request': '1' }
  const identifier = randomUUID() + '@example.test'
  const { challengeId } = await (await hr.request.post(base + '/api/auth/register', {
    headers, data: { identifier, role: 'customer' },
  })).json()
  ids.push(challengeId)
  assert.equal((await hr.request.post(base + '/api/auth/verify-otp', {
    headers, data: { identifier, challengeId, code: localCode(fixture.bindings.LOCAL_OTP_KEY, challengeId), displayName: 'Tari Contoh' },
  })).status(), 200)
  const hrId = (await (await hr.request.get(base + '/api/auth/me')).json()).id
  await fixture.db.query("INSERT INTO app.user_roles SELECT $1,id FROM app.roles WHERE code='hr'", [hrId])
  const decide = async (version, decision, reason) => {
    await hr.goto(base + '/hr')
    await hr.getByText('Raka Contoh · Versi ' + version).waitFor()
    await hr.getByLabel('Keputusan').selectOption(decision)
    await hr.getByLabel('Catatan untuk mitra').fill(reason)
    await snap('HR-' + decision, hr)
    await hr.getByRole('button', { name: 'Simpan keputusan' }).click()
    await hr.getByText('Keputusan tersimpan.').waitFor()
    await button('Muat ulang status').click()
  }
  await decide(1, 'revisi', 'Lengkapi jenis kendaraan')
  await page.getByLabel('Kendaraan').fill('Motor matik')
  await snap('revisi')
  await button('Kirim revisi').click()
  await page.getByText('Menunggu verifikasi HR').waitFor()
  await decide(2, 'training', 'Profil lengkap')
  await button('Saya sudah memahami materi').waitFor()
  await snap('training')
  await button('Saya sudah memahami materi').click()
  await page.getByText('Mitra aktif', { exact: true }).waitFor()
  await page.reload()
  await page.getByText('Mitra aktif', { exact: true }).waitFor()
  await snap('aktif')
  await page.getByLabel('Cilandak').check()
  await page.getByLabel('Siap menerima pesanan').check()
  await button('Simpan ketersediaan').click()
  await page.getByText('Siap di Cilandak').waitFor()
  await page.reload()
  await page.getByText('Siap di Cilandak').waitFor()
  assert.equal(await page.getByLabel('Pasar Minggu').isChecked(), false)
  await snap('siap')
  // This isolated context was originally registered as a customer before the HR grant.
  const customer = hr
  const buy = name => customer.getByRole('button', { name, exact:true })
  const areas = await (await customer.request.get(base + '/api/auth/profiles/areas')).json()
  const saved = await customer.request.post(base + '/api/auth/profiles/addresses', {
    headers, data: { action:'save', area:areas.find(a => a.name === 'Cilandak').id,
      label:'Rumah',recipient:'Tari Contoh',phone:'081200000002',street:'Jl. Fiktif 2' },
  })
  assert.equal(saved.status(),204)
  await customer.setViewportSize({ width:390, height:844 })
  await customer.goto(base + '/customer')
  await buy('Pesan setrika').click()
  await buy('Hitung estimasi').click()
  await buy('Konfirmasi pesanan').click()
  await buy('Batalkan pesanan').waitFor()
  await button('Perbarui tugas').click()
  await button('Terima tugas').waitFor()
  assert.ok(!(await page.locator('.dispatch').innerText()).includes('Jl. Fiktif'))
  await snap('tawaran')
  await button('Terima tugas').click()
  await page.getByText('Jl. Fiktif 2, Cilandak').waitFor()
  await snap('tugas')
  const automatic = process.env.QA_AUTO_SYNC === '1'
  if (!automatic) await buy('Perbarui pesanan').click()
  await customer.locator('.checkout strong').filter({ hasText:'Diterima mitra' }).waitFor({ timeout:35000 })
  await customer.locator('.checkout summary').click()
  await snap('diterima',customer)
  await buy('Batalkan pesanan').click()
  await buy('Ya, batalkan').click()
  await customer.locator('.checkout strong').filter({ hasText:'Dibatalkan' }).waitFor()
  await snap('dibatalkan',customer)
  if (!automatic) await button('Perbarui tugas').click()
  await page.getByText('Belum ada tawaran yang sesuai.').waitFor({ timeout:35000 })
  if (automatic) console.log('D4 automatic acceptance and cancellation updates ok')
  assert.ok(!(await page.locator('.dispatch').innerText()).includes('Jl. Fiktif'))
  await snap('selesai-batal')
  console.log('D4 private offer, assigned task, customer status and release ok')
  await page.getByLabel('Siap menerima pesanan').uncheck()
  await button('Simpan ketersediaan').click()
  await page.getByText('Belum tersedia untuk pesanan').waitFor()
  await snap('jeda')
  console.log('A4 address edit, persisted coverage and pause ok')
  console.log('P4 customer, HR revision, training, active after reload ok')
  console.log('U3 relogin, staff restrictions, mitra phone ok')

  await page.route('**/api/auth/me', route => route.abort())
  await page.reload()
  await button('Coba lagi').waitFor()
  await snap('U4-offline')
  await page.unroute('**/api/auth/me')
  await button('Coba lagi').click()
  await signedIn('Raka Contoh')
  await button('Keluar').click()
  await page.locator('#identifier').waitFor()
  assert.deepEqual(errors, [])
  console.log('U4 revoked cookie, offline, recovery ok')
} finally {
  await browser?.close()
  await demo?.close()
  await server?.stop()
  await fixture.cleanup()
}
