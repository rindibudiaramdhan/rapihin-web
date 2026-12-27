import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {appendFileSync, mkdirSync} from 'node:fs'

const stage = process.argv[2]
const root = 'docs/testing/setrika/'
const dir = stage + '-' + Date.now()
mkdirSync(root + dir)
const server = await createServer({server:{host:'127.0.0.1',port:5187,strictPort:true}})
await server.listen()
const browser = await chromium.launch({channel:'msedge'})
const baseURL = 'http://127.0.0.1:5187'
const detail = '/mitra?setrika=RPH-1043'
let page, ctx, id, outside
function log(msg) {
  console.log(msg)
  appendFileSync(root+(stage==='demo'?'demo':'README')+'.md',msg+'\n\n')
}
log('### '+dir+' · '+new Date().toISOString()+' · Edge '+browser.version())
async function fresh() {
  await ctx?.close()
  ctx = await browser.newContext({baseURL,viewport:{width:1280,height:1280}})
  await ctx.addInitScript(()=>sessionStorage.setItem('rapih.in.login-demo','mitra'))
  outside = []
  ctx.on('request',r=>{if(!r.url().startsWith('blob:'+baseURL+'/') && new URL(r.url()).origin!==baseURL||r.method()!=='GET') outside.push(r.method()+' '+new URL(r.url()).protocol)})
  page = await ctx.newPage()
  page.setDefaultTimeout(5500)
}
async function snap(name) {
  const file = dir+'/'+id+'-'+name+'.png'
  await page.screenshot({path:root+file,fullPage:true})
  log('!['+id+' '+name+']('+file+')')
}
async function task(n,selector) {
  const card = page.locator('#task-RPH-'+n)
  await page.locator('.working').waitFor()
  if(!await card.count()) await page.locator('.working .more').click()
  return card.locator(selector)
}
async function scenario(key,fn) {
  id=key
  await fresh()
  try {
    const result=await fn()
    assert.deepEqual(outside,[])
    log(id+' Lulus · '+result+' · 0 permintaan luar atau non-GET.')
  } catch(e) {
    await snap('gagal')
    log(id+' Gagal · '+e.message.split('\n')[0])
    console.error(e)
    process.exitCode=1
  }
}
const ui = sel=>page.locator('.ironing '+sel)
const open = async()=>{await page.goto(detail);await ui('.work').waitFor()}
try {
if(stage==='T1'||stage==='demo'){
  await scenario('U1',async()=>{
    await page.goto('/mitra')
    const btn=await task(1043,'.detail')
    await btn.focus()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Tab')
    assert(await btn.evaluate(b=>b.matches(':focus-visible')))
    await page.keyboard.press('Enter')
    await ui('.work').waitFor()
    await page.evaluate(()=>document.fonts.ready)
    await snap('desktop')
    const a=await ui('.work').boundingBox(), b=await ui('.summary').boundingBox()
    const widths=[a.width,b.x-a.x-a.width,b.width]
    widths.forEach((n,i)=>assert(Math.abs(n-[699,24,493][i])<=4))
    assert.match(await ui('.total').innerText(),/Rp\s*24\.000/)
    assert.deepEqual([...new Set((await page.locator('.ironing').innerText()).match(/RP\w-\d+/g))],['RPH-1043'])
    await ui('nav a').click()
    await page.locator('.working').waitFor()
    return 'Fokus, Enter, RPH-1043, Rp24.000, kembali. Ukuran px '+widths
  })
  await scenario('U2',async()=>{
    for(const [width,height] of [[390,844],[768,1024]]){
      await page.setViewportSize({width,height})
      await open()
      await ui('footer').scrollIntoViewIfNeeded()
      await snap(width)
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      if(width===390)assert((await ui('.summary').boundingBox()).y>(await ui('.work').boundingBox()).y)
    }
    await page.goto('/mitra?setrika=XXX')
    await ui('[role=status]').waitFor()
    assert.equal(await ui('button').count(),0)
    await snap('invalid')
    return '390 satu kolom, kedua ukuran tanpa luapan, XXX tanpa tombol'
  })
}
if(stage==='T2'||stage==='demo'){
  await scenario('U3',async()=>{
    await open()
    const checks=ui('input[type=checkbox]')
    const seconds=async()=> (await ui('output').innerText()).split(':').reduce((n,v)=>60*n+Number(v),0)
    const start=await seconds()
    await page.waitForTimeout(5000)
    const elapsed=await seconds()-start
    assert(Math.abs(elapsed-5)<=1 && start>=1456)
    assert(await checks.nth(2).isDisabled())
    await checks.nth(2).dispatchEvent('click')
    assert(await ui('.finish').isDisabled())
    for(const i of [1,2,2]){
      await checks.nth(i).press('Space')
      assert.equal(await ui('.finish').isEnabled(),await ui('input:checked').count()===3)
      await snap('step'+i+'-'+await ui('input:checked').count())
    }
    assert.equal(await ui('input:checked').count(),2)
    return 'Timer +'+elapsed+' detik, langkah 3 terkunci awal, 2/3 → 3/3 → 2/3'
  })
  await scenario('U4',async()=>{
    await open()
    const pick=ui('input[type=file]')
    const jpg=await page.screenshot({type:'jpeg'})
    const buffer=Buffer.alloc(5000001)
    jpg.copy(buffer)
    await ui('textarea').fill('Demo')
    for(const [type,data,valid] of [['jpeg',buffer.subarray(0,5000000),true],['png',await page.screenshot(),true],['gif',Buffer.from('GIF89a'),false],['jpeg',buffer,false]]){
      await pick.setInputFiles({name:'demo.'+type,mimeType:'image/'+type,buffer:data})
      if(valid) {
        await ui('img').evaluate(img=>img.decode())
        await snap(type)
        await ui('.draft button').click()
        assert.equal(await ui('img').count(),0)
      } else {
        await ui('[role=alert]').waitFor()
        await snap('invalid-'+type)
      }
    }
    await ui('input[type=checkbox]').nth(1).check()
    await pick.setInputFiles({name:'demo.jpg',mimeType:'image/jpeg',buffer:jpg})
    await page.reload()
    await ui('.work').waitFor()
    assert.equal(await ui('input:checked').count(),1)
    assert.equal(await ui('textarea').inputValue(),'')
    assert.equal(await ui('img').count(),0)
    await snap('reset')
    return 'JPG 5 MB dan PNG terbaca, hapus berhasil, GIF dan 5.000.001 byte ditolak, refresh 1/3 tanpa draf'
  })
}
if(stage==='T3'||stage==='demo'){
  const button = name=>page.getByRole('button',{name,exact:true})
  async function complete(p){
    const checks=p.locator('.work input[type=checkbox]')
    await checks.nth(1).check()
    await checks.nth(2).check()
    await p.locator('.finish').evaluate(b=>{b.click(); b.click()})
    await p.locator('.ironing-result .back').click()
    await p.locator('.working').waitFor()
  }
  async function verify(){
    const order=await page.evaluate(()=>JSON.parse(localStorage.getItem('rapih.in.customer.orders')).find(o=>o.id==='RPH-1043'))
    assert.equal(order.status,'ready')
    assert.match(order.ironedDay,/^\d{4}-\d\d-\d\d$/)
    assert.equal(order.activity.filter(e=>e.label==='Selesai disetrika').length,1)
    assert.equal(order.total,24000)
    log('RPH-1043 · ready ×1 · '+order.ironedDay+' · Rp24.000')
  }
  await scenario('U5',async()=>{
    await open()
    await ui('textarea').fill('Contoh')
    await ui('input[type=file]').setInputFiles({name:'demo.png',mimeType:'image/png',buffer:await page.screenshot()})
    await ui('img').evaluate(img=>img.decode())
    const contact=button('Hubungi Pelanggan')
    await contact.press('Enter')
    await button('Simulasikan gagal').click()
    await ui('dialog').getByText('Simulasi gagal').waitFor()
    await snap('gagal-kontak')
    await button('Coba lagi').click()
    await button('Simulasikan berhasil').click()
    await ui('dialog').getByText('Simulasi berhasil').waitFor()
    await snap('berhasil')
    await page.keyboard.press('Escape')
    assert(await contact.evaluate(b=>b===document.activeElement))
    return 'Gagal, coba lagi, berhasil, Esc dan fokus kembali'
  })
  await scenario('U6',async()=>{
    for(let n=1;n<=2;n++){
      if(n===2)await fresh()
      await page.goto('/mitra')
      await (await task(1043,'.action')).click()
      await ui('.work').waitFor()
      assert.equal(await ui('input:checked').count(),1)
      await complete(page)
      await page.locator('#task-RPH-1043').getByText('Siap diantar').waitFor()
      await snap('siap-'+n)
      await page.reload()
      await page.locator('.working').waitFor()
      await verify()
      assert.deepEqual(outside,[])
    }
    return 'Dua sesi bersih, klik ganda tetap satu transisi per sesi'
  })
  await scenario('U7',async()=>{
    await open()
    const other=await ctx.newPage()
    other.setDefaultTimeout(6000)
    await other.goto(detail)
    await complete(other)
    await ui('[role=status]').waitFor()
    assert.equal(await ui('.finish').count(),0)
    await snap('konflik')
    await verify()
    await ui('nav a').click()
    await (await task(1041,'.detail')).click()
    await page.getByText('Detail Penjemputan Pesanan #RPH-1041').waitFor()
    await snap('pickup')
    await page.goto('/mitra')
    await (await task(1044,'.action')).click()
    await page.locator('#task-RPH-1044').getByText('Lanjut setrika').waitFor()
    await (await task(1044,'.detail')).click()
    await ui('.work').waitFor()
    assert.equal(await ui('input:checked').count(),0)
    assert.match(await ui('output').innerText(),/^00:00:0[0-4]$/)
    await snap('baru')
    return 'Bagian UI dua tab terkunci, pickup 1041 terbuka, 1044 mulai nol. Regresi npm dilaporkan terpisah.'
  })
}
} finally {
  await browser.close()
  await server.close()
}
