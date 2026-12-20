import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const dir = process.env.QA_DIR || join('test-results', 'policy-' + Date.now())
mkdirSync(dir, { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 5186 } })
let browser
try {
  await server.listen()
  browser = await chromium.launch(process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'msedge' })
  const page = await browser.newPage({ baseURL: server.resolvedUrls.local[0], viewport: { width: 1280, height: 900 } })
  page.setDefaultTimeout(6000)
  const report = { time: new Date(), browser: browser.version(), node: process.version, results: [] }
  const doc = '/customer/syarat-kebijakan'
  const button = name => page.getByRole('button', { name, exact: true })
  const link = name => page.getByRole('link', { name, exact: true })
  const count = async n => {
    await page.locator('article').first().waitFor()
    assert.equal(await page.locator('article').count(), n)
    assert.equal(await page.locator('#contents button').count(), n)
  }
  async function capture(id, fullPage = false) {
    await page.evaluate(() => document.fonts.ready)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    const file = id + '.png'
    await page.screenshot({ path: join(dir, file), fullPage })
    assert.equal(overflow, 0)
    report.results.push({ id, file, overflow, url: new URL(page.url()).pathname, articles: await page.locator('article').count() })
    writeFileSync(join(dir, 'policy.json'), JSON.stringify(report, null, 2))
    console.log(id, 'OK')
  }
  await page.goto(doc)
  await count(5)
  await page.reload()
  await count(5)
  assert.deepEqual(await page.locator('.columns > *').evaluateAll(els => els.map(e => e.offsetWidth)), [384, 800])
  await capture('B2', true)
  await page.getByRole('group').getByText('Syarat & Ketentuan').click()
  await count(4)
  await page.locator('#contents button').last().click()
  assert.equal(await page.evaluate(() => document.activeElement.id), 'bagian-4')
  await capture('B3')
  await button('Kebijakan Privasi').click()
  await count(1)
  await capture('B4', true)
  await button('Semua Dokumen').click()
  await count(5)
  await button('Bantuan').click()
  assert.match(await page.locator('#support:focus').innerText(), /07.00–21.00 WIB.*belum tersedia/)
  assert.equal(await page.locator('a[href*="wa.me"]').count(), 0)
  await capture('B5')
  await page.locator('footer').getByText('Syarat & Ketentuan').click()
  await count(4)
  assert.equal(await page.evaluate(() => document.activeElement.id), 'bagian-1')
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 })
    await page.reload()
    await count(5)
    const toggle = button('Daftar Isi')
    await toggle.click()
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
    await capture('B6-' + width, true)
    await page.locator('#contents button').last().click()
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'bagian-5')
  }
  await link('Kembali ke login').click()
  await page.locator('#phone').waitFor()
  await page.waitForFunction(() => scrollY === 0)
  await button('Email').click()
  await link('Syarat & Kebijakan').click()
  await link('Kembali ke login').click()
  await page.locator('#email').waitFor()
  await button('Daftar Sekarang').click()
  await link('Syarat & Kebijakan').click()
  await link('Registrasi').click()
  await page.getByRole('heading', { name: 'Daftar sebagai Customer' }).waitFor()
  await capture('B7')
  await page.goto('/customer')
  await page.waitForURL('**/customer/login')
  await capture('B8-guest')
  await button('Bantuan masuk').click()
  await button('Gunakan akun demo').click()
  await button('Masuk').click()
  await page.waitForURL('**/customer')
  await page.goto(doc)
  await count(5)
  await capture('B8-session')
  await page.locator('footer').getByText('Beranda').click()
  await page.waitForURL('**/customer')
  console.log('B8 return OK')
} finally {
  await browser?.close()
  await server.close()
}
