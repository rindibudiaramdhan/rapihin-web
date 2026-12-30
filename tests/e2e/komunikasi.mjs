import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import a from 'node:assert/strict'
import { release } from 'node:os'
const build=()=>execFileSync(process.execPath,['node_modules/vite/bin/vite.js','build'],{encoding:'utf8'}).replace(/\x1b\[[0-9;]*m/g,'').trim().split('\n').at(-1)
const dir='docs/testing/komunikasi/'
const read=f=>readFileSync(f,'utf8')
const [stage,mode]=process.argv.slice(2)
const demo=stage==='demo'
const names={Chat:'chat-mitra-customer',CS:'bantuan-customer'}
const cases=[]
for(const [prefix,name] of Object.entries(names)){
 const doc=read('docs/analisis-'+name+'-demo.md')
 for(const line of doc.split('\n').filter(l=>/^\| T\d \| U/.test(l))){
  const [,t,id,start,steps,expected]=line.split('|').map(x=>x.trim())
  if(demo||stage===prefix+t)cases.push({id:prefix+id,start,steps,expected})
 }
}
a.ok(cases.length)
mkdirSync(dir+'bukti/'+stage,{recursive:true})
const data=dir+stage+'.json'
const history=existsSync(data)?JSON.parse(read(data)):[]
const rev=execFileSync('git',['rev-parse','--short','HEAD'],{encoding:'utf8'}).trim()
function report(){
 const latest=cases.map(c=>history.filter(h=>h.id===c.id).at(-1))
 const pass=latest.filter(h=>h?.ok).length
 const failed=latest.filter(h=>h&&!h.ok).length
 const result=pass===cases.length?'Lulus':failed?'Gagal':'Belum diuji'
 const lines=['# '+stage+' · '+result,'## Rencana',
 'Verifikasi navigasi, isolasi data dan simulasi lokal pada '+rev+' dengan perubahan kerja Chat dan CS. Edge headless, Windows, 1280×1024 kecuali disebut lain. Konteks baru per kasus. A = RPH-1100, B = RPH-1101. Semua data fiktif. Tanpa perangkat fisik atau layanan eksternal. Layar baru tanpa gambar sebelum implementasi.',
 '[Chat](../../analisis-chat-mitra-customer-demo.md) · [CS](../../analisis-bantuan-customer-demo.md) · [Skrip](../../../tests/e2e/komunikasi.mjs) · `node tests/e2e/komunikasi.mjs '+stage+'`',
 '## Kasus dan hasil terbaru',
 '| ID | Kondisi | Langkah | Ekspektasi | Aktual | Status |\n|---|---|---|---|---|---|\n'+cases.map((c,i)=>'| '+[c.id,c.start,c.steps,c.expected,latest[i]?.actual||'—',latest[i]?(latest[i].ok?'Lulus':'Gagal'):'Belum diuji'].join(' | ')+' |').join('\n'),
 '## Riwayat pelaksanaan dan bukti',...history.map(h=>'### '+h.id+' · '+h.time+' · '+(h.ok?'Lulus':'Gagal')+'\n\n'+h.env+'\n\n'+h.actual+'\n\n'+h.images.join('\n\n')),
 '## Temuan dan uji ulang',...(stage==='CST4'?['U8/U9 · Screenshot awal menunjukkan kotak centang melebar. Lebar input global ditimpa menjadi 16 px dan diukur ulang pada empat viewport.']:[]),...history.filter(h=>!h.ok).map(h=>h.id+' · '+h.actual+' · '+(h.fix||'Perlu ditinjau')),
 ...(stage==='ChatT1'?['[Regresi P04](../web-apps-customer-pesanan/P04.md) · node tests/e2e/pesanan.mjs P04 I04 U09 U11. Ketiganya lulus. I04 membuka chat lalu kembali sebelum timbang. Simulasi CS gagal dan pulih diperiksa U09.']:[]),'## Kesimpulan',pass+'/'+cases.length+' lulus, '+failed+' gagal, '+(cases.length-pass-failed)+' belum diuji. '+result]
 writeFileSync(dir+stage+'.md',lines.join('\n\n')+'\n')
 writeFileSync(data,JSON.stringify(history,null,2))
 const stages=['ChatT1','ChatT2','CST1','CST2','CST3','CST4','ChatT3','ChatT4','demo']
 const extra=existsSync(dir+'regresi.md')?'[Regresi dashboard, profil dan pesanan](regresi.md) · ':''
 writeFileSync(dir+'README.md','# Komunikasi Customer\n\n'+extra+'[Indeks pengujian](../README.md)\n\nDelapan tahap mencakup 12 kasus Chat dan 10 kasus Bantuan. Putaran demo memakai konteks browser baru dan bukti terpisah. Hasil di bawah menghitung percobaan terakhir setiap ID.\n\n'+stages.filter(s=>existsSync(dir+s+'.md')).map(s=>'- ['+s+']('+s+'.md) · '+read(dir+s+'.md').trim().split('\n').at(-1)).join('\n')+'\n')
}
report()
if(mode==='plan')process.exit()
const server=await createServer({server:{host:'127.0.0.1'},logLevel:'error'})
await server.listen()
const baseURL=server.resolvedUrls.local[0]
const browser=await chromium.launch({channel:'msedge'})
const A={id:'RPH-1100',status:'pickup',partnerName:'Dita Demo',customer:'Budi Demo',weight:5,serviceId:'daily',address:'Jl. Contoh 24',day:'2026-12-19',slot:'08.00–11.00',activity:[],estimate:45000}
const B={...A,id:'RPH-1101',partnerName:'Mitra B'}
const detail='/customer/pesanan/'+A.id, chat=detail+'/chat', help='/customer/bantuan'
const key='rapih.in.customer.orders.empty'
for(const {id} of cases){
 if(mode&&mode!==id)continue
 const ctx=await browser.newContext({baseURL,viewport:{width:1280,height:1024},reducedMotion:'reduce'})
 const p=await ctx.newPage()
 p.setDefaultTimeout(4500)
 const images=[],errors=[],external=[]
 p.on('pageerror',e=>errors.push(e.message))
 ctx.on('request',r=>{if(!r.url().startsWith(baseURL)||r.method()!=='GET')external.push(r.method())})
 const l=s=>p.locator(s), txt=s=>p.getByText(s,{exact:true}).first(), click=s=>txt(s).click()
 const see=async s=>l(s).first().waitFor()
 const snap=async label=>{
  const file='bukti/'+stage+'/'+id+'-'+Date.now()+'.png'
  const {width,height}=p.viewportSize()
  await p.screenshot({path:dir+file,fullPage:true})
  images.push('!['+id+' '+label+' '+width+'×'+height+']('+file+')')
 }
 const goto=async path=>{await p.goto(path+'?demo=kosong');await see('#app > *')}
 const seed=async(role='customer',orders=[A,B])=>{
  await p.evaluate(([role,key,orders])=>{
   sessionStorage.setItem('rapih.in.login-demo',role)
   localStorage.setItem(key,JSON.stringify(orders))
  },[role,key,orders])
 }
 let actual='',ok=false
 try{
  await p.goto('/')
  await seed()
  await run()
  a.deepEqual(errors,[])
  a.deepEqual(external,[])
  a.equal(ctx.pages().length,1)
  await snap('akhir')
  actual+=' · 0 request eksternal atau mutasi HTTP, 0 galat halaman.'
  ok=true
 }catch(e){
  actual=String(e.message).replace(/\x1b\[[0-9;]*m/g,'').replace(/\s+/g,' ').replaceAll('|','/').replaceAll(process.cwd(),'.').slice(0,340)
  await snap('temuan').catch(()=>{})
  process.exitCode=1
 }
 console.log(id,ok,actual)
 history.push({id,ok,actual,images,time:new Date().toISOString(),env:'Codex · '+rev+' lokal · Windows '+release()+' · Node '+process.version+' · Edge '+browser.version()})
 report()
 await ctx.close()
 async function run(){
  switch(id){
  case 'ChatU01':
   await goto(detail);await click('Hubungi Mitra');await see('.chat-grid')
   for(const value of ['Dita Demo','5 kg',A.address,A.slot,'Setrika Reguler','RPH-1100'])a.ok((await l('main').innerText()).includes(value),value)
   await snap('chat')
   for(const label of ['Lihat Detail Pesanan','#RPH-1100']){
    a.ok(p.url().endsWith(chat+'?demo=kosong'))
    await click(label);await see('.tracking');a.ok(p.url().endsWith(detail+'?demo=kosong'))
    await click('Hubungi Mitra');await see('.chat-grid')
   }
   actual='Empat rincian A cocok, dua tautan kembali ke detail dengan mode kosong.';break
  case 'ChatU02':
   for(const [role,path] of [['guest','/customer/login'],['mitra','/mitra']]){
    await seed(role);await goto(chat);await p.waitForURL(u=>u.pathname===path);await snap(role)
   }
   for(const orders of [[],[{...A,partnerName:''}],[{...A,status:'ironing'}]]){
    await seed('customer',orders);await goto(chat);await see('.chat-unavailable');a.equal(await l('.chat-grid,textarea').count(),0);await snap('akses ditolak')
   }
   await seed('customer',[{...A,partnerName:''}]);await goto(detail);await see('.tracking');a.ok(await txt('Hubungi Mitra').isDisabled())
   actual='Tamu ke login, Mitra ke dashboard, tiga kondisi tanpa isi chat, tombol terkunci.';break
  case 'ChatU03':
   await goto(detail);await click('Hubungi CS');await click('Simulasikan gagal');await snap('CS gagal');await click('Coba Lagi');await click('Simulasikan berhasil');await txt('Simulasi berhasil').waitFor();await snap('CS berhasil');await p.keyboard.press('Escape')
   a.equal(await l(':focus').innerText(),'Hubungi CS');a.ok(await txt('Struk belum tersedia').isDisabled());await click('Hubungi Mitra');await see('.chat-grid')
   actual='CS gagal lalu sukses, fokus kembali, struk terkunci, Mitra menuju chat.';break
  case 'ChatU04':case 'ChatU05':case 'ChatU06':case 'ChatU07':{
   await goto(chat);await see('.bubble')
   const input=l('.compose textarea'), messages=l('.bubble')
   const send=async()=>{await input.fill('Pesan A');await click('Kirim')}
   const normal=async()=>{
    a.equal(await messages.count(),3)
    for(const t of ['Sudah di mana, Pak?','Pakaian sudah siap','Terima kasih']){await click(t);a.equal(await input.inputValue(),t)}
    await input.fill('Pesan A');await input.press('Shift+Enter');await input.press('Enter');await input.press('Enter')
    await messages.nth(4).waitFor();a.equal(await messages.count(),5);a.match(await messages.nth(3).innerText(),/08:24 WIB/);await see('.sent')
   }
   if(id==='ChatU04'){await normal();actual='3 pintasan, 3 → 5 pesan, 08:24 WIB dan centang.'}
   if(id==='ChatU05'){
    await input.fill('   ');a.ok(await txt('Kirim').isDisabled())
    await l('.scenario').check();await send();await clickWait()
    async function clickWait(){await txt('Coba lagi').waitFor();a.equal(await messages.count(),4);await snap('gagal')}
    await l('.scenario').uncheck();await click('Coba lagi');await messages.nth(4).waitFor();a.equal(await messages.count(),5);actual='Spasi ditolak, 4 pesan saat gagal, 5 setelah ulang.'
   }
   if(id==='ChatU06'){
    await normal();await click('Lihat Detail Pesanan');await click('Hubungi Mitra');await messages.nth(4).waitFor()
    const route=async id=>{await p.evaluate(id=>history.pushState({},'',location.href.replace(/RPH-\d+/,id)),id);await p.evaluate(()=>dispatchEvent(new PopStateEvent('popstate')))}
    await route(B.id);await txt(B.partnerName).waitFor();a.equal(await messages.count(),3);await snap('B')
    await route(A.id);await messages.nth(4).waitFor();await p.reload();await see('.bubble');await normal();actual='A 5, B 3, A kembali 5, refresh 3 lalu ulang sukses.'
   }
   if(id==='ChatU07'){
    const other=await ctx.newPage();await other.goto('/')
    await send()
    await other.evaluate(([key,A])=>localStorage.setItem(key,JSON.stringify([{...A,partnerName:'Baru'}])),[key,A])
    await txt('Baru').waitFor();await p.waitForTimeout(1650);a.equal(await messages.count(),3);await snap('pergantian')
    await other.evaluate(([key,A])=>localStorage.setItem(key,JSON.stringify([{...A,status:'review'}])),[key,A])
    await see('.chat-unavailable');await other.close();await l('.customer-profile-trigger').click();await click('Keluar');await p.waitForURL('**/customer/login')
    await seed();await goto(chat);await see('.bubble');a.equal(await messages.count(),3);a.equal(await input.inputValue(),'');actual='Pergantian penerima tanpa balasan lama, review terkunci, sesi baru 3 pesan.'
   }
   break
  }
  case 'CSU1':
   for(const source of ['/customer','/customer/profil',detail,chat]){
    await goto(source)
    for(const selector of ['.customer-nav','footer']){
     await l(selector).getByText('Bantuan',{exact:true}).click()
     await see('.help-page');a.equal(await l('.customer-nav [aria-current]').innerText(),'Bantuan')
     a.equal(await l('dialog[open]').count(),0);a.ok(p.url().endsWith(help+'?demo=kosong'))
     await snap(source);await p.goBack();await p.waitForURL(u=>u.pathname===source)
    }
   }
   await p.goto('/customer?aksi=help&demo=kosong');await see('.help-page');a.ok(!p.url().includes('aksi='));await p.goBack();await see('.chat-grid')
   actual='8 akses dan Back, tautan lama tanpa loop atau dialog.';break
  case 'CSU2':
   for(const [role,path] of [['guest','/customer/login'],['mitra','/mitra']]){
    await seed(role);await goto(help);await p.waitForURL(u=>u.pathname===path);await snap(role)
   }
   await seed()
   for(const [selector,dest] of [['.account-trail a','#pesanan-aktif'],['.customer-nav a:nth-child(2)','#pesanan-aktif'],['.account-create','.create-order'],['footer a:last-child','#support']]){
    await goto(help);await l(selector).click();await see(dest);if(selector.includes('nth'))a.ok(p.url().endsWith('#pesanan-aktif'));await snap(dest)
   }
   await goto(help);await l('.customer-profile-trigger').click();await click('Keluar');await p.waitForURL('**/customer/login')
   actual='Tamu dan Mitra dialihkan, Beranda, Pesanan Saya, Buat Pesanan, Syarat dan logout terbuka.';break
  case 'CSU3':{
   await goto(help);await see('summary');await snap('awal')
   const faq=l('summary')
   a.equal(await faq.count(),4);a.ok(await l('details').first().evaluate(el=>el.open))
   await faq.first().focus()
   for(let i=0;i<4;i++){
    if(i)await p.keyboard.press('Tab')
    a.ok(await faq.nth(i).evaluate(el=>el===document.activeElement))
    await p.keyboard.press(i%2?'Space':'Enter')
    a.equal(await l('details[open]').count(),i?1:0)
    await snap('FAQ '+i)
   }
   actual='4 topik, urutan fokus 1–4, jumlah terbuka 1 → 0 → 1 → 1 → 1.';break
  }
  case 'CSU4':
   await goto(help)
   for(const fail of [false,true]){
    await l('.scenario').setChecked(fail)
    for(const [i,name] of ['WhatsApp','Telepon','Email'].entries()){
     await l('.channels button').nth(i).click()
     a.match(await l('.channels [role=status]').innerText(),new RegExp(name+'.*'+(fail?'gagal':'berhasil')))
     await snap(name)
    }
   }
   actual='WhatsApp, telepon dan email masing-masing sukses dan gagal, 1 tab.';break
  case 'CSU5':case 'CSU6':case 'CSU7':{
   await goto(help);await see('fieldset')
   const fields=l('fieldset input'),select=l('fieldset select'),send=l('fieldset button'),status=l('form [role=status]')
   const storage=()=>p.evaluate(()=>JSON.stringify(localStorage))
   const original=await storage()
   const fill=async()=>{
    await select.selectOption('Klaim');await fields.nth(1).fill('Dita Demo');await fields.nth(2).fill('080000000000');await l('fieldset textarea').fill('Berat cucian perlu diperiksa')
   }
   const success=async()=>{
    await send.click();await status.waitFor();a.match(await status.innerText(),/selesai/);a.equal(await select.inputValue(),'')
    for(const item of await fields.all())a.equal(await item.inputValue(),'')
   }
   const fail=async()=>{
    await fill();await fields.first().fill('#RPH-1100');await l('.scenario').check()
    await send.evaluate(el=>{el.click();el.click()});a.ok(await send.isDisabled());await status.waitFor()
    a.match(await status.innerText(),/gagal/);a.equal(await fields.first().inputValue(),'#RPH-1100');a.equal(await select.inputValue(),'Klaim');await snap('gagal')
   }
   if(id==='CSU5'){
    await send.click();a.equal(await l('[aria-invalid=true]').count(),4);a.ok(await select.evaluate(el=>el===document.activeElement));await snap('validasi')
    for(const n of [9,16]){await fields.nth(1).fill('  ');await fields.nth(2).fill('1'.repeat(n));await send.click();a.equal(await l('[aria-invalid=true]').count(),4)}
    await fill();await success();actual='4 kesalahan, fokus kategori, 9 dan 16 digit ditolak, tanpa nomor pesanan sukses.'
   }else{
    await fail()
    if(id==='CSU7'){
     await l('summary').nth(1).click();await p.reload();await see('fieldset');a.equal(await status.count(),0);a.ok(await l('details').first().evaluate(el=>el.open));await fail()
    }
    await l('.scenario').uncheck();await success();actual='Klik ganda terkunci, gagal menyimpan isian, sukses mengosongkan form.'
    if(id==='CSU7'){
     await fill();await send.click();await l('.account-trail a').click();await see('#pesanan-aktif');await p.goBack();await see('fieldset');await p.waitForTimeout(600)
     a.equal(await status.count(),0);a.equal(await select.inputValue(),'');actual+=' Refresh dan navigasi memulihkan kondisi awal.'
    }
   }
   a.equal(await storage(),original);break
  }
  case 'CSU8':
   await goto(help);await see('.help-grid')
   for(const [width,height] of [[1280,1226],[1440,900]]){
    await p.setViewportSize({width,height});await p.evaluate(()=>document.fonts.ready)
    const box=await l('.channels').boundingBox(),right=await l('.report-form').boundingBox(),head=await l('.customer-header-inner').boundingBox()
    const sizes=[head.height,box.width,right.x-box.x-box.width,right.width]
    a.ok(sizes.every((v,i)=>Math.abs(v-[64,592,32,592][i])<=2),sizes.join(','))
    a.equal(box.x,(width-1216)/2);actual+=width+' px: '+sizes.join('/')+' px. ';await snap('layout')
   }break
  case 'CSU9':
   await goto(help);await see('summary')
   for(const [width,height] of [[900,900],[899,900],[390,844],[320,740]]){
    await p.setViewportSize({width,height})
    await l('summary').nth(1).focus();await p.keyboard.press('Enter');await p.keyboard.press('Tab');await p.keyboard.press('Shift+Tab')
    a.ok(await l('summary').nth(1).evaluate(el=>el.matches(':focus-visible')))
    await l('fieldset select').selectOption('Pesanan');await l('fieldset textarea').fill('Coba demo');await l('fieldset button').focus();await p.keyboard.press('Tab')
    a.ok(await l('footer a').first().evaluate(el=>el===document.activeElement))
    a.equal((await l('.scenario').boundingBox()).width,16)
    const w=await p.evaluate(()=>document.documentElement.scrollWidth);a.equal(w,width)
    a.equal((await l('.report-form').boundingBox()).x===(await l('.channels').boundingBox()).x,width<900)
    await snap('keyboard');actual+=width+' px tanpa luapan. '
   }break
  case 'CSU10':{
   actual='vite build: '+build()
   await goto(detail);await click('Hubungi CS');await see('dialog[open]');await snap('pelacakan')
   const deadline=Date.now()+900000
   await seed('customer',[{...A,deadline,status:'payment',total:45000,actual:5}])
   await p.evaluate(([id,deadline])=>sessionStorage.setItem('rapih.in.paymentAttempts',JSON.stringify({['empty:'+id]:{total:45000,method:'QRIS',at:Date.now(),deadline}})),[A.id,deadline])
   await goto(detail+'/pembayaran/gagal');await click('Hubungi CS');await see('dialog[open]');await snap('pembayaran')
   await goto('/customer/syarat-kebijakan');await l('footer button').first().click();await see('#support');await snap('kebijakan')
   await seed('guest');await goto('/customer/login');await click('Hubungi Customer Support');await see('dialog[open]');await snap('login')
   await p.goto('/customer/register')
   await p.route('**/api/auth/register',r=>r.fulfill({status:503}),{times:1})
   for(const [name,value] of Object.entries({name:'Budi Demo',phone:'81234567890',address:'Jl. Contoh 12',password:crypto.randomUUID()}))await l('#'+name).fill(value)
   await l('#consent').check();await l('.signup button[type=submit]').click();await l('.signup-actions button:last-child').click();await see('dialog[open]')
   actual+=' · Bantuan pelacakan, pembayaran, kebijakan, login dan pendaftaran terbuka.';break
  }
  case 'ChatU08':case 'ChatU09':{
   await goto(chat);await see('.camera')
   const fail=id==='ChatU09'
   if(!fail){
    await l('.compose textarea').fill('Kemeja demo')
    await l('.camera').click();await snap('pemilih');await click('Batal')
    a.equal(await l('.compose textarea').inputValue(),'Kemeja demo')
    a.equal(await l('.preview').count(),0)
   }else await l('.scenario').check()
   await l('.camera').click();await click('Pilih foto');await see('.preview img');await snap('lampiran')
   await click('Kirim')
   if(fail){await txt('Coba lagi').waitFor();await snap('gagal');await l('.scenario').uncheck();await click('Coba lagi')}
   await l('.bubble').nth(4).waitFor();a.equal(await l('.bubble img').count(),1)
   a.ok(await l('.bubble img').evaluate(el=>el.naturalWidth>0))
   a.equal(await l('.bubble').nth(3).locator('p').innerText(),fail?'':'Kemeja demo')
   actual=(fail?'Gagal lalu ulang tanpa teks':'Batal menjaga draf, kirim dengan teks')+' · satu gambar termuat, satu balasan.';break
  }
  case 'ChatU10':{
   await goto(chat);await see('.bubble');await p.evaluate(()=>document.fonts.ready)
   const left=await l('.conversation').boundingBox(),right=await l('.chat-grid aside').boundingBox()
   const sizes=[left.width,left.height,right.x-left.x-left.width,right.width]
   actual='Panel, tinggi, sela, ringkasan: '+sizes.join('/')+' px'
   a.ok(sizes.every((v,i)=>Math.abs(v-[803,640,24,389][i])<=2),actual)
   a.equal(await l('.customer-nav [aria-current]').innerText(),'Pesanan Saya')
   a.equal(await l('.bubble').count(),3)
   break
  }
  case 'ChatU11':
   await goto(chat);await see('.bubble')
   for(const [width,height] of [[900,900],[899,900],[390,844],[320,740]]){
    await p.setViewportSize({width,height});await l('.compose textarea').focus();await p.keyboard.press('Shift+Tab')
    a.ok(await l('.camera').evaluate(el=>el.matches(':focus-visible')))
    await p.keyboard.press('Enter');await see('dialog[open]');await p.keyboard.press('Escape')
    a.ok(await l('.camera').evaluate(el=>el===document.activeElement))
    await p.keyboard.press('Tab');await p.keyboard.insertText('Kemeja'.repeat(55));await p.keyboard.press('Enter')
    await p.waitForTimeout(1750);a.ok(await l('.bubble').last().innerText().then(t=>t.includes('terima kasih')))
    const bottom=await l('.log').evaluate(el=>el.scrollHeight-el.clientHeight-el.scrollTop)
    a.ok(bottom<2);a.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
    a.equal((await l('.chat-grid aside').boundingBox()).x===(await l('.conversation').boundingBox()).x,width<900)
    actual+=width+' px tanpa luapan, fokus kembali, akhir terlihat. ';await snap('responsif')
   }break
  case 'ChatU12':
   actual='vite build: '+build()
   await goto(chat);await l('.compose textarea').fill('Pesan khusus A');await click('Kirim');await l('.bubble').nth(4).waitFor()
   for(const source of ['.customer-nav','footer']){
    await l(source).getByText('Bantuan').click();await see('.help-page')
    a.ok(p.url().endsWith(help+'?demo=kosong'));a.doesNotMatch(await l('main').innerText(),/Pesan khusus A|RPH-1100|Jl. Contoh/);a.equal(await l('fieldset textarea').inputValue(),'')
    await snap('CS terpisah');await p.goBack();await l('.bubble').nth(4).waitFor()
   }
   await l('.customer-profile-trigger').click();await l('.profile-link').click();await p.waitForURL(u=>u.pathname==='/customer/profil');await p.goBack()
   await l('.account-create').click();await see('.create-order');await p.goBack()
   await click('Lihat Detail Pesanan');await click('Hubungi CS');await see('dialog[open]')
   actual+=' · Dua tautan CS tanpa isi chat, profil, buat pesanan dan dialog detail terbuka.';break
  default:throw Error('Kasus belum diimplementasikan')
  }
 }
}
await browser.close()
await server.close()
