import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { appendFileSync } from 'node:fs'

const stage = process.argv[2]
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const root = 'docs/testing/penjemputan-mitra/'
const log = text => appendFileSync(root + (stage === 'Demo' ? 'demo' : 'README') + '.md', '\n' + text + '\n')
log('### ' + stage + ' · ' + new Date().toISOString() + ' · Edge ' + browser.version() + ' · Node ' + process.version)
const click = (el,name) => el.getByRole('button',{name,exact:true}).click()
const card = (p,id) => p.locator('#task-RPH-' + id)
async function login(p,role='mitra') {
  await p.goto('/'+role+'/login')
  if (role === 'mitra') await p.getByText('Hubungi Customer Support',{exact:true}).click()
  else await click(p,'Bantuan masuk')
  await p.getByText('Gunakan akun demo',{exact:true}).click()
  await p.click('.login-form .primary')
  await p.waitForSelector(role === 'mitra' ? '.board' : '#pesanan-aktif')
}
async function start(p) {
  const task = card(p,1046)
  await click(task,'Terima Pesanan')
  await click(task,'Mulai penjemputan')
  await click(task,'Detail')
  await p.waitForSelector('.pickup .map')
}
async function check(id,run) {
  const ctx = await browser.newContext({baseURL:'http://localhost:5173',viewport:{width:1280,height:1279}})
  ctx.setDefaultTimeout(4500)
  const outside = []
  ctx.on('request',req => {
    if (/^https?:/.test(req.url()) && new URL(req.url()).hostname !== 'localhost') outside.push(req.resourceType())
  })
  const p = await ctx.newPage()
  const snap = async (label,page=p) => {
    const file = 'bukti/'+stage+'-'+id+'-'+Date.now()+'.png'
    await page.screenshot({path:root+file,fullPage:true,animations:'disabled'})
    log('!['+id+' '+label+' '+Object.values(page.viewportSize()).join('×')+']('+file+')')
  }
  try {
    await login(p)
    const result = await run(p,snap,ctx)
    assert.deepEqual(outside,[])
    log('**'+id+' Lulus** · '+result+' · 0 permintaan eksternal')
    console.log(id,result)
  } catch(e) {
    await snap('temuan')
    log('**'+id+' Gagal** · '+e.message.slice(0,200))
    console.error(id,e.message.slice(0,400))
    process.exitCode=1
  } finally { await ctx.close() }
}
if (stage === 'T1') {
  await check('U1',async(p,snap)=>{
    await card(p,1041).locator('.detail').press('Enter')
    await p.waitForSelector('.map')
    await p.reload()
    await p.waitForSelector('.pickup')
    for (const sel of ['nav','h1']) assert.match(await p.locator('.pickup '+sel).innerText(),/RPH-1041/)
    assert.match(await p.locator('.pickup .summary').innerText(),/Menuju Lokasi/)
    await snap('sesudah refresh')
    await p.getByText('Manajemen Pesanan',{exact:true}).click()
    await card(p,1041).waitFor()
    return '/mitra?penjemputan=RPH-1041 tetap setelah refresh, kembali ke daftar'
  })
  await check('U2',async(p,snap)=>{
    await start(p)
    assert.match(await p.locator('.info').innerText(),/5 kg/)
    const sizes = []
    for (const [width,height] of [[1280,1279],[900,900],[390,844],[320,667]]) {
      await p.setViewportSize({width,height})
      await p.locator('.pickup h1').focus()
      await p.keyboard.press('Tab')
      assert(await p.locator('.pickup :focus-visible').count())
      await snap('peta dan layanan')
      const map = await p.locator('.map').boundingBox()
      const margin = (await p.locator('.pickup .summary').boundingBox()).x
      if (width===1280) assert(Math.abs(margin-32)<=2)
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      assert(map.width>230 && map.height>=200)
      sizes.push(width+' margin '+margin+' peta '+Math.round(map.width)+'×'+map.height)
    }
    return sizes.join(', ')
  })
  await check('U3',async(p,snap)=>{
    for (const id of ['salah','RPH-1047']) {
      await p.goto('/mitra?penjemputan='+id)
      await p.waitForSelector('.pickup [role=alert]')
      assert.equal(await p.locator('.pickup .info,.pickup button').count(),0)
      await snap('tanpa kontak '+id)
      await p.getByText('Kembali ke daftar').click()
      await card(p,1041).waitFor()
    }
    return 'ID salah dan tawaran tanpa kontak atau aksi, daftar dapat dibuka'
  })
}
async function chatTest(p,snap,fail) {
  await click(p,'Chat Pelanggan')
  const chat = p.locator('.pickup dialog[open]')
  const field = chat.getByRole('textbox')
  await field.fill('   ')
  assert(await chat.getByText('Kirim').isDisabled())
  await field.fill('Halo')
  if (fail) await chat.getByRole('checkbox').check()
  await click(chat,'Kirim')
  if (fail) {
    await chat.getByRole('alert').waitFor()
    assert.equal(await field.inputValue(),'Halo')
    assert.equal(await chat.locator('[role=log] p').count(),0)
    await snap('gagal, draf tersimpan')
    await click(chat,'Coba lagi')
  }
  assert.equal(await chat.locator('[role=log] p').count(),2)
  assert.match(await chat.getByRole('log').innerText(),/Anda: Halo.*Pelanggan:/s)
  await snap('satu balasan')
  await p.keyboard.press('Escape')
  assert.equal(await p.evaluate(()=>document.activeElement.innerText),'Chat Pelanggan')
}
if (stage==='T2') for (const fail of [false,true]) {
  await check(fail?'U5':'U4',async(p,snap)=>{
    if (fail) await p.setViewportSize({width:320,height:667})
    await start(p)
    await chatTest(p,snap,fail)
    if (fail) {
      await p.getByText('Manajemen Pesanan',{exact:true}).click()
      await click(card(p,1041),'Detail')
    } else await p.reload()
    await click(p,'Chat Pelanggan')
    assert.equal(await p.getByRole('log').innerText(),'')
    await snap('riwayat kosong')
    return fail?'Draf Halo tetap, coba lagi satu kali berhasil, tugas lain kosong':'Spasi ditolak, satu balasan, Esc memulihkan fokus, refresh kosong'
  })
}
const arrive = p => click(p,'Tiba di Lokasi & Timbang Pakaian')
const weight = p => p.locator('dialog[open] input[type=number]')
const readOrder = p => p.evaluate(()=>JSON.parse(localStorage.getItem('rapih.in.customer.orders')).find(o=>o.id==='RPH-1046'))
async function weigh(p,snap,ctx,concurrent) {
  await arrive(p)
  await weight(p).fill('0')
  assert(await p.getByText('Simpan berat',{exact:true}).isDisabled())
  await snap('nol ditolak')
  await p.keyboard.press('Escape')
  assert.equal((await readOrder(p)).status,'pickup')
  await arrive(p)
  await weight(p).fill('7')
  const other = concurrent ? await ctx.newPage() : p
  if (concurrent) {
    await login(other)
    await click(card(other,1046),'Detail')
    await arrive(other)
  }
  await weight(other).fill('6')
  await click(other,'Simpan berat')
  await card(other,1046).getByText('Menunggu persetujuan harga').waitFor()
  await snap('tugas setelah simpan',other)
  if (concurrent) {
    await p.locator('dialog[open] [role=alert]').waitFor()
    assert.equal(await p.getByText('Simpan berat',{exact:true}).count(),0)
    await p.keyboard.press('Enter')
    await snap('formulir usang diblokir')
    await p.keyboard.press('Escape')
    assert.equal(await p.locator('.pickup button').count(),0)
  }
  const o = await readOrder(p)
  assert.deepEqual([o.status,o.actual,o.total,o.activity.length],['review',6,52000,3])
  const buyer = await ctx.newPage()
  await login(buyer,'customer')
  const row = buyer.locator('[data-order=RPH-1046]')
  assert.match(await row.innerText(),/6 kg/)
  await click(row,'Tinjau harga')
  await buyer.waitForSelector('.price-review')
  await snap('Customer meninjau 6 kg',buyer)
  return '0 ditolak, batal tetap pickup, review 6 kg Rp52.000, 3 aktivitas (terima, mulai, timbang), Customer melihat 6 kg'+(concurrent?', simpan lama diblokir':'')
}
if (stage==='T3') {
  for (const race of [false,true]) await check(race?'U7':'U6',async(p,snap,ctx)=>{
    await start(p)
    return weigh(p,snap,ctx,race)
  })
  await check('U8',async(p,snap,ctx)=>{
    await click(card(p,1047),'Lihat Detail')
    const dialog = p.locator('dialog[open]')
    assert.doesNotMatch(await dialog.innerText(),/Melati/)
    await snap('tawaran tanpa alamat')
    await p.keyboard.press('Escape')
    await click(card(p,1041),'Catat berat aktual')
    await weight(p).waitFor()
    await snap('pintasan')
    const buyer = await ctx.newPage()
    await login(buyer,'customer')
    await buyer.goto('/customer/pesanan/RPH-1041')
    await buyer.waitForSelector('.tracking')
    assert.equal(await buyer.locator('.tracking li').count(),5)
    await snap('pelacakan',buyer)
    await p.keyboard.press('Escape')
    await start(p)
    await p.evaluate(()=>{
      const key = 'rapih.in.customer.orders'
      const data = JSON.parse(localStorage.getItem(key))
      Object.assign(data.find(o=>o.id==='RPH-1046'),{
        serviceId:'sensitive',unit:'pcs',quantity:2,estimate:40000,
        address:'Jalan Demo Blok A '.repeat(7),note:'Lipat rapi '.repeat(12)
      })
      localStorage.setItem(key,JSON.stringify(data))
    })
    await p.setViewportSize({width:320,height:667})
    await p.reload()
    await p.waitForSelector('.pickup .info')
    assert.match(await p.locator('.info').innerText(),/2 pcs/)
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await snap('layanan satuan')
    await click(p,'Tiba di Lokasi & Catat Jumlah')
    await weight(p).fill('2.5')
    assert(await dialog.getByText('Simpan jumlah').isDisabled())
    await weight(p).fill('3')
    await click(dialog,'Simpan jumlah')
    await card(p,1046).getByText('Menunggu persetujuan harga').waitFor()
    assert.equal((await readOrder(p)).total,55000)
    await snap('hasil satuan')
    return 'Alamat tersembunyi, pintasan membuka timbang, lima tahap Customer, 320 px tanpa luapan, 2.5 ditolak, 3 pcs Rp55.000'
  })
}
if (stage==='Demo') for (const retry of [false,true]) {
  await check(retry?'D2':'D1',async(p,snap,ctx)=>{
    await start(p)
    await snap('diterima dan menuju lokasi')
    await chatTest(p,snap,retry)
    return (retry?'Chat pulih':'Chat normal')+' dengan satu balasan. '+await weigh(p,snap,ctx,retry)
  })
}
await browser.close()
