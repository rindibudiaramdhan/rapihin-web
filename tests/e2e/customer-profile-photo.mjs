import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { release } from 'node:os'
import assert from 'node:assert/strict'

const n = Number(process.argv[2])
const read = path => readFileSync(path, 'utf8').replaceAll('\r','')
const plan = read('docs/analisis-profil-alamat-customer-demo.md')
const cases = plan.split('\n').filter(line => line.startsWith('| F'+n+' | UF'))
  .map(line => line.split('|').map(cell => cell.trim()))
assert(cases.length)
const root = process.env.PHOTO_EVIDENCE || 'docs/testing/foto-profil-customer'
const stage = 'tahap-'+n
const dir = root+'/bukti/'+stage
const index = 'docs/testing/README.md'
const file = root+'/'+stage+'.md'
const title = ['','Pilihan sumber','Kamera dan pratinjau','Simpan dan sinkronkan','Integrasi dan regresi'][n]
mkdirSync(dir,{recursive:true})
const history = readdirSync(dir).filter(f=>existsSync(dir+'/'+f+'/hasil.json'))
  .map(f=>JSON.parse(read(dir+'/'+f+'/hasil.json')))
const run = readdirSync(dir).length+1
const folder = dir+'/run-'+run
mkdirSync(folder)
const git = (...args)=>execFileSync('git',args,{encoding:'utf8'}).trim()
const env = {run,time:new Date().toISOString(),rev:git('rev-parse','--short','HEAD'),
  changes:git('status','--short','--','src','tests'),os:process.platform+' '+release(),
  node:process.version,results:[],fix:process.env.PHOTO_FIX||''}
const all = [...history,env]
const statuses = ['Lulus','Gagal','Terhambat','Belum diuji']
function report(){
  writeFileSync(folder+'/hasil.json',JSON.stringify(env,null,2))
  const rows = cases.map(([,stage,id,start,steps,expected])=>{
    const result = env.results.find(a=>a.id===id)
    return {id,start,steps,expected,status:result?.status||statuses[3],actual:result?.actual||'—'}
  })
  const counts = statuses.map(s=>rows.filter(r=>r.status===s).length)
  const state = counts[1]?'Gagal':counts[2]?'Terhambat':counts[3]?'Belum diuji':'Lulus'
  const link = x=>'bukti/'+stage+'/run-'+x.run+'/'
  const summary = rows.map(a=>['',a.id,a.start+' · '+a.steps,a.expected,a.actual,a.status,
    a.status===statuses[3]?'—':'[Bukti](#'+a.id.toLowerCase().replace('.','-')+')',''].join(' | ').trim())
  const attempts = all.flatMap(x=>x.results.map(a=>'| '+a.id+' · '+x.run+' | '+x.time+' · Codex | '+x.rev+' · '+x.os+' · Node '+x.node+' · '+x.browser+' | '+a.status+' · '+a.actual+' | [Log dan perubahan]('+link(x)+'hasil.json) |'))
  const issues = all.flatMap(x=>[...(x.fix?['- Perbaikan sebelum percobaan '+x.run+' · '+x.fix]:[]),
    ...x.results.filter(a=>a.status!=='Lulus').map(a=>'- '+a.id+' · Percobaan '+x.run+' · '+a.status+' · '+a.actual)])
  const gallery=rows.map(({id})=>'### '+id.replace('.','-')+'\n\n'+all.flatMap(x=>x.results.filter(a=>a.id===id).map(a=>
    'Percobaan '+x.run+' · '+a.status+' · '+a.actual+'\n\n'+a.shots.map(f=>'!['+id+' '+f+']('+link(x)+f+')').join('\n\n'))).join('\n\n')).join('\n\n')
  writeFileSync(file,`# Ubah Foto Profil · F${n} · ${title}

**${state}** · ${cases.length} kasus · ${counts[0]} lulus · ${counts[1]} gagal · ${counts[2]} terhambat · ${counts[3]} belum diuji

## Rencana

Periksa ${title.toLowerCase()} pada revisi ${env.rev} dengan perubahan lokal. [Rancangan, risiko dan data uji](../../analisis-profil-alamat-customer-demo.md#rencana-demo-ubah-foto-profil) · [Skrip](../../../tests/e2e/customer-profile-photo.mjs).

Jalankan \`node tests/e2e/customer-profile-photo.mjs ${n}\` dari root dengan Node 22.12+, dependensi proyek dan Edge. Vite lokal, sesi fiktif, pola A merah, B biru dan C hijau. Bandingkan A1 dan ilustrasi 01–08 termasuk 2A–2C. D memakai 1280 × 1074, R memakai 768 × 1024, 390 × 844 dan 320 × 568. Playwright menyimulasikan viewport, kamera dan pemilih berkas. Perangkat fisik dicatat terpisah. Akses eksternal diblokir. Tanda waktu dalam UTC.

## Kasus dan hasil terbaru

| ID | Kondisi dan langkah | Ekspektasi | Aktual | Status | Bukti |
| --- | --- | --- | --- | --- | --- |
${summary.join('\n')}

## Riwayat pelaksanaan

| ID dan percobaan | Waktu dan penguji | Revisi dan lingkungan | Hasil | Bukti |
| --- | --- | --- | --- | --- |
${attempts.join('\n')}

## Temuan dan uji ulang

${issues.join('\n')||'Belum ada temuan tercatat.'}

## Bukti

${gallery}

## Kesimpulan

${state} · ${counts[0]} dari ${rows.length} kasus lulus pada percobaan terakhir.
`)
  if(process.env.PHOTO_EVIDENCE)return
  const rel='foto-profil-customer/'+stage+'.md'
  const lines=read(index).split('\n').filter(l=>!l.includes('('+rel+')'))
  lines.splice(lines.findIndex(l=>l.startsWith('| ---'))+1,0,'| [Foto profil · F'+n+']('+rel+') | '+state+' · '+counts[0]+'/'+cases.length+' | '+title+' |')
  writeFileSync(index,lines.join('\n'))
}
report()
const server=await createServer({server:{host:'127.0.0.1',port:5205}})
await server.listen()
const browser=await chromium.launch({channel:'msedge',args:['--use-fake-device-for-media-stream']})
env.browser='Edge '+browser.version()
const baseURL=server.resolvedUrls.local[0]
const profile='/customer/profil'
const mobile=[[768,1024],[390,844],[320,568]]
let p,ctx,r
const loc=s=>p.locator(s)
const click=s=>loc(s).click()
const wait=s=>loc(s).first().waitFor()
const key=k=>p.keyboard.press(k)
const eq=assert.deepEqual
const focus=s=>loc(s).evaluate(e=>document.activeElement===e)
const size=(width,height)=>p.setViewportSize({width,height})
const trigger='.change-photo'
const picker='.photo-picker[open]'
const upload=picker+' button:has-text("Unggah Gambar")'
const camera=picker+' button:has-text("Ambil Foto")'
const card='.identity-top .customer-avatar'
const header='header .customer-avatar'
const save='.identity-form .account-primary'
async function snap(name='hasil'){
  await p.evaluate(()=>document.fonts.ready)
  const {width,height}=p.viewportSize()
  const f=r.id+'-'+name+'-'+width+'x'+height+'.png'
  await p.screenshot({path:folder+'/'+f,fullPage:!(await loc('dialog[open]').count()),animations:'disabled',mask:[loc('.login-form input')]})
  r.shots.push(f)
}
async function test(id,fn){
  if(!id.startsWith(n+'.'))return
  r={id:'UF'+id,shots:[],errors:[],status:'Lulus'}
  ctx=await browser.newContext({baseURL,viewport:{width:1280,height:1074},reducedMotion:'reduce'})
  await ctx.route('**/*',route=>{
    const req=route.request(),url=new URL(req.url())
    if(url.protocol.startsWith('http')&&(url.origin!==new URL(baseURL).origin||req.method()!=='GET')){
      r.errors.push('Permintaan diblokir '+req.method())
      return route.abort()
    }
    return route.continue()
  })
  p=await ctx.newPage()
  p.setDefaultTimeout(5000)
  p.setDefaultNavigationTimeout(30000)
  p.on('pageerror',e=>r.errors.push(e.name))
  p.on('console',m=>{if(m.text().includes('[Vue warn]'))r.errors.push('Vue warn')})
  await ctx.addInitScript(()=>{
    sessionStorage.setItem('rapih.in.login-demo','customer')
    window.calls=[]
    const media=navigator.mediaDevices
    if(media){
      const original=media.getUserMedia.bind(media)
      media.getUserMedia=opts=>{window.calls.push(opts);return original(opts)}
    }
  })
  try{
    await p.goto(profile)
    await wait(trigger)
    r.actual=await fn()
    if(r.status==='Lulus'){
      await snap()
      eq(r.errors,[])
      r.actual+=' · 0 pengiriman keluar'
    }
  }catch(e){
    r.status='Gagal'
    r.actual=e.message.replace(/\x1b\[[0-9;]*m/g,'').replace(/[\n|]/g,' ').slice(0,220)
    await snap('gagal').catch(()=>{})
    process.exitCode=1
  }
  console.log(r.id,r.status,r.actual)
  env.results.push(r)
  await ctx.close()
  report()
}
async function noOverflow(){
  eq(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
}
async function openFile(){
  const [chooser]=await Promise.all([p.waitForEvent('filechooser'),click(upload)])
  eq(chooser.isMultiple(),false)
  return chooser
}
try{
await test('1.1',async()=>{
  async function measure(selector,px){
    eq(await loc(selector).evaluate(e=>[e.offsetWidth,e.offsetHeight,getComputedStyle(e).borderRadius]),[px,px,'50%'])
  }
  await measure(card,78)
  await measure(header,40)
  eq(await loc(trigger).innerText(),'Ubah Foto')
  assert((await loc(card).innerText()).trim().length>0)
  await snap('inisial')
  await p.evaluate(async()=>{
    const {customer}=await import('/src/customer/useCustomerProfile.js')
    const canvas=document.createElement('canvas')
    const g=canvas.getContext('2d')
    g.fillStyle='#d84b42'
    g.fillRect(0,0,300,150)
    customer.avatar=canvas.toDataURL()
  })
  await click('.account-trail a')
  await wait(header+' img')
  await measure(header,36)
  await snap('beranda')
  await click('.customer-profile-trigger')
  await click('.profile-link')
  await wait(card+' img')
  await measure(card,78)
  await measure(header,40)
  return 'Inisial dan gambar contoh, diameter kartu dan header 78/40/36 px, radius 50%'
})
await test('1.2',async()=>{
  await loc('[name=name]').fill('Dita Contoh')
  await snap('sebelum')
  for(const k of ['Enter','Space']){
    await loc(trigger).focus()
    await key(k)
    await wait(picker)
    await snap(k)
    const chooser=await openFile()
    await chooser.setFiles([])
    eq(await focus(trigger),true)
    eq(await loc('[name=name]').inputValue(),'Dita Contoh')
    eq(await loc(card+' img').count(),0)
    eq(await loc('.identity-form [role=status]').count(),0)
  }
  return 'Enter dan Spasi membuka pemilih tunggal, pembatalan simulasi menjaga nama, inisial dan fokus'
})
await test('1.3',async()=>{
  await p.evaluate(async()=>{
    const {customer}=await import('/src/customer/useCustomerProfile.js')
    customer.name='Dita Contoh Nama Pengguna Sangat Panjang'
  })
  await click('.account-trail a')
  await wait('.customer-profile-trigger')
  await click('.customer-profile-trigger')
  await click('.profile-link')
  for(const [w,h] of mobile){
    await size(w,h)
    await loc(trigger).focus()
    for(const s of ['[name=name]','[name=phone]','[name=email]',save]){
      await key('Tab')
      eq(await focus(s),true)
    }
    for(let i=0;i<4;i++)await key('Shift+Tab')
    eq(await focus(trigger),true)
    await noOverflow()
    await snap('responsif')
  }
  return 'Tiga ukuran tanpa luapan, urutan foto → nama → nomor → email → simpan dan sebaliknya'
})
await test('1.4',async()=>{
  for(const [w,h] of [[1280,1074],...mobile]){
    await size(w,h)
    await click(trigger)
    await wait(camera)
    eq(await focus(camera),true)
    await key('Tab')
    eq(await focus(upload),true)
    await key('Shift+Tab')
    eq(await focus(camera),true)
    await snap('sumber')
    await key('Escape')
    await loc(picker).waitFor({state:'hidden'})
    eq(await focus(trigger),true)
    await click(trigger)
    await (await openFile()).setFiles([])
  }
  eq(await p.evaluate(()=>window.calls.length),0)
  return 'Dua pilihan, Escape memulihkan fokus, nol permintaan kamera saat membuka menu atau unggah'
})
const saveProfile='.identity-form > button.account-primary'
const draftImage=card+' img'
const photoStatus='.photo-feedback [role=status]'
const fileAlert='.photo-feedback [role=alert]'
const undo='.photo-feedback button'
const potret=picker+' button:has-text("Potret")'
const usePhoto=picker+' button:has-text("Gunakan Foto")'
const retry=picker+' button:has-text("Coba Lagi")'
const again=picker+' button:has-text("Ambil Ulang")'
const camError=picker+' [role=alert]'
async function fixture(pattern='A',bytes=0){
  const type={A:'image/jpeg',B:'image/png',C:'image/webp',E:'image/jpeg'}[pattern]
  const url=await p.evaluate(({pattern,type})=>{
    const canvas=document.createElement('canvas')
    canvas.width=pattern==='B'?400:640
    canvas.height=pattern==='C'||pattern==='B'?640:400
    const g=canvas.getContext('2d')
    g.fillStyle='white'
    g.fillRect(0,0,canvas.width,canvas.height)
    g.translate(canvas.width/2,canvas.height/2)
    g.fillStyle={A:'red',B:'blue',C:'green',E:'purple'}[pattern]
    if(pattern==='A'){
      g.beginPath();g.arc(0,0,115,0,2*Math.PI);g.fill()
    }else if(pattern==='E'){
      g.fillRect(-90,-20,180,40)
      g.beginPath();g.moveTo(-140,0);g.lineTo(-40,90);g.lineTo(-40,-90);g.fill()
    }else if(pattern==='C'){
      g.beginPath();g.moveTo(0,-175);g.lineTo(175,130);g.lineTo(-175,130);g.fill()
    }else g.fillRect(-108,-108,216,216)
    return canvas.toDataURL(type)
  },{pattern,type})
  let buffer=Buffer.from(url.split(',')[1],'base64')
  if(pattern==='E'){
    const orientation=Buffer.from('ffe100224578696600004d4d002a00000008000101120003000000010006000000000000','hex')
    buffer=Buffer.concat([buffer.subarray(0,2),orientation,buffer.subarray(2)])
  }
  if(bytes)buffer=Buffer.concat([buffer,Buffer.alloc(bytes-buffer.length)])
  return {name:pattern+'.'+type.split('/')[1],mimeType:type,buffer}
}
async function choose(file){
  const data=typeof file==='string'?await fixture(file):file
  await click(trigger)
  await (await openFile()).setFiles(data)
}
async function settled(){
  await p.waitForFunction(()=>!document.querySelector('.identity-form > button.account-primary').disabled)
}
async function preview(pattern='A'){
  await choose(pattern)
  await wait(draftImage)
  await settled()
  await loc(draftImage).evaluate(e=>e.decode())
}
async function pixels(s=draftImage){
  return loc(s).evaluate(async img=>{
    await img.decode()
    const c=document.createElement('canvas')
    c.width=c.height=256
    const g=c.getContext('2d')
    g.drawImage(img,0,0)
    const at=(x,y)=>Array.from(g.getImageData(x,y,1,1).data.slice(0,3))
    return {size:[img.naturalWidth,img.naturalHeight],mid:at(128,128),top:at(128,50),bottom:at(128,206),left:at(57,128),up:at(128,57)}
  })
}
const src=(s=draftImage)=>loc(s).getAttribute('src')
async function slow(){
  await p.evaluate(()=>{
    const decode=window.createImageBitmap
    window.delayed=true
    window.closedBitmaps=0
    window.createImageBitmap=async(...args)=>{
      if(window.delayed){
        window.delayed=false
        await new Promise(resolve=>{window.releaseFile=resolve})
      }
      const bitmap=await decode(...args)
      const close=bitmap.close.bind(bitmap)
      bitmap.close=()=>{window.closedBitmaps++;close()}
      return bitmap
    }
  })
  await choose('A')
  await p.waitForFunction(()=>!!window.releaseFile)
}
async function releaseFile(count){
  await p.evaluate(()=>window.releaseFile())
  await p.waitForFunction(n=>window.closedBitmaps===n,count)
}
async function fake(mode='normal'){
  await ctx.grantPermissions(['camera'])
  await p.evaluate(mode=>{
    window.tracks=[]
    window.mode=mode
    const media=navigator.mediaDevices
    if(mode==='unsupported'){Object.defineProperty(media,'getUserMedia',{value:undefined});return}
    if(mode==='insecure'){Object.defineProperty(window,'isSecureContext',{value:false});return}
    const original=media.getUserMedia.bind(media)
    media.getUserMedia=async opts=>{
      const m=window.mode
      if(m.endsWith('Error')){
        window.calls.push(opts)
        throw new DOMException('Simulasi',m)
      }
      if(m==='late')await new Promise(resolve=>{window.releaseCamera=resolve})
      let stream
      if(['A','B','C'].includes(m)){
        window.calls.push(opts)
        const c=document.createElement('canvas')
        c.width=640;c.height=480
        const g=c.getContext('2d')
        g.fillStyle='white';g.fillRect(0,0,640,480)
        g.fillStyle={A:'red',B:'blue',C:'green'}[m]
        g.beginPath()
        if(m==='C'){g.moveTo(320,100);g.lineTo(180,360);g.lineTo(460,360)}
        if(m==='A')g.arc(320,240,130,0,2*Math.PI)
        if(m==='B')g.rect(200,120,240,240)
        g.fill()
        stream=c.captureStream(5)
      }else stream=await original(opts)
      window.tracks.push(...stream.getTracks())
      return stream
    }
  },mode)
}
async function startCam(){
  await click(trigger)
  await click(camera)
}
async function capture(){
  await wait(potret)
  await click(potret)
  await wait(usePhoto)
}
async function useCapture(){
  await click(usePhoto)
  await wait(draftImage)
  await settled()
}
async function stopped(count){
  await p.waitForFunction(n=>window.tracks.length===n&&window.tracks.every(t=>t.readyState==='ended'),count)
  const data=await p.evaluate(()=>({states:window.tracks.map(t=>[t.kind,t.readyState]),calls:window.calls}))
  assert(data.calls.every(o=>o.audio===false&&o.video.facingMode.ideal==='user'))
  assert(data.states.every(([kind])=>kind==='video'))
  r.media=data
}
await test('2.1',async()=>{
  r.samples=[]
  for(const pattern of ['A','B','C','E','limit']){
    await preview(pattern==='limit'?await fixture('A',5000000):pattern)
    const result=await pixels()
    eq(result.size,[256,256])
    if(pattern==='A')assert(result.left[1]<40&&result.up[1]<40)
    if(pattern==='E')assert(result.top[1]<40&&result.bottom[1]>200)
    eq(await loc(header+' img').count(),0)
    r.samples.push(result)
    await snap(pattern)
  }
  return 'JPG, PNG, WebP, EXIF 6 dan 5.000.000 byte diterima. Hasil 256 × 256, panah ke atas'
})
await test('2.2',async()=>{
  await preview()
  const before=await src()
  await loc('[name=name]').fill('Dita Contoh')
  for(const [name,file,msg] of [
    ['svg',{name:'x.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg/>')},'JPG'],
    ['gif',{name:'x.gif',mimeType:'image/gif',buffer:Buffer.from('GIF89a')},'JPG'],
    ['kosong',{name:'x.png',mimeType:'image/png',buffer:Buffer.alloc(0)},'kosong'],
    ['rusak',{name:'x.png',mimeType:'image/png',buffer:Buffer.from('x')},'dibaca'],
    ['besar',await fixture('A',5000001),'5 MB'],
  ]){
    await choose(file)
    await wait(fileAlert)
    assert((await loc(fileAlert).innerText()).includes(msg))
    assert(await src()===before)
    eq(await loc('[name=name]').inputValue(),'Dita Contoh')
    await snap(name)
  }
  return '5 file ditolak sesuai penyebab, draf A dan nama tetap'
})
await test('2.3',async()=>{
  await loc('[name=name]').fill('Dita Contoh')
  await preview()
  const first=await src()
  await click(trigger)
  await (await openFile()).setFiles([])
  assert(await src()===first)
  await preview()
  assert(await src()===first)
  await snap('A')
  await preview('B')
  assert(await src()!==first)
  await snap('B')
  await click(undo)
  eq(await loc(draftImage).count(),0)
  eq(await loc('[name=name]').inputValue(),'Dita Contoh')
  return 'Batal pemilih dan pilih ulang A menjaga A. Batal perubahan B memulihkan inisial dan nama Dita'
})
await test('2.4',async()=>{
  await slow()
  eq(await loc(saveProfile).isDisabled(),true)
  await loc('[name=name]').press('Enter')
  eq(await loc('.identity-form > [role=status]').count(),0)
  await snap('proses')
  await preview('B')
  const last=await src()
  await releaseFile(2)
  assert(await src()===last)
  eq((await pixels()).mid,[0,0,255])
  return 'Simpan diblokir selama proses. B tetap biru setelah A selesai, dua bitmap ditutup'
})
await test('2.5',async()=>{
  for(const out of [false,true]){
    await slow()
    if(out){
      await click('.customer-profile-trigger')
      await click('.customer-logout')
      await wait('.login-form')
    }else{
      await click('.account-trail a')
      await wait('#pesanan-aktif')
    }
    await releaseFile(1)
    await snap(out?'logout':'beranda')
    await p.goto(profile)
    await wait(trigger)
    eq(await loc(draftImage).count(),0)
  }
  return 'Dua hasil tertunda dibuang setelah pindah dan logout. Bitmap ditutup tanpa foto tertinggal'
})
await test('2.6',async()=>{
  await fake('C')
  await startCam()
  await wait(potret)
  await snap('live-C')
  await capture()
  await stopped(1)
  await snap('cek-C')
  await p.evaluate(()=>window.mode='A')
  await click(again)
  await capture()
  await stopped(2)
  await snap('cek-A')
  await useCapture()
  const [red,green]= (await pixels()).mid
  assert(red>220&&green<30)
  eq(await loc(header+' img').count(),0)
  return 'C dipotret lalu A digunakan, dua track video berakhir tanpa audio. Header tetap inisial'
})
await test('2.7',async()=>{
  for(const [mode,msg] of [['NotAllowedError','ditolak'],['NotFoundError','ditemukan'],['NotReadableError','digunakan'],['insecure','HTTPS'],['unsupported','mendukung']]){
    await p.reload()
    await wait(trigger)
    await preview('A')
    await fake(mode)
    await startCam()
    await wait(camError)
    assert((await loc(camError).innerText()).includes(msg))
    await snap(mode)
    const count=await p.evaluate(()=>window.calls.length)
    eq(count,mode.endsWith('Error')?1:0)
    await (await openFile()).setFiles([])
    assert((await pixels()).mid[0]>220)
    await startCam()
    await wait(camError)
    const before=await p.evaluate(()=>window.calls.length)
    await (await openFile()).setFiles(await fixture('B'))
    await settled()
    eq((await pixels()).mid,[0,0,255])
    eq(await p.evaluate(()=>window.calls.length),before)
    if(mode==='NotAllowedError'){
      await startCam()
      await wait(camError)
      await p.evaluate(()=>window.mode='C')
      await click(retry)
      await wait(potret)
      await key('Escape')
      await stopped(1)
    }
  }
  return 'Lima kondisi gagal memiliki alasan, unggah B tanpa izin tambahan, Coba Lagi berhasil'
})
await test('2.8',async()=>{
  for(const action of ['close','escape','leave','logout','upload']){
    await p.goto(profile)
    await wait(trigger)
    await fake(action==='close'?'late':'normal')
    await startCam()
    if(action==='close'){
      await p.waitForFunction(()=>!!window.releaseCamera)
      await snap('tertunda')
      await click(picker+' [aria-label=Tutup]')
      await p.evaluate(()=>window.releaseCamera())
    }else{
      await wait(potret)
      await snap(action)
      if(action==='escape')await key('Escape')
      if(action==='leave')await p.evaluate(()=>document.querySelector('.account-trail a').click())
      if(action==='logout')await p.evaluate(()=>document.querySelector('.customer-logout').click())
      if(action==='upload')await (await openFile()).setFiles([])
    }
    await stopped(1)
    await snap('sesudah-'+action)
    eq(await loc(picker).count(),0)
    eq(await loc(draftImage).count(),0)
  }
  return '5 jalur menutup kamera. Semua track ended, izin terlambat tidak membuka dialog kembali'
})
await test('2.9',async()=>{
  await preview('A')
  const initial=await src()
  await fake('C')
  for(const [i,[w,h]] of [[1280,1074],...mobile].entries()){
    await size(w,h)
    await startCam()
    await wait(potret)
    if(i===0){
      await loc('video').evaluate(el=>Object.defineProperty(el,'videoWidth',{value:0}))
      await click(potret)
    }else if(i===1){
      await capture()
      await loc(picker+' canvas').evaluate(el=>el.toBlob=fn=>fn(null))
      await click(usePhoto)
    }else await p.evaluate(()=>window.tracks.at(-1).dispatchEvent(new Event('ended')))
    await wait(camError)
    await stopped(2*i+1)
    assert(await src()===initial)
    await snap('gagal-kamera')
    await click(retry)
    await wait(potret)
    await noOverflow()
    await snap('pulih')
    await key('Escape')
    await stopped(2*i+2)
  }
  return 'Dimensi nol, konversi gagal dan kamera putus ditangani. 4 pemulihan, 8 track berhenti'
})
await test('2.10',async()=>{
  await preview('A')
  const first=await src()
  await fake('C')
  await startCam()
  await capture()
  await key('Escape')
  assert(await src()===first)
  await snap('A')
  await startCam()
  await capture()
  await useCapture()
  assert((await pixels()).mid[1]>90)
  await snap('C')
  await preview('B')
  eq((await pixels()).mid,[0,0,255])
  await snap('B')
  await click(undo)
  eq(await loc(draftImage).count(),0)
  await stopped(2)
  return 'A terjaga saat batal, lalu C → B → inisial. Dua sesi kamera berakhir'
})
const headerImage=header+' img'
async function saved(expected){
  await wait(headerImage)
  assert(await src(headerImage)===expected,'Foto header tidak sesuai')
}
async function commit(){
  const image=await src()
  await click(saveProfile)
  await wait('.profile-result:not(.failed)')
  await saved(image)
  eq(await loc('.photo-feedback').count(),0)
  return image
}
async function home(){
  await click('.account-trail a:first-child')
  await wait('#pesanan-aktif')
}
async function account(){
  await click('.customer-profile-trigger')
  await click('.profile-link')
  await wait(trigger)
}
async function login(){
  await click('button:has-text("Bantuan masuk")')
  await p.getByText('Gunakan akun demo',{exact:true}).click()
  await click('.login-form .primary')
  await wait('#pesanan-aktif')
  await account()
}
async function logout(){
  await click('.customer-profile-trigger')
  await click('.customer-logout')
  await wait('.login-form')
}
await test('3.1',async()=>{
  await loc('[name=name]').fill('Dita Contoh')
  const names=await loc('.recipient').allTextContents()
  await preview()
  const photo=await commit()
  eq(await loc('.profile-result').count(),1)
  await snap('A1')
  await home()
  await saved(photo)
  assert.match(await loc('h1').innerText(),/Dita/)
  await snap('beranda')
  await account()
  await size(1280,1226)
  for(const s of ['.add-address','[data-id=R1] .edit-address']){
    await click(s)
    await wait('textarea')
    await saved(photo)
    await snap(s==='.add-address'?'B1':'B2')
    await click('.form-actions a')
    await wait(trigger)
  }
  await saved(photo)
  eq(await loc('.recipient').allTextContents(),names)
  return 'Foto A sama di kartu, beranda dan dua formulir alamat. Dua penerima tetap'
})
await test('3.2',async()=>{
  await preview()
  const a=await commit()
  await preview('B')
  const b=await src()
  assert(a!==b)
  await loc('[name=email]').fill('dita@')
  await click(saveProfile)
  eq(await focus('[name=email]'),true)
  await saved(a)
  assert(await src()===b)
  await snap('email')
  await loc('[name=email]').fill('dita@example.test')
  await commit()
  await saved(b)
  return 'Email salah mendapat fokus, A tetap di header. Setelah koreksi B tersimpan'
})
await test('3.3',async()=>{
  await p.goto(profile+'?gagal=profil')
  await preview()
  const a=await src()
  await click(saveProfile)
  await wait('.profile-result.failed')
  eq(await loc(headerImage).count(),0)
  await snap('gagal')
  await commit()
  await saved(a)
  return 'Percobaan valid pertama gagal, kedua menyimpan A tanpa memilih ulang'
})
await test('3.4',async()=>{
  const other=await ctx.newPage()
  await other.goto(profile)
  await other.waitForSelector(trigger)
  await p.bringToFront()
  await preview()
  const a=await commit()
  await preview('B')
  await snap('draf-B')
  await home()
  await saved(a)
  await account()
  await saved(a)
  await snap('kembali-A')
  await p.reload()
  await wait(trigger)
  eq(await loc(headerImage).count(),0)
  await snap('reset')
  await preview('C')
  await commit()
  await snap('simpan-C')
  eq(await other.locator('.customer-avatar img').count(),0)
  await logout()
  await login()
  eq(await loc('.customer-avatar img').count(),0)
  await snap('login-ulang')
  p=other
  eq(await loc('.customer-avatar img').count(),0)
  return 'B dibuang saat navigasi, A bertahan sampai refresh. C hilang setelah logout, tab kedua tetap inisial'
})
await test('3.5',async()=>{
  await p.goto(profile+'?gagal=profil')
  await fake('C')
  await startCam()
  await capture()
  await useCapture()
  const c=await src()
  await click(saveProfile)
  await wait('.profile-result.failed')
  eq(await loc(headerImage).count(),0)
  await snap('gagal')
  await commit()
  await snap('sukses')
  await home()
  await saved(c)
  await stopped(1)
  eq(r.media.calls.length,1)
  return 'Foto kamera C bertahan setelah gagal dan tersimpan saat coba ulang, 1 permintaan kamera'
})
await test('4.1',async()=>{
  for(const [w,h] of [[1280,1074],...mobile]){
    await size(w,h)
    await p.goto(profile+'?gagal=profil')
    await wait(trigger)
    await fake('C')
    await loc(trigger).focus()
    await key('Enter')
    await key('Tab')
    eq(await focus(upload),true)
    const [chooser]=await Promise.all([p.waitForEvent('filechooser'),key('Enter')])
    await chooser.setFiles(await fixture())
    await wait(draftImage)
    await settled()
    await snap('pilih')
    await loc(trigger).press('Space')
    await loc(camera).press('Enter')
    await wait(potret)
    await loc(potret).press('Enter')
    await wait(usePhoto)
    await snap('kamera')
    await loc(usePhoto).press('Enter')
    await loc(picker).waitFor({state:'hidden'})
    await settled()
    await loc(undo).press('Enter')
    eq(await loc(draftImage).count(),0)
    await preview('B')
    await loc(saveProfile).press('Enter')
    await wait('.profile-result.failed')
    await noOverflow()
    await snap('gagal')
    await key('Enter')
    await wait(headerImage)
    await noOverflow()
    await snap('simpan')
    await loc('.customer-profile-trigger').press('Enter')
    await key('Tab')
    eq(await focus('.profile-link'),true)
    await snap('menu')
    await key('Escape')
    await stopped(1)
  }
  return '4 ukuran tanpa luapan, unggah, kamera, batal, gagal, ulang simpan dan menu dapat diakses dengan keyboard'
})
await test('4.2',async()=>{
  await preview()
  const a=await commit()
  await click('.account-create')
  await wait('.create-order textarea')
  await loc('.create-order input[type=file]').setInputFiles(await fixture('B'))
  await wait('.photo-zone img')
  assert(await src('.photo-zone img')!==a)
  await saved(a)
  await snap('pakaian')
  await click('.create-order a')
  await wait('#pesanan-aktif')
  await saved(a)
  eq(await p.evaluate(()=>[sessionStorage,localStorage].some(store=>Object.values(store).some(s=>s.includes('data:image')))),false)
  eq(await p.evaluate(()=>localStorage.getItem('rapih.in.customer.orders')),null)
  return 'Avatar A dan pakaian B berbeda, nol foto di storage dan tidak ada pesanan terkirim'
})
await test('4.3',async()=>{
  const output=folder+'/regresi'
  for(const s of [2,7]){
    const args=['tests/e2e/customer-profile.mjs',String(s)]
    let log='node '+args.join(' ')+'\n'
    try{
      log+=execFileSync(process.execPath,args,{encoding:'utf8',timeout:300000,
        env:{...process.env,PROFILE_EVIDENCE:output},stdio:'pipe'})+'\nexit 0'
    }catch(e){
      log+=e.stdout+'\n'+e.stderr
      throw Error('Regresi T'+s+' gagal, periksa T'+s+'.txt')
    }finally{
      writeFileSync(folder+'/T'+s+'.txt',log.replaceAll(process.cwd(),'.').replace(/C:[\\/]Users[\\/][^\\/\s]+/gi,'HOME'))
    }
  }
  const build=read(output+'/bukti/tahap-7/run-1/regresi.txt')
  assert(build.includes('npm.cmd run build')&&build.trim().endsWith('exit 0'))
  r.shots.push('regresi/bukti/tahap-2/run-1/U2.2-profil-1280x1074.png','regresi/bukti/tahap-7/run-1/U7.1-A1-1280x1074.png')
  return 'Regresi T2 dan T7, login, checkout dan build selesai dengan kode 0. Bukti lama terpisah'
})
await test('4.5',async()=>{
  r.status='Terhambat'
  return 'Pengujian fisik terpisah diperlukan pada kamera desktop dan ponsel dengan objek fiktif. Runner ini memakai kamera virtual.'
})
await test('4.4',async()=>{
  for(const [w,h] of [[1280,1074],[390,844]]){
    await size(w,h)
    for(const pass of [1,2]){
      const tag='putaran-'+pass+'-'
      await logout()
      await login()
      await fake('B')
      await snap(tag+'awal')
      await preview('A')
      const a=await commit()
      await snap(tag+'unggah-A')
      await startCam()
      await capture()
      await stopped(1)
      await snap(tag+'potret-B')
      await useCapture()
      assert(await src()!==a)
      await saved(a)
      await snap(tag+'draf-B')
      await click(undo)
      assert(await src()===a)
      await home()
      await saved(a)
      const orders=await loc('.active-order').count()
      await snap(tag+'beranda')
      await account()
      await click('.set-primary')
      await wait('[data-id=K1] .address-badge')
      await saved(a)
      await snap(tag+'alamat')
      await click('.account-create')
      await wait('.create-order textarea')
      eq(await loc('.create-order textarea').inputValue(),'')
      eq(await loc('.photo-zone img').count(),0)
      await snap(tag+'checkout')
      await click('.create-order a')
      await wait('#pesanan-aktif')
      eq(await loc('.active-order').count(),orders)
      await account()
      await saved(a)
      await p.reload()
      await wait(trigger)
      eq(await loc('.customer-avatar img').count(),0)
      await wait('[data-id=R1] .address-badge')
      await snap(tag+'reset')
    }
  }
  return 'Dua putaran per viewport. A tersimpan, B dibatalkan, alamat utama berubah, checkout kosong dan refresh memulihkan inisial'
})
// End of cases
}finally{
  await browser.close()
  await server.close()
}
eq(env.results.length,cases.length)
