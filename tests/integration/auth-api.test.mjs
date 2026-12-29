import test from 'node:test'
import assert from 'node:assert/strict'
import { createHmac, randomBytes, randomUUID } from 'node:crypto'
import { authFixture } from './auth-fixture.mjs'
import { createServer } from 'vite'
import { startApi } from '../../scripts/dev-api.mjs'
import { localCode } from '../../server/auth/local-code.mjs'

const key = randomBytes(32).toString('hex')
const email = () => randomUUID() + '@example.test'
const ids = []

async function checkPhotoRollback(db,code,report) {
  // Scope the simulated failure to this test order and always remove the constraint.
  const { rows:[order] } = await db.query(`SELECT id,current_database() AS database FROM app.orders
    WHERE public_code=$1`,[code])
  assert.equal(order.database,'rapihin_test')
  assert.match(order.id,/^[a-f0-9-]{36}$/)
  const name = 'reject_photo_' + order.id.replaceAll('-','')
  await db.query(`ALTER TABLE app.complaint_files ADD CONSTRAINT ${name}
    CHECK (order_id <> '${order.id}'::uuid) NOT VALID`)
  try {
    const failed = await report()
    assert.equal(failed.status,500)
    assert.deepEqual(await failed.json(),{ error:'internal_error' })
    const { rows } = await db.query(`SELECT
      EXISTS(SELECT FROM app.complaints WHERE order_id=$1) AS complaint,
      EXISTS(SELECT FROM app.complaint_files WHERE order_id=$1) AS photo,
      EXISTS(SELECT FROM app.audit_logs WHERE object_id=$1 AND action='quality_report') AS audit`,[order.id])
    assert.deepEqual(rows,[{ complaint:false,photo:false,audit:false }])
  } finally {
    await db.query(`ALTER TABLE app.complaint_files DROP CONSTRAINT ${name}`)
  }
  console.log('L8 expected 500, no complaint, photo or success audit after rollback')
}

test('local authentication on rapihin_test', async t => {
  const { db, bindings, cleanup } = await authFixture(ids, key)
  t.after(cleanup)
  const api = await startApi({ port: 0, watch: false, bindings })
  t.after(() => api.stop())
  const proxy = await createServer({
    logLevel: 'silent',
    server: { host: '127.0.0.1', port: 5197, proxy: { '^/api(?:/|\\?|$)': 'http://127.0.0.1:' + api.port } },
  })
  t.after(() => proxy.close())
  await proxy.listen()
  const call = (path, body, cookie = '', extra = {}) => fetch(
    new URL('/api/auth/' + path, proxy.resolvedUrls.local[0]), {
      method: body === undefined ? 'GET' : 'POST',
      headers: { Origin: 'http://127.0.0.1:5173', 'Content-Type': 'application/json',
        'X-Rapihin-Request': '1', Cookie: cookie, ...extra },
      body: JSON.stringify(body),
    })
  async function issue(identifier, role = 'customer', purpose = 'register') {
    const response = await call(purpose, { identifier, role })
    assert.equal(response.status, 202)
    const result = await response.json()
    assert.deepEqual(Object.keys(result).sort(), ['challengeId', 'expiresIn'])
    ids.push(result.challengeId)
    return { identifier, challengeId: result.challengeId, code: localCode(key, result.challengeId) }
  }
  async function verify(payload) {
    const response = await call('verify-otp', payload)
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { authenticated: true })
    const header = response.headers.get('set-cookie')
    assert.ok(header.includes('HttpOnly') && header.includes('SameSite=Strict') && header.includes('Path=/api'))
    return header.split(';')[0]
  }

  const profile = (cookie, path, body) => call('profiles/' + path, body, cookie)
  const register = async role => verify(await issue(email(), role))
  await t.test('D2 matching, privacy, expiry and D3 exclusive assignment and cancellation', async dispatchTest => {
    const customer = await register('customer')
    const [area,other] = await (await profile(customer,'areas')).json()
    const order = (path,body) => call('orders/' + path,body,customer)
    const catalog = await (await order('catalog')).json()
    const tariff = catalog.services.find(s => s.area === area.id && s.name === 'Setrika Reguler').id
    await profile(customer,'addresses',{ action:'save',area:area.id,label:'Rumah',recipient:'Laras',
      phone:'081200000001',street:'Jl. Contoh 1' })
    const [address] = await (await profile(customer,'addresses')).json()
    const data = { tariff,address:address.id,perfume:catalog.perfumes[0].id,amount:1000,slot:'08:00',
      day:new Date(Date.now()+172800000).toISOString().slice(0,10) }
    const { fingerprint } = await (await order('estimate',data)).json()
    async function create() {
      const res = await order('create',{ ...data,fingerprint,key:randomUUID() })
      assert.equal(res.status,201)
      return (await res.json()).code
    }
    const code = await create()
    const coverage = (cookie, region, available = true) =>
      profile(cookie,'coverage',{ areas:[region.id],available })
    async function partner() {
      const cookie = await register('mitra')
      const { id } = await (await call('me',undefined,cookie)).json()
      await db.query(`INSERT INTO app.partner_profiles(user_id,experience,vehicle,status)
        VALUES ($1,'Setahun','Motor','aktif')`,[id])
      assert.equal((await coverage(cookie,area)).status,204)
      return cookie
    }
    const sync = async cookie => {
      const res = await call('dispatch/sync',{},cookie)
      assert.equal(res.status,200)
      return res.json()
    }
    const respond = (cookie,id,decision='accept') => call('dispatch/respond',{ id,decision },cookie)
    const first = async cookie => (await sync(cookie)).offers.find(o => o.code === code)
    assert.equal((await call('dispatch/sync',{},customer)).status,403)
    const a = await partner(), b = await partner(), c = await partner()
    await coverage(a,other)
    assert.equal(await first(a),undefined)
    await coverage(a,area)
    const initial = await first(a)
    assert.deepEqual(Object.keys(initial).sort(),['amount','area','code','end','expires','id','name','start','unit'])
    assert.equal((await first(a)).id,initial.id)
    assert.equal((await respond(b,initial.id)).status,409)
    await coverage(a,area,false)
    assert.equal((await respond(a,initial.id)).status,409)
    await coverage(a,area)
    await db.query(`UPDATE app.order_offers SET created_at=now()-interval '6 minutes',
      expires_at=now()-interval '1 minute' WHERE id=$1`,[initial.id])
    assert.equal((await respond(a,initial.id)).status,409)
    const x = await first(a)
    assert.notEqual(x.id,initial.id)
    assert.equal((await respond(c,(await first(c)).id,'decline')).status,204)
    assert.equal(await first(c),undefined)
    const y = await first(b)
    const second = await create()
    const spare = async cookie => (await sync(cookie)).offers.find(o => o.code === second)
    const extras = [await spare(a),await spare(b)]
    const attempts = await Promise.all([respond(a,x.id),respond(b,y.id)])
    assert.deepEqual(attempts.map(r => r.status).sort(),[204,409])
    const index = attempts.findIndex(r => r.status === 204)
    const winner = [a,b][index], loser = [b,a][index]
    assert.equal((await sync(winner)).task.address.street,'Jl. Contoh 1')
    assert.equal((await sync(loser)).task,null)
    assert.equal((await respond(winner,extras[index].id)).status,409)
    const current = async () => (await (await order('list')).json()).find(o => o.code === code)
    assert.equal((await current()).status,'accepted')
    const count = async () => (await db.query(`SELECT 1 FROM app.order_assignments x JOIN app.orders o
      ON o.id=x.order_id WHERE public_code=$1 AND ended_at IS NULL`,[code])).rowCount
    assert.equal(await count(),1)
    assert.equal((await order('cancel',{ code })).status,204)
    assert.equal(await count(),0)
    assert.equal((await sync(winner)).task,null)
    assert.deepEqual((await current()).history.map(e => e.status),['requested','accepted','cancelled'])
    assert.equal((await respond(winner,(await spare(winner)).id)).status,204)
    assert.equal((await order('cancel',{ code:second })).status,204)

    await dispatchTest.test('W2 assigned pickup, actual grams and pieces, W3 revision and single approval', async () => {
      const otherCustomer = await register('customer')
      const admin = await register('customer')
      const adminId = (await (await call('me',undefined,admin)).json()).id
      await db.query("INSERT INTO app.user_roles SELECT $1,id FROM app.roles WHERE code='admin'",[adminId])
      const quote = (actor,path,body) => call('quotes/' + path,body,actor)
      for (const unit of ['kg','pcs']) {
        const kg = unit === 'kg'
        const input = kg ? data : { ...data,amount:1,tariff:catalog.services.find(s => s.area === area.id && s.unit === 'pcs').id }
        const preview = await (await order('estimate',input)).json()
        const { code } = await (await order('create',{ ...input,key:randomUUID(),fingerprint:preview.fingerprint })).json()
        assert.ok(code)
        const partnerCookie = kg ? winner : loser
        const read = async () => (await (await order('list')).json()).find(o => o.code === code)
        const offer = (await sync(partnerCookie)).offers.find(o => o.code === code)
        assert.equal((await respond(partnerCookie,offer.id)).status,204)
        const thread = (await read()).assignment
        const talk = (actor,channel=thread,data={}) => call('chat/sync',{ code,thread:channel,...data },actor)
        const greeting = { key:randomUUID(),message:'Jemput di lobi' }
        const sent = await Promise.all([talk(customer,thread,greeting),talk(customer,thread,greeting)])
        assert.deepEqual(sent.map(r=>r.status),[200,200])
        assert.equal((await talk(customer,thread,{ ...greeting,message:'Beda' })).status,409)
        assert.equal((await talk(otherCustomer)).status,409)
        assert.equal((await talk(c)).status,409)
        assert.equal((await talk(customer,randomUUID())).status,409)
        const inboxRows = await (await talk(partnerCookie)).json()
        assert.deepEqual(inboxRows.map(m=>m.message),[greeting.message])
        const pickup = actor => quote(actor,'pickup',{ code,version:2 })
        const measure = (amount,version=3,extra={}) => quote(partnerCookie,'measure',{ code,version,amount,...extra })
        assert.equal((await pickup(customer)).status,403)
        assert.equal((await pickup(c)).status,409)
        assert.equal((await measure(1200,2)).status,409)
        assert.equal((await pickup(partnerCookie)).status,204)
        assert.equal((await pickup(partnerCookie)).status,409)
        assert.equal((await order('cancel',{ code })).status,409)
        assert.equal((await measure(kg ? 501 : 1.2)).status,400)
        assert.equal((await measure(1200,3,{ total:1 })).status,400)
        assert.equal((await measure(kg ? 1200 : 2)).status,204)
        const first = (await read()).quotes[0]
        assert.equal((await call('payments/issue',{ code,method:'QRIS' },customer)).status,409)
        assert.equal(first.total,kg ? '18400' : '40000')
        assert.equal((await measure(1200)).status,409)
        const decision = (actor,version,revision,extra={}) =>
          quote(actor,'decide',{ code,version,revision,decision:'approve',...extra })
        assert.equal((await decision(otherCustomer,4,1)).status,409)
        assert.equal((await decision(customer,4,1,{ decision:'dispute' })).status,400)
        assert.equal((await decision(customer,4,1,{ decision:'dispute',reason:'Cek ulang' })).status,204)
        assert.equal((await measure(kg ? 500 : 3,5)).status,204)
        assert.equal((await decision(customer,4,1)).status,409)
        assert.equal((await decision(customer,6,1)).status,409)
        const attempts = await Promise.all([decision(customer,6,2),decision(customer,6,2)])
        assert.deepEqual(attempts.map(r => r.status).sort(),[204,409])
        const final = await read()
        assert.equal(final.status,'payment')
        assert.deepEqual(final.history.map(h => h.status),['requested','accepted','pickup','review','disputed','review','payment'])
        assert.deepEqual(final.quotes.map(q => [q.revision,q.decision,q.total,q.reason]),
          [[1,'disputed',first.total,'Cek ulang'],[2,'approved',kg ? '17000' : '55000',null]])
        assert.deepEqual((await sync(partnerCookie)).task.quotes,final.quotes)
        const move = (next,version,actor=partnerCookie,details={}) =>
          call('dispatch/progress',{ code,version,next,...details },actor)
        assert.equal((await move('ironing',final.version)).status,409)
        // Simulate a nonzero rate frozen on this test item only. Never change shared tariffs.
        if (kg) await db.query(`UPDATE app.order_items SET commission_bps=1200
          WHERE order_id=(SELECT id FROM app.orders WHERE public_code=$1)`,[code])
        await checkPayments({ code,customer,otherCustomer,partnerCookie,read,call,bindings,db,sync,kg })
        const v = (await read()).version
        assert.equal((await move('ironing',v,customer)).status,403)
        assert.equal((await move('ironing',v,c)).status,409)
        assert.equal((await move('ready',v)).status,409)
        assert.equal((await move('ironing',v)).status,204)
        assert.equal((await move('ready',v)).status,409)
        assert.equal((await move('ready',v+1)).status,204)
        assert.equal((await move('returning',v+2)).status,204)
        assert.equal((await move('delivered',v+3,partnerCookie,{ recipient:'  ' })).status,400)
        const finish = () => move('delivered',v+3,partnerCookie,{ recipient:'Laras',note:'Di lobi' })
        const rate = (score,actor=customer) => call('quality/rate',{ code,score },actor)
        const image = kg ? { width:512,height:512,rgb:'AQID'.repeat(512*512) } : undefined
        const report = (actor=customer,photo=image) => call('quality/report',{ code,category:'quality',detail:'Masih kusut',photo },actor)
        assert.equal((await rate(4)).status,409)
        assert.equal((await report()).status,409)
        const delivery = await Promise.all([finish(),finish()])
        assert.deepEqual(delivery.map(r => r.status).sort(),[204,409])
        const done = await read()
        assert.equal(done.handover.recipient,'Laras')
        assert.equal(done.handover.note,'Di lobi')
        assert.equal(done.status,'delivered')
        assert.deepEqual(done.history.slice(-4).map(h => h.status),['ironing','ready','returning','delivered'])
        assert.equal(done.payments.filter(p => p.receipt).length,1)
        const after = await sync(partnerCookie)
        assert.equal(after.task,null)
        assert.equal(after.completed[0].code,code)
        assert.equal(after.completed[0].status,'held')
        assert.equal(after.completed[0].net,kg ? '6160' : '45000')
        assert.ok(!(await sync(c)).completed.some(i => i.code===code))
        const { rows } = await db.query(`SELECT e.service_amount,e.commission,e.net_amount,e.eligible_at,x.end_reason
          FROM app.orders o JOIN app.handovers h ON h.order_id=o.id JOIN app.earnings e ON e.order_id=o.id
          JOIN app.order_assignments x ON x.order_id=o.id AND x.ended_at IS NOT NULL WHERE o.public_code=$1`,[code])
        assert.deepEqual(rows,[{ service_amount:kg ? '7000':'45000',commission:kg ? '840':'0',
          net_amount:kg ? '6160':'45000',eligible_at:null,end_reason:'delivered' }])
        assert.equal((await (await profile(partnerCookie,'coverage')).json()).eligibleAreas.length,1)
        console.log('F2 F3 ordered progress, single handover, held net and capacity ok',unit)
        assert.equal((await rate(6)).status,400)
        assert.equal((await rate(4,otherCustomer)).status,409)
        assert.equal((await report(otherCustomer)).status,409)
        const once = async fn => assert.deepEqual((await Promise.all([fn(),fn()])).map(r=>r.status).sort(),[204,409])
        await once(() => rate(4))
        assert.equal((await read()).score,4)
        const stats = async actor => (await call('quality/stats',undefined,actor)).json()
        const ratings = async actor => (await (await call('quality/ratings',undefined,actor)).json()).items
        const moderation = { code,version:0,hidden:true,reason:'Periksa keluhan' }
        const moderate = (changes={},actor=admin) => call('quality/moderate',{ ...moderation,...changes },actor)
        assert.deepEqual(await stats(partnerCookie),[{ score:4,total:1 }])
        assert.deepEqual(await stats(c),[])
        assert.equal((await call('quality/stats',undefined,customer)).status,403)
        assert.equal((await call('quality/ratings',undefined,partnerCookie)).status,403)
        assert.equal((await moderate({},customer)).status,403)
        assert.equal((await moderate({ reason:'  ' })).status,400)
        assert.equal((await moderate({ hidden:false })).status,409)
        const owner = (await (await call('me',undefined,customer)).json()).id
        await db.query("INSERT INTO app.user_roles SELECT $1,id FROM app.roles WHERE code='admin'",[owner])
        try {
          assert.equal((await ratings(customer)).length,0)
          assert.equal((await moderate({},customer)).status,409)
        } finally {
          await db.query("DELETE FROM app.user_roles WHERE user_id=$1 AND role_id=(SELECT id FROM app.roles WHERE code='admin')",[owner])
        }
        await once(() => moderate())
        assert.deepEqual(await stats(partnerCookie),[])
        assert.equal((await read()).score,4)
        assert.equal((await ratings(admin)).find(r=>r.code===code).reason,moderation.reason)
        assert.equal((await moderate({ version:1,hidden:false,reason:'Terverifikasi' })).status,204)
        assert.equal((await moderate()).status,409)
        assert.deepEqual(await stats(partnerCookie),[{ score:4,total:1 }])
        const history = await db.query(`SELECT m.version,m.hidden,m.reason FROM app.rating_moderations m
          JOIN app.orders o ON o.id=m.order_id WHERE o.public_code=$1 ORDER BY m.version`,[code])
        assert.deepEqual(history.rows,[{ version:1,hidden:true,reason:moderation.reason },
          { version:2,hidden:false,reason:'Terverifikasi' }])
        const audit = await db.query(`SELECT a.action FROM app.audit_logs a JOIN app.orders o ON o.id=a.object_id
          WHERE o.public_code=$1 AND a.actor_id=$2 AND a.object_type='rating' ORDER BY a.action`,[code,adminId])
        assert.deepEqual(audit.rows.map(r=>r.action),['rating_hidden','rating_restored'])
        console.log('R2 R3 private statistics, moderation, restore and audit ok',unit)
        const dispute = async () => {
          assert.equal((await report(customer,{ width:1,height:1,rgb:'<x/>' })).status,400)
          assert.equal((await report(customer,{ width:513,height:1,rgb:'AAAA'.repeat(513) })).status,400)
          if (kg) {
            assert.equal((await report(customer,{ ...image,rgb:'A'.repeat(1052673) })).status,413)
            await checkPhotoRollback(db,code,report)
          }
          await once(() => report())
          const photo = actor => call('quality/photo/'+code,undefined,actor)
          assert.equal((await photo('')).status,401)
          assert.equal((await read()).complaint.photo,kg)
          assert.equal((await photo(otherCustomer)).status,404)
          assert.equal((await photo(partnerCookie)).status,403)
          if (kg) {
            for (const actor of [admin,customer]) {
              const response = await photo(actor)
              assert.match(response.headers.get('cache-control'),/no-store/)
              assert.deepEqual(await response.json(),image)
            }
            const views = await db.query(`SELECT a.actor_id FROM app.audit_logs a
              JOIN app.orders o ON o.id=a.object_id WHERE o.public_code=$1
              AND a.action='photo_viewed' AND a.object_type='complaint' AND a.outcome='success'`,[code])
            assert.deepEqual(views.rows.map(row=>row.actor_id).sort(),[owner,adminId].sort())
            console.log('L7 anonymous 401, two authorized reads audited')
            console.log('L9 512x512 round trip, invalid dimensions 400, oversized request 413')
          } else assert.equal((await photo(customer)).status,404)
          console.log('L2 validated pixels and restricted access ok',unit)
          assert.equal((await read()).complaint.status,'open')
          assert.equal((await talk(customer)).status,409)
          assert.equal((await talk(partnerCookie,'support')).status,409)
          assert.equal((await talk(otherCustomer,'support')).status,409)
          assert.equal((await talk(customer,'support',{ ...greeting,message:'Mohon bantuan' })).status,200)
          const supportRows = await (await talk(admin,'support')).json()
          assert.deepEqual(supportRows.map(m=>m.message),['Mohon bantuan'])
          assert.equal((await call('quality/queue',undefined,customer)).status,403)
          assert.ok((await (await call('quality/queue',undefined,admin)).json()).some(q=>q.code===code))
          const wallet = async () => (await call('wallet/summary',undefined,partnerCookie)).json()
          const amount = after.completed[0].net
          const s = await wallet()
          assert.deepEqual([s.available,s.held,s.disputed,s.unreleased],['0',amount,amount,'0'])
          assert.equal((await call('wallet/release',{},partnerCookie)).status,409)
          assert.equal((await call('wallet/withdraw',{ key:randomUUID(),amount },partnerCookie)).status,409)
          const escalate = () => call('quality/escalate',{ code,version:1,note:'Perlu tinjauan' },admin)
          await once(escalate)
          assert.equal((await wallet()).disputed,amount)
          const close = (actor,version=2) => call('quality/resolve',{ code,version,resolution:'Diperbaiki' },actor)
          assert.equal((await close(customer)).status,403)
          await once(() => close(admin))
          assert.equal((await read()).complaint.resolution,'Diperbaiki')
          assert.equal((await talk(customer,'support')).status,409)
          console.log('C2 chat isolation, replay and closure ok',unit)
          const reopen = actor => call('quality/reopen',{ code,version:3,note:'Belum selesai' },actor)
          assert.equal((await reopen(otherCustomer)).status,409)
          await once(() => reopen(customer))
          assert.equal((await wallet()).disputed,amount)
          assert.equal((await close(admin)).status,409)
          assert.equal((await close(admin,4)).status,204)
          assert.deepEqual((await read()).complaint.events.map(e=>e.action),['report','escalate','resolve','reopen','resolve'])
          console.log('E2 escalation, stale closure, renewed hold and five events ok',unit)
          assert.equal((await wallet()).disputed,'0')
          console.log('Q2 Q3 rating, complaint, hold and admin resolution ok',kg?'held':'available')
        }
        const charge = kg ? '17000':'55000'
        const reopenPaid = version => call('quality/reopen',{ code,version,note:'Tinjau refund' },customer)
        const refundData = { code,amount:charge,key:randomUUID(),note:'Kompensasi lokal',version:8 }
        const refund = (changes={},actor=admin) => call('quality/refund',{ ...refundData,...changes },actor)
        await checkWallet(call,partnerCookie,c,otherCustomer,after.completed[0].net,dispute,kg,async failed => {
          if (!failed) {
            assert.equal((await reopenPaid(5)).status,204)
            assert.equal((await refund({ version:6 })).status,409)
          } else {
            const held = await (await call('wallet/summary',undefined,partnerCookie)).json()
            assert.equal(held.disputed,after.completed[0].net)
            assert.equal((await call('quality/resolve',{ code,version:6,resolution:'Cek ulang' },admin)).status,204)
          }
        })
        assert.equal((await reopenPaid(7)).status,204)
        assert.equal((await refund({},customer)).status,403)
        assert.equal((await refund({ amount:charge+'0' })).status,409)
        const repeat = await Promise.all([refund(),refund()])
        assert.deepEqual(repeat.map(r=>r.status),[204,204])
        assert.equal((await refund({ key:randomUUID() })).status,409)
        const refunded = (await read()).complaint
        assert.deepEqual([refunded.status,refunded.refund,refunded.events.length],['resolved',charge,9])
        const reconciled = await (await call('wallet/summary',undefined,partnerCookie)).json()
        assert.deepEqual([reconciled.available,reconciled.held,reconciled.consistent,reconciled.history.length],['0','0',true,6])
        console.log('K2 pending, failed hold, paid, duplicate and reconciled refund ok',charge)
      }
    })
  })

  await t.test('O1 reject overlapping tariff windows', async () => {
    await db.query('BEGIN')
    try {
      await assert.rejects(db.query(`INSERT INTO app.tariffs(service_id,area_id,unit,rate,minimum,
        delivery,commission_bps,valid_from) SELECT service_id,area_id,unit,rate,minimum,delivery,
        commission_bps,now() FROM app.tariffs LIMIT 1`), { code: '23P01' })
    } finally { await db.query('ROLLBACK') }
  })

  await t.test('O2 pricing and O3 private, repeatable checkout and cancellation', async () => {
    const a = await register('customer')
    const b = await register('customer')
    const order = (path, data, cookie = a) => call('orders/' + path,data,cookie)
    assert.equal((await order('catalog',undefined,await register('mitra'))).status,403)
    const catalog = await (await order('catalog')).json()
    const [first,second] = await (await profile(a,'areas')).json()
    const service = (area,name) => catalog.services.find(s => s.area === area && s.name === name).id
    const data = { action: 'save', area: first.id, label: 'Rumah', recipient: 'Laras',
      phone: '081200000001', street: 'Jl. Contoh 1' }
    assert.equal((await profile(a,'addresses',data)).status,204)
    const [address] = await (await profile(a,'addresses')).json()
    const entry = { address: address.id, tariff: service(first.id,'Setrika Reguler'),
      amount: 500, perfume: catalog.perfumes[0].id, day: new Date(Date.now()+172800000).toISOString().slice(0,10), slot: '08:00' }
    const estimate = changes => order('estimate',{ ...entry,...changes })
    const quote = await (await estimate()).json()
    assert.equal(quote.total,'17000')
    assert.equal((await (await estimate({ amount: 1200 })).json()).total,'18400')
    const pcs = service(first.id,'Perawatan Bahan Sensitif')
    assert.equal((await (await estimate({ tariff: pcs,amount: 2 })).json()).total,'40000')
    for (const bad of [{ amount: 501 },{ amount: 30100 },{ tariff: pcs,amount: 1.2 },{ total: 1 },
      { day: '2020-01-01' },{ day: '2030-02-30' },{ slot: '20:00' },{ tariff: service(second.id,'Setrika Reguler') }]) {
      assert.equal((await estimate(bad)).status,400)
    }
    assert.equal((await order('estimate',entry,b)).status,400)
    const payload = { ...entry,key: randomUUID(),fingerprint: quote.fingerprint }
    const create = changes => order('create',{ ...payload,...changes })
    assert.equal((await create({ amount: 900 })).status,409)
    const attempts = await Promise.all([create(),create()])
    assert.deepEqual(attempts.map(r => r.status).sort(),[200,201])
    const [one,two] = await Promise.all(attempts.map(r => r.json()))
    assert.equal(one.code,two.code)
    assert.equal((await create({ amount: 1200 })).status,409)
    await profile(a,'addresses',{ ...data,id: address.id,street: 'Alamat baru' })
    assert.equal((await create({ key: randomUUID() })).status,409)
    assert.equal((await create()).status,200)
    const read = async cookie => (await order('list',undefined,cookie)).json()
    const list = await read(a)
    assert.equal(list.length,1)
    assert.equal(list[0].address.street,data.street)
    assert.equal(list[0].estimate,'17000')
    assert.deepEqual(await read(b),[])
    const cancel = cookie => order('cancel',{ code: one.code },cookie)
    assert.equal((await cancel(b)).status,409)
    assert.equal((await cancel(a)).status,204)
    assert.equal((await cancel(a)).status,409)
    assert.deepEqual((await read(a))[0].history.map(h => h.status),['requested','cancelled'])
  })

  await t.test('A2 concurrent addresses, privacy, main and archive', async () => {
    const a = await register('customer')
    const b = await register('customer')
    const areas = await (await profile(a, 'areas')).json()
    const addr = (cookie, data) => profile(cookie, 'addresses', data)
    const read = async cookie => (await addr(cookie)).json()
    const data = { action: 'save', area: areas[0].id, label: 'Rumah', recipient: 'Laras',
      phone: '081200000001', street: 'Jl. Contoh 1' }
    assert.equal((await addr(a, { ...data, phone: 'salah' })).status, 400)
    assert.equal((await addr(a, { ...data, area: randomUUID() })).status, 409)
    const responses = await Promise.all([addr(a,data),addr(a,{ ...data, label: 'Kantor' })])
    assert.deepEqual(responses.map(r => r.status), [204,204])
    const list = await read(a)
    assert.deepEqual(list.map(r => r.main), [true,false])
    assert.deepEqual(await read(b), [])
    const id = list[1].id
    const temporary = (await db.query(
      "INSERT INTO app.service_areas(code,name) VALUES ($1,'Area tes') RETURNING id", [randomUUID()])).rows[0].id
    try {
      assert.equal((await addr(a, { ...data, id, area: temporary })).status, 204)
      await db.query('UPDATE app.service_areas SET active=false WHERE id=$1', [temporary])
      assert.equal((await addr(a, { action: 'main', id })).status, 409)
      assert.equal((await addr(a, { ...data, id, area: temporary })).status, 409)
    } finally {
      await db.query('UPDATE app.addresses SET area_id=$1 WHERE id=$2', [data.area,id])
      await db.query('DELETE FROM app.service_areas WHERE id=$1', [temporary])
    }
    for (const body of [{ ...data,id },{ action: 'main',id },{ action: 'archive',id }]) {
      assert.equal((await addr(b,body)).status, 409)
    }
    assert.equal((await addr(a,{ ...data,id,note: 'Pagar' })).status, 204)
    assert.equal((await addr(a,{ action: 'main',id })).status, 204)
    assert.equal((await addr(a,{ action: 'archive',id })).status, 409)
    assert.equal((await addr(a,{ action: 'archive',id: list[0].id })).status, 204)
    const remaining = await read(a)
    assert.deepEqual(remaining.map(r => [r.id,r.main,r.note]), [[id,true,'Pagar']])
    assert.equal((await profile(a, 'coverage')).status, 403)
  })

  await t.test('A3 eligibility by active profile, area and availability', async () => {
    const m = await register('mitra')
    const id = (await (await call('me', undefined, m)).json()).id
    const [a,b] = await (await profile(m, 'areas')).json()
    const save = (areas, available = true) => profile(m, 'coverage', { areas, available })
    const read = async () => (await (await profile(m, 'coverage')).json()).eligibleAreas
    assert.equal((await profile(m, 'addresses')).status, 403)
    assert.equal((await profile(m, 'mitra', { experience: 'Satu tahun', vehicle: 'Motor', revision: 0 })).status, 204)
    assert.equal((await save([a.id])).status, 409)
    await db.query("UPDATE app.partner_profiles SET status='aktif' WHERE user_id=$1", [id])
    assert.deepEqual(await read(), [])
    assert.equal((await save([])).status, 400)
    assert.equal((await save([a.id,a.id])).status, 400)
    assert.equal((await save([a.id,b.id])).status, 204)
    assert.deepEqual(await read(), [a.id,b.id])
    assert.equal((await save([b.id],false)).status, 204)
    assert.deepEqual(await read(), [])
    assert.equal((await save([b.id])).status, 204)
    assert.equal((await save([randomUUID()])).status, 409)
    assert.deepEqual(await read(), [b.id])
    await db.query("UPDATE app.partner_profiles SET status='ditangguhkan' WHERE user_id=$1", [id])
    assert.deepEqual(await read(), [])
    assert.equal((await save([b.id])).status, 409)
  })

  await t.test('P2 private customer profile and role gates', async () => {
    const a = await register('customer')
    const b = await register('customer')
    assert.equal((await profile('', 'customer')).status, 401)
    assert.equal((await profile(a, 'hr')).status, 403)
    assert.equal((await profile(a, 'mitra')).status, 403)
    const data = { preferredName: 'Rara' }
    assert.equal((await profile(a, 'customer', { ...data, id: randomUUID() })).status, 400)
    assert.equal((await profile(a, 'customer', data)).status, 204)
    assert.deepEqual(await (await profile(a, 'customer')).json(), data)
    assert.equal(await (await profile(b, 'customer')).json(), null)
  })

  await t.test('P3 revision, concurrent review, training, rejection and audit', async () => {
    const staff = await register('customer')
    const reviewer = (await (await call('me', undefined, staff)).json()).id
    await db.query("INSERT INTO app.user_roles SELECT $1,id FROM app.roles WHERE code='hr'", [reviewer])
    const m = await register('mitra')
    const other = await register('mitra')
    const id = (await (await call('me', undefined, m)).json()).id
    const data = { experience: '2 tahun', vehicle: 'Motor', revision: 0 }
    const submit = (cookie, body) => profile(cookie, 'mitra', body)
    const read = async cookie => (await profile(cookie, 'mitra')).json()
    const review = { id, revision: 1, reason: 'Lengkapi', decision: 'revisi' }
    assert.equal((await submit(m, { ...data, status: 'aktif' })).status, 400)
    assert.equal((await submit(m, data)).status, 204)
    assert.equal(await read(other), null)
    assert.equal((await profile(m, 'hr', review)).status, 403)
    assert.equal((await profile(m, 'training', { material: randomUUID() })).status, 409)
    assert.equal((await profile(staff, 'hr', { ...review, decision: 'aktif' })).status, 400)
    assert.equal((await profile(staff, 'hr', review)).status, 204)
    assert.equal((await read(m)).reason, 'Lengkapi')
    assert.equal((await submit(m, { ...data, revision: 1 })).status, 204)
    assert.equal((await profile(staff, 'hr', review)).status, 409)
    const approve = () => profile(staff, 'hr', { ...review, revision: 2, decision: 'training', reason: 'OK' })
    assert.deepEqual((await Promise.all([approve(), approve()])).map(r => r.status).sort(), [204,409])
    const pending = await read(m)
    assert.equal(pending.status, 'training')
    assert.equal((await profile(m, 'training', { material: randomUUID() })).status, 409)
    assert.equal((await profile(m, 'training', { material: pending.material.id })).status, 204)
    assert.equal((await read(m)).status, 'aktif')
    assert.equal((await submit(other, data)).status, 204)
    const otherId = (await (await call('me', undefined, other)).json()).id
    assert.equal((await profile(staff, 'hr', { ...review, id: otherId, decision: 'ditolak' })).status, 204)
    assert.equal((await submit(other, { ...data, revision: 1 })).status, 409)
    assert.equal((await read(other)).status, 'ditolak')
    assert.equal((await db.query('SELECT 1 FROM app.hr_verifications WHERE partner_id=$1', [id])).rowCount, 2)
    assert.equal((await db.query("SELECT 1 FROM app.audit_logs WHERE object_id=$1 AND action='partner_activate'", [id])).rowCount, 1)
  })

  await t.test('registration, session, logout, login and revoked access', async () => {
    const identifier = email()
    const registration = await issue(identifier.toUpperCase())
    const cookie = await verify({ ...registration, displayName: 'Demo' })
    const me = await call('me', undefined, cookie)
    assert.equal(me.status, 200)
    assert.equal(me.headers.get('cache-control'), 'no-store')
    const user = await me.json()
    assert.equal(user.displayName, 'Demo')
    assert.deepEqual(user.roles, ['customer'])
    assert.equal((await call('logout', {}, cookie)).status, 204)
    assert.equal((await call('me', undefined, cookie)).status, 401)
    const second = await verify(await issue(identifier, 'customer', 'login'))
    assert.ok(second !== cookie)
    await db.query("UPDATE app.users SET status='suspended' WHERE id=$1", [user.id])
    assert.equal((await call('me', undefined, second)).status, 401)
    await db.query("UPDATE app.users SET status='active' WHERE id=$1", [user.id])
    await db.query('DELETE FROM app.user_roles WHERE user_id=$1', [user.id])
    assert.equal((await call('me', undefined, second)).status, 401)
    const audit = await db.query('SELECT action FROM app.audit_logs WHERE actor_id=$1', [user.id])
    assert.deepEqual(audit.rows.map(r => r.action).sort(), ['login', 'logout', 'register'])
  })

  await t.test('phone normalization and one winner for concurrent OTP verification', async () => {
    const phone = '0812' + String(randomBytes(4).readUInt32BE()).padStart(10, '0').slice(0, 8)
    const challenge = await issue(phone, 'mitra')
    const payload = { ...challenge, identifier: '+62' + phone.slice(1), role: 'admin' }
    const responses = await Promise.all([call('verify-otp', payload), call('verify-otp', payload)])
    assert.deepEqual(responses.map(r => r.status).sort(), [200, 401])
    const cookie = responses.find(r => r.ok).headers.get('set-cookie').split(';')[0]
    const user = await (await call('me', undefined, cookie)).json()
    assert.deepEqual(user.roles, ['mitra'])
    const wrongRole = await issue(phone, 'admin', 'login')
    assert.equal((await call('verify-otp', wrongRole)).status, 401)
    const duplicate = await issue(phone, 'customer')
    assert.equal((await call('verify-otp', duplicate)).status, 401)
    assert.equal((await call('login', { identifier: phone, role: 'mitra' })).status, 429)
  })

  await t.test('destination binding, failed attempts and expiry', async () => {
    const challenge = await issue(email())
    const wrong = challenge.code === '000000' ? '111111' : '000000'
    assert.equal((await call('verify-otp', { ...challenge, identifier: email() })).status, 401)
    for (let i = 0; i < 4; i++) {
      assert.equal((await call('verify-otp', { ...challenge, code: wrong })).status, 401)
    }
    assert.equal((await call('verify-otp', challenge)).status, 401)
    const expired = randomUUID()
    ids.push(expired)
    await db.query(`INSERT INTO app.auth_challenges
      (id,purpose,channel,destination_hash,provider_ref,max_attempts,created_at,expires_at)
      SELECT $1,purpose,channel,destination_hash,$2,5,now()-interval '10 minutes',now()-interval '1 minute'
      FROM app.auth_challenges WHERE id=$3`, [expired, 'customer:' + randomUUID(), challenge.challengeId])
    assert.equal((await call('verify-otp', { ...challenge, challengeId: expired, code: localCode(key, expired) })).status, 401)
  })

  await t.test('no public staff provisioning, invalid input or cross-origin mutations', async () => {
    const input = { identifier: email(), role: 'customer' }
    for (const role of ['admin', 'hr']) assert.equal((await call('register', { ...input, role })).status, 403)
    assert.equal((await call('register', input, '', { Origin: 'https://example.test' })).status, 403)
    assert.equal((await call('login', input, '', { 'X-Rapihin-Request': '' })).status, 403)
    assert.equal((await call('verify-otp', null)).status, 400)
    assert.equal((await call('me')).status, 401)
    const unknown = await issue(email(), 'hr', 'login')
    assert.equal((await call('verify-otp', unknown)).status, 401)
    assert.equal((await call('register', { ...input, identifier: 'a'.repeat(5000) })).status, 413)
    const other = await startApi({ port: 0, watch: false, bindings: { ...bindings, APP_ENV: 'production' } })
    try {
      assert.equal((await fetch('http://127.0.0.1:' + other.port + '/api/auth/me')).status, 404)
    } finally { await other.stop() }
  })
})

async function checkPayments({ code,customer,otherCustomer,partnerCookie,read,call,bindings,db,sync,kg }) {
  const issue = (method,actor=customer) => call('payments/issue',{ code,method },actor)
  const simulate = (reference,kind,actor=customer) => call('payments/simulate',{ reference,kind },actor)
  const amount = kg ? '17000' : '55000'
  assert.equal((await issue('VA',otherCustomer)).status,409)
  assert.equal((await issue('VA',partnerCookie)).status,403)
  assert.equal((await call('payments/issue',{ code,method:'VA',amount:'1' },customer)).status,400)
  const [a,b] = await Promise.all([issue('QRIS'),issue('QRIS')])
  assert.equal(a.status,200)
  const { reference:first } = await a.json()
  assert.equal((await b.json()).reference,first)
  assert.equal((await issue('VA')).status,409)
  assert.equal((await simulate(first,'paid',otherCustomer)).status,409)
  assert.equal((await simulate(first,'failed')).status,200)
  assert.equal((await read()).payments[0].status,'failed')
  const { reference:old } = await (await issue('VA')).json()
  await db.query(`UPDATE app.payments SET created_at=now()-interval '16 minutes',
    expires_at=now()-interval '1 minute' WHERE external_id=$1`,[old])
  assert.equal((await simulate(old,'paid')).status,409)
  assert.equal((await read()).payments.find(p => p.reference === old).status,'expired')
  const method = kg ? 'QRIS' : 'VA'
  const { reference } = await (await issue(method)).json()
  const notice = { event:randomUUID(),reference,amount,currency:'IDR',kind:'paid' }
  const post = (event,signature) => call('payments/webhook',event,'',{
    'X-Local-Signature':signature ?? createHmac('sha256',bindings.LOCAL_PAYMENT_KEY)
      .update(JSON.stringify(event)).digest('hex'),
  })
  const send = async changes => (await (await post({ ...notice,event:randomUUID(),...changes })).json()).outcome
  assert.equal((await post(notice,'a'.repeat(64))).status,401)
  assert.equal(await send({ amount:'1' }),'mismatch')
  assert.equal(await send({ currency:'USD' }),'mismatch')
  const unknown = randomUUID()
  try {
    assert.equal(await send({ reference:unknown }),'unmatched')
  } finally {
    await db.query('DELETE FROM app.payment_events WHERE external_id=$1 AND payment_id IS NULL',[unknown])
  }
  assert.equal((await read()).status,'payment')
  const concurrent = await Promise.all([post(notice),post(notice)])
  const outcomes = await Promise.all(concurrent.map(async r => (await r.json()).outcome))
  assert.deepEqual(outcomes.sort(),['applied','duplicate'])
  assert.equal(await send({ kind:'expired' }),'ignored')
  assert.equal(await send({ reference:old }),'reconcile')
  const final = await read()
  assert.equal(final.status,'paid')
  assert.deepEqual(final.payments.map(p => [p.reference,p.status]),
    [[reference,'paid'],[first,'failed'],[old,'reconcile']])
  assert.equal(final.payments.filter(p => p.receipt).length,1)
  assert.equal(final.payments[0].receipt.details.total,amount)
  assert.equal(final.payments[0].receipt.details.revision,2)
  assert.equal(final.payments[0].receipt.details.method,method)
  assert.equal(final.history.filter(h => h.status==='paid').length,1)
  assert.equal((await issue('QRIS')).status,409)
  assert.equal((await sync(partnerCookie)).task.status,'paid')
  console.log('B2 and B3 approved amount, expiry, duplicate webhook and reconciliation ok',method)
}

async function checkWallet(call,owner,other,customer,amount,dispute,kg,review) {
  const api = (path,data,actor=owner) => call('wallet/'+path,data,actor)
  const summary = async (available,held,reserved='0') => {
    const s = await (await api('summary')).json()
    assert.deepEqual([s.available,s.held,s.reserved,s.consistent],[available,held,reserved,true])
    return s
  }
  const race = async fn => {
    const pair = await Promise.all([fn(),fn()])
    assert.deepEqual(pair.map(r => r.status).sort(),[200,409])
    return pair.findIndex(r => r.ok)
  }
  assert.equal((await api('summary',undefined,customer)).status,403)
  assert.deepEqual((await (await api('summary',undefined,other)).json()).history,[])
  assert.equal((await summary('0',amount)).history.length,1)
  const withdraw = (key=randomUUID()) => api('withdraw',{ key,amount })
  assert.equal((await withdraw()).status,409)
  if (kg) await dispute()
  await race(() => api('release',{}))
  if (!kg) await dispute()
  await summary(amount,'0')
  assert.equal((await api('withdraw',{ key:randomUUID(),amount:'1' })).status,409)
  const keys = [randomUUID(),randomUUID()]
  let i = 0
  const key = keys[await race(() => withdraw(keys[i++]))]
  const { id } = (await summary('0',amount,amount)).transfers[0]
  assert.equal((await (await withdraw(key)).json()).id,id)
  const settle = (outcome,actor=owner) => api('simulate',{ id,outcome },actor)
  assert.equal((await settle('paid',other)).status,409)
  assert.equal((await settle('unknown')).status,200)
  assert.equal((await withdraw()).status,409)
  assert.equal((await summary('0',amount,amount)).transfers[0].status,'unknown')
  await review(false)
  await race(() => settle('failed'))
  await review(true)
  assert.equal((await (await withdraw(key)).json()).id,id)
  await summary(amount,'0')
  const retry = await (await withdraw()).json()
  assert.notEqual(retry.id,id)
  await race(() => api('simulate',{ id:retry.id,outcome:'paid' }))
  assert.equal((await settle('paid')).status,409)
  const final = await summary('0','0')
  assert.deepEqual(final.transfers.map(t => t.status),['paid','failed'])
  assert.deepEqual(final.history.map(t => t.kind).sort(),['earned','failed','paid','release','reserve','reserve'])
  console.log('S2 S3 ownership, release, replay, unknown, failure and single payout ok',amount)
}
