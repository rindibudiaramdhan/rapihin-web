import test from 'node:test'
import { validateWorker as validate } from '../../scripts/staging-target.mjs'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import { unstable_dev } from 'wrangler'
import { chromium } from 'playwright-core'
import { resolve } from 'node:path'

const config = 'server/wrangler.staging.jsonc'
const settings = JSON.parse(readFileSync(config, 'utf8'))
validate(settings)

// Do not initialize remote bindings or load developer database credentials in CI.
mkdirSync('test-results', { recursive: true })
const localConfig = mkdtempSync('test-results/staging-') + '/wrangler.json'
writeFileSync(localConfig, JSON.stringify({ ...settings, services: [], hyperdrive: [],
  main: resolve('server/staging.ts'), assets: { ...settings.assets, directory: resolve('dist-staging') } }))

test('only the isolated staging target is allowed', () => {
  for (const change of [{ services: [] },{ name: 'rapihin-web' }, { vars: { APP_ENV: 'production' } },
    { preview_urls: true }, { routes: ['example.test/*'] },
    { vars: { APP_ENV: 'staging', NEON_PROJECT_ID: 'dry-lake-10512710' } },
    { hyperdrive: [{ binding: 'HYPERDRIVE', id: '' }] }, { main: 'index.ts' }]) {
    assert.throws(() => validate({ ...settings, ...change }), /Unexpected staging/)
  }
  const files = readdirSync('dist-staging', { recursive: true, withFileTypes: true })
  for (const entry of ['status.html', 'customer/index.html']) {
    assert.deepEqual(readFileSync('dist-staging/' + entry), readFileSync('dist-staging/index.html'))
  }
  const markers = ['postgres://', 'postgresql://', 'dry-lake-10512710', 'DATABASE_URL', 'LOCAL_',
    '/api/auth', 'login-demo', 'Gunakan akun demo', 'Simulasi', 'rapihin_session', 'SIM-LOCAL']
  if (existsSync('.env.neon.local')) {
    const env = parseEnv(readFileSync('.env.neon.local', 'utf8'))
    if (env.STAGING_DB_PASSWORD) markers.push(env.STAGING_DB_PASSWORD)
  }
  for (const file of readdirSync('.local-db', { recursive: true, withFileTypes: true })) {
    if (file.isFile()) markers.push(readFileSync(file.parentPath + '/' + file.name, 'utf8'))
  }
  for (const file of files.filter(f => f.isFile())) {
    const buffer = readFileSync(file.parentPath + '/' + file.name)
    assert.ok(!markers.some(m => buffer.includes(m)), 'Unexpected content in staging assets')
  }
})

async function start(vars) {
  return unstable_dev('server/staging.ts', {
    config: localConfig, local: true, ip: '127.0.0.1', port: 0, inspectorPort: 0,
    vars, envFiles: [], persist: false, logLevel: 'error',
    experimental: { forceLocal: true, watch: false, disableDevRegistry: true, disableExperimentalWarning: true },
  })
}

test('reject unexpected environment or binding', async () => {
  for (const vars of [{ APP_ENV: 'production' }, { APP_ENV: 'staging', HYPERDRIVE: 'invalid' }]) {
    const worker = await start(vars)
    try {
      assert.equal((await worker.fetch('/api/health')).status, 503)
    } finally { await worker.stop() }
  }
})

test('Worker routes, SPA reload and recovery', async t => {
  const worker = await start()
  t.after(() => worker.stop())
  const base = 'http://127.0.0.1:' + worker.port
  for (const path of ['/status', '/customer/']) {
    const res = await fetch(base + path, { redirect: 'manual' })
    assert.equal(res.status, 200, path)
    assert.match(res.headers.get('content-type'), /^text\/html/)
    assert.match(await res.text(), /id="app"/)
  }
  const missing = await fetch(base + '/customer/api/unknown')
  assert.equal(missing.status, 404)
  assert.deepEqual(await missing.json(), { error: 'not_found' })
  for (const path of ['/api', '/api/unknown', '/api/auth/me', '/api/ready', '/api/health']) {
    const res = await fetch(base + path, { headers: { Accept: 'text/html', 'Sec-Fetch-Mode': 'navigate' } })
    const status = path.endsWith('/health') ? 200 : path.endsWith('/ready') ? 503 : 404
    assert.equal(res.status, status, path)
    assert.equal(res.headers.get('cache-control'), 'no-store')
    assert.deepEqual(await res.json(), status === 404 ? { error: 'not_found' }
      : { status: status === 200 ? 'ok' : 'unavailable' })
  }
  const dir = process.env.QA_DIR || 'test-results/staging'
  mkdirSync(dir, { recursive: true })
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ||
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' })
  t.after(() => browser.close())
  const page = await browser.newPage()
  page.setDefaultTimeout(8000)
  await page.route('**/*', route => new URL(route.request().url()).origin === base
    ? route.continue() : route.abort())
  await page.goto(base + '/status')
  await page.reload()
  const snap = async (width, height, name, label) => {
    await page.setViewportSize({ width, height })
    await page.locator('.row').first().getByText(label, { exact: true }).waitFor()
    await page.locator('.row').last().getByText(name === 'ready' ? 'Siap' : 'Belum siap', { exact: true }).waitFor()
    await page.evaluate(() => document.fonts.ready)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
      document.images[0].naturalWidth > 0 && !sessionStorage.length && !localStorage.length))
    await page.screenshot({ path: dir + '/' + name + '.png' })
  }
  await snap(1280, 800, 'desktop', 'Terhubung')
  await page.route('**/api/health', route => route.abort(), { times: 1 })
  await page.getByRole('button').click()
  await snap(390, 844, 'offline', 'Tidak terhubung')
  await page.getByRole('button').click()
  await snap(390, 844, 'mobile', 'Terhubung')
  assert.equal((await page.context().cookies()).length, 0)
  await page.context().addCookies([{ name: 'CF_Authorization', value: 'fixture', url: base, httpOnly: true }])
  let sessionSent = false
  await page.route('**/api/ready', async route => {
    sessionSent = (await route.request().headerValue('cookie')) === 'CF_Authorization=fixture'
    await route.fulfill({ json: { status: 'ready' } })
  })
  await page.getByRole('button').click()
  await snap(390, 844, 'ready', 'Terhubung')
  assert.ok(sessionSent)
})
