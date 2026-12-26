import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync, appendFileSync, readFileSync, readdirSync } from 'node:fs'
const stage = process.argv[2]
const root = 'docs/testing/login-mitra'
const folder = 'bukti/' + stage + '-' + Date.now()
mkdirSync(root + '/' + folder, {recursive:true})
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const base = 'http://localhost:5173'
const viewport = {width:1280,height:1132}
let p, id, log, external
const el = s => p.locator(s)
const click = s => el(s).click()
const key = k => p.keyboard.press(k)
async function open(query='',role='mitra'){
  await p.goto(base+'/'+role+'/login'+query)
  await el('.login-content').waitFor()
  await p.evaluate(()=>document.fonts.ready)
}
async function shot(name){
  const path = folder+'/'+id+'-'+name+'.png'
  await p.screenshot({path:root+'/'+path,fullPage:true,animations:'disabled',mask:[el('#otp'),el('#code-hint'),el('#password:not(:placeholder-shown)')]})
  log.push('!['+id+' '+name+']('+path+')')
  return root+'/'+path
}
async function check(n,code,fn){
  if(stage!==n && (stage!=='demo'||n==='before'))return
  id=code
  log=['### '+code+' · '+new Date().toISOString()+' · Edge '+browser.version()]
  p=await browser.newPage({viewport})
  p.setDefaultTimeout(4500)
  external=0
  await p.route('**/*',route=>{
    const req=route.request()
    if(!req.url().startsWith(base+'/')||req.method()!=='GET'){external++;return route.abort()}
    return route.continue()
  })
  try{
    await fn()
    assert.equal(external,0)
    log.push('Lulus. Permintaan eksternal atau non-GET = 0.')
  }catch(e){
    console.log(e.message.slice(0,450))
    log.push('Gagal. '+e.message.split('\n')[0].slice(0,100))
    process.exitCode=1
  }finally{
    console.log(log.filter(x=>!x.startsWith('!')).join(' '))
    appendFileSync(root+'/'+(stage==='demo'?'demo':'tahap-'+(stage==='before'?1:stage))+'.md','\n'+log.join('\n\n')+'\n')
    await p.context().close()
  }
}
async function box(s,expected){
  const b=await el(s).boundingBox()
  const actual=['x','y','width','height'].map(k=>Math.round(b[k]))
  log.push(s+' (x,y,w,h) '+actual.join(', '))
  expected.forEach((v,i)=>{if(v!=null)assert(Math.abs(actual[i]-v)<=2,s+' '+actual)})
}
await check('before','Awal',async()=>{
  for(const role of ['customer','admin','hr','mitra']){
    await open('',role)
    await shot(role)
  }
  await open('?method=email')
  await shot('email')
})
await check('1','U01',async()=>{
  for(const q of ['','?method=email']){
    await open(q)
    await shot(q?'email':'otp')
    await box('.intro-panel',[48,104,572,946])
    await box('.service-photo',[88,448,492,192])
    for(let i=0;i<3;i++)await box('.benefits li:nth-child('+(i+1)+')',[88,672+i*118,492,102])
    assert.equal(await el('.intro-message h2').evaluate(e=>Math.round(e.offsetHeight/parseFloat(getComputedStyle(e).lineHeight))),2)
  }
})
await check('1','U02',async()=>{
  for(const [width,height] of [[320,568],[390,844],[880,900],[881,900]]){
    await p.setViewportSize({width,height})
    await open()
    await shot('layar-'+width)
    assert.equal(await el('.login-layout').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),width>880?2:1)
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
    for(let i=0;i<20;i++){
      await key('Tab')
      if(await el('footer :focus-visible').count())break
    }
    assert(await el('footer :focus-visible').count())
    log.push(width+' px tanpa luapan, kolom dan fokus footer sesuai.')
  }
})
const number='81234567890'
async function sendPhone(){
  await el('#phone').fill(number)
  await key('Enter')
  await el('#code-hint b').waitFor()
}
async function verify(wrong=false){
  const code=await el('#code-hint b').innerText()
  await el('#otp').fill(wrong?(code[0]==='1'?'2':'1')+code.slice(1):code)
  await key('Enter')
}
async function dashboard(){
  await p.waitForURL(base+'/mitra')
  log.push('Masuk /mitra.')
}
await check('2','U03',async()=>{
  await open()
  await shot('awal')
  await key('Tab')
  await key('Tab')
  await key('Space')
  assert(await el('#email').isVisible())
  await key('Shift+Tab')
  await key('Space')
  assert.equal(await el('.methods [aria-pressed=true]').count(),1)
  await box('#phone',[700,null,492,56])
  await el('#phone').fill('123')
  await click('.phone-field button')
  assert.equal(await el('#phone:focus').inputValue(),'')
  await el('#phone').fill('123')
  await key('Enter')
  assert.match(await el('#login-error').innerText(),/Indonesia/)
  assert.equal(await el('#otp').count(),0)
  await shot('galat')
  log.push('Spasi berganti metode, X mengosongkan dan memfokuskan. Nomor pendek ditolak.')
})
await check('2','U04',async()=>{
  await p.clock.install()
  await open()
  await sendPhone()
  await verify(true)
  assert.match(await el('#login-error').innerText(),/salah/)
  await shot('salah')
  await p.clock.fastForward(121000)
  assert.match(await el('#code-hint').innerText(),/kedaluwarsa/)
  assert(await el('[type=submit]').isDisabled())
  await key('Enter')
  assert.equal(p.url(),base+'/mitra/login')
  await shot('kedaluwarsa')
  await click('.field .text-action')
  await verify()
  await dashboard()
  log.push('Salah ditolak, setelah 121 detik virtual kode kedaluwarsa dan kirim terkunci, kode baru diterima.')
})
const emailURL='?method=email'
const submit=()=>click('[type=submit]')
const support=()=>click('footer button:last-child')
async function demoFill(){
  await support()
  await p.getByText('Gunakan akun demo',{exact:true}).click()
}
async function logout(){
  await click('.avatar')
  await p.getByRole('button',{name:'Keluar',exact:true}).first().click()
  await el('#login-title').waitFor()
}
await check('3','U05',async()=>{
  await open(emailURL)
  await shot('email')
  await box('.intro-panel',[48,104,572,946])
  for(const s of ['#email','#password'])await box(s,[700,null,492,56])
  await el('#email').fill('kosong@example.test')
  await click('.email-field button')
  assert.equal(await el('#email:focus').inputValue(),'')
  await el('#password').fill('keliru')
  await key('Tab')
  for(const type of ['text','password']){
    await key('Space')
    assert.equal(await el('#password').getAttribute('type'),type)
  }
  await el('#email').fill('mitra@rapih.in.test')
  await submit()
  assert.match(await el('#login-error').innerText(),/tidak sesuai/)
  await shot('ditolak')
  await demoFill()
  await submit()
  await dashboard()
  await shot('beranda')
  log.push('Hapus dan fokus email sesuai, mata text → password, sandi salah ditolak.')
})
await check('3','U06',async()=>{
  await open(emailURL)
  await click('.label-row button')
  await el('#email').fill('kosong@example.test')
  await submit()
  assert(await el('#login-error').isVisible())
  await shot('asing')
  await el('#email').fill('mitra@rapih.in.test')
  await submit()
  await verify()
  const temporary=crypto.randomUUID()
  await el('#password').fill(temporary)
  await submit()
  await shot('pulih')
  await el('#password').fill(temporary)
  await submit()
  await dashboard()
  await logout()
  await open(emailURL)
  await el('#email').fill('mitra@rapih.in.test')
  await el('#password').fill(temporary)
  await submit()
  assert(await el('#login-error').isVisible())
  await demoFill()
  await submit()
  await dashboard()
  log.push('Alamat asing ditolak. Sandi sementara diterima lalu ditolak setelah muat ulang. Akun bawaan pulih.')
})
await check('4','U07',async()=>{
  for(const width of [1280,390]){
    await p.setViewportSize(width===1280?viewport:{width,height:844})
    for(const q of ['',emailURL]){
      await open(q)
      const label=width+(q?'email':'otp')
      await shot(label)
      if(width===1280){
        await box('.login-content',q?[660,232,572,666]:[660,288,572,554])
        await box('.methods',[700,q?408:464,492,56])
        await box(q?'#email':'#phone',[700,q?518:574,492,56])
        if(q)await box('#password',[700,656,492,56])
        await box('[type=submit]',[700,q?736:680,492,56])
      }
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
      await click('.join a')
      await p.waitForURL(base+'/mitra/register')
      await click('.reg-login a')
      await p.waitForURL(base+'/mitra/login')
      for(const pos of [1,2]){
        const selector='footer button:nth-of-type('+pos+')'
        await click(selector)
        await el('dialog[open]').waitFor()
        await shot(label+'-dialog'+pos)
        await key('Escape')
        await el('dialog[open]').waitFor({state:'hidden'})
        assert.equal(await el(selector+':focus').count(),1)
      }
      await demoFill()
      assert.equal(await el('#email').inputValue(),'mitra@rapih.in.test')
      await support()
      await click('.partner-tools .text-action')
      assert.match(await el('h1').innerText(),/Daftar sebagai Mitra/)
      log.push(label+' daftar dan kembali, dua dialog, Escape, fokus, isian demo dan HR sesuai.')
    }
  }
})
await check('4','U08',async()=>{
  for(const q of ['',emailURL]){
    await open(q)
    if(q)await demoFill()
    else await sendPhone()
    await p.reload()
    assert.equal(await el(q?'#email':'#phone').inputValue(),'')
    assert.equal(await el('#otp').count(),0)
    for(let i=0;i<2;i++){
      if(q){await demoFill();await submit()}
      else {await sendPhone();await verify()}
      await dashboard()
      await p.reload()
      await el('.avatar').waitFor()
      await p.goto(base+'/hr/login')
      await dashboard()
      await el('.avatar').waitFor()
      await shot((q?'email':'otp')+'-sesi'+i)
      await logout()
      await open(q)
    }
    log.push((q?'Email':'OTP')+' reset input, sesi bertahan, HR diarahkan, keluar dan ulang berhasil.')
  }
})
await check('4','U09',async()=>{
  const before=readdirSync(root+'/bukti').find(s=>s.startsWith('before-'))
  for(const role of ['customer','hr','admin']){
    await open('',role)
    const file=await shot(role)
    const diff=await p.evaluate(async images=>{
      const [a,b]=await Promise.all(images.map(async bytes=>{
        const img=new Image()
        img.src='data:image/png;base64,'+bytes
        await img.decode()
        const canvas=document.createElement('canvas')
        canvas.width=img.width
        canvas.height=img.height
        const ctx=canvas.getContext('2d')
        ctx.drawImage(img,0,0)
        return ctx.getImageData(0,0,img.width,img.height).data
      }))
      let count=0,max=0
      for(let i=0;i<a.length;i+=4){
        const delta=Math.max(...[0,1,2].map(k=>Math.abs(a[i+k]-b[i+k])))
        if(delta)count++
        max=Math.max(max,delta)
      }
      return {count,max}
    },[file,root+'/bukti/'+before+'/Awal-'+role+'.png'].map(path=>readFileSync(path,'base64')))
    log.push(role+' piksel berbeda '+diff.count+', delta kanal maksimum '+diff.max)
    assert.equal(diff.count,0)
  }
})
await browser.close()
