import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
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
export async function runCustomerDemo({ phone, setup, test }) {
  const evidence = process.env.DEMO_RUN_DIR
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
    const location = error.stack?.match(/(?:login|register)-customer-headed\.mjs:\d+:\d+/)?.[0]
    if (location) console.log('Lokasi pemeriksaan:', location)
    if (error.message?.includes('strict mode violation')) return 'Lebih dari satu elemen cocok di ' + location
    if (error instanceof SyntaxError) return 'Format respons tidak valid di ' + location
    if (error.name === 'TimeoutError') return 'Batas waktu terlampaui'
    if (error.code === 'ERR_ASSERTION') {
      return Number.isInteger(error.actual) && Number.isInteger(error.expected)
        ? 'Ekspektasi ' + error.expected + ', aktual ' + error.actual : 'Pemeriksaan hasil gagal'
    }
    return current === 'UI' ? 'Periksa Chromium, CHROMIUM_PATH dan DISPLAY' : 'Operasi gagal di ' + (location || current)
  }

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
    complete('PostgreSQL baru, tabel app = 0, container ' + id.slice(0, 12), 'MIG')
    await db.query("SET rapihin.app_role = 'rapihin_test_app'")
    await migrate(drizzle(db), { migrationsFolder: resolve('db/migrations') })
    assert.equal((await db.query('SELECT count(*)::int AS n FROM app.users')).rows[0].n, 0)
    assert.equal((await db.query("SELECT 1 FROM app.roles WHERE code='customer'")).rowCount, 1)
    complete('Tabel app = ' + await tables() + ', customer tersedia, pengguna = 0', setup ? 'FIX' : 'MOCK')
  }

  mkdirSync('.local-db', { recursive: true })
  const dir = mkdtempSync(resolve('.local-db/customer-'))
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
    const fixture = await setup?.(db)
    if (setup) complete('1 Customer aktif terverifikasi, sesi = 0', 'MOCK')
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
    const origin = server.origin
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
    await test({ page, origin, db, inbox, fixture, complete, snap, type })
  } catch (error) {
    if (current) record(current, 'FAILED', failure(error))
    process.exitCode = 1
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
    if (id && /^[a-f0-9]{64}$/.test(id)) await cleanup('DROP', async () => {
      docker('stop', id)
      // Docker can return from stop before --rm finishes removing the container.
      for (let i = 0; i < 20; i++) {
        if (!docker('ps', '-aq', '--filter', 'id=' + id)) return
        await pause(250)
      }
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
}
