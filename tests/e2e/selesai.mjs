import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {appendFileSync} from 'node:fs'
const stage=process.argv[2], root='docs/testing/selesai/', run=Date.now()
const report=root+(stage==='demo'?'demo':'README')+'.md'
const log=s=>{console.log(s);appendFileSync(report,'\n'+s+'\n')}
const server=await createServer({server:{host:'127.0.0.1',port:5196,strictPort:true}})
await server.listen()
const baseURL='http://127.0.0.1:5196', browser=await chromium.launch({channel:'msedge'})
const detail='/mitra?setrika=RPH-1043', result='/mitra?selesaiSetrika=RPH-1043'
let p,c,id,out
const key='rapih.in.customer.orders'
const read=(n=1043)=>p.evaluate(([key,n])=>JSON.parse(localStorage.getItem(key)).find(o=>o.id==='RPH-'+n),[key,n])
const loc=s=>p.locator(s)
async function fresh(width=1280,height=901){
 await c?.close()
 c=await browser.newContext({baseURL,viewport:{width,height}})
 await c.addInitScript(()=>sessionStorage.setItem('rapih.in.login-demo','mitra'))
 c.on('request',r=>{if(new URL(r.url()).origin!==baseURL||r.method()!=='GET')out++})
 c.setDefaultTimeout(5000)
 p=await c.newPage()
}
async function snap(name,page=p){
 const file=run+'-'+id+'-'+name+'.png'
 await page.screenshot({path:root+file,fullPage:true})
 log('!['+id+' '+name+']('+file+')')
}
async function finish(){
 assert(await loc('.finish').isDisabled())
 for(const item of await loc('.work input[type=checkbox]').all())await item.check()
 await loc('.finish').evaluate(b=>{b.click();b.click()})
 await loc('.ironing-result .back').waitFor()
 assert.equal(await loc('.queue [role=status]').count(),0)
}
async function check(){
 const o=await read()
 assert.equal(o.status,'ready')
 assert.equal(o.activity.filter(e=>e.label==='Selesai disetrika').length,1)
 assert.equal(o.actual,2);assert.equal(o.total,24000)
 assert(o.ironingSeconds>=1456 && o.ironedDay)
 return o.ironingSeconds
}
const cases={
 async U1(){
  await p.goto(detail);await loc('.finish').waitFor();await snap('awal')
  await finish();const seconds=await check();await snap('hasil')
  await p.reload();await loc('main').first().waitFor()
  assert.equal(await check(),seconds)
  return 'ready ×1, 2 kg, Rp24.000, '+seconds+' detik tetap setelah refresh'
 },
 async U2(){
  const b=await c.newPage();await b.goto(detail);await b.locator('.finish').waitFor()
  await p.goto(detail);await loc('.finish').waitFor();await finish()
  await b.locator('.ironing [role=status]').waitFor()
  assert.equal(await b.locator('.finish').count(),0);await check();await snap('konflik',b)
  await fresh()
  await p.addInitScript(()=>{Storage.prototype.setItem=()=>{throw Error('blocked')}})
  await p.goto(detail);await loc('.finish').waitFor();await finish()
  await p.getByText(/Penyimpanan browser/).first().waitFor();await snap('peringatan')
  await p.reload();assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),null)
  return 'Tab kedua kehilangan tombol, satu transisi. Peringatan tampil dan data sementara tidak tersimpan'
 },
 async U3(){
  await p.goto(detail);await loc('.finish').waitFor();await finish();await p.reload()
  await loc('.queue').waitFor();await p.evaluate(()=>document.fonts.ready)
  assert.equal(await loc('.queue article').count(),3)
  assert.match(await loc('.ironing-result h1').innerText(),/RPH-1043/)
  assert.match(await loc('.ironing-result nav').innerText(),/RPH-1043/)
  const dims=[]
  for(const [s,x,y,w,h] of [['.summary',32,140,699,616],['.queue',755,140,493,616],['.summary dl div',65,426,200,110],['.back',65,588,309,52],['.queue article',788,223,427,165],['.queue article button',1061,336,138,36]]){
   const b=await loc('.ironing-result '+s).first().boundingBox()
   const actual=[b.x,b.y,b.width,b.height].map(Math.round)
   dims.push(s+' '+actual)
   log(s+' '+actual)
   assert(actual.every((v,i)=>Math.abs(v-[x,y,w,h][i])<=3),s+' '+actual)
  }
  for(const [width,height] of [[1280,901],[1050,800],[390,844]]){
   await p.setViewportSize({width,height});await snap('w'+width)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   if(width<768)assert((await loc('.queue').boundingBox()).y>(await loc('.back').boundingBox()).y)
  }
  return 'Tiga kartu, ID sama, tanpa luapan. x,y,w,h '+dims.join(' / ')
 },
 async U4(){
  await p.goto(detail);await loc('.finish').waitFor();await finish()
  await p.evaluate(k=>{
   const a=JSON.parse(localStorage.getItem(k));delete a.find(o=>o.id==='RPH-1043').ironingSeconds
   localStorage.setItem(k,JSON.stringify(a));localStorage.setItem('rapih.in.mitra.available','false')
  },key)
  await p.reload();await loc('.queue').waitFor()
  assert.equal(await loc('.summary dd').first().innerText(),'—')
  assert.match(await loc('.queue').innerText(),/tidak tersedia/)
  assert.equal(await loc('.queue button').count(),0);await snap('lama')
  const before=await p.evaluate(k=>localStorage.getItem(k),key)
  for(const n of [9999,1042]){
   await p.goto(result.replace('1043',n))
   await loc('.ironing-result [role=status] a').waitFor();await snap('id'+n)
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),before)
  }
  return 'Durasi —, tidak tersedia, dua ID ditolak tanpa mutasi'
 },
 async U5(){
  for(const width of [1280,390]){
   await fresh(width,width===390?844:901)
   await p.addInitScript(()=>window.addEventListener('storage',e=>e.stopImmediatePropagation()))
   await p.goto(detail);await loc('.finish').waitFor();await finish()
   await loc('.back').focus();await p.keyboard.press('Tab')
   assert(await loc('.queue button').first().evaluate(b=>b.matches(':focus-visible')))
   await snap('fokus'+width)
   await p.keyboard.press('Enter')
   await loc('.queue [role=status]').waitFor()
   assert.equal((await read(1047)).status,'accepted')
   assert.equal(await loc('.queue button').count(),2)
   assert(await loc('.queue button').first().evaluate(b=>b===document.activeElement))
   const tab=await c.newPage();await tab.goto('/mitra')
   await tab.evaluate(k=>{
    const items=JSON.parse(localStorage.getItem(k))
    items.find(o=>o.id==='RPH-1046').status='cancelled'
    localStorage.setItem(k,JSON.stringify(items))
   },key)
   await loc('.queue button').first().click()
   assert.match(await loc('.queue [role=status]').innerText(),/berubah/)
   assert.equal((await read(1046)).status,'cancelled');await snap('konflik'+width)
   await loc('.queue button').evaluate(b=>{b.click();b.click()})
   await p.getByText('Belum ada tawaran baru.').waitFor()
   assert.equal((await read(1045)).activity.length,1)
   assert.match(await loc('.queue [role=status]').innerText(),/1045 diterima/)
   assert(await loc('.back').evaluate(b=>b===document.activeElement))
   await snap('kosong'+width)
   for(const item of await loc('.ironing-result footer button').all()){
    await item.click();await loc('dialog[open]').waitFor()
    await p.keyboard.press('Escape');await loc('dialog[open]').waitFor({state:'hidden'})
    assert(await item.evaluate(b=>b===document.activeElement))
   }
  }
  return 'Dua viewport, Tab dan Enter, konflik tidak tertimpa, klik ganda satu peristiwa, antrean kosong, Escape dan fokus kembali'
 },
 async U6(){
  for(let i=1;i<=2;i++){
   await fresh();await p.goto('/mitra');await loc('.working').waitFor()
   const card='#task-RPH-1043'
   if(!await loc(card).count())await loc('.working .more').click()
   await loc(card+' .action').click();await loc('.finish').waitFor();await finish()
   assert.equal(await loc('.queue button').count(),3)
   await loc('.queue button').first().click();await p.reload();await loc('.queue').waitFor()
   assert.equal(await loc('.queue button').count(),2)
   assert.equal((await read(1047)).status,'accepted')
   await check();await snap('ulang'+i)
   await loc('.back').click();await loc(card+':focus').waitFor()
   await loc(card+' .detail').click();await loc('.back').click()
   await loc(card+' .action').click()
   await loc(card).getByText('Dalam pengantaran').waitFor()
   assert.equal((await read()).status,'returning');await snap('antar'+i)
   await p.addInitScript(()=>sessionStorage.setItem('rapih.in.login-demo','customer'))
   await p.goto('/customer');await loc('.history-toggle').waitFor()
   const row=loc('tr.active-order[data-order="RPH-1043"]')
   if(!await row.count())await loc('.history-toggle').click()
   assert.match(await row.innerText(),/Dalam pengantaran/)
   await snap('customer'+i)
  }
  return 'Dua sesi bersih, tiga tawaran awal, satu diterima, fokus tugas, akses ulang dan returning aktif di Customer'
 },
}
log('### '+stage+' · '+new Date().toISOString()+' · Codex · Edge '+browser.version()+' · node tests/e2e/selesai.mjs '+stage)
try{
 for(const [i,entry] of Object.entries(cases).entries()){
  if(stage!=='demo' && stage!=='T'+(1+Math.floor(i/2)))continue
  id=entry[0];out=0;await fresh()
  try{
   const actual=await entry[1]()
   assert.equal(out,0)
   log(id+' Lulus · '+actual+' · 0 permintaan luar/non-GET')
  }catch(e){
   await snap('gagal');log(id+' Gagal · '+e.message.split('\n')[0]);console.error(e);process.exitCode=1
  }
 }
}finally{await browser.close();await server.close()}
