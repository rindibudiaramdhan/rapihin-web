import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { flow } from './order-flow.mjs'
import { appendFileSync } from 'node:fs'

const stage = process.argv[2]
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const root = 'docs/testing/dashboard-mitra/'
const report = text => appendFileSync(root+(stage==='Demo'?'desktop-demo.md':'desktop.md'), text+'\n')
report('\n## '+stage+' · '+new Date().toISOString()+' · Chromium '+browser.version())
async function check(id, run) {
  if (stage !== id.split('-')[0]) return
  const context = await browser.newContext({ baseURL:'http://localhost:5173', viewport:{width:1280,height:900}, reducedMotion:'reduce' })
  context.setDefaultTimeout(4000)
  await context.clock.install({ time: new Date('2026-12-13T11:00:00+07:00') })
  const outside = []
  context.on('request', r => { if (/^https?:/.test(r.url()) && new URL(r.url()).hostname !== 'localhost') outside.push(r.resourceType()) })
  const p = await context.newPage()
  const snap = async (label, page=p) => {
    const file = 'bukti/desktop/'+id+'-'+Date.now()+'.png'
    await page.screenshot({path:root+file,fullPage:!page.boundingBox,animations:'disabled'})
    report('\n!['+id+' '+label+' '+p.viewportSize().width+'px]('+file+')')
  }
  try {
    await p.goto('/mitra/login')
    for (const text of ['Hubungi Customer Support','Gunakan akun demo']) await p.getByText(text,{exact:true}).click()
    await p.click('.login-form .primary')
    await p.waitForSelector('.board')
    await p.evaluate(()=>document.fonts.ready)
    const result = await run(p,snap,context)
    assert.deepEqual(outside,[])
    report('\n**'+id+' Lulus** · '+result+' · 0 permintaan eksternal')
    console.log(id,result)
  } catch(e) {
    console.error(e.message.slice(0,300))
    await snap('temuan')
    report('\n**'+id+' Gagal** · '+e.message.slice(0,180))
    process.exitCode=1
  } finally { await context.close() }
}

await check('T1-U01',async(p,snap)=>{
  const h=await p.locator('.board header').boundingBox()
  const box=await p.locator('.hello').boundingBox()
  await snap('awal')
  assert.equal(h.height,64)
  assert.equal(box.y,88)
  assert.equal(box.width,1216)
  assert.equal(box.height,110)
  for(const selector of ['.bell','.avatar']){
    await p.keyboard.press('Tab')
    assert(await p.locator(selector+':focus').count(),selector)
    await p.keyboard.press('Enter')
    await p.waitForSelector('dialog[open]')
    await p.keyboard.press('Escape')
    assert(await p.locator(selector+':focus').count())
  }
  return 'Header 64, sapaan '+JSON.stringify(box)+', fokus kembali dua kali'
})
await check('T1-U02',async(p,snap)=>{
  const sw=p.getByRole('switch')
  await sw.press('Space')
  await p.reload()
  await sw.waitFor()
  assert.equal(await sw.getAttribute('aria-checked'),'false')
  assert.equal(await p.locator('.offers article').count(),0)
  assert.equal(await p.locator('.working article').count(),3)
  await snap('jeda')
  await sw.press('Space')
  assert.equal(await sw.getAttribute('aria-checked'),'true')
  assert.equal(await p.locator('.offers article').count(),3)
  await snap('aktif')
  return 'aria-checked false setelah reload lalu true, tawaran 0 → 3 dan tiga tugas tetap tampil'
})
const task = n => '#task-RPH-'+n
async function accept(p,snap){
  const card=task(1047)
  await snap('sebelum')
  assert.equal((await p.locator('.working').boundingBox()).y,829)
  assert.equal((await p.locator(card+' .action').first().boundingBox()).height,44)
  await p.click(card+' .grey')
  assert.doesNotMatch(await p.innerText('dialog[open]'),/Jl\. Melati/)
  await p.keyboard.press('Escape')
  await p.click(card+' .action:first-child')
  await p.waitForSelector('.working '+card+':focus')
  assert.equal(await p.locator('.offers article').count(),2)
  await p.click('.working .more')
  assert.equal(await p.locator('.working article').count(),6)
  await p.click(card+' .detail')
  assert.match(await p.innerText('dialog[open]'),/Jl\. Melati/)
  await snap('diterima')
  return 'Baris tugas y=829, tombol 44, alamat tersembunyi lalu terlihat, fokus 1047, dua tawaran dan enam tugas'
}
await check('T2-U03',accept)
await check('T2-U04',async(p,snap,c)=>{
  const b=await c.newPage()
  // Sesi login demo dapat disimpan per tab.
  await b.goto('/mitra')
  if(!await b.locator('.board').count()){
    await b.waitForSelector('.board, .login-form')
    if(await b.locator('.login-form').count()){
      for(const t of ['Hubungi Customer Support','Gunakan akun demo']) await b.getByText(t,{exact:true}).click()
      await b.click('.login-form .primary')
    }
  }
  for(const page of [p,b]) await page.click(task(1046)+' .grey')
  await b.getByText('Tolak',{exact:true}).click()
  await p.waitForSelector(task(1046),{state:'detached'})
  assert.equal(await p.locator('dialog[open] .partner-actions').count(),0)
  for(const page of [p,b]){
    assert.match(await page.innerText('.working h2'),/5/)
    await snap(page===p?'A':'B',page)
  }
  return '1046 hilang, aksi dialog A dicabut, lima tugas di kedua tab'
})
await check('T2-U05',async(p,snap)=>{
  await p.click('.working .more')
  assert(await p.isDisabled(task(1048)+' .action'))
  await p.click(task(1044)+' .action')
  await p.waitForSelector(task(1044)+' .action:text("Tandai selesai")')
  assert(await p.isDisabled(task(1048)+' .action'))
  await snap('setrika')
  await p.click(task(1042)+' .action')
  await p.waitForSelector('dialog[open] .income-detail')
  await snap('riwayat')
  return '1048 tetap terkunci, 1044 siap ditandai selesai, detail pendapatan 1042 tersedia'
})
await check('T3-U06',async(p,snap)=>{
  assert.equal((await p.locator('.income').boundingBox()).height,193)
  await p.click('.income button')
  const amount=async()=>Number((await p.innerText('.amount')).replace(/\D/g,''))
  assert.equal(await amount(),60720)
  await p.getByText('Simulasikan gagal').click()
  await p.locator('.result strong').filter({hasText:'Gagal'}).waitFor({timeout:12000})
  assert.equal(await amount(),60720)
  await snap('gagal')
  await p.getByRole('button',{name:/Coba ulang/}).click()
  await p.locator('.result strong').filter({hasText:'Berhasil'}).waitFor({timeout:12000})
  await p.reload()
  assert.equal(await amount(),0)
  const attempts=p.locator('[data-transfer^="SIM-"]')
  assert.deepEqual(await attempts.locator('.badge').allTextContents(),['Berhasil','Gagal'])
  await attempts.first().locator('summary').click()
  assert.match(await attempts.first().innerText(),/60\.720/)
  await snap('berhasil')
  return 'Panel 193 px, saldo 60720 → gagal 60720 → berhasil 0, satu berhasil dan satu gagal setelah refresh'
})
await check('T3-U07',async(p,snap)=>{
  const values=async()=>p.locator('.bars strong').allTextContents()
  const expected=['0','0','3','0','2','6','4']
  assert.deepEqual(await values(),expected)
  await snap('awal')
  await p.evaluate(async()=>{
    const {demoOrders}=await import('/src/orders.js')
    const orders=demoOrders()
    orders.push({...orders.find(o=>o.id==='RPH-1042'),id:'RPH-5000',unit:'pcs',actual:9})
    localStorage.setItem('rapih.in.customer.orders',JSON.stringify(orders))
  })
  await p.reload()
  await p.waitForSelector('.bars')
  assert.deepEqual(await values(),expected)
  await snap('dengan satuan pcs')
  return '0, 0, 3, 0, 2, 6, 4 kg tetap sama setelah tambah 9 pcs'
})
await check('T3-U08',async(p,snap,c)=>{
  const box=await p.locator('.help').boundingBox()
  assert.equal(box.height,358)
  assert.equal(box.y,1511)
  assert.equal((await p.locator('.help button').boundingBox()).height,52)
  const ratio=await p.locator('.help button').evaluate(el=>{
    const rgb=getComputedStyle(el).backgroundColor.match(/\d+/g).map(v=>((v/255+.055)/1.055)**2.4)
    return 1.05/(.05+rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722)
  })
  assert(ratio>=4.5)
  await p.click('.help button')
  assert.match(await p.innerText('dialog[open]'),/WhatsApp belum terhubung/)
  await snap('bantuan lokal')
  await p.keyboard.press('Escape')
  assert.equal(c.pages().length,1)
  assert.equal(await p.locator('dialog[open]').count(),0)
  return 'Bantuan y=1511, tinggi 358, tombol 52, kontras '+ratio.toFixed(2)+', dialog ditutup, satu tab'
})
await check('T4-U09',async(p,snap)=>{
  await p.evaluate(async()=>{
    const {demoOrders}=await import('/src/orders.js')
    const orders=demoOrders()
    orders.find(o=>o.id==='RPH-1047').customer='Pelanggan Contoh '+'Nusantara'.repeat(7)
    localStorage.setItem('rapih.in.customer.orders',JSON.stringify(orders))
  })
  await p.reload()
  await p.waitForSelector('.offers article')
  const widths=[]
  for (const width of [320,767,768,1023,1024,1199,1200,1280]){
    await p.setViewportSize({width,height:width===320?568:900})
    await p.focus('.bell')
    await p.keyboard.press('Tab')
    assert(await p.locator('.avatar:focus-visible').count())
    await snap('profil fokus')
    await p.keyboard.press('Enter')
    await p.waitForSelector('dialog[open]')
    await p.keyboard.press('Escape')
    const m=await p.evaluate(()=>({
      width:document.documentElement.scrollWidth,
      columns:getComputedStyle(document.querySelector('.partner-grid')).gridTemplateColumns,
      margin:document.querySelector('.hello').getBoundingClientRect().x,
      overflow:[...document.querySelectorAll('.board article')].some(a=>a.scrollWidth>a.clientWidth)
    }))
    widths.push(m)
    assert.equal(m.width,width)
    assert(!m.overflow)
    assert.equal(m.columns.split(' ').length,width>=1024?2:1)
    if(width===1280) assert.equal(m.margin,32)
  }
  return JSON.stringify(widths)
})
async function journey(p,snap,c){
  c.setDefaultTimeout(15000)
  await p.click('.bell')
  await p.keyboard.press('Escape')
  const sw=p.getByRole('switch')
  await sw.press('Space')
  await sw.press('Space')
  assert.equal(await p.locator('.offers article').count(),3)
  await p.click(task(1047)+' .grey')
  assert.doesNotMatch(await p.innerText('dialog[open]'),/Jl\. Melati/)
  await p.keyboard.press('Escape')
  await p.click(task(1046)+' .grey')
  await p.getByText('Tolak',{exact:true}).click()
  await p.click('.working .more')
  await p.click(task(1044)+' .action')
  await p.waitForSelector(task(1044)+' .action:text("Tandai selesai")')
  await snap('tawaran dan tugas')
  const result=await flow({page:p,snap,signedIn:true},true)
  await p.keyboard.press('Escape')
  await p.click('.income button')
  const amount=async()=>Number((await p.innerText('.amount')).replace(/\D/g,''))
  assert.equal(await amount(),73040)
  await p.getByText('Simulasikan gagal').click()
  await p.locator('.result strong').filter({hasText:'Gagal'}).waitFor()
  assert.equal(await amount(),73040)
  await snap('saldo kembali')
  await p.getByRole('button',{name:/Coba ulang/}).click()
  await p.locator('.result strong').filter({hasText:'Berhasil'}).waitFor()
  await p.reload()
  assert.equal(await amount(),0)
  await snap('saldo nol')
  await p.click('.payout-page .back')
  await p.click('.help button')
  assert.match(await p.innerText('dialog[open]'),/WhatsApp belum terhubung/)
  await p.keyboard.press('Escape')
  await snap('akhir')
  await p.click('.avatar')
  await p.getByText('Keluar',{exact:true}).click()
  await p.waitForSelector('.login-form')
  return result+' Saldo 73040 pulih lalu 0, bantuan lokal dan keluar.'
}
for(const group of ['T4','Demo']){
  await check(group+'-U10-alur',journey)
  await check(group+'-U10-reset',accept)
}
await browser.close()
