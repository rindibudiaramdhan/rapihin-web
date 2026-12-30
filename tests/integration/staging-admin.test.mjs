import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { createServer } from 'vite'

import { generateKeyPair, SignJWT } from 'jose'
import { Hono } from 'hono'
import target from '../../server/staging-target.json' with { type: 'json' }
import { stagingFixture } from './staging-fixture.mjs'
import { randomUUID } from 'node:crypto'
import { setupStaging, seedAdmin } from '../../scripts/seed-admin.mjs'

test('admin API with local PostgreSQL and synthetic Access assertions', async t => {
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

  const { publicKey, privateKey } = await generateKeyPair('RS256')

  const origin = 'https://' + target.hostname
  const sign = (email = 'qa@example.invalid', aud = target.customerAudience, exp = '15m', key = privateKey) =>
    new SignJWT({ type: 'app', email }).setProtectedHeader({ alg: 'RS256' })
      .setIssuer('https://' + target.accessDomain).setAudience(aud).setSubject('qa')
      .setIssuedAt().setExpirationTime(exp).sign(key)
  const jwt = await sign()
  const { stagingAdmin } = await vite.ssrLoadModule('/server/auth/staging-admin.ts')
  const adminApp = new Hono().route('/api/auth',stagingAdmin(async () => publicKey))
  const credentials = {username:'qa.operator',password:randomUUID()}
  await db.query('SET ROLE neondb_owner; BEGIN')
  await setupStaging(db)
  assert.equal(await seedAdmin(db,credentials),true)
  assert.equal(await seedAdmin(db,credentials),false)
  await db.query('COMMIT; RESET ROLE')
  const adminCall = (path,assertion,cookie='',aud='admin-test') => adminApp.request(origin+'/api/auth/'+path,{
    method:path==='me'?'GET':'POST', headers:{Origin:origin,'Cf-Access-Jwt-Assertion':assertion,
      'Content-Type':'application/json','X-Rapihin-Request':'1',cookie},
    body:path==='me'?undefined:JSON.stringify(path==='logout'?{}:credentials),
  },{...env,ADMIN_ACCESS_AUD:aud})
  const adminJwt = await sign(undefined,'admin-test')
  const loginPath = 'admin/login/password'
  assert.equal((await adminCall(loginPath,jwt)).status,401)
  assert.equal((await adminCall(loginPath,adminJwt,'','')).status,404)
  const login = await adminCall(loginPath,adminJwt)
  assert.equal(login.status,200)
  const adminCookie = login.headers.get('set-cookie').split(';')[0]
  const other = await new SignJWT({type:'app'}).setProtectedHeader({alg:'RS256'})
    .setIssuer('https://'+target.accessDomain).setAudience('admin-test').setSubject('other')
    .setIssuedAt().setExpirationTime('5m').sign(privateKey)
  assert.equal((await adminCall('me',other,adminCookie)).status,401)
  assert.deepEqual((await (await adminCall('me',adminJwt,adminCookie)).json()).roles,['admin'])
  assert.equal((await adminCall('logout',adminJwt,adminCookie)).status,204)
  assert.equal((await adminCall('me',adminJwt,adminCookie)).status,401)
  t.diagnostic('Admin staging seed, Access isolation, password session and logout OK')
})
