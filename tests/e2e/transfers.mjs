import assert from 'node:assert/strict'

async function login(page, open = true) {
  await page.goto('/mitra/login')
  await page.getByText('Hubungi Customer Support', {exact:true}).click()
  await page.getByText('Gunakan akun demo', { exact: true }).click()
  await page.click('.login-form .primary')
  await page.waitForSelector('.income')
  if (open) {
    await page.click('.income button')
    await page.waitForSelector('.simulation')
  }
}
const items = page => page.locator('[data-transfer^="SIM-"]')
const status = (page, text) => page.locator('.result strong').filter({ hasText: text }).waitFor({ timeout: 12000 })
const balance = async (page, expected) => {
  assert.equal(Number((await page.innerText('.amount')).replace(/\D/g, '')), expected)
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
}

export async function transferTests(scenario) {
  await scenario('PC-03', 1280, 800, async ({ page, snap }) => {
    await login(page)
    await page.getByText('Simulasikan berhasil').click()
    await status(page, 'Diproses')
    await balance(page, 0)
    await page.locator('.filters').getByText('Diproses').click()
    assert.equal(await page.locator('details').count(), 1)
    await snap('-proses')
    await page.reload()
    await status(page, 'Berhasil')
    await balance(page, 0)
    assert.equal(await items(page).count(), 1)
    assert(await page.getByText('Simulasikan berhasil').isDisabled())
    await items(page).locator('summary').click()
    assert.match(await items(page).innerText(), /RPH-1042/)
    assert.match(await items(page).locator('dd').last().innerText(), /60\.720/)
    await snap('-berhasil')
    await page.click('.payout-page .back')
    assert.match(await page.innerText('.income .row:first-child strong'), /24\.640/)
    assert.match(await page.locator('.income .row').filter({ hasText: 'Saldo simulasi' }).locator('strong').innerText(), /Rp\s*0$/)
    await snap('-dashboard', page.locator('.income'))
    return 'Rp60.720 berhasil sekali sesudah muat ulang. Saldo nol, pendapatan hari ini Rp24.640.'
  })
  await scenario('PC-04', 320, 568, async ({ page, context, snap }) => {
    await login(page)
    await page.getByText('Simulasikan gagal').click()
    await status(page, 'Diproses')
    await balance(page, 0)
    await status(page, 'Gagal')
    await balance(page, 60720)
    await items(page).locator('summary').click()
    assert.match(await items(page).locator('dd').last().innerText(), /Rp\s*0$/)
    await snap('-gagal')
    const other = await context.newPage()
    await login(other, false)
    await other.click('.working .more')
    await other.locator('#task-RPH-1040').getByText('Catat serah terima').click()
    await other.fill('dialog[open] textarea', 'Dian Contoh')
    await other.getByText('Selesaikan tugas').click()
    await page.locator('.order').filter({ hasText: 'RPH-1040' }).waitFor()
    await balance(page, 97680)
    await page.getByRole('button', { name: /Coba ulang/ }).click()
    await status(page, 'Diproses')
    await balance(page, 36960)
    await status(page, 'Berhasil')
    await balance(page, 36960)
    assert.equal(await items(page).count(), 2)
    await items(page).first().locator('summary').click()
    assert.doesNotMatch(await items(page).first().innerText(), /RPH-1040/)
    assert.match(await items(page).first().innerText(), /Percobaan ulang/)
    await snap('-ulang')
    return 'Rp60.720 pulih, Rp97.680 setelah pesanan baru. Ulang hanya Rp60.720, tersisa Rp36.960.'
  })
  await scenario('PC-05', 390, 844, async ({ page, context, snap }) => {
    const tabs = [page, await context.newPage()]
    await Promise.all(tabs.map(tab => login(tab)))
    await Promise.all(tabs.map(tab => tab.evaluate(() =>
      document.querySelector('.controls button')?.click())))
    await Promise.all(tabs.map(tab => status(tab, 'Berhasil')))
    await page.reload()
    const ids = []
    for (const tab of tabs) {
      await status(tab, 'Berhasil')
      assert.equal(await items(tab).count(), 1)
      ids.push(await items(tab).getAttribute('data-transfer'))
      await balance(tab, 0)
      await snap('-tab-' + ids.length, tab.locator('.transfers'))
    }
    assert.equal(ids[0], ids[1])
    return 'Dua tab menampilkan satu ID ' + ids[0] + ', saldo Rp0.'
  })
  await scenario('PC-06', 768, 1024, async ({ page, snap }) => {
    await login(page)
    await status(page, 'Berhasil')
    await page.reload()
    await status(page, 'Berhasil')
    assert.equal(await items(page).count(), 1)
    await items(page).locator('summary').click()
    assert.match(await items(page).innerText(), /Jadwal otomatis/)
    assert.match(await page.innerText('.balance'), /25 Desember 2026/)
    await balance(page, 0)
    await snap()
    return 'Jumat 18 Desember otomatis satu transaksi. Jadwal berikutnya 25 Desember.'
  })
  await scenario('PC-07', 375, 667, async ({ page, snap }) => {
    await login(page)
    await page.evaluate(() => {
      const set = Storage.prototype.setItem
      Storage.prototype.setItem = function (key, value) {
        if (key.includes('mitra.payouts')) throw new DOMException('Blocked', 'QuotaExceededError')
        return set.call(this, key, value)
      }
    })
    await page.getByText('Simulasikan berhasil').click()
    await page.getByText(/Pencairan demo dijeda/).waitFor()
    await balance(page, 60720)
    assert.equal(await items(page).count(), 0)
    assert(await page.getByText('Simulasikan berhasil').isDisabled())
    await snap()
    return 'Penyimpanan gagal, peringatan tampil dan simulasi dijeda. Saldo utuh Rp60.720.'
  })
}
