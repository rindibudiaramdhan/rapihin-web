import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { generateKeyPair, SignJWT } from 'jose'
import { Hono } from 'hono'
import target from '../../server/staging-target.json' with { type: 'json' }
import { stagingFixture } from './staging-fixture.mjs'

test('customer API and UI with local PostgreSQL and synthetic Access assertions', async t => {
  const { db, port, run } = await stagingFixture(t)
  await db.query("SELECT set_config('neon.project_id',$1,false)", [target.project])
  await run()
  await db.query(`RESET ROLE; CREATE ROLE neon_superuser NOLOGIN;
    DO $$ BEGIN EXECUTE format('ALTER ROLE rapihin_staging_app LOGIN PASSWORD %L', pg_read_file('/run/secrets/app')); END $$`)
  for (const [k,v] of [['project_id',target.project],['branch_id',target.branch],['endpoint_id',target.host.split('.')[0]]]) {
    assert.match(v, /^[a-z0-9-]+$/)
    await db.query(`ALTER ROLE rapihin_staging_app SET neon.${k} = '${v}'`)
  }
  const password = encodeURIComponent(readFileSync('.local-db/test/app','utf8'))
  let otp
  const env = { APP_ENV: 'staging', NOTIFICATION_TOKEN: crypto.randomUUID(),
    NOTIFICATIONS: { async fetch(request) {
      const { email, code } = await request.json()
      if (!['qa@example.invalid','manual@example.invalid'].includes(email)) return new Response(null, { status: 400 })
      otp = code
      return new Response(null, { status: 202 })
    } }, HYPERDRIVE: {
    connectionString: `postgres://rapihin_staging_app:${password}@127.0.0.1:${port}/neondb`,
  } }
  const vite = await createServer({ configFile: false, envFile: false, logLevel: 'error',
    server: { middlewareMode: true, hmr: false, watch: null } })
  t.after(() => vite.close())
  const { customerRoutes } = await vite.ssrLoadModule('/server/auth/staging-routes.ts')
  const { publicKey, privateKey } = await generateKeyPair('RS256')
  const app = new Hono().route('/customer/api', customerRoutes(async () => publicKey))
  const origin = 'https://' + target.hostname
  const sign = (email = 'qa@example.invalid', aud = target.customerAudience, exp = '15m', key = privateKey) =>
    new SignJWT({ type: 'app', email }).setProtectedHeader({ alg: 'RS256' })
      .setIssuer('https://' + target.accessDomain).setAudience(aud).setSubject('qa')
      .setIssuedAt().setExpirationTime(exp).sign(key)
  const jwt = await sign()
  const request = (action, token = jwt, cookie = '', body = {}, source = origin) =>
    app.request(origin + '/customer/api/' + action, {
      headers: { 'Cf-Access-Jwt-Assertion': token, cookie, Origin: source,
        'X-Rapihin-Request': '1', 'Content-Type': 'application/json' },
      method: action === 'me' ? 'GET' : 'POST',
      body: action === 'me' ? undefined : JSON.stringify(body),
    }, env)
  for (const bad of ['', await sign(undefined,'operator'), await sign(undefined,undefined,1),
    await sign(undefined,undefined,undefined,(await generateKeyPair('RS256')).privateKey)]) {
    assert.equal((await request('session',bad)).status,401)
  }
  assert.equal((await request('session',jwt,'',{},'https://example.invalid')).status,403)
  assert.equal((await request('session',jwt,'',{ role:'admin' })).status,400)
  const issued = await request('session')
  assert.equal(issued.status, 202)
  assert.equal(issued.headers.has('set-cookie'), false)
  const { challengeId } = await issued.json()
  const body = { challengeId, code: otp }
  assert.equal((await request('session',await sign('other@example.invalid'),'',body)).status,401)
  assert.equal((await request('session',jwt,'',{ challengeId, code: otp === '000000' ? '111111' : '000000' })).status,401)
  const first = await request('session',jwt,'',body)
  assert.equal((await request('session',jwt,'',body)).status,401)
  t.diagnostic('email OTP required after Access, wrong identity, wrong code and replay rejected')
  assert.equal(first.status,200)
  const header = first.headers.get('set-cookie')
  for (const flag of ['HttpOnly','Secure','SameSite=Strict','Max-Age=1800']) assert.ok(header.includes(flag))
  const cookie = header.split(';')[0]
  assert.equal((await request('me',await sign('other@example.invalid'),cookie)).status,401)
  assert.equal((await request('profile',jwt,cookie,{ name:' ' })).status,400)
  assert.equal((await request('logout',jwt,cookie)).status,204)
  assert.equal((await request('me',jwt,cookie)).status,401)
  t.diagnostic('JWT, origin, input, cookie, identity and replay checks passed')

  const dir = process.env.QA_DIR || 'test-results/customer'
  mkdirSync(dir,{recursive:true})
  const manual = process.argv.includes('--manual')
  const services = (await vite.ssrLoadModule('/server/staging.ts')).default
  const local = 'https://rapihin.localhost'
  const assertion = manual ? await sign('manual@example.invalid',target.customerAudience,'30m') : jwt
  const browser = await chromium.launch({ headless: !manual, executablePath: process.env.CHROMIUM_PATH ||
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' })
  t.after(() => browser.close())
  const page = await browser.newPage({ serviceWorkers:'block' })
  page.setDefaultTimeout(5000)
  await page.context().route('**/*', async route => {
    const req = route.request()
    const url = new URL(req.url())
    if (url.origin !== local) return route.abort()
    if (url.pathname.startsWith('/customer/api/') || url.pathname.startsWith('/api/')) {
      const handler = url.pathname.startsWith('/api/') ? services : app
      const headers = await req.allHeaders()
      if (headers.origin === local) headers.origin = origin
      const response = await handler.request(origin + url.pathname, { method:req.method(), body:req.postData(),
        headers:{ ...headers, 'Cf-Access-Jwt-Assertion':assertion } }, env)
      return route.fulfill({ status:response.status, headers:Object.fromEntries(response.headers),
        body:await response.text() })
    }
    const file = url.pathname === '/status' ? 'status.html' :
      url.pathname === '/customer/' ? 'customer/index.html' :
      /^\/assets\/[\w.-]+$/.test(url.pathname) ? url.pathname.slice(1) : null
    if (!file) return route.abort()
    return route.fulfill({ path:resolve('dist-staging',file) })
  })
  await page.goto(local + '/status')
  await page.getByText('Terhubung', { exact:true }).waitFor()
  await page.getByText('Siap', { exact:true }).waitFor()
  if (manual) {
    page.on('response', async response => {
      if (response.status() === 202) await page.locator('#otp').fill(otp)
    })
    console.log('Demo lokal aktif selama 30 menit. Tutup tab untuk menghapus database sementara.')
    await page.waitForEvent('close', { timeout:0 })
    return
  }
  await page.screenshot({path:resolve(dir,'status-local.png'),fullPage:true})
  await page.getByText('Buka profil pelanggan uji').click()
  const login = page.getByText('Masuk sebagai pelanggan')
  const input = page.getByLabel('Nama panggilan')
  await login.waitFor()
  await page.screenshot({path:resolve(dir,'staging-login.png'),fullPage:true})
  const enter = async () => {
    await login.click()
    await page.locator('#otp').waitFor()
    await page.screenshot({path:resolve(dir,'staging-email-' + page.viewportSize().width + '.png'),fullPage:true})
    await page.locator('#otp').fill(otp)
    await page.getByText('Verifikasi', { exact:true }).click()
  }
  await enter()
  await input.fill('Nara Uji')
  await page.getByText('Simpan perubahan').click()
  await page.getByText('Nama panggilan tersimpan.').waitFor()
  for (const width of [1280,390]) {
    await page.setViewportSize({width,height:844})
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.screenshot({path:resolve(dir,`profil-${width}.png`),fullPage:true})
  }
  for (const step of ['reload','login']) {
    if (step === 'reload') await page.reload()
    else await enter()
    assert.equal(await input.inputValue(),'Nara Uji')
    await page.getByText('Keluar dari profil').click()
    await login.waitFor()
  }
  assert.equal((await request('session')).status,429)
  assert.equal((await db.query("SELECT count(*)::int AS n FROM app.sessions WHERE revoked_at IS NULL")).rows[0].n,0)
  assert.equal((await db.query("SELECT count(*)::int AS n FROM app.audit_logs")).rows[0].n,8)
  assert.equal((await db.query("SELECT count(*)::int AS n FROM app.users WHERE email_normalized='qa@example.invalid'")).rows[0].n,0)
  await db.query("INSERT INTO app.user_roles(user_id,role_id) SELECT u.id,r.id FROM app.users u,app.roles r WHERE r.code='admin'")
  const { openSession } = await vite.ssrLoadModule('/server/auth/staging-customer.ts')
  assert.equal((await openSession(env,'qa@example.invalid')).error,'forbidden')
  t.diagnostic('desktop, mobile, persistence, logout, rate limit, audit and role checks passed')
})
