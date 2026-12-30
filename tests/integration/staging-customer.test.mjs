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
  const env = { APP_ENV: 'staging', HYPERDRIVE: {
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
  const first = await request('session')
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
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ||
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' })
  t.after(() => browser.close())
  const page = await browser.newPage({ serviceWorkers:'block' })
  page.setDefaultTimeout(5000)
  await page.route('**/*', async route => {
    const req = route.request()
    const url = new URL(req.url())
    if (url.origin !== origin) return route.abort()
    if (url.pathname.startsWith('/customer/api/')) {
      const response = await app.request(url.href, { method:req.method(), body:req.postData(),
        headers:{ ...await req.allHeaders(), 'Cf-Access-Jwt-Assertion':jwt } }, env)
      return route.fulfill({ status:response.status, headers:Object.fromEntries(response.headers),
        body:await response.text() })
    }
    if (url.pathname !== '/customer/' && !url.pathname.startsWith('/assets/')) return route.abort()
    return route.fulfill({ path:resolve('dist-staging',url.pathname === '/customer/' ? 'index.html' : url.pathname.slice(1)) })
  })
  await page.goto(origin + '/customer/')
  const login = page.getByText('Masuk sebagai pelanggan')
  const input = page.getByLabel('Nama panggilan')
  await login.waitFor()
  await page.screenshot({path:resolve(dir,'login.png'),fullPage:true})
  await login.click()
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
    else await login.click()
    assert.equal(await input.inputValue(),'Nara Uji')
    await page.getByText('Keluar dari profil').click()
    await login.waitFor()
  }
  assert.equal((await request('session')).status,429)
  assert.equal((await db.query("SELECT count(*)::int AS n FROM app.sessions WHERE revoked_at IS NULL")).rows[0].n,0)
  assert.equal((await db.query("SELECT count(*)::int AS n FROM app.audit_logs")).rows[0].n,8)
  assert.equal((await db.query("SELECT count(*)::int AS n FROM app.users WHERE email_normalized='qa@example.invalid'")).rows[0].n,0)
  await db.query("INSERT INTO app.user_roles(user_id,role_id) SELECT u.id,r.id FROM app.users u,app.roles r WHERE r.code='admin'")
  assert.equal((await request('session')).status,403)
  t.diagnostic('desktop, mobile, persistence, logout, rate limit, audit and role checks passed')
})
