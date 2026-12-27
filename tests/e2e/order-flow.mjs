import { finishIroning } from './finish-ironing.mjs'
import assert from 'node:assert/strict'

async function login(page, role) {
  if (page.url() === 'about:blank' || !page.url().includes('/' + role + '/login')) {
    await page.goto('/' + role + '/login')
  }
  if (role === 'customer') await page.getByRole('button', { name: 'Bantuan masuk' }).click()
  if (role === 'mitra') await page.getByText('Hubungi Customer Support', {exact:true}).click()
  await page.getByText('Gunakan akun demo', { exact: true }).click()
  await page.click('.login-form .primary')
  await page.waitForSelector(role === 'mitra' ? '.board' : '#pesanan-aktif')
}

const click = (root, name) => root.getByRole('button', { name, exact: true }).click()
const modal = page => page.locator('dialog[open]')
const rupiah = async locator => Number((await locator.innerText()).replace(/\D/g, ''))

async function evidence(snap, suffix, page) {
  const dialog = modal(page)
  await dialog.waitFor()
  assert(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth && el.offsetWidth <= innerWidth))
  await snap(suffix, dialog)
}

export async function flow({ page, snap, signedIn = false }, retry, buyer = null, id = 'RPH-1047') {
  const created = Boolean(buyer)
  if (!created && !signedIn) await login(page, 'mitra')
  const card = page.locator('#task-' + id)
  const income = page.locator('.income strong').first()
  const kg = page.locator('.bars div:last-child strong')
  const start = await rupiah(income)
  const balance = page.locator('.income strong').last()
  const previousBalance = await rupiah(balance)
  const net = retry ? 12320 : 24640
  const initialKg = Number(await kg.innerText())
  const partner = modal(page)
  await click(card, 'Terima Pesanan')
  await click(card, 'Mulai penjemputan')
  await click(card, 'Detail')
  await click(page, 'Tiba di Lokasi & Timbang Pakaian')
  await partner.locator('input').fill('4')
  assert.equal(await rupiah(partner.locator('.difference strong')), 7000)
  await evidence(snap, '-timbang', page)
  await click(partner, 'Simpan berat')
  await card.getByText('Menunggu persetujuan harga').waitFor()
  assert(await card.getByText('Mulai setrika').isDisabled())
  if (!created) {
    await click(card, 'Detail')
    const [popup] = await Promise.all([page.waitForEvent('popup'), partner.locator('a').click()])
    buyer = popup
    buyer.setDefaultTimeout(6000)
    await login(buyer, 'customer')
    await page.keyboard.press('Escape')
  }
  const toggle = buyer.locator('.history-toggle[aria-expanded=false]')
  if (await toggle.count()) await toggle.click()
  const order = buyer.locator('.active-order').filter({ hasText: id })
  const customer = modal(buyer)
  await click(order, 'Tinjau harga')
  assert.equal(await rupiah(customer.locator('.price-review strong').first()), 38000)
  if (retry) {
    await click(customer, 'Minta tinjau ulang')
    await click(card, 'Perbarui berat aktual')
    await partner.locator('input').fill('2')
    await evidence(snap, '-timbang-ulang', page)
    await click(partner, 'Simpan berat')
    await click(order, 'Tinjau harga')
    assert.match(await customer.innerText(), /Penurunan harga/)
    assert.equal(await rupiah(customer.locator('.difference strong')), 7000)
  }
  await evidence(snap, '-persetujuan', buyer)
  await click(customer, 'Setujui harga')
  await card.getByText('Menunggu pembayaran').waitFor()
  await click(order, 'Bayar sekarang')
  if (retry) {
    await click(buyer, 'Simulasikan pembayaran gagal')
    await buyer.getByRole('alert').waitFor()
    assert(await card.getByText('Mulai setrika').isDisabled())
    assert.equal(await rupiah(income), start)
    await snap('-gagal', buyer.locator('.failed'))
    await click(buyer,'Ganti Metode dan Ulangi')
    await buyer.locator('dialog[open] a').first().click()
  }
  await click(buyer, 'Konfirmasi Pembayaran')
  await buyer.locator('.success .back-orders').click()
  await buyer.waitForSelector('#pesanan-aktif')
  if(await toggle.count())await toggle.click()
  await buyer.waitForSelector('#pesanan-aktif')
  await card.getByText('Pembayaran diterima').waitFor()
  await click(card, 'Mulai setrika')
  await finishIroning(page, card)
  const weight = retry ? 2 : 4
  assert.equal(Number(await kg.innerText()), initialKg + weight)
  await click(card, 'Mulai antar balik')
  await click(card, 'Catat serah terima')
  await partner.locator('textarea').fill('   ')
  assert(await partner.getByText('Selesaikan tugas').isDisabled())
  await partner.locator('textarea').fill('Diterima oleh Ratna Contoh')
  assert.equal(await rupiah(income), start)
  assert.equal(await rupiah(balance), previousBalance)
  assert.equal(await rupiah(partner.locator('.net dd')), net)
  await evidence(snap, '-antar', page)
  await click(partner, 'Selesaikan tugas')
  await click(card, 'Detail Pesanan')
  assert.equal(await rupiah(income), start + net)
  assert.equal(await rupiah(balance), previousBalance + net)
  assert.equal(await rupiah(card.locator('.chip')), net)
  assert.equal(await rupiah(partner.locator('.net dd')), net)
  assert.equal(await card.count(), 1)
  await click(buyer, 'Lihat detail ' + id)
  assert.equal(await rupiah(customer.locator('.price-review strong').first()), retry ? 24000 : 38000)
  for (const d of [partner, customer]) {
    assert.match(await d.innerText(), /Diterima oleh Ratna Contoh/)
    await d.locator('.activity summary').click()
    await d.locator('.activity li:last-child').scrollIntoViewIfNeeded()
  }
  const events = await partner.locator('.activity li').allInnerTexts()
  assert.deepEqual(events, await customer.locator('.activity li').allInnerTexts())
  assert.equal(events.length, (retry ? 11 : 9) + Number(created))
  await evidence(snap, '-riwayat', page)
  await evidence(snap, '-pelanggan', buyer)
  return events.length + ' status sama, +' + weight + ' kg saat setrika selesai dan +Rp' + net.toLocaleString('id-ID') + ' setelah serah terima.'
}

export async function orderFlowTests(scenario) {
  await scenario('AL-01', 1280, 800, data => flow(data, false))
  await scenario('AL-02', 320, 568, data => flow(data, true))
  await scenario('AL-03', 390, 844, async ({ page, context, snap }) => {
    const other = await context.newPage()
    for (const tab of [page, other]) {
      await login(tab, 'mitra')
      await click(tab.locator('#task-RPH-1041'), 'Catat berat aktual')
    }
    const dialog = modal(page)
    const input = dialog.locator('input')
    const save = dialog.getByText('Simpan berat')
    for (const value of ['', '0', '0.4', '31', '1.23']) {
      await input.fill(value)
      assert(await save.isDisabled())
    }
    await evidence(snap, '-invalid', page)
    for (const [weight, total] of [['0.5', 17000], ['3', 31000], ['30', 220000]]) {
      await input.fill(weight)
      assert(await save.isEnabled())
      assert.equal(await rupiah(dialog.locator('.price-review strong').first()), total)
    }
    await click(modal(other), 'Simpan berat')
    await dialog.getByRole('alert').waitFor()
    assert.equal(await save.count(), 0)
    await evidence(snap, '-berubah', page)
    return 'Lima nilai ditolak, tiga diterima. Rp17.000 minimum. Formulir lama terkunci.'
  })
}
