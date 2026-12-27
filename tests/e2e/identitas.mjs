import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { appendFileSync, mkdirSync } from 'node:fs'

const phase = process.argv[2]
assert(['awal','T1','T2','T3','demo'].includes(phase))
const origin = 'http://localhost:5173'
const root = 'docs/testing/identitas/'
const folder = 'bukti/' + phase + '-' + Date.now()
mkdirSync(root + folder, { recursive: true })
const browser = await chromium.launch(process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'msedge' })
function log(line) {
  console.log(line)
  appendFileSync(root + (phase === 'demo' ? 'demo' : 'README') + '.md', line + '\n\n')
}
log('### ' + phase + ' · ' + new Date().toISOString() + ' · Edge ' + browser.version())
try {
  for (const [width,height] of [[390,844],[1280,1132]]) {
    const p = await browser.newPage({viewport:{width,height}})
    p.setDefaultTimeout(4500)
    const el = selector => p.locator(selector)
    const shot = async (id, selector) => {
      const path = folder + '/' + id + '-' + width + '.png'
      await (selector ? el(selector) : p).screenshot({path:root + path, animations:'disabled'})
      log('![' + id + ' · ' + width + '×' + height + '](' + path + ')')
    }
    const ready = async () => {
      await el('.sample').waitFor()
      await p.evaluate(() => document.fonts.ready)
    }
    const unexpected = []
    p.on('request', req => {
      const url = new URL(req.url())
      if (url.origin !== origin || url.pathname.startsWith('/api/') || ['fetch','xhr'].includes(req.resourceType())) {
        unexpected.push(req.resourceType())
      }
    })
    await p.goto(origin + '/mitra/desain')
    await ready()
    const action = await el('.sample .primary').evaluate(b => getComputedStyle(b).backgroundColor)
    log(width + ' px · tombol ' + action)
    if (phase === 'awal') {
      await shot('awal','.guide')
      for (const role of ['customer','mitra']) {
        await p.goto(origin + '/' + role + '/login')
        await shot('awal-' + role,'.customer-brand')
      }
      await p.close()
      continue
    }
    await shot('U1-U2','.identity')
    assert.equal(action,'rgb(0, 107, 97)')
    const colors = await el('.tone').evaluateAll(nodes => nodes.map(n => [n.textContent.trim(),getComputedStyle(n.firstElementChild).backgroundColor]))
    log('U1 · ' + JSON.stringify(colors))
    const expected = ['16B8A6','FFD166','14213D','F8FAF9']
    assert.equal(colors.length,4)
    expected.forEach((hex,i) => {
      assert(colors[i][0].includes('#'+hex))
      assert.equal(colors[i][1],'rgb('+hex.match(/../g).map(x=>parseInt(x,16)).join(', ')+')')
    })
    const sizes = await el('.logos img, .preview img').evaluateAll(imgs => imgs.map(i=>[i.naturalWidth,i.naturalHeight,i.width,i.height]))
    log('U2 · piksel sumber dan tampilan ' + JSON.stringify(sizes))
    assert.equal(sizes.length,4)
    for (const [w,h,x,y] of sizes) assert(w && h && x && y && Math.abs(x*h/w-y)<1)
    assert.equal(sizes[3][0],900)
    await p.locator('.choices button').filter({hasText:'Teal'}).click()
    assert.equal(await el('.preview img').evaluate(async i=>{await i.decode(); return i.naturalWidth}),709)
    await p.locator('.choices button').filter({hasText:'Navy'}).click()
    log('U1–U2 · pemeriksaan DOM lulus')
    if (phase === 'T1') {
      await p.close()
      continue
    }
    const button = name => p.getByRole('button',{name,exact:true})
    const choose = async name => {
      const target = button(name)
      await target.press('Space')
      assert.equal(await target.getAttribute('aria-pressed'),'true')
      assert(await target.evaluate(b=>b.matches(':focus-visible') && parseFloat(getComputedStyle(b).outlineWidth)>0))
    }
    await button('Reset galeri').focus()
    await p.keyboard.press('Tab')
    assert(await button('Navy').evaluate(b=>b===document.activeElement))
    for (const bg of ['Navy','Terang','Teal']) {
      await choose(bg)
      for (const px of [120,80,48]) {
        await choose(px+' px')
        const metrics = await el('.preview img').evaluate(async i=>{
          await i.decode()
          const a=i.getBoundingClientRect(), b=i.parentElement.getBoundingClientRect()
          return [a.width,a.height,i.naturalWidth,Math.min(a.left-b.left,b.right-a.right,a.top-b.top,b.bottom-a.bottom),
            document.documentElement.scrollWidth,getComputedStyle(i.parentElement).backgroundColor]
        })
        assert.deepEqual(metrics.slice(0,3),[px,px,bg==='Teal'?709:900])
        assert(metrics[3]>=8 && metrics[4]<=width)
        assert.equal(metrics[5],colors[{Navy:2,Terang:3,Teal:0}[bg]][1])
        log('U3 · ' + bg + ' · lebar, tinggi, sumber, ruang, halaman, latar ' + metrics.join(' / '))
      }
    }
    await shot('U3','.gallery')
    const names=['Setrika','Cuci Motor','Cukur Rambut','Bersih Rumah','Rapikan Lemari','Taman']
    const active = el('.services [aria-pressed=true]')
    assert.equal(await active.innerText(),'Setrika')
    for (const name of [...names,'Setrika']) {
      await choose(name)
      assert.equal(await active.count(),1)
      assert.equal(await active.innerText(),name)
      assert.equal(await active.locator('img').evaluate(async i=>{await i.decode(); return i.width}),80)
      assert.equal(p.url(),origin+'/mitra/desain')
    }
    log('U4 · ' + names.join(' → ') + ' → Setrika, satu ikon aktif 80 px, URL tetap')
    await shot('U4','.services')
    const block = '**/taman.png*'
    await p.route(block,route=>route.request().resourceType()==='image' ? route.abort() : route.continue())
    await p.reload()
    await ready()
    await choose('Taman')
    assert.match(await el('.gallery p').innerText(),/Taman.*Ikon tidak tersedia/)
    await shot('U5-galat','.services')
    await choose('Setrika')
    await active.locator('img').evaluate(i=>i.decode())
    await p.unroute(block)
    await p.reload()
    await ready()
    await choose('Taman')
    await active.locator('img').evaluate(i=>i.decode())
    await shot('U5-pulih','.services')
    log('U5 · galat Taman terbaca, Setrika berfungsi, gambar Taman pulih setelah muat ulang')
    if (phase === 'T2') {
      await p.close()
      continue
    }
    const session = () => p.evaluate(()=>JSON.stringify(sessionStorage))
    const before = await session()
    const defaults = async () => {
      for (const name of ['Navy','120 px','Setrika']) {
        assert.equal(await button(name).getAttribute('aria-pressed'),'true')
      }
    }
    const change = async () => {
      for (const name of ['Teal','48 px','Taman']) await choose(name)
    }
    await change()
    await shot('U6-pilihan','.gallery')
    await button('Reset galeri').press('Enter')
    await defaults()
    await shot('U6-reset','.gallery')
    await change()
    await p.reload()
    await ready()
    await defaults()
    assert.equal(await button('WhatsApp').getAttribute('aria-pressed'),'true')
    assert.equal(await button('Normal').getAttribute('aria-pressed'),'true')
    await shot('U6-muat-ulang','.gallery')
    await change()
    assert.equal(await session(),before)
    assert.deepEqual(unexpected,[])
    log('U6 · reset dan muat ulang kembali ke Navy, 120 px, Setrika. Pilihan diulang. Sesi tetap, 0 permintaan eksternal, API, fetch atau XHR.')
    await button('Email').click()
    const input = el('#sample')
    await input.fill('demo@example.test')
    await button('Galat').click()
    await button('Reset galeri').click()
    await defaults()
    assert.equal(await input.getAttribute('type'),'email')
    assert.equal(await input.inputValue(),'demo@example.test')
    assert.equal(await input.getAttribute('aria-invalid'),'true')
    await shot('U7-email','.sample')
    await button('Nonaktif').click()
    assert(await input.isDisabled())
    await shot('U7-nonaktif','.sample')
    for (const role of ['mitra','customer']) {
      await p.goto(origin+'/'+role+'/login')
      const logo = el('.customer-brand img')
      await logo.evaluate(i=>i.decode())
      const side = width === 390 ? 48 : 64
      assert.deepEqual(await logo.evaluate(i=>[i.getAttribute('width'),i.getAttribute('height'),
        i.offsetWidth,i.offsetHeight]),['64','64',side,side])
      assert.match(await logo.getAttribute('src'),/customer-iron\.svg/)
      assert.equal(await el('link[rel=icon]').getAttribute('href'),'/logo.svg')
      await shot('U7-'+role,'.customer-brand')
      log('U7 · ' + role + ' · customer-iron.svg atribut 64×64, kotak ' + side + ' px, favicon /logo.svg')
    }
    log('U7 · Email dan Galat bertahan, Nonaktif menonaktifkan masukan.')
    await p.close()
  }
} catch (e) {
  log('Gagal · ' + e.message.split('\n').slice(0,4).join(' '))
  throw e
} finally {
  await browser.close()
}
