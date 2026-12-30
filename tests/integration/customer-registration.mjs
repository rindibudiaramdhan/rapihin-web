import assert from 'node:assert/strict'
import { randomInt, randomUUID, scryptSync } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { startAuth } from '../../scripts/dev-auth.mjs'
import { localCode } from '../../server/auth/local-code.mjs'
import { authFixture } from './auth-fixture.mjs'

const ids = []
const fixture = await authFixture(ids)
const dir = process.env.QA_DIR || 'test-results/customer-registration'
mkdirSync(dir, { recursive: true })
let server, browser
try {
  server = await startAuth({ watch: false, bindings: fixture.bindings })
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'msedge' })
  console.log('Edge', browser.version(), process.version)
  for (const [street, area, width] of [['Jl. Uji 12, Cilandak, Jakarta', 'CIL', 1280], ['Jl. Uji 98', 'UNASSIGNED', 390]]) {
    const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 960 } })
    page.setDefaultTimeout(15000)
    const shot = label => page.screenshot({ path: dir + '/' + label + '-' + width + '.png', fullPage: true,
      mask: [page.locator('#otp,.terminal code,#password:not(:placeholder-shown)')] })
    const phone = '+628' + randomInt(100000000, 999999999)
    const password = randomUUID()
    const read = async () => (await fixture.db.query(`SELECT u.display_name,u.password_hash,a.street,a.is_main,s.code
      FROM app.users u LEFT JOIN app.addresses a ON a.customer_id=u.id
      LEFT JOIN app.service_areas s ON s.id=a.area_id WHERE u.phone_e164=$1`, [phone])).rows
    await page.goto(server.origin + '/customer/login')
    await page.getByRole('link', { name: 'Daftar', exact: true }).click()
    await page.locator('#name').waitFor()
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await page.locator('.signup select, .signup details').count(), 0)
    assert.deepEqual(await page.locator('.signup footer span').allInnerTexts(), ['Data Aman & Terenkripsi','Gratis Biaya Pendaftaran'])
    assert.doesNotMatch(await page.locator('.signup').innerText(), /demo|simulasi|fiktif/i)
    await shot('form')
    for (const [id,value] of Object.entries({ name:'Laras Uji', phone, address:street, password })) {
      await page.locator('#'+id).fill(value)
    }
    await page.check('#consent')
    const send = () => page.click('.signup button[type=submit]')
    const response = path => page.waitForResponse(r => r.url().endsWith('/api/auth/' + path))
    const issued = response('register')
    await send()
    const result = await issued
    assert.equal(result.status(), 202)
    const { challengeId } = await result.json()
    ids.push(challengeId)
    const code = localCode(fixture.bindings.LOCAL_OTP_KEY, challengeId)
    const verify = async value => {
      await page.fill('#otp', value)
      const verified = response('verify-otp')
      await send()
      return (await verified).status()
    }
    assert.equal(await verify(code === '000000' ? '111111' : '000000'), 401)
    await page.locator('[role=alert]').waitFor()
    assert.equal((await read()).length, 0)
    await shot('invalid')
    assert.equal(await verify(code), 200)
    await page.locator('.signup-result ol').waitFor()
    await shot('success')
    const rows = await read()
    assert.equal(rows.length, 1)
    const row = rows[0]
    assert.equal(row.display_name, 'Laras Uji')
    assert.equal(row.street, street)
    assert.equal(row.is_main, true)
    assert.equal(row.code, area)
    const [algorithm,N,r,p,salt,hash] = row.password_hash.split('$')
    assert.equal(algorithm, 'scrypt')
    const expected = scryptSync(password, Buffer.from(salt,'base64'), 32, { N:+N, r:+r, p:+p, maxmem:64*1024*1024 })
    assert.ok(expected.toString('base64') === hash)
    await page.getByText('Buka Akun Saya').click()
    await page.getByText('Halo, Laras Uji!').waitFor()
    await page.reload()
    await page.getByText(street, { exact: false }).waitFor()
    await shot('account')
    console.log(width, 'register 202, invalid 401 (0 users), verified 200, hash verified, main address', area, 'session reload OK')
    await page.getByRole('button', { name: 'Keluar', exact: true }).click()
    await page.locator('#identifier').waitFor()
    await page.getByRole('link', { name: 'Daftar', exact: true }).click()
    const national = '0' + phone.slice(3)
    for (const [id,value] of Object.entries({ name:'Nama Berbeda', phone:national, address:'Alamat Berbeda', password:randomUUID() })) {
      await page.locator('#'+id).fill(value)
    }
    await page.check('#consent')
    const duplicate = response('register')
    await send()
    const { challengeId: second } = await (await duplicate).json()
    ids.push(second)
    const secondCode = localCode(fixture.bindings.LOCAL_OTP_KEY, second)
    assert.equal(await verify(secondCode === '000000' ? '111111' : '000000'), 401)
    await page.getByText(/Kode salah/).waitFor()
    assert.equal(await verify(secondCode), 409)
    await page.getByText('Nomor sudah terdaftar').waitFor()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
    assert.ok(JSON.stringify(await read()) === JSON.stringify(rows), 'Existing record changed')
    assert.equal((await page.request.get(server.origin + '/api/auth/me')).status(), 401)
    await shot('existing')
    await page.getByRole('link', { name: 'Masuk dengan OTP baru' }).click()
    await page.fill('#identifier', national)
    const login = response('login')
    await page.getByRole('button', { name: 'Minta kode OTP' }).click()
    const { challengeId: third } = await (await login).json()
    ids.push(third)
    await page.fill('#otp', localCode(fixture.bindings.LOCAL_OTP_KEY, third))
    await page.getByRole('button', { name: 'Verifikasi', exact: true }).click()
    await page.getByText('Halo, Laras Uji!').waitFor()
    await page.getByText(street, { exact: false }).waitFor()
    await shot('relogin')
    console.log(width, 'duplicate wrong 401, valid 409, original data unchanged, no session until fresh login OTP, original profile restored')
    await page.close()
  }
} finally {
  await browser?.close()
  await server?.stop()
  await fixture.cleanup()
}
