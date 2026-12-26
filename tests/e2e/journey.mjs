import assert from 'node:assert/strict'
import { flow } from './order-flow.mjs'

const amount = async locator => Number((await locator.innerText()).replace(/\D/g, ''))

async function roleTab(context, role) {
  const tab = await context.newPage()
  if (role === 'hr') await tab.setViewportSize({ width: 1280, height: 800 })
  await tab.goto('/' + role + '/login')
  if (role === 'customer') await tab.getByRole('button', { name: 'Bantuan masuk' }).click()
  if (role === 'mitra') await tab.getByText('Hubungi Customer Support', {exact:true}).click()
  await tab.getByText('Gunakan akun demo', { exact: true }).click()
  await tab.click('.login-form .primary')
  return tab
}

async function activate({ page, context, additional, send, snap }, { name, email, password }, revise) {
  await additional(false)
  await page.getByText('Baca Syarat', { exact: false }).click()
  await page.click('.terms .finish button')
  await page.waitForSelector('#accepted')
  assert(!await page.isChecked('#accepted'))
  await page.check('#accepted')
  await send()
  await snap('-daftar', page.locator('.stages'))
  await page.click('.result-actions a')
  await page.fill('#email', email)
  await page.fill('#password', password)
  await page.click('.login-form .primary')
  await page.getByText('Menunggu verifikasi HR').waitFor()
  assert.equal(await page.locator('.board').count(), 0)
  await snap('-menunggu')
  const hr = await roleTab(context, 'hr')
  const row = hr.locator('tbody tr').filter({ hasText: name })
  await row.getByRole('button').click()
  if (revise) {
    await hr.fill('textarea', 'Lengkapi pengalaman menyetrika')
    await hr.getByText('Minta revisi').click()
    await page.fill('.partner-form textarea', 'Dua tahun di laundry contoh')
    await snap('-revisi')
    await page.getByText('Kirim revisi').click()
    await row.getByText('Menunggu verifikasi').waitFor()
    await row.getByRole('button').click()
    assert.match(await hr.innerText('.ops-detail'), /Dua tahun di laundry contoh/)
  }
  await hr.getByText('Setujui untuk training').click()
  await page.waitForSelector('.training-item')
  assert(await page.isDisabled('.partner-form button'))
  for (const box of await page.locator('.training-item input').all()) await box.check()
  await snap('-pelatihan')
  await page.getByText('Selesaikan training').click()
  await page.getByText('Buka dashboard demo Mitra').click()
  await page.locator('.hello h1').filter({ hasText: name }).waitFor()
  await row.getByText('Aktif').waitFor()
  assert.equal(await row.count(), 1)
  await snap('-hr', row)
  await snap('-aktif', page.locator('.hello'))
}

async function journey(data, credentials, retry) {
  const { context, page, snap } = data
  await activate(data, credentials, retry)
  const initial = await amount(page.locator('.income strong').last())
  assert.equal(initial, 60720)
  const buyer = await roleTab(context, 'customer')
  await buyer.click('.order-cta')
  const form = buyer.locator('.create-order')
  await form.locator('#amount').fill('3')
  await form.getByText('Ambil foto demo').click()
  await form.getByText('Gunakan foto').click()
  assert.equal(await amount(form.locator('.customer-quote strong').last()), 31000)
  await snap('-pesan', form)
  await form.locator('button.main').click()
  const notice = await buyer.innerText('.customer-notice')
  const id = notice.match(/RPH-\d+/)?.[0]
  assert.equal(id, 'RPH-1049')
  const offer = page.locator('#task-' + id)
  await offer.waitFor()
  assert.doesNotMatch(await offer.innerText(), /Jl. Contoh/)
  await snap('-tawaran', offer)
  const progress = await flow(data, retry, buyer, id)
  await page.keyboard.press('Escape')
  await page.click('.income button')
  const net = retry ? 12320 : 24640
  const expected = initial + net
  const included = page.locator('.orders .order').filter({ hasText: id })
  await included.waitFor()
  assert.equal(await amount(included.locator('strong').last()), net)
  const balance = page.locator('.amount')
  assert.equal(await amount(balance), expected)
  await snap('-saldo')
  const result = text => page.locator('.result strong').filter({ hasText: text }).waitFor({ timeout: 15000 })
  await page.getByText(retry ? 'Simulasikan gagal' : 'Simulasikan berhasil', { exact: true }).click()
  await result('Diproses')
  assert.equal(await amount(balance), 0)
  if (retry) {
    await result('Gagal')
    assert.equal(await amount(balance), expected)
    await snap('-pulih', page.locator('.simulation'))
    await page.getByRole('button', { name: /Coba ulang/ }).click()
  }
  await result('Berhasil')
  await page.reload()
  await result('Berhasil')
  assert.equal(await amount(balance), 0)
  assert.equal(await included.count(), 0)
  const transfers = page.locator('[data-transfer^="SIM-"]')
  assert.equal(await transfers.count(), retry ? 2 : 1)
  const success = transfers.filter({ hasText: 'Berhasil' })
  assert.equal(await success.count(), 1)
  await success.locator('summary').click()
  const receipt = await success.innerText()
  assert.equal(receipt.split(id).length - 1, 1)
  assert.equal(await amount(success.locator('dd').last()), expected)
  await snap('-transfer', page.locator('.transfers'))
  await page.click('.payout-page .back')
  await page.locator('.hello h1').filter({ hasText: credentials.name }).waitFor()
  assert.equal(await amount(page.locator('.income strong').last()), 0)
  assert.equal(await amount(page.locator('.income strong').first()), 24640 + net)
  await snap('-akhir', page.locator('.income'))
  return 'Satu profil aktif, ' + id + '. ' + progress + ' Satu transfer Rp' + expected.toLocaleString('id-ID') + ', saldo akhir Rp0.'
}

export async function journeyTests(scenario, credentials) {
  await scenario('E2E-01', 1280, 800, data => journey(data, credentials, false))
  await scenario('E2E-02', 375, 667, data => journey(data, credentials, true))
}
