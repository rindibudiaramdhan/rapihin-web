import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { release } from 'node:os'
import { relative, sep } from 'node:path'
import assert from 'node:assert/strict'

const replay = process.argv[2] === 'demo'
const n = replay ? 8 : Number(process.argv[2])
const isolated = process.env.PROFILE_EVIDENCE
const root = isolated || 'docs/testing/profil-customer'
const reportLink = path => relative(root, path).split(sep).join('/')
const read = path => readFileSync(path,'utf8').replaceAll('\r','')
const plan = read('docs/analisis-profil-alamat-customer-demo.md')
const rows = replay ? ['1280 × 1074','390 × 844'].map((viewport,i)=>[
  '', 'Demo', 'U8.'+(i+1)+' · '+viewport, 'Sesi baru dan akun Customer demo',
  'Masuk lewat Bantuan masuk, ubah profil Dita dan avatar, buka keamanan, tambah A3, jadikan utama, ubah alamat, batalkan lalu konfirmasi hapus K1, buka dan tutup checkout, kembali ke profil, refresh dan keluar.',
  'Dua kartu awal menjadi tiga lalu dua. A3 utama memuat Jl. Contoh 9. Pesanan tidak berubah, catatan pesanan kosong, refresh memulihkan R1 dan K1, logout menuju login.',
]) : plan.split('\n').filter(l=>l.startsWith('| T'+n+' | U'+n+'.')).map(l=>l.split('|').map(x=>x.trim()))
assert(rows.length)
const title = replay ? 'Uji ulang alur demo' : plan.split('### Uji T'+n+' · ')[1].split('\n')[0]
const slug = replay ? 'demo' : 'tahap-'+n
const stageName = replay ? 'Alur demo' : 'T'+n
const dir = root+'/bukti/'+slug
mkdirSync(dir,{recursive:true})
const file = root+'/'+slug+'.md'
const index = 'docs/testing/README.md'
const rev = execFileSync('git',['rev-parse','--short','HEAD'],{encoding:'utf8'}).trim()
const run = readdirSync(dir).filter(f=>f.startsWith('run-')).length+1
const folder = dir+'/run-'+run
mkdirSync(folder)
const path = folder+'/hasil.json'
const history = readdirSync(dir).map(f=>dir+'/'+f+'/hasil.json').filter(existsSync).map(f=>JSON.parse(read(f)))
const env = {run,rev,time:new Date().toISOString(),os:process.platform+' '+release(),node:process.version,results:[]}
const changes = execFileSync('git',['status','--short','--','src','tests','package.json'],{encoding:'utf8'})
writeFileSync(folder+'/perubahan.txt',changes)
function report() {
  writeFileSync(path,JSON.stringify(env,null,2))
  const all = [...history,env]
  const results = env.results
  const fails = results.filter(r=>r.error).length
  const pending = rows.length-results.length
  const passed = results.length-fails
  const state = fails?'Gagal':pending?'Belum diuji':'Lulus'
  const link = x=>'bukti/'+slug+'/run-'+x.run+'/'
  const evidence = r=>r.shots.map(s=>'![U'+r.id+' '+s+']('+link(r)+s+')').join('\n\n')
  const summary = rows.map(([,stage,label,start,steps,goal],i)=>{
    const r=results[i]
    return '| '+label+' | '+start+' · '+steps+' | '+goal+' | '+(r?.error||r?.actual||'—')+' | '+(!r?'Belum diuji':r.error?'Gagal':'Lulus')+' | '+(r?'[Bukti](#u'+n+'-'+(i+1)+')':'—')+' |'
  }).join('\n')
  const attempts = all.flatMap(x=>x.results.map(r=>'| U'+r.id+' · '+x.run+' | '+x.time+' · Codex | '+x.rev+' · '+x.os+' · Node '+x.node+' · '+x.browser+' | '+(r.error?'Gagal · '+r.error:'Lulus · '+r.actual)+' | [Log]('+link(x)+'hasil.json) · [Perubahan]('+link(x)+'perubahan.txt) |'))
  const pics = rows.map((row,i)=>'### U'+n+'-'+(i+1)+'\n\n'+all.flatMap(x=>x.results.filter(r=>r.id===n+'.'+(i+1)).map(r=>'Percobaan '+x.run+' · '+(r.error?'Gagal':'Lulus')+'\n\n'+evidence(r))).join('\n\n')).join('\n\n')
  const issues = all.flatMap(x=>x.results.filter(r=>r.error).map(r=>'- U'+r.id+' percobaan '+x.run+' · '+r.error+' · '+(results.some(a=>a.id===r.id&&!a.error)?'Lulus saat diuji ulang.':'Periksa log dan ulangi langkah kasus.')))
  writeFileSync(file,`# Profil Customer · ${stageName} · ${title}

**${state}** · ${rows.length} kasus · ${passed} lulus · ${fails} gagal · 0 terhambat · ${pending} belum diuji

## Rencana

[Acuan SVG, data dan risiko](${reportLink('docs/analisis-profil-alamat-customer-demo.md')}) · [Skrip](${reportLink('tests/e2e/customer-profile.mjs')})

Pengujian di revisi ${rev} dengan perubahan lokal. Gunakan data fiktif R1 Rumah, K1 Kantor dan A3 Apartemen sesuai rencana. Jalankan \`node tests/e2e/customer-profile.mjs ${process.argv[2]}\` dari root dengan Node 22.12+, dependensi proyek dan Edge. Vite lokal, Playwright, jaringan luar diblokir. ${replay ? 'Keseluruhan alur diulang dalam dua sesi baru dengan viewport tetap sesuai tabel.' : 'D memakai 1280 × 1074 untuk A1/A2 dan 1280 × 1226 untuk B1/B2. R memakai 768 × 1024, 390 × 844 dan 320 × 568.'} Semua ukuran adalah simulasi. Bukti awal berupa desain, fitur baru belum memiliki screenshot implementasi terdahulu.

## Kasus dan hasil terbaru

| ID | Langkah | Ekspektasi | Aktual | Status | Bukti |
| --- | --- | --- | --- | --- | --- |
${summary}

## Riwayat pelaksanaan

| ID dan percobaan | Waktu UTC dan penguji | Revisi dan lingkungan | Hasil | Bukti |
| --- | --- | --- | --- | --- |
${attempts.join('\n')}

## Temuan dan uji ulang

${issues.join('\n')||'Belum ada temuan tercatat.'}

## Bukti

${pics}

## Kesimpulan

${state} · ${passed} dari ${rows.length} kasus lulus pada percobaan terakhir. Cakupan terbatas pada simulasi lokal.
`)
  if (isolated) return
  const lines=read(index).split('\n').filter(l=>!l.includes('(profil-customer/'+slug+'.md)'))
  lines.splice(lines.findIndex(l=>l.startsWith('| ---'))+1,0,'| [Profil Customer · '+stageName+'](profil-customer/'+slug+'.md) | '+state+' · '+passed+'/'+rows.length+' | '+title+' |')
  writeFileSync(index,lines.join('\n'))
}
report()

const server=await createServer({server:{host:'127.0.0.1',port:5198}})
await server.listen()
const browser=await chromium.launch(process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH } : { channel:'msedge' })
env.browser='Edge '+browser.version()
const baseURL=server.resolvedUrls.local[0]
const profile='/customer/profil'
const mobile=[[768,1024],[390,844],[320,568]]
let p,ctx,r,errors
const loc=s=>p.locator(s)
const key=k=>p.keyboard.press(k)
const click=s=>loc(s).click()
const wait=s=>loc(s).first().waitFor()
const size=(width,height)=>p.setViewportSize({width,height})
const eq=(a,b)=>assert.deepEqual(a,b)
const focus=s=>loc(s).evaluate(e=>document.activeElement===e)
async function snap(name='hasil'){
  await p.evaluate(()=>document.fonts.ready)
  const {width,height}=p.viewportSize()
  const f='U'+r.id+'-'+name+'-'+width+'x'+height+'.png'
  await p.screenshot({path:folder+'/'+f,fullPage:!(await loc('dialog[open]').count()),animations:'disabled',mask:[loc('.login-form input')]})
  r.shots.push(f)
}
async function measure(selector,expected){
  const actual=await loc(selector).evaluate(e=>{
    const rect=e.getBoundingClientRect(),css=getComputedStyle(e)
    return {box:[rect.x,rect.y,rect.width,rect.height].map(Math.round),color:css.color,bg:css.backgroundColor,font:[css.fontFamily,css.fontSize,css.fontWeight,css.lineHeight],radius:css.borderRadius,shadow:css.boxShadow}
  })
  r.metrics[selector]=actual
  const values=actual.box.slice(-expected.length)
  assert(values.every((v,i)=>expected[i]==null||Math.abs(v-expected[i])<=2),selector+' '+values+' target '+expected)
}
async function open(url=profile,role='customer'){
  await p.goto('/customer/login')
  await p.evaluate(role=>role?sessionStorage.setItem('rapih.in.login-demo',role):sessionStorage.removeItem('rapih.in.login-demo'),role)
  await p.goto(url)
  await wait('#app > *')
  await p.evaluate(()=>document.fonts.ready)
}
async function responsive(check){
  for(const [w,h] of mobile){
    await size(w,h)
    await check(w)
    await snap('responsif')
    eq(await p.evaluate(()=>document.documentElement.scrollWidth),w)
  }
}
async function test(i,fn){
  if(n!==i)return
  ctx=await browser.newContext({baseURL,viewport:{width:1280,height:1074},reducedMotion:'reduce'})
  errors=[]
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1:)/,route=>{
    const u=new URL(route.request().url())
    if(u.protocol.startsWith('http')&&u.hostname!=='127.0.0.1'){errors.push('Eksternal '+u.hostname);return route.abort()}
    return route.continue()
  })
  p=await ctx.newPage()
  p.setDefaultTimeout(4500)
  p.setDefaultNavigationTimeout(30000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{ if(m.text().includes('[Vue warn]'))errors.push(m.text().split('\n')[0]) })
  r={id:n+'.'+(env.results.length+1),run,shots:[],metrics:{},errors}
  try{
    r.actual=await fn()
    await snap()
    eq(errors,[])
    r.actual+=' · 0 permintaan eksternal'
  }catch(e){
    r.error=e.message.slice(0,240).replace(/[\n|]/g,' ')
    await snap('gagal').catch(()=>{})
    process.exitCode=1
  }
  console.log(r.id,r.error||r.actual)
  env.results.push(r)
  await ctx.close()
  report()
}
const trigger='.customer-profile-trigger'
async function chooseAvatar(){
  const data=await p.evaluate(()=>{
    const canvas=document.createElement('canvas')
    const g=canvas.getContext('2d')
    g.fillStyle='#315dac'
    g.fillRect(0,0,300,150)
    return canvas.toDataURL().split(',')[1]
  })
  await click('.change-photo')
  const [chooser]=await Promise.all([
    p.waitForEvent('filechooser'),
    click('.photo-picker button:has-text("Unggah Gambar")'),
  ])
  await chooser.setFiles({name:'contoh.png',mimeType:'image/png',buffer:Buffer.from(data,'base64')})
  await wait('.identity-top .customer-avatar img')
}
try{
await test(1,async()=>{
  await open()
  await measure('header',[1216+64,64])
  await measure('.account-create',[146,42])
  await measure('.customer-avatar',[40,40])
  await measure('.account-grid > :first-child',[32,242,488,null])
  await measure('.account-grid > :last-child',[552,242,696,null])
  await measure('footer',[1280,67])
  await measure('h1',[null,42])
  return 'Header 64, CTA 146 × 42, avatar 40, kisi 488 + 32 + 696 di y 242, footer 67'
})
await test(1,async()=>{
  for(const role of [null,'mitra','hr','admin']){
    await open(profile,role)
    await p.waitForURL('**/'+(role||'customer/login'))
    await snap(role||'tamu')
  }
  await open('/customer')
  await loc(trigger).focus()
  for(const k of ['Enter','Tab','Enter'])await key(k)
  await wait('.account-main')
  eq(await focus('h1'),true)
  eq(await p.evaluate(()=>scrollY),0)
  await snap('profil')
  await click('.account-trail a:first-child')
  await wait('#pesanan-aktif')
  return 'Tamu ke login, 3 peran ke beranda sendiri, Customer ke judul pada y gulir 0 lalu kembali'
})
await test(1,async()=>{
  await open()
  await responsive(async()=>{
    await loc('header a').first().focus()
    await key('Tab')
    await key('Shift+Tab')
    await loc('footer a').last().focus()
    await key('Shift+Tab')
    eq(await loc('.account-grid').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),1)
  })
  return 'Satu kolom, navigasi Tab dan Shift+Tab, tanpa luapan pada tiga ukuran'
})
await test(1,async()=>{
  await open('/customer')
  await loc(trigger).focus()
  for(const k of ['Enter','Tab','Tab'])await key(k)
  eq(await focus('.customer-logout'),true)
  await snap('menu')
  await key('Escape')
  eq(await focus(trigger),true)
  await click(trigger)
  await click('.customer-logout')
  await p.waitForURL('**/customer/login')
  await p.goto(profile)
  await p.waitForURL('**/customer/login')
  return 'Fokus Keluar → avatar, akses setelah logout ke login'
})
async function fill(selector,value){await loc(selector).fill(value)}
async function dita(){
  await fill('[name=name]','Dita Contoh')
  await fill('[name=phone]','+62 81200000000')
  await fill('[name=email]','dita@example.test')
}
async function badProfile(){
  await fill('[name=name]','   ')
  await fill('[name=phone]','12')
  await fill('[name=email]','tanpa-at')
  await click('.identity-form button.account-primary')
  eq(await loc('.identity-form [role=alert]').count(),3)
}
async function home(){
  await click('.account-trail a:first-child')
  await wait('#pesanan-aktif')
}
async function account(){
  await click(trigger)
  await click('.profile-link')
  await wait('.identity-form')
}
await test(2,async()=>{
  await open()
  await measure('.identity-form',[488,541])
  await measure('.identity-top .customer-avatar',[78,78])
  for(const name of ['name','phone','email'])await measure('[name='+name+']',[430,56])
  await measure('.identity-form .account-primary',[430,52])
  await measure('.security-card',[32,807,488,112])
  await measure('.security-card .account-icon',[44,44])
  return 'Profil 488 × 541, avatar 78, input 430 × 56, aksi 430 × 52, keamanan y 807 dan ikon 44'
})
await test(2,async()=>{
  await open()
  await chooseAvatar()
  await dita()
  await click('.identity-form .account-primary')
  await wait('header .customer-avatar img')
  await snap('profil')
  await home()
  await wait('header .customer-avatar img')
  assert.match(await loc('h1').innerText(),/Dita/)
  await snap('beranda')
  await account()
  eq(await loc('[name=email]').inputValue(),'dita@example.test')
  eq(await loc('[name=phone]').inputValue(),'+62 81200000000')
  return 'Avatar kedua dan Dita tampil di dua halaman, email dan nomor tetap'
})
await test(2,async()=>{
  await open(profile+'?gagal=profil')
  await badProfile()
  await snap('validasi')
  const before=await loc(trigger).getAttribute('aria-label')
  await dita()
  await click('.identity-form .account-primary')
  assert.match(await loc('[role=status]').innerText(),/gagal/)
  eq(await loc(trigger).getAttribute('aria-label'),before)
  await snap('gagal-simpan')
  await click('.identity-form .account-primary')
  await wait('.identity-top h2:text("Dita")')
  return '3 pesan, header tetap saat gagal, Dita setelah coba ulang'
})
await test(2,async()=>{
  await open()
  await responsive(async()=>{
    await fill('[name=name]','Dita Contoh '.repeat(8))
    await badProfile()
    await key('Tab')
    await loc('.security-card button').focus()
    eq(await focus('.security-card button'),true)
  })
  return 'Tiga pesan dan tombol keamanan terjangkau pada tiga ukuran'
})
await test(2,async()=>{
  await open()
  const name=await loc('[name=name]').inputValue()
  await dita()
  await chooseAvatar()
  await click('.identity-form .account-primary')
  await click('.security-card button')
  await wait('.security-card [role=status]')
  eq(await loc('.security-card input[type=password],.security-card input[type=file]').count(),0)
  await snap('keamanan')
  await click('.security-card button')
  await click(trigger)
  await click('.customer-logout')
  await p.waitForURL('**/customer/login')
  await click('button:has-text("Bantuan masuk")')
  await p.getByText('Gunakan akun demo',{exact:true}).click()
  await click('.login-form .primary')
  await wait('#pesanan-aktif')
  await account()
  eq(await loc('[name=name]').inputValue(),name)
  eq(await loc('.customer-avatar img').count(),0)
  return 'Kartu keamanan tanpa input sandi atau file, nama dan avatar awal kembali sesudah login ulang'
})
await test(2,async()=>{
  await open()
  const name=await loc('[name=name]').inputValue()
  await dita()
  await chooseAvatar()
  await snap('draf')
  await home()
  await account()
  eq(await loc('[name=name]').inputValue(),name)
  eq(await loc('.customer-avatar img').count(),0)
  return 'Draf Dita dan avatar kedua dibuang saat kembali ke beranda'
})
const card=id=>'[data-id="'+id+'"]'
async function primary(id,count=2){
  eq(await loc('.address').count(),count)
  eq(await loc('.address-badge').count(),1)
  eq(await loc(card(id)+' .address-badge').count(),1)
  eq(await loc(card(id)+' .remove-address').count(),0)
  eq(await loc('.set-primary').count(),count-1)
}
await test(3,async()=>{
  await open()
  await measure('.add-address',[200,48])
  await measure(card('R1'),[552,318,696,224])
  await measure(card('K1'),[552,562,696,168])
  await measure('.address-badge',[null,24])
  await measure('.address-note',[null,40])
  await measure('.address.primary .account-icon',[44,44])
  eq(await loc('.address.primary').evaluate(e=>getComputedStyle(e).borderTop),'2px solid rgb(22, 184, 166)')
  eq(await loc('.edit-address').count(),2)
  eq(await loc(card('K1')+' .address-note').count(),0)
  return 'R1 y 318 tinggi 224, K1 y 562 tinggi 168, badge 24, ikon 44, catatan hanya R1'
})
await test(3,async()=>{
  await open()
  for(const id of ['K1','R1']){
    await loc('.set-primary').focus()
    await key('Enter')
    await primary(id)
    await snap(id)
  }
  return 'K1 lalu R1 utama, satu badge, dua kartu, tanpa Hapus pada utama'
})
await test(3,async()=>{
  await open()
  await responsive(async()=>{
    await loc('.security-card button').focus()
    await key('Tab')
    await loc('.set-primary').focus()
    await key('Enter')
    eq(await loc('.address-badge').count(),1)
  })
  return 'Tiga ukuran, satu penanda setelah aktivasi keyboard tanpa luapan'
})
await test(3,async()=>{
  await open()
  const names=await loc('.recipient').allTextContents()
  await dita()
  await click('.identity-form .account-primary')
  await click('.set-primary')
  await home()
  await account()
  await primary('K1')
  eq(await loc('.recipient').allTextContents(),names)
  await snap('sebelum')
  await p.reload()
  await wait('.address')
  await primary('R1')
  assert.notEqual(await loc('[name=name]').inputValue(),'Dita Contoh')
  return 'Kontak tidak berubah, K1 bertahan hingga refresh, R1 dan profil awal kembali'
})
const fresh=profile+'/alamat/baru'
const save='.form-actions button'
const checkbox='.primary-choice input'
const long='Lokasi penjemputan gedung pelatihan lantai dua dekat pintu timur'
async function address(url=fresh){
  await size(1280,1226)
  await open(url)
  await wait('.address-form')
}
async function a3(label='Apartemen',phone='+62 81200000000'){
  await click('.label-options button:text("Apartemen")')
  await fill('[name=label]',label)
  await fill('[name=name]','Dita Contoh')
  await fill('[name=phone]',phone)
  await loc('[name=city]').selectOption('Tebet')
  await fill('[name=postal]','12110')
  await fill('[name=street]','Jl. Contoh 3')
}
async function add(label){
  await click('.add-address')
  await a3(label)
  await click(save)
  await wait(card('A3'))
}
await test(4,async()=>{
  await size(1280,1226)
  await open()
  await click('.add-address')
  await wait('.address-form')
  await measure('.address-form',[256,242,768,829])
  await measure('[name=label]',[289,355,702,58])
  await measure('[name=name]',[289,463,341,56])
  await measure('[name=phone]',[650,463,341,56])
  await measure('textarea',[702,106])
  await measure(checkbox,[20,20])
  await measure(save,[182,48])
  await measure('[aria-pressed=true]',[null,40])
  eq(await loc('[aria-pressed=true]').innerText(),'Rumah')
  return 'Kartu 768 × 829, label 702 × 58, kolom 341 bersela 20, textarea 106, centang 20, simpan 48'
})
await test(4,async()=>{
  await address()
  for(const option of await loc('.label-options button').all()){
    await option.focus()
    await key('Enter')
    eq(await loc('[aria-pressed=true]').innerText(),await option.innerText())
  }
  await fill('[name=label]','')
  await fill('[name=phone]','12')
  await fill('[name=postal]','12')
  await click(save)
  eq(await loc('[role=alert]').count(),6)
  eq(await focus('[name=label]'),true)
  eq(await loc('[name=postal]').inputValue(),'12')
  return '4 label aktif bergiliran, 6 pesan, fokus label, kode 12 tetap'
})
await test(4,async()=>{
  await address(fresh+'?gagal=alamat')
  await a3()
  await fill('[name=note]','Bel biru')
  await loc(checkbox).focus()
  await key('Space')
  await click(save)
  await wait('.address-form > [role=alert]')
  await snap('gagal-simpan')
  await loc(save).dblclick()
  await wait(card('A3'))
  await primary('A3',3)
  const text=await loc(card('A3')).innerText()
  assert.match(text,/Catatan untuk Mitra: Bel biru/)
  eq(text.split('+62').length,2)
  return 'Gagal mempertahankan draf, klik ganda menghasilkan 3 kartu, A3 utama, Bel biru dan satu +62'
})
await test(4,async()=>{
  await open()
  for(const [i,s] of ['.form-actions a',null,'.account-trail a:last-of-type'].entries()){
    await click('.add-address')
    eq(await loc('.address-form [name=name]').inputValue(),'')
    await a3()
    await snap('draf'+i)
    if(s)await click(s)
    else await p.goBack()
    await wait('.addresses')
    await primary('R1')
    await snap('kembali'+i)
  }
  await click('.add-address')
  eq(await loc('.address-form [name=name]').inputValue(),'')
  return 'Batal, kembali dan jejak mempertahankan dua kartu dan membuang draf'
})
await test(4,async()=>{
  await address()
  await click('.label-options button:last-child')
  await fill('[name=label]',long)
  await click(save)
  await responsive(async w=>{
    await key('Tab')
    eq(await loc('.address-pair').first().evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),w<=690?1:2)
    await loc(save).focus()
  })
  return 'Label panjang, pesan dan aksi pada 3 ukuran. Dua kolom tablet, satu kolom ponsel'
})
await test(4,async()=>{
  await address()
  await a3()
  await fill('[name=postal]','')
  await click(save)
  await wait(card('A3'))
  await primary('R1',3)
  eq(await loc(card('A3')+' .address-note').count(),0)
  await snap('daftar')
  await click('.add-address')
  eq(await loc('.address-form [name=name]').inputValue(),'')
  return 'Tanpa kode dan catatan tersimpan, 3 kartu, R1 utama, B1 baru kosong'
})
await test(4,async()=>{
  await address()
  await a3('Apartemen','081200000000')
  await fill('[name=postal]','01234')
  await snap('form')
  await click(save)
  await wait(card('A3'))
  await primary('R1',3)
  const text=await loc(card('A3')).innerText()
  assert.match(text,/01234/)
  assert.match(text,/\+62 81200000000/)
  eq(await loc(card('A3')+' .address-note').count(),0)
  return '01234 utuh, +62 81200000000, tanpa catatan contoh'
})
const edit=id=>profile+'/alamat/'+id+'/ubah'
async function editCard(id){
  await click(card(id)+' .edit-address')
  await wait('textarea')
}
const value=name=>loc('.address-form [name='+name+']').inputValue()
await test(5,async()=>{
  await size(1280,1226)
  await open()
  await editCard('R1')
  await measure('.address-form',[256,242,768,829])
  eq(await loc('h1').innerText(),'Ubah Alamat')
  eq(await loc('.account-trail span').innerText(),'Ubah Alamat')
  eq(await Promise.all(['label','city','name','note'].map(value)),['Rumah','Cilandak','Rani Contoh','Pagar putih'])
  eq(await loc(checkbox).isChecked(),true)
  eq(await loc(checkbox).isDisabled(),true)
  return '768 × 829, jejak Ubah Alamat, data R1 Cilandak dan centang terkunci sesuai keputusan demo'
})
await test(5,async()=>{
  await open()
  const before=await loc(card('R1')+' .recipient').innerText()
  await editCard('K1')
  await click('.label-options button:last-child')
  await fill('[name=label]','Studio')
  await fill('[name=note]','Pintu utara')
  await click(checkbox)
  await click(save)
  await wait('.address')
  await primary('K1')
  eq(await loc(card('R1')+' .recipient').innerText(),before)
  assert.match(await loc(card('R1')).innerText(),/Jl. Contoh 1/)
  await snap('daftar')
  await editCard('K1')
  eq(await value('label'),'Studio')
  eq(await value('note'),'Pintu utara')
  return 'K1 menjadi Studio utama, dua ID tetap, R1 tidak berubah'
})
await test(5,async()=>{
  await address(edit('K1')+'?gagal=alamat')
  await fill('textarea','')
  await click(save)
  await wait('.account-field small')
  await snap('kosong')
  await fill('textarea','Jl. Contoh 8')
  await click(save)
  await wait('form > [role=alert]')
  eq(await value('street'),'Jl. Contoh 8')
  await snap('gagal-simpan')
  await click(save)
  await wait('.address')
  await primary('R1')
  assert.match(await loc(card('K1')).innerText(),/Contoh 8/)
  return 'Alamat kosong ditolak, draf bertahan saat gagal, K1 berubah ke Jl. Contoh 8 tanpa duplikat'
})
await test(5,async()=>{
  await open()
  await editCard('R1')
  await fill('textarea','Batal')
  await click('.form-actions a')
  await wait('.address')
  assert.match(await loc(card('R1')).innerText(),/Contoh 1/)
  await p.goto(edit('hilang'))
  for(const id of ['hilang','A3']){
    await wait('.address-form [role=alert]')
    await snap(id)
    await click('.address-form a')
    await wait('.address')
    await primary('R1')
    if(id==='hilang'){
      await add()
      await editCard('A3')
      await p.reload()
    }
  }
  return 'R1 utuh saat batal. ID asing dan A3 setelah refresh menampilkan pesan dan kembali ke dua kartu'
})
await test(5,async()=>{
  await address(edit('K1'))
  await fill('[name=note]',long)
  await responsive(async w=>{
    await loc('[name=note]').focus()
    for(let i=0;i<3;i++)await key('Tab')
    eq(await focus(save),true)
    eq(await value('note'),long)
    eq(await loc('.address-pair').first().evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),w<=690?1:2)
  })
  return 'Catatan utuh, fokus Simpan dan kisi sama dengan B1 pada tiga ukuran'
})
await test(5,async()=>{
  await open()
  await editCard('K1')
  await click('.account-trail a:last-of-type')
  await click('.add-address')
  eq(await value('name'),'')
  await snap('baru')
  await a3()
  await click(save)
  await wait(card('A3'))
  await primary('R1',3)
  eq(await loc('.address').evaluateAll(els=>els.map(e=>e.dataset.id)),['R1','K1','A3'])
  return 'Tambah sesudah edit mulai kosong, ID R1, K1 dan A3 berbeda'
})
await test(5,async()=>{
  await open()
  await click('.set-primary')
  await editCard('R1')
  await loc('select').selectOption('Tebet')
  await click(save)
  await wait('.address')
  await primary('K1')
  await snap('daftar')
  await editCard('R1')
  eq(await Promise.all(['label','city','postal'].map(value)),['Rumah','Tebet','12110'])
  eq(await loc(checkbox).isChecked(),false)
  await snap('rumah')
  await click('.form-actions a')
  await editCard('K1')
  eq(await Promise.all(['name','postal','note'].map(value)),['Kiki Contoh','',''])
  eq(await loc(checkbox).isChecked(),true)
  return 'R1 Tebet 12110 sekunder, K1 utama tanpa kebocoran kode atau catatan'
})
const modal='.delete-address[open]'
const confirmDelete=modal+' .account-primary'
async function removeCard(id){
  await click(card(id)+' .remove-address')
  await wait(modal)
}
await test(6,async()=>{
  await open()
  const before=await loc(card('K1')).boundingBox()
  await snap('daftar')
  await removeCard('K1')
  await measure(modal,[416,369,448,311])
  await measure(confirmDelete,[188,48])
  eq(await loc(card('K1')).boundingBox(),before)
  eq(await loc(modal).evaluate(e=>getComputedStyle(e,'::backdrop').backgroundColor),'rgba(255, 255, 255, 0.5)')
  eq(r.metrics[confirmDelete].bg,'rgb(186, 26, 26)')
  eq(r.metrics[modal].radius,'12px')
  assert.match(await loc('#delete-title').innerText(),/Kantor/)
  return 'Panel 448 × 311, radius 12, latar putih 50%, tanpa pergeseran, tombol merah 48'
})
await test(6,async()=>{
  await open()
  for(const close of ['Escape','Batal']){
    await removeCard('K1')
    eq(await focus(modal+' .account-outline'),true)
    await key('Tab')
    eq(await focus(confirmDelete),true)
    await key('Shift+Tab')
    eq(await focus(modal+' .account-outline'),true)
    await snap(close)
    if(close==='Batal')await click(modal+' .account-outline')
    else await key(close)
    await loc(modal).waitFor({state:'hidden'})
    eq(await focus('.remove-address'),true)
    await primary('R1')
  }
  return 'Fokus Batal → konfirmasi → Batal. Escape dan Batal memulihkan fokus Hapus, dua kartu utuh'
})
await test(6,async()=>{
  await open(profile+'?gagal=hapus')
  await removeCard('K1')
  await click(confirmDelete)
  await wait(modal+' [role=alert]')
  await primary('R1')
  await snap('gagal-simpan')
  await loc(confirmDelete).dblclick()
  await loc(modal).waitFor({state:'hidden'})
  await primary('R1',1)
  eq(await focus('#address-title'),true)
  return 'Kegagalan menyisakan dua kartu, ulang hanya menyisakan R1, fokus di judul'
})
await test(6,async()=>{
  await open()
  await add(long)
  await removeCard('A3')
  await responsive(async()=>{
    await loc(modal+' .account-outline').focus()
    await key('Tab')
    eq(await focus(confirmDelete),true)
    eq(await loc(modal).evaluate(e=>e.scrollWidth<=e.clientWidth),true)
    eq(await loc('.identity-form').evaluate(e=>{e.querySelector('[name=name]').focus();return e.contains(document.activeElement)}),false)
  })
  return 'Judul panjang tanpa luapan, tombol konfirmasi terjangkau dan fokus latar diblokir'
})
await test(6,async()=>{
  await open()
  await click('.set-primary')
  await removeCard('R1')
  assert.match(await loc('#delete-title').innerText(),/Rumah/)
  await snap('rumah')
  await click(confirmDelete)
  await loc(modal).waitFor({state:'hidden'})
  await primary('K1',1)
  await add()
  await primary('K1')
  return 'Rumah terhapus, K1 tetap utama, A3 sekunder'
})
await test(6,async()=>{
  await open()
  await add('Kantor')
  await snap('tiga')
  await removeCard('A3')
  assert.match(await loc('#delete-title').innerText(),/Kantor/)
  await snap('konfirmasi')
  await click(confirmDelete)
  await loc(modal).waitFor({state:'hidden'})
  await primary('R1')
  eq(await loc(card('A3')).count(),0)
  assert.match(await loc(card('K1')).innerText(),/Contoh 2/)
  return 'Dua label Kantor, hanya A3 hilang, R1 dan K1 utuh'
})
const views=[profile,fresh,edit('R1')]
await test(7,async()=>{
  await open()
  await measure('header',[1280,64])
  await measure('.identity-form',[488,541])
  await measure(card('R1'),[552,318,696,224])
  await measure(card('K1'),[552,562,696,168])
  await measure('footer',[1280,67])
  await snap('A1')
  await removeCard('K1')
  await measure(modal,[416,369,448,311])
  await snap('A2')
  await key('Escape')
  await size(1280,1226)
  for(const [i,url] of [fresh,edit('R1')].entries()){
    await p.goto(url)
    await wait('textarea')
    await measure('.address-form',[256,242,768,829])
    await measure('footer',[1280,67])
    await snap('B'+(i+1))
  }
  return 'Empat tampilan memenuhi toleransi geometri. Jejak B2 Ubah Alamat'
})
await test(7,async()=>{
  r.nav=[]
  for(const demo of ['','?demo=kosong']){
    await open('/customer'+demo)
    const count=await loc('.active-order').count()
    for(const url of views){
      await account()
      if(url===fresh){
        await click('.add-address')
        await wait('textarea')
      }
      if(url===edit('R1'))await editCard('R1')
      for(const part of ['header','footer']){
        const extra=part==='header'?'Buat Pesanan':'Syarat & Ketentuan'
        for(const label of ['Beranda','Pesanan Saya','Bantuan',extra]){
          await wait(url===profile?'.identity-form':'.address-form')
          eq(new URL(p.url()).pathname,url)
          await loc(part).getByRole('link',{name:label,exact:true}).click()
          if(label===extra&&part==='footer'){
            await wait('.reading [aria-pressed=true]')
            eq(await loc('.reading [aria-pressed=true]').innerText(),'Syarat & Ketentuan')
          }else{
            if(label==='Buat Pesanan'){
              await wait('.create-order')
              eq(await loc('.create-order textarea').inputValue(),'')
              eq(new URL(p.url()).searchParams.get('demo'),demo?'kosong':null)
              r.nav.push([url,part,label,new URL(p.url()).pathname,count])
              await p.goBack()
              await wait('.account-main')
              continue
            }
            if(label==='Bantuan'){
              await wait('.help-page')
              eq(await loc('dialog[open]').count(),0)
              assert(!p.url().includes('aksi='))
              if(url===profile&&part==='header')await snap(label.split(' ')[0]+count)
              await p.reload()
              await wait('.help-page')
              await click('.account-trail a')
              eq(await loc('dialog[open]').count(),0)
            }
            await wait('#pesanan-aktif')
            if(label==='Pesanan Saya')await p.waitForFunction(()=>{const y=document.querySelector('#pesanan-aktif').getBoundingClientRect().top;return y>=-1&&y<innerHeight})
            if(await loc('.history-toggle[aria-expanded=true]').count())await click('.history-toggle')
            eq(await loc('.active-order').count(),count)
          }
          eq(new URL(p.url()).searchParams.get('demo'),demo?'kosong':null)
          if(label==='Bantuan'){
            await p.goBack()
            await wait('.help-page')
          }
          r.nav.push([url,part,label,new URL(p.url()).pathname,count])
          await p.goBack()
          await wait('.account-main')
        }
      }
      await home()
    }
  }
  eq(r.nav.length,48)
  return '48 jalur dari 3 layar dan 2 mode. Halaman bantuan dan kembali, catatan pesanan kosong, filter syarat aktif dan jumlah pesanan tetap'
})
await test(7,async()=>{
  for(const role of [null,'mitra','admin','hr','customer']){
    await open(fresh,role)
    for(const url of [fresh,edit('R1')]){
      if(url!==fresh)await p.goto(url)
      const target=role==='customer'?url:role?'/'+role:'/customer/login'
      await p.waitForURL('**'+target)
      if(role==='customer')eq(await loc('h1').innerText(),url===fresh?'Tambah Alamat Baru':'Ubah Alamat')
      await snap((role||'tamu')+(url===fresh?'-tambah':'-ubah'))
    }
  }
  return '10 kombinasi akses, hanya Customer mencapai kedua formulir'
})
await test(7,async()=>{
  await open()
  for(const [w,h] of [...mobile,[1024,900],[1023,900],[691,900],[690,900]]){
    await size(w,h)
    for(const view of ['A1','A2','B1','B2']){
      if(view==='A2')await removeCard('K1')
      if(view==='B1')await click('.add-address')
      if(view==='B2')await editCard('R1')
      const isA=view.startsWith('A')
      const grid=loc(isA?'.account-grid':'.address-pair').first()
      await grid.waitFor()
      await key('Tab')
      await snap(view)
      eq(await grid.evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),w<=(isA?1023:690)?1:2)
      eq(await p.evaluate(()=>document.documentElement.scrollWidth),w)
      if(view==='A2')await key('Escape')
      if(!isA)await click('.form-actions a')
      await wait('.addresses')
    }
  }
  return '28 tampilan tanpa luapan. Perubahan kolom pada 1023 dan 690'
})
await test(7,async()=>{
  await open()
  const other=await ctx.newPage()
  await other.goto('/customer/login')
  await other.evaluate(()=>sessionStorage.setItem('rapih.in.login-demo','customer'))
  await other.goto(profile)
  await other.waitForSelector('.address')
  for(const pass of [1,2]){
    await add()
    await editCard('A3')
    await fill('[name=note]','Bel biru')
    await click(checkbox)
    await click(save)
    await wait('.address')
    await removeCard('K1')
    await click(confirmDelete)
    await loc(modal).waitFor({state:'hidden'})
    await primary('A3')
    await snap('putaran'+pass)
    eq(await other.locator('.address').evaluateAll(es=>es.map(e=>e.dataset.id)),['R1','K1'])
    if(pass===1){
      await p.reload()
      await wait('.address')
      await primary('R1')
    }
  }
  p=other
  await primary('R1')
  return 'Dua putaran menghasilkan R1 dan A3 utama. Tab kedua tetap R1 utama dan K1'
})
await test(7,async()=>{
  const envVars={...process.env,CHROMIUM_PATH:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',DASHBOARD_EVIDENCE:folder+'/dashboard'}
  const log=folder+'/regresi.txt'
  let output=''
  for(const s of ['awal','1','2','build']){
    const args=s==='build'?[process.execPath.replace(/node\.exe$/i,'node_modules/npm/bin/npm-cli.js'),'run','build']:['tests/e2e/customer-dashboard.mjs',s]
    output+='\n'+(s==='build'?'npm.cmd run build':'node '+args.join(' '))+'\n'
    try{
      output+=execFileSync(process.execPath,args,{env:envVars,encoding:'utf8',timeout:90000,stdio:'pipe'})+'\nexit 0\n'
    }catch(e){
      output+=e.stdout+'\n'+e.stderr
      throw Error('Regresi '+s+' gagal, lihat regresi.txt')
    }finally{
      writeFileSync(log,output.replaceAll(process.cwd(),'.').replace(/C:[\\/]Users[\\/][^\\/\s]+/gi,'HOME'))
    }
  }
  r.shots.push('dashboard/T1-03.png','dashboard/T2-05-tersimpan.png')
  await open()
  return 'Baseline login, dashboard 1 dan 2 serta build keluar 0. Log di regresi.txt'
})
async function journey(w,h){
  await size(w,h)
  await p.goto('/customer/login')
  await click('button:has-text("Bantuan masuk")')
  await p.getByText('Gunakan akun demo',{exact:true}).click()
  await click('.login-form .primary')
  await wait('#pesanan-aktif')
  const initialCount=await loc('.active-order').count()
  const orders=()=>p.evaluate(()=>localStorage.getItem('rapih.in.customer.orders'))
  const before=await orders()
  await account()
  await primary('R1')
  await snap('01-awal')
  await dita()
  await chooseAvatar()
  await click('.identity-form .account-primary')
  await wait('header .customer-avatar img')
  await click('.security-card button')
  await wait('.security-card [role=status]')
  await snap('02-profil')
  await click('.security-card button')
  await click('.add-address')
  await a3()
  await fill('[name=note]','Bel biru')
  await snap('03-tambah')
  await click(save)
  await wait(card('A3'))
  await primary('R1',3)
  await click(card('A3')+' .set-primary')
  await primary('A3',3)
  await snap('04-utama')
  await editCard('A3')
  eq(await loc(checkbox).isDisabled(),true)
  await fill('textarea','Jl. Contoh 9')
  await snap('05-ubah')
  await click(save)
  await wait('.addresses')
  assert.match(await loc(card('A3')).innerText(),/Contoh 9/)
  await removeCard('K1')
  await snap('06-hapus')
  await key('Escape')
  await loc(modal).waitFor({state:'hidden'})
  await primary('A3',3)
  await removeCard('K1')
  await click(confirmDelete)
  await loc(modal).waitFor({state:'hidden'})
  await primary('A3')
  eq(await loc(card('K1')).count(),0)
  await snap('07-daftar')
  await click('.account-create')
  await wait('.create-order textarea')
  eq(await loc('.create-order textarea').inputValue(),'')
  await snap('08-checkout')
  await click('.create-order a')
  await wait('#pesanan-aktif')
  eq(await loc('.active-order').count(),initialCount)
  eq(await orders(),before)
  await account()
  await primary('A3')
  eq(await loc('[name=name]').inputValue(),'Dita Contoh')
  await p.reload()
  await wait('.address')
  await primary('R1')
  eq(await loc(card('K1')).count(),1)
  assert.notEqual(await loc('[name=name]').inputValue(),'Dita Contoh')
  await snap('09-reset')
  await click(trigger)
  await click('.customer-logout')
  await p.waitForURL('**/customer/login')
  await wait('.login-form')
  return w+' × '+h+' · Dita, 2 → 3 → 2 alamat, A3 utama di Jl. Contoh 9, catatan pesanan kosong, '+initialCount+' pesanan aktif tetap, reset R1/K1 dan logout'
}
await test(8,()=>journey(1280,1074))
await test(8,()=>journey(390,844))
}finally{
  await browser.close()
  await server.close()
}
eq(env.results.length,rows.length)
