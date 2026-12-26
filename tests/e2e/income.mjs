import assert from 'node:assert/strict'

const amounts = async rows => (await rows.allInnerTexts()).map(s => Number(s.replace(/\D/g, '')))

export async function incomeTests(scenario, sizes) {
  for (const [width, height] of sizes) {
    await scenario('FIN-10-' + width, width, height, async ({ page, snap }) => {
      await page.goto('/mitra/login')
      await page.getByText('Hubungi Customer Support', {exact:true}).click()
      await page.getByText('Gunakan akun demo', { exact: true }).click()
      await page.click('.login-form .primary')
      const income = page.locator('.income')
      const dialog = page.locator('dialog[open]')
      const checkTotals = async () => {
        await income.waitFor()
        await page.evaluate(() => document.fonts.ready)
        assert.deepEqual(await amounts(income.locator('strong')), [24640, 60720])
        assert.deepEqual(await amounts(page.locator('.history .chip')), [24640, 17600, 18480])
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      }
      await checkTotals()
      await snap('-saldo', income)
      await page.locator('#task-RPH-1047 .grey').click()
      assert.match(await dialog.innerText(), /Estimasi bersih Mitra\s+Rp\s*18\.480/)
      if (width === 390) await snap('-estimasi', dialog)
      await page.keyboard.press('Escape')
      for (const [id, values] of [
        ['1042', [28000, 10000, 38000, 3360, 24640]],
        ['1035', [20000, 10000, 30000, 2400, 17600]],
      ]) {
        await page.locator('#task-RPH-' + id + ' button').click()
        const detail = dialog.locator('.income-detail')
        await detail.waitFor()
        assert.deepEqual(await amounts(detail.locator('dd')), values)
        assert.match(await detail.innerText(), /Komisi platform \(12%\)/)
        assert(await detail.locator('.net').evaluate(row =>
          row.querySelector('dt').offsetTop === row.querySelector('dd').offsetTop))
        assert(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth && el.offsetWidth <= innerWidth))
        if (id === '1042' || width === 1280) {
          await detail.scrollIntoViewIfNeeded()
          await snap('-' + id, dialog)
        }
        await page.keyboard.press('Escape')
      }
      await page.reload()
      await checkTotals()
      return 'Rp18.480 estimasi, Rp24.640 hari ini, saldo Rp60.720 tetap setelah muat ulang. Dua rincian cocok, tanpa luapan.'
    })
  }
}
