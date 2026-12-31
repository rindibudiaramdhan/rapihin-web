import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomBytes, randomUUID } from 'node:crypto'
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, unlinkSync, rmdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { setTimeout as pause } from 'node:timers/promises'
import { Client } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { chromium } from 'playwright-core'
import { startAuth } from '../../scripts/dev-auth.mjs'
import { startSagaInbox } from './fixtures/saga-inbox.mjs'

const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8' }).trim()
const key = () => randomBytes(32).toString('hex')
const secrets = { admin: key(), migrator: key(), app: key() }
const evidence = process.env.REGISTER_RUN_DIR || 'docs/testing/register-customer/bukti/headed-' + Date.now()
mkdirSync(evidence, { recursive: true })
function record(id, status, detail) {
  appendFileSync(evidence + '/events.tsv', [Date.now(), id, status, detail].join('\t') + '\n')
  console.log(status, id, detail)
}
let current = 'DB'
function complete(detail, next) {
  record(current, 'PASSED', detail)
  current = next
}
// Never persist raw Playwright calls, HTTP bodies, credentials or database errors.
function failure(error) {
  if (error.name === 'TimeoutError') return 'Batas waktu terlampaui'
  if (error.code === 'ERR_ASSERTION') {
    return Number.isInteger(error.actual) && Number.isInteger(error.expected)
      ? 'Ekspektasi ' + error.expected + ', aktual ' + error.actual : 'Pemeriksaan hasil gagal'
  }
  return current === 'UI' ? 'Periksa Chromium, CHROMIUM_PATH dan DISPLAY' : 'Operasi gagal, periksa terminal'
}
const name = 'Laras Contoh'
const phone = '081200000001'
const street = 'Jl. Contoh 1, Cilandak'
const countUsers = async db => (await db.query('SELECT count(*)::int AS n FROM app.users')).rows[0].n

async function waitForDatabase(id) {
  for (let i = 0; ; i++) {
    try {
      docker('exec', id, 'pg_isready', '-h', '127.0.0.1', '-U', 'postgres', '-d', 'rapihin_test')
      break
    } catch (error) {
      if (i >= 59) throw error
      await pause(1000)
    }
  }
  const binding = docker('port', id, '5432/tcp')
  const port = Number(binding.match(/^127\.0\.0\.1:(\d+)$/m)?.[1])
  assert.ok(port > 1023 && port <= 65535 && ![5432, 5433].includes(port), 'Port Docker tidak valid: ' + binding)
  return port
}

async function prepare(db) {
  await db.connect()
  const tables = async () => (await db.query("SELECT count(*)::int AS n FROM pg_tables WHERE schemaname='app'")).rows[0].n
  assert.equal(await tables(), 0)
  complete('PostgreSQL baru, tabel app = 0', 'MIG')
  await db.query("SET rapihin.app_role = 'rapihin_test_app'")
  await migrate(drizzle(db), { migrationsFolder: resolve('db/migrations') })
  assert.equal(await countUsers(db), 0)
  assert.equal((await db.query("SELECT 1 FROM app.roles WHERE code='customer'")).rowCount, 1)
  complete('Tabel app = ' + await tables() + ', customer tersedia, pengguna = 0', 'MOCK')
}

async function register(page, origin, db, inbox) {
  page.setDefaultTimeout(60000)
  await page.route('**/*', route => new URL(route.request().url()).origin === origin
    ? route.continue() : route.abort())
  const snap = async step => {
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: evidence + '/' + step + '.png', fullPage: true,
      animations: 'disabled', mask: [page.locator('#password, #otp')] })
    await pause(1300)
  }
  const type = async (selector, value) => {
    const field = page.locator(selector)
    await field.click()
    await field.clear()
    await field.pressSequentially(value, { delay: 90 })
  }
  const submit = async (endpoint, status) => {
    const [response] = await Promise.all([
      page.waitForResponse(origin + '/api/auth/' + endpoint),
      page.locator('.signup button[type=submit]').click(),
    ])
    assert.equal(response.status(), status)
    if (endpoint === 'register') return response.json()
  }
  await page.goto(origin + '/customer/login')
  await page.getByRole('link', { name: 'Daftar', exact: true }).click()
  await type('#name', name)
  await type('#phone', phone)
  await type('#address', street)
  await type('#password', randomUUID().slice(0, 12))
  await page.locator('#consent').check()
  await snap('R2-form')
  complete('Formulir terisi dan persetujuan dicentang', 'T02')
  const issued = await submit('register', 202)
  assert.deepEqual(Object.keys(issued).sort(), ['challengeId', 'delivery', 'expiresIn'])
  assert.ok(issued.challengeId)
  assert.equal(issued.delivery, 'whatsapp')
  const otp = inbox.takeCode()
  complete('Notification Service → Saga lokal, 1 pesan WhatsApp diterima, register 202 tanpa OTP', 'T03')
  await type('#otp', otp === '000000' ? '111111' : '000000')
  await submit('verify-otp', 401)
  await page.getByRole('alert').filter({ hasText: 'Kode salah' }).waitFor()
  assert.equal(await countUsers(db), 0)
  await snap('R2-ditolak')
  complete('HTTP 401, peringatan terlihat, pengguna = 0', 'T04')
  await type('#otp', otp)
  await submit('verify-otp', 200)
  const open = page.getByText('Buka Akun Saya')
  await open.waitFor()
  await snap('R3-sukses')
  complete('HTTP 200 dan tombol Buka Akun Saya terlihat', 'T05')
  await open.click()
  const greeting = page.locator('#customer-title').filter({ hasText: 'Halo, Laras!' })
  await greeting.waitFor()
  await page.reload()
  await greeting.waitFor()
  assert.equal(page.url(), origin + '/customer')
  assert.ok((await page.context().cookies()).some(c => c.name === 'rapihin_session' && c.httpOnly))
  await snap('R3-dashboard')
  complete('Dashboard tetap aktif setelah reload, cookie HttpOnly', 'T06')
  assert.equal(await countUsers(db), 1)
  const result = await db.query(`
    SELECT 1 FROM app.users u JOIN app.user_roles ur ON ur.user_id=u.id
    JOIN app.roles r ON r.id=ur.role_id JOIN app.addresses a ON a.customer_id=u.id
    WHERE u.display_name=$1 AND u.status='active' AND u.phone_verified_at IS NOT NULL
      AND r.code='customer' AND a.is_main AND a.street=$2`, [name, street])
  assert.equal(result.rowCount, 1)
  assert.equal(inbox.deliveries, 1)
  complete('1 customer aktif terverifikasi, alamat utama cocok, 1 pesan')
  await pause(3000)
}

mkdirSync('.local-db', { recursive: true })
const dir = mkdtempSync(resolve('.local-db/register-'))
let id, db, server, browser, inbox
try {
  for (const [role, value] of Object.entries(secrets)) writeFileSync(resolve(dir, role), value, { mode: 0o600 })
  console.log(process.version, evidence)
  id = docker('run', '--rm', '-d', '-p', '127.0.0.1::5432',
    '-e', 'POSTGRES_DB=rapihin_test', '-e', 'POSTGRES_PASSWORD_FILE=/run/secrets/admin',
    '-v', dir + ':/input:ro', '--tmpfs', '/run/secrets',
    '-v', resolve('db/local/init.sql') + ':/docker-entrypoint-initdb.d/init.sql:ro',
    // Linux bind mounts preserve mode 0600. Give postgres its own in-memory copy.
    'postgres:18-alpine', 'sh', '-ec',
    'cp /input/* /run/secrets/ && chown postgres /run/secrets/* && exec docker-entrypoint.sh postgres')
  assert.match(id, /^[a-f0-9]{64}$/)
  console.log('Docker', id.slice(0, 12))
  const port = await waitForDatabase(id)
  db = new Client({ host: '127.0.0.1', port, database: 'rapihin_test', user: 'rapihin_test_migrator',
    password: secrets.migrator, ssl: false, connectionTimeoutMillis: 5000 })
  await prepare(db)
  const bindings = { APP_ENV: 'test', LOCAL_TEST_DB_PORT: String(port), LOCAL_DB_PASSWORD: secrets.app,
    LOCAL_OTP_KEY: key(), LOCAL_PAYMENT_KEY: key() }
  inbox = await startSagaInbox('62' + phone.slice(1))
  complete('Provider lokal siap di loopback', 'API')
  server = await startAuth({ bindings, watch: false, sagaMock: inbox.provider })
  assert.equal((await (await fetch(server.origin + '/api/health')).json()).status, 'ok')
  complete('Worker dan Vite siap, /api/health ok', 'UI')
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: false, slowMo: 350, timeout: 90000 })
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  complete('Chromium ' + browser.version() + ' · 1280×720', 'T01')
  await register(page, server.origin, db, inbox)
} catch (error) {
  if (current) record(current, 'FAILED', failure(error))
  throw error
} finally {
  async function cleanup(step, action) {
    try {
      await action()
      record(step, 'PASSED', 'Selesai')
    } catch {
      record(step, 'FAILED', 'Pembersihan gagal, periksa proses lokal')
      process.exitCode = 1
    }
  }
  if (browser) await cleanup('BROWSER', () => browser.close())
  if (server) await cleanup('SERVICES', () => server.stop())
  if (inbox) await cleanup('INBOX', () => inbox.stop())
  if (db) await cleanup('CLIENT', () => db.end())
  if (id && /^[a-f0-9]{64}$/.test(id)) await cleanup('DROP', () => {
    docker('stop', id)
    assert.equal(docker('ps', '-aq', '--filter', 'id=' + id), '')
  })
  await cleanup('SECRET', () => {
    for (const role of Object.keys(secrets)) {
      const file = resolve(dir, role)
      if (existsSync(file)) unlinkSync(file)
    }
    rmdirSync(dir)
  })
}
