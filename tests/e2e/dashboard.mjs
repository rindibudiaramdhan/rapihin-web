import { finishIroning } from './finish-ironing.mjs'
import assert from 'node:assert/strict'

async function login(page) {
  await page.goto('/mitra/login')
  await page.getByText('Hubungi Customer Support', {exact:true}).click()
  await page.getByText('Gunakan akun demo', { exact: true }).click()
  await page.click('.login-form .primary')
  await page.waitForSelector('.board')
  await page.evaluate(() => document.fonts.ready)
}

export async function dashboardTests(scenario, sizes) {
  for (const [w,h] of sizes) {
    await scenario('SAL-UI-' + w, w, h, async ({ page, snap }) => {
      await login(page)
      const button = page.getByRole('button', { name: 'Rincian Pencairan' })
      const balance = await page.innerText('.income .row:last-child strong')
      await button.click()
      const view = page.locator('.payout-page')
      await view.waitFor()
      await snap()
      assert.equal(await view.locator('.amount').innerText(), balance)
      assert.match(await view.locator('.balance').innerText(), /•••• 4821/)
      assert.deepEqual((await view.locator('.calculation dd').allInnerTexts()).map(s => Number(s.replace(/\D/g,''))), [69000,8280,0,60720])
      assert.equal(await view.locator('.order').count(), 3)
      assert.equal(await view.locator('details').count(), 3)
      assert.equal(await view.locator('.layout').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length), w >= 1024 ? 2 : 1)
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await view.locator('.order').filter({ hasText: 'RPH-1042' }).click()
      await page.waitForSelector('dialog[open] .income-detail')
      assert.match(await page.innerText('dialog[open] .net dd'), /24\.640/)
      await page.keyboard.press('Escape')
      await view.locator('.filters').getByText('Berhasil').click()
      assert.equal(await view.locator('details').count(), 2)
      await view.locator('.filters').getByText('Gagal').click()
      assert.equal(await view.locator('details').count(), 1)
      await view.locator('summary').press('Enter')
      await view.locator('.receipt').waitFor()
      assert.match(await view.locator('.receipt dd').last().innerText(), /Rp\s*0$/)
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      if ([320,1280].includes(w)) await snap('-gagal', view.locator('.transfers'))
      await view.locator('.back').click()
      await button.waitFor()
      assert.equal(await page.innerText('.income .row:last-child strong'), balance)
      assert(await button.evaluate(el => document.activeElement === el))
      return '3 pesanan, Rp8.280 komisi, Rp60.720 tetap, 2 berhasil dan 1 gagal, tidak meluap.'
    })
    await scenario('DM-' + w, w, h, async ({ page, snap }) => {
      await login(page)
      await snap()
      const m = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        widths: getComputedStyle(document.querySelector('.partner-grid')).gridTemplateColumns,
        height: Math.min(...[...document.querySelectorAll('.board button')].filter(b => b.offsetHeight).map(b => b.offsetHeight)),
        days: document.querySelectorAll('.bars i').length,
      }))
      assert.equal(m.overflow, 0)
      assert.equal(m.widths.split(' ').length, w >= 1024 ? 2 : 1)
      if (w === 1280) assert.equal(m.widths, '699px 493px')
      assert(m.height >= 44)
      assert.equal(m.days, 7)
      return 'Kolom ' + m.widths + ', luapan 0 px, 7 hari, tinggi tombol minimum ' + m.height + ' px.'
    })
  }
  await scenario('DM-01', 375, 667, async ({ page, snap }) => {
    await login(page)
    const toggle = page.getByRole('switch')
    await toggle.click()
    assert.equal(await page.locator('.offers article').count(), 0)
    assert.equal(await page.locator('.working article').count(), 3)
    await snap('-jeda', page.locator('.offers'))
    await toggle.click()
    await page.locator('.offers .grey').last().click()
    const dialog = page.locator('dialog[open]')
    assert.doesNotMatch(await dialog.innerText(), /Jl\. Melati/)
    await snap('-area', dialog)
    await dialog.getByText('Tolak').click()
    assert.equal(await page.locator('.offers article').count(), 2)
    const card = page.locator('article[aria-label="RPH-1047"]')
    await card.getByText('Terima Pesanan').click()
    await card.getByText('Detail', { exact: true }).click()
    assert.match(await dialog.innerText(), /Jl\. Melati/)
    assert.equal(await dialog.locator('.order-progress li').count(), 4)
    await snap('-alamat', dialog)
    assert.equal(await card.count(), 1)
    return 'Jeda mempertahankan tugas, 3 → 2 → 1 tawaran. Alamat terbuka setelah diterima.'
  })
  await scenario('DM-02', 1280, 800, async ({ context, page, snap }) => {
    await login(page)
    const income = page.locator('.income strong').first()
    const kg = page.locator('.bars div:last-child strong')
    const before = await income.innerText()
    const startKg = await kg.innerText()
    await page.click('.working .more')
    const card = page.locator('article[aria-label="RPH-1041"]')
    await card.getByText('Catat berat aktual').click()
    await page.fill('dialog[open] input', '4')
    await page.getByText('Simpan berat').click()
    const other = await context.newPage()
    await other.goto('/customer/login')
    for (const status of ['payment', 'paid']) {
      await other.evaluate(status => {
        const key = 'rapih.in.customer.orders'
        const orders = JSON.parse(localStorage.getItem(key))
        orders.find(o => o.id === 'RPH-1041').status = status
        localStorage.setItem(key, JSON.stringify(orders))
      }, status)
      await card.getByText(status === 'payment' ? 'Menunggu pembayaran' : 'Pembayaran diterima').waitFor()
      assert.equal(await card.getByText('Mulai setrika').isDisabled(), status === 'payment')
      await snap('-' + status, card)
    }
    await card.getByText('Mulai setrika').click()
    await finishIroning(page, card)
    await card.getByText('Mulai antar balik').click()
    await card.getByText('Catat serah terima').click()
    assert.equal(Number(await kg.innerText()), Number(startKg) + 4)
    assert.equal(await income.innerText(), before)
    await page.fill('dialog[open] textarea', 'Diterima pelanggan contoh')
    await page.getByText('Selesaikan tugas').click()
    await page.waitForSelector('.history article[aria-label="RPH-1041"]')
    assert.equal(await card.count(), 1)
    assert.notEqual(await income.innerText(), before)
    await snap('-selesai')
    return 'Pembayaran mengaktifkan tindakan. Grafik +4 kg, pendapatan ' + before + ' → ' + await income.innerText()
  })
  await scenario('SAL-03', 390, 844, async ({ page, snap }) => {
    await login(page)
    const button = page.locator('.income button')
    await button.click()
    await page.waitForSelector('.payout-page')
    await page.reload()
    await page.waitForSelector('.payout-page')
    assert.match(await page.innerText('.amount'), /60\.720/)
    await page.click('.payout-page .back')
    await button.click()
    await page.waitForSelector('.payout-page')
    await page.goBack()
    await button.waitFor()
    await page.evaluate(() => localStorage.setItem('rapih.in.customer.orders', '[]'))
    await page.reload()
    await button.click()
    await page.waitForSelector('.orders .empty')
    assert.match(await page.innerText('.amount'), /Rp\s*0$/)
    await snap('-kosong')
    return 'Saldo Rp60.720 setelah muat ulang, kembali lewat dua jalur, tanpa pesanan saldo Rp0.'
  })
  await scenario('SAL-04', 375, 667, async ({ page, context, snap }) => {
    await login(page)
    await snap('-awal', page.locator('.income'))
    await page.click('.income button')
    await page.waitForSelector('.amount')
    assert.match(await page.innerText('.amount'), /60\.720/)
    const other = await context.newPage()
    await login(other)
    await other.click('.working .more')
    await other.locator('#task-RPH-1040').getByText('Catat serah terima').click()
    await other.fill('dialog[open] textarea', 'Dian Contoh')
    await other.getByText('Selesaikan tugas').click()
    await page.locator('.order').filter({ hasText: 'RPH-1040' }).waitFor()
    for (const reload of [false, true]) {
      if (reload) await page.reload()
      await page.waitForSelector('.amount')
      assert.match(await page.innerText('.amount'), /97\.680/)
      assert.equal(await page.locator('.order').count(), 4)
      assert.equal(await page.locator('.order').filter({ hasText: 'RPH-1040' }).count(), 1)
    }
    await snap('-akhir')
    return '4 pesanan, saldo Rp60.720 → Rp97.680. RPH-1040 tercatat sekali setelah muat ulang.'
  })
  await scenario('DM-03', 390, 844, async ({ page, snap }) => {
    await login(page)
    const saldo = await page.innerText('.income')
    for (const selector of ['.bell', '.help button', '.avatar']) {
      await page.click(selector)
      await snap('-' + selector.split(' ')[0].slice(1), page.locator('dialog[open]'))
      if (selector === '.avatar') break
      await page.keyboard.press('Escape')
    }
    assert.equal(await page.innerText('.income'), saldo)
    await page.getByText('Keluar', { exact: true }).click()
    await page.waitForSelector('.login-form')
    return 'Tiga dialog tampil, saldo tetap, keluar ke login.'
  })
  await scenario('DM-04', 320, 568, async ({ page, snap }) => {
    await login(page)
    await page.evaluate(() => {
      const offers = Array.from({ length: 4 }, (_, i) => ({
        id: 'RPH-' + (1047 - i), customer: 'NamaPanjang'.repeat(5), status: 'requested',
        day: '2026-12-14', slot: '09.00–12.00', serviceId: 'daily', weight: 3, estimate: 31000,
      }))
      localStorage.setItem('rapih.in.customer.orders', JSON.stringify(offers))
    })
    await page.reload()
    await page.click('.offers .more')
    assert.equal(await page.locator('.offers article').count(), 4)
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await snap('-panjang')
    await page.getByRole('switch').click()
    assert.equal(await page.locator('.board .empty').count(), 3)
    await snap('-kosong')
    return 'Empat tawaran tanpa luapan, tiga panel kosong setelah jeda.'
  })
}
