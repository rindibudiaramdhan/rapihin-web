import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync, appendFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const stage = Number(process.argv[2])
assert([1, 2, 3, 4, 5].includes(stage), 'Pilih tahap 1–4 atau 5 untuk demo lengkap')
const label = stage === 5 ? 'demo' : 'T' + stage
const root = 'docs/testing/registrasi-mitra/'
const run = label + '-' + Date.now()
mkdirSync(root + run, { recursive: true })
function log(line) {
  console.log(line)
  appendFileSync(root + label + '.md', '\n' + line + '\n')
}
const browser = await chromium.launch(process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH }
  : { channel: 'msedge' })
const revision = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim()
log('### ' + new Date().toISOString() + ' · Codex · Chromium ' + browser.version() + ' · ' + revision + ' + ' + label)
const sizes = [[1280,900],[1024,768],[768,1024],[360,800],[767,900],[1023,900]]
// U10 repeats the earlier scenarios on the integrated version.
const active = n => stage === n || stage >= 4
async function scenario(id, fn, views = [sizes[0]]) {
  let ok = true
  for (const [width,height] of views) {
    const context = await browser.newContext({baseURL:'http://localhost:5173',viewport:{width,height},permissions:[]})
    const errors = []
    await context.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin === 'http://localhost:5173' || ['data:', 'blob:'].includes(url.protocol)) return route.continue()
      errors.push('external')
      return route.abort()
    })
    const p = await context.newPage()
    p.setDefaultTimeout(5000)
    p.on('pageerror', e => errors.push(e.name))
    const q = selector => p.locator(selector)
    const submit = () => q('button[type=submit]').click()
    let i = 0
    async function snap(name) {
      const file = run + '/' + id + '-' + width + '-' + (++i) + '.jpg'
      await p.screenshot({path:root+file,fullPage:true,quality:75,animations:'disabled'})
      log('![' + id + ' ' + name + ' ' + width + '](' + file + ')')
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),'overflow')
    }
    async function account() {
      for (const [key,value] of Object.entries({name:'Mitra Demo',phone:'81200000001',email:'mitra@example.test',password:'x'.repeat(8)})) await q('#'+key).fill(value)
      const png = {name:'demo.png',mimeType:'image/png',buffer:await q('.reg-free').screenshot()}
      for (const key of ['identity','selfie']) await q('#'+key).setInputFiles(png)
      await p.waitForFunction(()=>document.querySelectorAll('.file-preview img').length === 2)
    }
    async function dialog(selector) {
      await q(selector).focus()
      await p.keyboard.press('Shift+Tab')
      await p.keyboard.press('Tab')
      await p.keyboard.press('Enter')
      await q('dialog[open]').waitFor()
      await snap('Dialog lokal')
      await p.keyboard.press('Escape')
      assert(await q(selector).evaluate(el=>el===document.activeElement))
    }
    try {
      await p.goto('/mitra/login')
      await q('a[href="/mitra/register"]').first().click()
      await q('#name').waitFor()
      await p.evaluate(()=>document.fonts.ready)
      const result = await fn({p,q,submit,snap,account,dialog,width})
      assert.deepEqual(errors,[])
      assert.equal(context.pages().length,1)
      log(id+' '+width+' · '+result+' · 0 permintaan luar, 0 galat halaman')
    } catch(e) {
      ok = false
      process.exitCode = 1
      log(id+' '+width+' gagal · '+e.message.split('\n')[0]+' '+(e.stack.match(/registrasi.mjs:\d+/)?.[0] || ''))
      await snap('diagnosis').catch(()=>{})
    } finally { await context.close() }
  }
  const prefix = stage === 4 && id < 'U07' ? 'Regresi U10 · ' : ''
  log('**'+prefix+id+' · '+(ok?'Lulus':'Gagal')+'**')
}
try {
  if (active(1)) {
    await scenario('U01',async ({q,width,snap,account,submit})=>{
      const boxes = []
      for (const step of [1,2]) {
        if (step===2) { await account(); await submit(); await q('#vehicle').waitFor() }
        assert.equal(await q('.reg-progress .active').innerText(),String(step))
        const box = await q('.reg-form').boundingBox()
        const side = await q('.reg-benefits').boundingBox()
        boxes.push([box.x,box.y,box.width,side.x].map(Math.round))
        assert.equal(side.x>box.x,width>=1024)
        assert.equal(await q('.reg-contact').first().evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),width>=768?2:1)
        await snap('Langkah '+step)
      }
      log('Posisi x, y, lebar dan x panel '+JSON.stringify(boxes))
      if(width===1280) for(const [x,y,w,r] of boxes) assert(Math.max(Math.abs(x-48),Math.abs(y-170),Math.abs(w-677),Math.abs(r-757))<=4)
      return 'Progres 1 → 2 dan grid sesuai'
    },sizes)
    await scenario('U02',async ({q,p,dialog,account,submit})=>{
      for(const step of [1,2]){
        if(step===2){await account();await submit();await q('#vehicle').waitFor()}
        await dialog('.reg-help button')
        await dialog('footer button:first-of-type')
      }
      await q('.reg-login a').click()
      await p.waitForURL('**/mitra/login')
      return 'Empat dialog ditutup, fokus kembali dan login terbuka'
    })
  }
  if(active(2)){
    await scenario('U03',async ({p,q,snap,account,submit})=>{
      await submit()
      assert.equal(await p.evaluate(()=>document.activeElement.id),'name')
      await snap('A kosong')
      await account()
      await q('#password').fill('x'.repeat(7))
      await submit()
      assert.equal(await q('#password').getAttribute('aria-invalid'),'true')
      await snap('Sandi terlalu pendek')
      await q('#password').fill('x'.repeat(8))
      for (const type of ['text','password']) {
        await q('#password + button').click()
        assert.equal(await q('#password').getAttribute('type'),type)
        assert.equal((await q('#password').inputValue()).length,8)
      }
      await submit()
      await q('#vehicle').waitFor()
      await snap('B')
      return 'Fokus nama, 7 ditolak, 8 diterima setelah dua perubahan visibilitas'
    })
    await scenario('U04',async ({p,q,snap})=>{
      const doc = await p.context().newPage()
      await doc.setContent('KTP DEMO')
      const pdf = {name:'demo.pdf',mimeType:'application/pdf',buffer:await doc.pdf()}
      await doc.close()
      await q('#identity').setInputFiles(pdf)
      await q('.file-preview canvas').waitFor()
      await q('#selfie').setInputFiles(pdf)
      await q('#selfie-info [role=alert]').waitFor()
      await snap('PDF KTP dan penolakan selfie')
      await q('#selfie').setInputFiles({name:'besar.png',mimeType:'image/png',buffer:Buffer.alloc(6*1024*1024)})
      assert.match(await q('#selfie-info [role=alert]').innerText(),/5 MB/)
      await snap('Batas ukuran')
      await p.evaluate(()=>{navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('Denied','NotAllowedError')}})
      await q('#selfie-camera').click()
      await q('.selfie-camera [role=alert]').waitFor()
      await snap('Izin ditolak')
      const chooser = p.waitForEvent('filechooser')
      await q('.selfie-camera .secondary').click()
      await (await chooser).setFiles({name:'demo.png',mimeType:'image/png',buffer:await q('.reg-free').screenshot()})
      await q('.file-preview img').waitFor()
      await snap('Kedua pratinjau')
      return 'PDF KTP tampil, PDF selfie dan 6 MB ditolak, PNG diterima setelah simulasi penolakan kamera'
    })
  }
  async function additional({q,account,submit}) {
    await account()
    await submit()
    for (const key of ['vehicle','area','experience']) await q('#'+key).selectOption({index:1})
    await q('#address').fill('Jalan Demo No. 1')
  }
  const profiles = p => p.evaluate(()=>JSON.parse(localStorage.getItem('rapih.in.applicants')||'[]').filter(a=>a.name==='Mitra Demo'))
  if(active(3)){
    await scenario('U05',async ctx=>{
      const {p,q,submit,snap} = ctx
      await additional(ctx)
      await snap('B sebelum kembali')
      await q('.reg-back').click()
      await q('.file-preview img').first().waitFor()
      assert.equal(await q('.file-preview img').count(),2)
      await submit()
      const terms = q('.reg-additional section button')
      await terms.click()
      await q('.terms .back').click()
      await p.waitForFunction(()=>document.activeElement.matches('.reg-additional section button'))
      assert.equal(await q('#address').inputValue(),'Jalan Demo No. 1')
      await submit()
      assert.equal(await q('#accepted').getAttribute('aria-invalid'),'true')
      await snap('B persetujuan wajib')
      assert.equal((await profiles(p)).length,0)
      return 'Dua berkas, alamat dan fokus pulih, tanpa persetujuan 0 profil'
    })
    await scenario('U06',async ctx=>{
      const {p,q,snap}=ctx
      await additional(ctx)
      await q('[name=capacity]:checked').press('ArrowRight')
      assert.equal(await q('[name=capacity]:checked').count(),1)
      await q('#accepted').press('Space')
      await q('[type=submit]').press('Enter')
      await p.keyboard.press('Enter')
      assert(await q('[type=submit]').isDisabled())
      await q('.stages').waitFor()
      const rows=await profiles(p)
      assert.equal(rows.length,1)
      assert.equal(rows[0].capacity,'> 70 kg/hari')
      await snap('Satu pengajuan')
      return 'Dua Enter, tombol terkunci, satu profil dengan kapasitas > 70 kg/hari'
    })
  }
  async function send(ctx, fail=false){
    await additional(ctx)
    await ctx.q('#accepted').check()
    if(fail) await ctx.q('.demo-failure input').check()
    await ctx.submit()
    await ctx.q('.result-actions').waitFor()
  }
  async function outcome({p,q,snap,width},failed){
    await snap(failed?'D':'C')
    const {x,y,width:w}=await q('.reg-result article').boundingBox()
    log('Kartu x/y/lebar '+[x,y,w].join('/'))
    if(width===1280) assert(Math.max(Math.abs(x-216),Math.abs(y-(failed?156:108)),Math.abs(w-848))<=4)
    assert(await p.evaluate(()=>document.activeElement.matches('h1')))
    assert.deepEqual(await q('dd').allInnerTexts(),['Mitra Demo','+62 81200000001','mitra@example.test','30–70 kg/hari','Jalan Demo No. 1'])
    assert.equal(await q(failed?'.causes > div':'.stages li').count(),failed?2:3)
    assert.equal((await profiles(p)).length,failed?0:1)
  }
  if(active(4)){
    await scenario('U07',async ctx=>{
      await send(ctx)
      await outcome(ctx,false)
      await ctx.dialog('.result-actions .primary')
      await ctx.q('.result-actions a').click()
      await ctx.p.waitForURL('**/mitra/login?method=email')
      await ctx.snap('Login email')
      return 'C, fokus judul, 5 nilai, 3 status dan login email'
    },sizes)
    await scenario('U08',async ctx=>{
      const {q,p,snap,submit}=ctx
      await send(ctx,true)
      await outcome(ctx,true)
      await ctx.dialog('.result-actions .primary')
      await q('.result-actions .edit').click()
      await submit()
      await q('#address').fill('Jalan Demo No. 2')
      await submit()
      await q('.stages').waitFor()
      assert.equal(await q('dd').last().innerText(),'Jalan Demo No. 2')
      assert.equal((await profiles(p)).length,1)
      await snap('C setelah edit')
      return 'D, 2 solusi, 0 profil sebelum edit, alamat baru dan 1 profil sesudah edit'
    },sizes)
    await scenario('U09',async ctx=>{
      const {p,q,snap,width}=ctx
      const blocked=width===1280
      if(blocked) await p.evaluate(()=>{
        const write=Storage.prototype.setItem
        Storage.prototype.setItem=function(key,value){
          if(key==='rapih.in.applicants') throw new DOMException('Blocked','SecurityError')
          return write.call(this,key,value)
        }
        window.restoreStorage=()=>{Storage.prototype.setItem=write}
      })
      await send(ctx,!blocked)
      if(blocked){
        await p.getByText('Penyimpanan profil demo').waitFor()
        await p.evaluate(()=>window.restoreStorage())
      } else await q('.causes').waitFor()
      assert.equal((await profiles(p)).length,0)
      await snap('Gagal')
      await q('.result-actions .secondary').click()
      await q('.stages').waitFor()
      assert.equal((await profiles(p)).length,1)
      await snap('Pulih')
      return (blocked?'Izin pulih':'Gagal sekali')+', 1 retry menghasilkan 1 profil'
    },[sizes[0],sizes[3]])
    await scenario('U10',async ctx=>{
      const {p,q,snap}=ctx
      await send(ctx)
      await q('.stages').waitFor()
      const hr=await p.context().newPage()
      await hr.goto('/hr/login')
      await hr.getByText('Gunakan akun demo').click()
      await hr.click('.login-form .primary')
      await hr.locator('tbody tr').filter({hasText:'Mitra Demo'}).waitFor()
      const file=run+'/hr.jpg'
      await hr.screenshot({path:root+file,fullPage:true})
      log('![Antrean HR]('+file+')')
      await hr.close()
      await p.reload()
      assert.equal(await q('#name').inputValue(),'')
      assert.equal((await profiles(p)).length,1)
      await snap('Draf kosong')
      await p.goto('/customer/login')
      await q('.login-form').waitFor()
      await snap('Login Customer')
      return 'Antrean HR berisi Mitra Demo, draf kosong dan profil tetap ada saat reload, login Customer terbuka'
    })
    await scenario('U11',async ctx=>{
      const {p,q,snap,submit}=ctx
      await additional(ctx)
      await q('#accepted').check()
      await p.evaluate(async()=>{
        const {registerDemo}=await import('/src/auth.js')
        registerDemo('mitra','mitra@example.test','x'.repeat(8),{name:'Mitra Demo',phone:'81200000001'})
      })
      await submit()
      await p.getByText(/Email atau nomor WhatsApp sudah terdaftar/).waitFor()
      await snap('Kontak duplikat')
      await q('.result-actions .edit').click()
      await q('#name').waitFor()
      assert.equal((await profiles(p)).length,1)
      return 'Konflik kontak dikenali, edit kembali ke A, satu profil'
    })
  }
} finally { await browser.close() }
