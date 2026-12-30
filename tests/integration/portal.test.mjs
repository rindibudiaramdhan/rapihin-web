import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

test('Legacy sessions and query parameters cannot bypass API login', async t => {
  const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
  t.after(() => server.close())
  await server.listen()
  const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || (existsSync(edge) ? edge : undefined) })
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  t.diagnostic(browser.version())
  const dir = process.env.QA_DIR || 'test-results/portal'
  mkdirSync(dir, { recursive: true })
  await page.addInitScript(() => sessionStorage.setItem('rapih.in.login-demo', 'admin'))
  let status = 401
  await page.route('**/api/auth/me', route => route.fulfill({ status }))
  for (const role of ['customer', 'mitra', 'hr', 'admin']) {
    await page.goto(server.resolvedUrls.local[0] + role + '?demo=kosong')
    await page.locator('.local-auth form').waitFor({ timeout: 10000 })
    assert.equal(new URL(page.url()).pathname, '/' + role + '/login')
    assert.doesNotMatch(await page.locator('body').innerText(), /demo|simulasi/i)
    await page.screenshot({ path: dir + '/' + role + '.png' })
  }
  status = 503
  await page.reload()
  await page.getByText('Sesi belum dapat diperiksa').waitFor({ timeout: 5000 })
  assert.equal(await page.locator('form').count(), 0)
  await page.screenshot({ path: dir + '/offline.png' })
})

test('Local API rejects synthetic transactions even after role checks', async t => {
  const vite = await createServer({ server: { middlewareMode: true } })
  t.after(() => vite.close())
  const guard = () => async (_, next) => next()
  const env = { APP_ENV: 'local', LOCAL_PAYMENT_KEY: 'a'.repeat(64) }
  for (const [module, factory, paths] of [
    ['payments', 'paymentRoutes', ['/issue', '/simulate', '/webhook']],
    ['wallet', 'walletRoutes', ['/release', '/withdraw', '/simulate']],
    ['quality', 'qualityRoutes', ['/refund']],
  ]) {
    const routes = await vite.ssrLoadModule('/server/auth/' + module + '.ts')
    const app = routes[factory](guard)
    for (const path of paths) {
      const response = await app.request(path, { method: 'POST' }, env)
      assert.equal(response.status, 404, module + path)
    }
  }
})
