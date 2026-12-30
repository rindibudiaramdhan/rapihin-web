import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { randomUUID } from 'node:crypto'
import { startAuth } from '../../scripts/dev-auth.mjs'
import { authFixture } from './auth-fixture.mjs'
import { localCode } from '../../server/auth/local-code.mjs'
import { seedAdmin } from '../../scripts/seed-admin.mjs'
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

// npm install --prefix test-results/postman-tools --no-save --ignore-scripts newman@6
const require = createRequire(new URL('../../test-results/postman-tools/package.json', import.meta.url))
const newman = require('newman')
const { CookieJar } = require('@postman/tough-cookie')
const read = file => JSON.parse(readFileSync(file,'utf8'))
const collection = read('postman/Rapihin-Admin.postman_collection.json')
const local = read('postman/Rapihin-Local.postman_environment.json')
const staging = read('postman/Rapihin-Staging.postman_environment.json')
const items = collection.item.flatMap(folder => folder.item)
assert.equal(items.length,9)
for (const [env,url] of [[local,'http://127.0.0.1:8787'],[staging,'https://'+read('server/staging-target.json').hostname]]) {
  const values = Object.fromEntries(env.values.map(v => [v.key,v.value]))
  assert.equal(values.base_url,url)
  assert.equal(values.origin,url)
  for (const key of Object.keys(values)) if (!['origin','base_url'].includes(key)) assert.equal(values[key],'')
  for (const [,key] of JSON.stringify(items).matchAll(/{{(\w+)}}/g)) assert.ok(key in values || ['username_json','password_json'].includes(key))
}
console.log('9 requests, Local and Staging hosts and variables OK')
const ids = []
const { db, bindings, cleanup } = await authFixture(ids)
const area = randomUUID()
const id = randomUUID()
const identifier = randomUUID()+'@example.test'
let server, browser, seededId
try {
  server = await startAuth({watch:false,bindings})
  const origin = server.origin
  const post = async (path,data) => fetch(origin+'/api/auth/'+path,{method:'POST',body:JSON.stringify(data),
    headers:{Origin:origin,'Content-Type':'application/json','X-Rapihin-Request':'1'}})
  const { challengeId } = await (await post('register',{identifier,role:'customer'})).json()
  ids.push(challengeId)
  assert.equal((await post('verify-otp',{identifier,challengeId,code:localCode(bindings.LOCAL_OTP_KEY,challengeId)})).status,200)
  await db.query("INSERT INTO app.user_roles(user_id,role_id) SELECT u.id,r.id FROM app.users u,app.roles r WHERE u.email_normalized=$1 AND r.code='admin'",[identifier])
  await db.query("INSERT INTO app.service_areas(id,code,name) VALUES ($1,$2,'Postman Uji')",[area,area])
  await db.query(`INSERT INTO app.tariffs(id,service_id,area_id,unit,rate,minimum,delivery,commission_bps,valid_from)
    SELECT $1,id,$2,'kg',7000,1000,10000,0,now() FROM app.services WHERE code='daily'`, [id,area])
  const jar = new CookieJar()
  const values = {base_url:origin,origin,admin_identifier:identifier,area_name:'Postman Uji'}
  async function run(indexes) {
    const result = await new Promise((resolve,reject) => newman.run({
      collection:{info:collection.info,item:indexes.map(i => items[i])},
      environment:{...local,values:local.values.map(v=>({...v,value:values[v.key]??v.value}))},
      cookieJar:jar,reporters:[],timeoutRequest:15000
    },(error,summary)=>error ? reject(error) : resolve(summary)))
    console.log('HTTP',result.run.executions.map(e=>e.response?.code).join(', '))
    for (const failure of result.run.failures) console.log(failure.error.name, failure.source.name)
    assert.equal(result.run.failures.length,0)
    assert.equal(result.run.executions.length,indexes.length)
    for (const key of local.values.map(v=>v.key)) values[key]=result.environment.get(key)
  }
  await run([0,2])
  ids.push(values.challenge_id)
  values.otp=localCode(bindings.LOCAL_OTP_KEY,values.challenge_id)
  await run([3,4,5])
  assert.equal(values.otp,'')
  assert.equal(values.tariff_id,id)
  assert.equal(values.previous_rate,'7000')
  values.new_rate='7500'
  await run([6,5])
  assert.equal(values.previous_rate,'7500')
  assert.equal(values.new_rate,'')
  await run([7])
  assert.equal(values.tariff_id,'')
  console.log('Newman OK: 7000 -> 7500, logout cleared selection')
  const username = 'qa-'+randomUUID()
  const password = randomUUID()
  await db.query('BEGIN')
  assert.ok(await seedAdmin(db,{username,password}))
  assert.equal(await seedAdmin(db,{username,password:randomUUID()}),false)
  seededId = (await db.query('SELECT id FROM app.users WHERE admin_username=$1',[username])).rows[0].id
  await db.query('COMMIT')
  values.admin_username=username
  values.admin_password=password
  await run([8,4,7])
  assert.equal(values.admin_password,'')
  browser = await chromium.launch({channel:'msedge'})
  const page = await browser.newPage({viewport:{width:390,height:844}})
  const dir = 'docs/testing/admin-password/bukti/login/'+Date.now()
  mkdirSync(dir,{recursive:true})
  console.log(browser.version(),dir)
  const snap = name => page.screenshot({path:dir+'/'+name+'.png',fullPage:true,mask:[page.locator('#username,#password')]})
  await page.goto(origin+'/admin/login')
  await page.locator('#identifier').waitFor()
  await snap('otp')
  await page.getByRole('button',{name:'Kata sandi',exact:true}).click()
  await snap('password')
  await page.locator('#username').fill(username)
  const submit = async value => {
    await page.locator('#password').fill(value)
    const response=page.waitForResponse(r=>r.url().endsWith('/admin/login/password'))
    await page.locator('.login-form .primary').click()
    return (await response).status()
  }
  assert.equal(await submit(randomUUID()),401)
  await page.locator('[role=alert]').first().waitFor()
  await snap('salah')
  assert.equal(await submit(password),200)
  await page.locator('.tariffs form').first().waitFor()
  assert.equal(page.url(),origin+'/admin')
  await snap('admin')
  await page.getByRole('button',{name:'Keluar',exact:true}).click()
  await page.locator('#identifier').waitFor()
  assert.equal((await page.request.get(origin+'/api/auth/me')).status(),401)
  const attempt = async value => (await post('admin/login/password',{username,password:value})).status
  for (let i=0;i<5;i++) assert.equal(await attempt(randomUUID()),401)
  assert.equal(await attempt(password),429)
  await db.query('UPDATE app.users SET admin_window=NULL WHERE id=$1',[seededId])
  await db.query('DELETE FROM app.user_roles WHERE user_id=$1',[seededId])
  assert.equal(await attempt(password),401)
  console.log('Password UI 401/200, tariffs, logout, five failures then 429, missing role 401')
} finally {
  await browser?.close()
  await server?.stop()
  try {
    if (seededId) {
      for (const sql of ['DELETE FROM app.audit_logs WHERE actor_id=$1','DELETE FROM app.sessions WHERE user_id=$1',
        'DELETE FROM app.user_roles WHERE user_id=$1','DELETE FROM app.users WHERE id=$1']) await db.query(sql,[seededId])
    }
    await db.query('DELETE FROM app.tariffs WHERE id=$1 AND area_id=$2',[id,area])
    await db.query('DELETE FROM app.service_areas WHERE id=$1 AND code=$2',[area,area])
  } finally { await cleanup() }
}
