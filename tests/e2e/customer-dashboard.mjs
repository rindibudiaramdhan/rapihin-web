import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { release } from 'node:os'
import assert from 'node:assert/strict'

const stage = process.argv[2]
const dir = process.env.DASHBOARD_EVIDENCE || 'docs/testing/dashboard-customer/bukti/tahap-' + (stage === 'awal' ? 1 : stage)
mkdirSync(dir, { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 5194 } })
let browser, page, id
const log = []
const outside = [], errors = []
async function seed(statuses) {
  await page.evaluate(async statuses => {
    const { demoOrders, quote } = await import('/src/orders.js')
    const base = demoOrders().find(o=>o.status==='ironing')
    const orders = statuses.map((status,i)=>({
      ...base, method:['paid','ironing','ready','returning','delivered'].includes(status)?'QRIS':'', id:'RPH-'+(1100-i), status, weight:5, actual:['requested','accepted','pickup'].includes(status)?null:5,
      estimate:quote(7000,5),total:quote(7000,5),
    }))
    localStorage.setItem('rapih.in.customer.orders.empty', JSON.stringify(orders))
  },statuses)
  await page.goto('/customer?demo=kosong')
  await page.waitForSelector('.customer-summary')
  await page.evaluate(()=>document.fonts.ready)
}
async function check(actual, expected, suffix = '') {
  log.push([id + suffix,actual])
  await snap(id + suffix)
  assert.deepEqual(actual,expected)
}
const stored = () => page.evaluate(()=>JSON.parse(localStorage.getItem('rapih.in.customer.orders') || '[]'))
const box = selector => page.locator(selector).evaluate(e=>{
  const {x,y,width,height} = e.getBoundingClientRect()
  return [x,y,width,height].map(Math.round)
})
async function snap(name) {
  await page.evaluate(() => document.fonts.ready)
  return page.screenshot({ path: dir + '/' + name + '.png', animations: 'disabled',
    mask: [page.locator('.login-form input, .customer-profile-name, .customer-avatar')] })
}
async function logins(moment) {
  await page.mouse.move(0, 0)
  for (const role of ['customer', 'mitra', 'hr', 'admin']) {
    await page.goto('/' + role + '/login')
    await page.locator('.login-content h1').waitFor()
    const png = await snap(role + '-' + moment)
    if (moment === 'akhir') {
      const same = png.equals(readFileSync(dir + '/' + role + '-awal.png'))
      log.push([role, same])
      assert.ok(same, 'Perbedaan login ' + role)
    }
  }
}
async function login() {
  await page.goto('/customer/login')
  await page.getByRole('button', { name: 'Bantuan masuk' }).click()
  await page.getByText('Gunakan akun demo', { exact: true }).click()
  await page.click('.login-form .primary')
  await page.waitForSelector('#pesanan-aktif')
  await page.evaluate(() => document.fonts.ready)
}
try {
  await server.listen()
  browser = await chromium.launch({
    ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' }),
    args: ['--disable-gpu', '--disable-partial-raster'],
  })
  const context = await browser.newContext({ baseURL: server.resolvedUrls.local[0], viewport: {width:1280,height:900}, reducedMotion:'reduce' })
  page = await context.newPage()
  page.setDefaultTimeout(6000)
  page.on('pageerror', e=>errors.push(e.name))
  await page.context().route('**/*', route=>{
    const url = new URL(route.request().url())
    if (url.protocol.startsWith('http') && url.hostname !== '127.0.0.1') {
      outside.push(url.hostname)
      return route.abort()
    }
    return route.continue()
  })
  log.push([new Date(), release(), process.version, browser.version()])
  if (stage === 'awal') await logins('awal')
  else if (stage === '1') {
    await logins('awal')
    id = 'T1-01'
    await login()
    const measurements = await page.evaluate(() => {
      const main = document.querySelector('main').getBoundingClientRect()
      return [document.querySelector('header').offsetHeight, main.width, main.x,
        document.querySelector('.customer-hero').getBoundingClientRect().y,
        getComputedStyle(document.querySelector('.customer-home')).backgroundColor]
    })
    log.push([id, measurements])
    await snap(id)
    assert.deepEqual(measurements,[64,1216,32,104,'rgb(250, 248, 255)'])
    id = 'T1-02'
    const nav = page.locator('.customer-nav')
    for (const label of ['Pesanan Saya','Beranda','Bantuan']) {
      await nav.getByText(label,{ exact:true }).click()
      if (label === 'Bantuan') await page.locator('.help-page').waitFor()
      const active = await nav.locator('[aria-current]').allTextContents()
      log.push([id,active])
      await snap(id + '-' + label.split(' ')[0])
      assert.deepEqual(active,[label])
      if (label === 'Pesanan Saya') assert.ok(await page.locator('#pesanan-aktif').evaluate(e=>Math.abs(e.getBoundingClientRect().top)<30))
      if (label === 'Beranda') assert.equal(await page.evaluate(()=>scrollY),0)
      if (label === 'Bantuan') { await page.goBack(); await page.locator('#pesanan-aktif').waitFor() }
    }
    await page.keyboard.press('Escape')
    await page.locator('dialog').waitFor({state:'hidden'})
    id = 'T1-03'
    const profile = page.locator('.customer-profile-trigger')
    await nav.getByText('Bantuan').focus()
    await page.keyboard.press('Tab')
    assert.ok(await profile.evaluate(e=>document.activeElement===e))
    await page.keyboard.press('Enter')
    await page.keyboard.press('Tab')
    assert.ok(await page.locator('.profile-link').evaluate(e=>document.activeElement===e))
    await page.keyboard.press('Tab')
    await snap(id)
    assert.ok(await page.locator('.customer-logout').evaluate(e=>document.activeElement===e))
    await page.keyboard.press('Escape')
    await snap(id+'-kembali')
    assert.ok(await profile.evaluate(e=>document.activeElement===e && e.getAttribute('aria-expanded')==='false'))
    log.push([id,'Profil → Profil & Alamat Saya → Keluar → Profil'])
    id = 'T1-04'
    await profile.click()
    await page.locator('.customer-logout').click()
    for (const direct of [false,true]) {
      if (direct) await page.goto('/customer')
      await page.waitForURL('**/customer/login')
      await page.locator('.login-content h1').waitFor()
      log.push([id,new URL(page.url()).pathname])
      await snap(id + (direct ? '-akses' : ''))
    }
    id = 'T1-05'
    await logins('akhir')
  } else if (stage === '2') {
    id = 'T2-01'
    await login()
    const hero = await box('.customer-hero')
    const cta = page.locator('.order-cta')
    await check([hero,(await box('.order-cta')).slice(2),await page.locator('h1').evaluate(e=>Math.round(e.offsetHeight/parseFloat(getComputedStyle(e).lineHeight))),
      await page.locator('.customer-hero').evaluate(e=>getComputedStyle(e,'::before').backgroundColor)],
      [[32,104,696,358],[162,52],2,'rgb(229, 255, 252)'])
    id = 'T2-02'
    await page.locator('.history-toggle').click()
    const count = await page.locator('.active-order').count()
    await cta.click()
    const dialog = page.locator('.create-order')
    await dialog.waitFor()
    await check(await dialog.count(),1)
    id = 'T2-03'
    const address = dialog.locator('textarea')
    const weight = dialog.locator('[type=number]')
    const submit = dialog.locator('button.main')
    await address.fill('Jl. Contoh 12')
    await weight.fill('3')
    await check((await dialog.locator('.customer-quote > strong').innerText()).replace(/\D/g,''),'31000')
    id = 'T2-04'
    await address.fill('')
    await weight.fill('0')
    await submit.click()
    await check([await dialog.locator(':invalid').count() >= 1,await page.locator('.active-order').count(),(await stored()).length],[true,0,0])
    id = 'T2-05'
    await page.getByText('Ambil foto demo').click()
    await page.getByText('Gunakan foto').click()
    await address.fill('Jl. Contoh 12')
    await weight.fill('3')
    await submit.click()
    await page.locator('.customer-notice').first().waitFor()
    const orders = await stored()
    await snap(id+'-tersimpan')
    await page.reload()
    await page.waitForSelector('#pesanan-aktif')
    await page.locator('.history-toggle').click()
    const after = await stored()
    log.push([id,orders[0].id,count])
    await check([await page.locator('.active-order').count(),after[0].id,new Set(after.map(o=>o.id)).size],[count+1,orders[0].id,after.length])
    id = 'T2-06'
    await cta.focus()
    await page.keyboard.press('Enter')
    await dialog.waitFor()
    await weight.focus()
    await page.keyboard.press('Tab')
    await check(await dialog.evaluate(d=>d.contains(document.activeElement)),true,'-tab')
    await dialog.getByText('Batal').click()
    await dialog.waitFor({state:'hidden'})
    await check([await cta.isVisible(),(await stored()).length],[true,orders.length])
  } else if (stage === '3') {
    id = 'T3-01'
    await login()
    await seed(['ironing'])
    const card = page.locator('.customer-summary')
    const button = card.locator('button')
    const bar = await card.locator('progress').evaluate(e=>[e.offsetWidth,Math.round(e.offsetWidth*e.position)])
    await check([(await box('.customer-summary')).slice(2),bar,(await card.innerText()).includes('17:00 WIB')],[[488,358],[390,260],true])
    id = 'T3-02'
    for (const [status,label,action] of [
      ['requested','Mencari mitra'],['accepted','Mitra Menerima'],['pickup','Dalam Penjemputan','Lacak'],
      ['review','Menunggu Persetujuan','Tinjau Harga'],['disputed','Harga Ditinjau'],['payment','Menunggu pembayaran','Bayar Sekarang'],
      ['paid','Pembayaran diterima'],['ironing','Sedang disetrika'],['ready','Siap Diantar','Lacak'],['returning','Dalam Pengantaran','Lacak'],
      ['delivered','Belum ada pesanan aktif','Buat Pesanan']
    ]) {
      await seed([status])
      await check([await card.locator(status==='delivered'?'h3':'.customer-badge').innerText(),await button.innerText()],[label,action||'Lihat Pesanan'],'-'+status)
    }
    id = 'T3-03'
    await seed(['requested','ironing','review'])
    await check([await card.locator('strong').innerText(),await page.locator('.active-order').evaluateAll(rows=>rows.map(r=>r.dataset.order))],['#RPH-1098',['RPH-1098','RPH-1099','RPH-1100']])
    id = 'T3-04'
    await seed([])
    await check([await button.innerText(),errors],['Buat Pesanan',[]])
    id = 'T3-05'
    await seed(['payment'])
    await button.click()
    await page.getByText('Simulasikan pembayaran gagal',{exact:true}).click()
    const state = ()=>page.evaluate(()=>JSON.parse(localStorage.getItem('rapih.in.customer.orders.empty'))[0].status)
    await page.waitForSelector('.failed [role=alert]')
    await check([await state(),await page.locator('.failed [role=alert]').isVisible(),outside],['payment',true,[]],'-ditolak')
    await page.getByRole('button',{name:'Ganti Metode dan Ulangi'}).click()
    await page.locator('dialog[open] a').first().click()
    await page.getByRole('button',{name:'Konfirmasi Pembayaran',exact:true}).click()
    await check([await state(),outside],['paid',[]],'-diterima')
    id = 'T3-06'
    await page.goto('/customer')
    await page.locator('#pesanan-aktif').waitFor()
    await page.locator('.history-toggle').click()
    const partner = await page.context().newPage()
    partner.setDefaultTimeout(7000)
    await partner.goto('/mitra/login')
    await partner.getByText('Hubungi Customer Support', {exact:true}).click()
    await partner.getByText('Gunakan akun demo',{exact:true}).click()
    await partner.click('.login-form .primary')
    const task = partner.locator('#task-RPH-1047')
    await task.getByRole('button',{name:'Terima Pesanan',exact:true}).click()
    const updated = page.locator('.active-order').filter({hasText:'RPH-1047'})
    await updated.getByText('Mitra menerima pesanan').waitFor()
    await updated.scrollIntoViewIfNeeded()
    await task.screenshot({path:dir+'/'+id+'-mitra.png'})
    await check(await updated.locator('.order-status').innerText(),'Mitra menerima pesanan')
    await partner.close()
    id = 'T3-07'
    await seed([])
    await page.evaluate(()=>{ Storage.prototype.setItem = ()=>{throw Error('Simulasi kuota')} })
    await page.locator('.order-cta').click()
    await page.getByText('Ambil foto demo').click()
    await page.getByText('Gunakan foto').click()
    await page.locator('.create-order button.main').click()
    await page.locator('.customer-notice.warning').waitFor()
    await check([await page.locator('.customer-notice.warning').innerText(),await card.locator('strong').innerText(),errors],['Penyimpanan browser tidak tersedia. Perubahan hanya berlaku di tab ini sampai dimuat ulang.','#RPH-1049',[]])
  } else throw Error('Tahap tidak dikenal')
} catch (e) {
  if (page && id) await snap(id+'-gagal').catch(()=>{})
  log.push([id,'Terhenti',e.message.slice(0,250)])
  throw e
} finally {
  console.log(log)
  writeFileSync(dir+'/'+stage+'.json',JSON.stringify(log,null,2))
  await browser?.close()
  await server.close()
}
