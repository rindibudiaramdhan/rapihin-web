import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { startAuth } from '../../scripts/dev-auth.mjs'
import { localCode } from '../../server/auth/local-code.mjs'
import { authFixture } from './auth-fixture.mjs'

const ids = []
const { db, bindings, cleanup } = await authFixture(ids)
const area = randomUUID()
const id = randomUUID()
const dir = 'docs/testing/tarif/bukti/reguler/' + Date.now()
mkdirSync(dir, { recursive: true })
let server, browser, owner
try {
  const { rows } = await db.query(`SELECT a.name,t.rate FROM app.tariffs t JOIN app.service_areas a ON a.id=t.area_id
    JOIN app.services s ON s.id=t.service_id WHERE a.code IN ('CIL','PSM') AND s.code='daily'
    AND t.valid_from<=now() AND (t.valid_until IS NULL OR t.valid_until>now())`)
  console.log(dir, process.version, rows)
  assert.deepEqual(rows.map(r => r.rate), ['7000','7000'])
  await db.query("INSERT INTO app.service_areas(id,code,name) VALUES ($1,$2,'Contoh Uji')",[area,area])
  await db.query(`INSERT INTO app.tariffs(id,service_id,area_id,unit,rate,minimum,delivery,commission_bps,valid_from)
    SELECT $1,id,$2,'kg',7000,1000,10000,0,now() FROM app.services WHERE code='daily'`, [id,area])
  server = await startAuth({ watch:false, bindings })
  browser = await chromium.launch({ channel:'msedge' })
  console.log('Edge', browser.version())
  const page = await browser.newPage({viewport:{width:1280,height:900}})
  const api = server.origin + '/api/auth/'
  const post = (path,data) => page.request.post(api+path,{data,headers:{ Origin:server.origin,'X-Rapihin-Request':'1' }})
  const get = async path => (await page.request.get(api+path)).json()
  const identifier = randomUUID()+'@example.test'
  const { challengeId } = await (await post('register',{identifier,role:'customer'})).json()
  ids.push(challengeId)
  const code = localCode(bindings.LOCAL_OTP_KEY,challengeId)
  assert.equal((await post('verify-otp',{identifier,challengeId,code,displayName:'Laras Contoh'})).status(),200)
  owner = (await get('me')).id
  const change = {id,previous:'7000',rate:7500}
  assert.equal((await post('tariffs',change)).status(),403)
  const card = async (name,price) => {
    await page.goto(server.origin+'/customer')
    await page.locator('.customer-summary').waitFor()
    const el = page.locator('.care-grid article').first()
    assert.equal((await el.locator('strong').innerText()).replace(/\s/g,''),price)
    await el.screenshot({path:dir+'/'+name+'.png'})
    console.log(name,price)
  }
  await card('tanpa-alamat','Rp7.000/kg')
  assert.equal((await post('profiles/addresses',{action:'save',area,label:'Rumah',recipient:'Laras',
    phone:'081200000001',street:'Jl. Contoh 1'})).status(),204)
  await card('awal','Rp7.000/kg')
  const catalog = await get('orders/catalog')
  const entry = { address:(await get('profiles/addresses'))[0].id,tariff:id,amount:1000,
    perfume:catalog.perfumes[0].id,day:new Date(Date.now()+172800000).toISOString().slice(0,10),slot:'08:00' }
  const estimate = async () => (await post('orders/estimate',entry)).json()
  assert.equal((await estimate()).subtotal,'7000')
  await db.query("INSERT INTO app.user_roles(user_id,role_id) SELECT $1,id FROM app.roles WHERE code='admin'",[owner])
  assert.equal((await post('tariffs',{...change,rate:0})).status(),400)
  await page.setViewportSize({width:390,height:844})
  await page.goto(server.origin+'/admin')
  const form = page.locator('.tariffs form').filter({hasText:'Contoh Uji'})
  await form.locator('input').fill('7500')
  await form.locator('button').click()
  await page.locator('.tariffs [role=status]').waitFor()
  await page.locator('.tariffs').screenshot({path:dir+'/admin.png'})
  await page.reload()
  assert.equal(await form.locator('input').inputValue(),'7500')
  assert.equal((await post('tariffs',change)).status(),409)
  assert.equal((await db.query("SELECT 1 FROM app.audit_logs WHERE actor_id=$1 AND object_id=$2 AND action='tariff_update'",[owner,id])).rowCount,1)
  const other = data => data.services.filter(s=>s.id!==id).sort((a,b)=>a.id.localeCompare(b.id))
  assert.deepEqual(other(await get('orders/catalog')),other(catalog))
  assert.equal((await estimate()).subtotal,'7500')
  await card('baru','Rp7.500/kg')
  console.log('1 kg 7000 -> 7500, other rates unchanged, customer 403, zero 400, stale 409, audit 1')
} finally {
  await browser?.close()
  await server?.stop()
  try {
    if (owner) await db.query('DELETE FROM app.addresses WHERE area_id=$1 AND customer_id=$2',[area,owner])
    await db.query('DELETE FROM app.tariffs WHERE id=$1 AND area_id=$2',[id,area])
    await db.query('DELETE FROM app.service_areas WHERE id=$1 AND code=$2',[area,area])
  } finally { await cleanup() }
}
