import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { appendFileSync } from 'node:fs'

const stage = process.argv[2]
const root = 'docs/testing/withdraw-mitra/'
const log = line => {
  console.log(line)
  appendFileSync(root + (stage === 'demo' ? 'demo' : 'README') + '.md', '\n' + line + '\n')
}
const run = Date.now()
const server = await createServer({ server: { host:'127.0.0.1', port:5197, strictPort:true } })
await server.listen()
const baseURL = 'http://127.0.0.1:5197'
const browser = await chromium.launch({ channel:'msedge' })
const context = await browser.newContext({ baseURL, viewport:{width:1280,height:900} })
context.setDefaultTimeout(6000)
const page = await context.newPage()
const $ = selector => page.locator(selector)
const key = value => page.keyboard.press(value)
const path = '/mitra?panel=withdraw'
let id, external = 0
context.on('request', r => { if (new URL(r.url()).origin !== baseURL || r.method() !== 'GET') external++ })
async function snap(label, p = page) {
  const {width,height} = p.viewportSize()
  const file = 'bukti/'+run+'-'+id+'-'+label+'.png'
  await p.screenshot({path:root+file,fullPage:true})
  log('!['+id+' '+label+' '+width+'×'+height+']('+file+')')
}
async function check(name, action) {
  id = name
  log('#### '+id)
  await action()
  assert.equal(external,0)
  log(id+' Lulus · 0 permintaan eksternal atau mutasi jaringan.')
}
async function size(width,height) {
  await page.setViewportSize({width,height})
  await page.evaluate(() => document.fonts.ready)
}
async function open() {
  await page.goto(path)
  await $('.withdraw').waitFor()
  await page.evaluate(() => document.fonts.ready)
}
log('### '+stage+' · '+new Date().toISOString()+' · Edge '+browser.version()+' · node tests/e2e/withdraw.mjs '+stage)
try {
  await page.goto('/mitra/login')
  await page.getByText('Hubungi Customer Support',{exact:true}).click()
  await page.getByText('Gunakan akun demo',{exact:true}).click()
  await page.click('.login-form .primary')
  await $('.board').waitFor()
  await check('U01',async()=>{
    await $('.income .action').focus()
    const height = (await $('.income').boundingBox()).height
    log('Kartu saldo dashboard '+height+' px')
    assert.equal(height,193)
    await key('Tab')
    assert(await $('#withdraw-link').evaluate(el=>el.matches(':focus')))
    await key('Enter')
    await $('.withdraw h1:focus').waitFor()
    assert.equal(await $('h1').count(),1)
    assert.equal(page.url(),baseURL+path)
    await snap('judul')
    await page.goBack()
    await $('#withdraw-link:focus').waitFor()
    await snap('kembali')
    await open()
    await $('.crumb a').click()
    await $('.board').waitFor()
    assert.equal(page.url(),baseURL+'/mitra')
    log('Enter → '+path+' (1 h1 fokus) → kembali ke pemicu. URL langsung → /mitra.')
  })
  await check('U02',async()=>{
    await size(1280,1319)
    await open()
    await snap('desktop')
    for(const [selector,width,height] of [['header',1280,64],['.intro',1216,130],['.left',699,917],['.right',493,741]]) {
      const box = await $('.withdraw '+selector).boundingBox()
      log(selector+' '+JSON.stringify(box))
      assert(Math.abs(width-box.width)<=2 && Math.abs(height-box.height)<=2)
    }
    const gap=await $('.columns').evaluate(el=>getComputedStyle(el).columnGap)
    const height=await page.evaluate(()=>document.documentElement.scrollHeight)
    log('Sela '+gap+', tinggi '+height)
    assert.equal(gap,'24px')
    assert(height<=1321)
  })
  await check('U03',async()=>{
    for(const [w,h] of [[1024,768],[1023,768],[390,844],[320,568]]) {
      await size(w,h)
      await $('.withdraw footer').scrollIntoViewIfNeeded()
      await key('Tab')
      await snap('lebar-'+w)
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth)
      const left=await $('.left').boundingBox(), right=await $('.right').boundingBox()
      log(w+' · scrollWidth '+overflow+' · kolom '+(left.y===right.y?2:1))
      assert(overflow<=w)
      assert(w>=1024 ? left.y===right.y : left.y<right.y)
    }
  })
  if (stage !== 'T1') {
    const input = $('#nominal')
    const value = async selector => Number((await $(selector).innerText()).replace(/\D/g,''))
    await check('U04',async()=>{
      await size(1280,900)
      await open()
      assert.equal(await value('output'),1000000)
      for (const [i,n] of [250000,500000,1000000,1450000,50000].entries()) {
        if(i<4) await $('.choices button').nth(i).click()
        else await input.fill('50000')
        assert.equal(await input.inputValue(),n.toLocaleString('id-ID'))
        assert.equal(await value('output'),n)
        assert.equal(await $('.choices [aria-pressed=true]').count(),i<4?1:0)
        assert.match(await $('.summary').innerText(),/Gratis \(Rp 0\)/)
        log('Input = total '+n+', biaya 0, pilihan aktif '+(i<4?1:0))
      }
      await snap('minimum')
    })
    await check('U05',async()=>{
      for (const raw of ['', '-1','1,5','abc','49999','1450001']) {
        await input.fill(raw)
        await key('Enter')
        assert(await $('#hint.invalid').isVisible())
        assert(await $('.submit').isDisabled())
        assert.equal(await $('output').innerText(),'—')
        assert.equal(await value('.balance strong'),1450000)
        assert.equal(await $('article').count(),3)
        log('“'+raw+'” → '+await $('#hint').innerText()+' Saldo 1450000, total —, tombol nonaktif.')
      }
      await snap('invalid')
    })
    await check('U06',async()=>{
      await size(390,844)
      await open()
      await $('.account button').focus()
      await key('Enter')
      await key('ArrowDown')
      await key('Escape')
      assert.match(await $('.account').innerText(),/7890/)
      await key('Enter')
      await key('ArrowDown')
      await snap('rekening')
      await key('Tab')
      await key('Tab')
      await key('Enter')
      await $('.account button:focus').waitFor()
      assert.match(await $('.account').innerText(),/4821/)
      assert.equal(await value('output'),1000000)
      log('Escape → 7890. Simpan → 4821, fokus Ubah Rekening, total 1000000.')
      await snap('tersimpan')
    })
    if (stage === 'T3' || stage === 'demo') {
      const balance = async n => assert.equal(await value('.balance strong'),n)
      const reset = () => $('.tools button').click()
      async function success() {
        await $('.submit').evaluate(button=>{ button.click(); button.click() })
        await $('.result:has-text("Diproses")').waitFor()
        await balance(450000)
        assert(await $('.submit').isDisabled())
        await snap('diproses')
        await $('.result:has-text("Berhasil")').waitFor()
        await balance(450000)
        assert.equal(await $('article').count(),3)
        await $('.history>.row button').click()
        assert.equal(await $('article').count(),4)
        await $('.account button').click()
        await $('dialog input').last().check()
        await page.getByText('Simpan',{exact:true}).click()
        assert.match(await $('article').first().innerText(),/Bank BCA/)
        assert.match(await $('.account').innerText(),/4821/)
        log('Dua klik → satu Diproses → Berhasil, saldo tetap 450000, 3/4 entri. Riwayat BCA setelah ganti rekening.')
        await snap('berhasil')
      }
      await check('U07',async()=>{
        await size(1280,900)
        await open()
        await success()
      })
      await check('U08',async()=>{
        await reset()
        await $('.tools input').check()
        await $('.choices button').last().click()
        await $('.submit').click()
        await balance(0)
        await $('.result:has-text("Gagal")').waitFor()
        await balance(1450000)
        await snap('refund')
        await $('.submit').click()
        await $('.result:has-text("Berhasil")').waitFor()
        await balance(0)
        assert(await $('.submit').isDisabled())
        assert.equal(await $('.choices button:enabled').count(),0)
        assert.match(await $('article').nth(0).innerText(),/D00002/)
        assert.match(await $('article').nth(1).innerText(),/D00001/)
        log('Saldo 0 → 1450000 (D00001 gagal) → 0 (D00002 berhasil), nol pilihan aktif.')
        await snap('ulang')
      })
      await check('U09',async()=>{
        await size(320,568)
        await open()
        await $('.submit').click()
        await reset()
        await page.waitForTimeout(3000)
        await balance(1450000)
        assert.equal(await $('article').count(),3)
        assert.equal(await $('.result').innerText(),'')
        await success()
        await page.reload()
        await balance(1450000)
        for(const selector of ['header button:first-of-type','aside button','.avatar','footer button:last-child']) {
          const trigger = $('.withdraw '+selector)
          await trigger.focus()
          await key('Enter')
          await $('dialog[open]').waitFor()
          await snap('dialog-'+selector.split(' ')[0])
          await key('Escape')
          assert(await trigger.evaluate(el=>el.matches(':focus')))
        }
        log('Reset 3 detik dan refresh → 1450000, tiga arsip. Empat dialog tutup dengan Escape, fokus kembali.')
      })
      await check('U10',async()=>{
        await size(1280,900)
        const stored = () => page.evaluate(()=>localStorage.getItem('rapih.in.mitra.payouts.v1'))
        const before = await stored()
        const popup = page.waitForEvent('popup')
        await page.evaluate(()=>{ window.open(location.href) })
        const tab = await popup
        await tab.locator('.withdraw').waitFor()
        await success()
        assert.match(await tab.locator('.balance strong').innerText(),/1\.450\.000/)
        await snap('tab2',tab)
        await tab.close()
        assert.equal(await stored(),before)
        await page.goto('/mitra?panel=pencairan')
        await $('.payout-page').waitFor()
        await snap('lama')
        await page.goto('/mitra?setrika=RPH-1043')
        await $('.ironing').waitFor()
        await snap('setrika')
        log('Tab kedua 1450000, storage identik, panel lama dan detail setrika terbuka. Bagian browser U10.')
      })
    }
  }
} catch(error) {
  log((id || 'Persiapan')+' Gagal · '+error.message.slice(0,350))
  await snap('gagal')
  process.exitCode=1
} finally {
  await browser.close()
  await server.close()
}
