import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { randomUUID } from 'node:crypto'
import { startAuth } from '../../scripts/dev-auth.mjs'
import { authFixture } from './auth-fixture.mjs'
import { localCode } from '../../server/auth/local-code.mjs'

// npm install --prefix test-results/postman-tools --no-save --ignore-scripts newman@6
const require = createRequire(new URL('../../test-results/postman-tools/package.json', import.meta.url))
const newman = require('newman')
const { CookieJar } = require('@postman/tough-cookie')
const read = file => JSON.parse(readFileSync(file,'utf8'))
const collection = read('postman/Rapihin-Admin.postman_collection.json')
const local = read('postman/Rapihin-Local.postman_environment.json')
const staging = read('postman/Rapihin-Staging.postman_environment.json')
const items = collection.item.flatMap(folder => folder.item)
assert.equal(items.length,8)
for (const [env,url] of [[local,'http://127.0.0.1:8787'],[staging,'https://'+read('server/staging-target.json').hostname]]) {
  const values = Object.fromEntries(env.values.map(v => [v.key,v.value]))
  assert.equal(values.base_url,url)
  assert.equal(values.origin,url)
  for (const key of Object.keys(values)) if (!['origin','base_url'].includes(key)) assert.equal(values[key],'')
  for (const [,key] of JSON.stringify(items).matchAll(/{{(\w+)}}/g)) assert.ok(key in values)
}
console.log('8 requests, Local and Staging hosts and variables OK')
const ids = []
const { db, bindings, cleanup } = await authFixture(ids)
const area = randomUUID()
const id = randomUUID()
const identifier = randomUUID()+'@example.test'
let server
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
} finally {
  await server?.stop()
  try {
    await db.query('DELETE FROM app.tariffs WHERE id=$1 AND area_id=$2',[id,area])
    await db.query('DELETE FROM app.service_areas WHERE id=$1 AND code=$2',[area,area])
  } finally { await cleanup() }
}
