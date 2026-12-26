import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync, writeFileSync} from 'node:fs'

const stage=process.argv[2]
assert.ok(['T1','T2','T3','demo'].includes(stage))
const dir='docs/testing/customer-menimbang/'+stage+'-'+Date.now()
mkdirSync(dir,{recursive:true})
const server=await createServer({server:{host:'127.0.0.1',port:5198}})
await server.listen()
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const page=await browser.newPage({baseURL:server.resolvedUrls.local[0],viewport:{width:1280,height:1280}})
page.setDefaultTimeout(20000)
const errors=[],log=[new Date().toISOString(),process.version,browser.version()]
page.on('pageerror',e=>errors.push(e.name))
await page.route('**/*',route=>{
  const url=new URL(route.request().url())
  if(url.protocol.startsWith('http') && url.hostname!=='127.0.0.1'){
    errors.push('external')
    return route.abort()
  }
  return route.continue()
})
const list='/customer?demo=menimbang'
const detail='/customer/pesanan/RPH-1041?demo=menimbang'
const back=page.getByText('Kembali ke Pesanan Saya',{exact:true})
const snap=async name=>{
  await page.evaluate(()=>document.fonts.ready)
  await page.screenshot({path:dir+'/'+name+'.png',fullPage:true,mask:[page.locator('.customer-profile,.customer-avatar')]})
}
const read=()=>page.evaluate(()=>localStorage.getItem('rapih.in.customer.orders'))
async function track(url=list){
  await page.goto(url)
  const row=page.locator('[data-order="RPH-1041"]')
  await page.waitForSelector('#history-list')
  if(!await row.count()) await page.click('.history-toggle')
  await row.getByText('Lacak',{exact:true}).click()
  await back.waitFor()
}
try{
  await page.goto('/customer/login')
  await page.getByRole('button',{name:'Bantuan masuk'}).click()
  await page.getByText('Gunakan akun demo',{exact:true}).click()
  await page.click('.login-form .primary')
  await page.waitForSelector('#pesanan-aktif')
  await page.evaluate(async()=>{
    const {demoOrders}=await import('/src/orders.js')
    localStorage.setItem('rapih.in.customer.orders',JSON.stringify(demoOrders()))
  })
  const before=await read()
  await track()
  assert.ok(page.url().endsWith(detail))
  await page.getByText('Sedang Menimbang',{exact:true}).first().waitFor()
  assert.equal(await read()===before,true)
  const {actual,total}=JSON.parse(before).find(o=>o.id==='RPH-1041')
  assert.deepEqual([actual,total],[null,null])
  log.push(['U1',detail,actual,total,'storage unchanged'])
  await snap('U1')
  if(stage==='T1'||stage==='demo'){
    await page.goto('/customer/pesanan/RPH-1041?demo=kosong')
    await page.getByText('Pesanan tidak ditemukan').waitFor()
    assert.ok(await back.isVisible())
    assert.equal(await page.locator('.facts').count(),0)
    await snap('U2')
    await back.click()
    await page.waitForSelector('.no-orders')
    log.push('U2 empty, returned')
    await track()
  }
  if(stage==='T2'||stage==='demo'){
    const grid=page.locator('.weighing')
    const dimensions=()=>grid.evaluate(el=>{
      const style=getComputedStyle(el)
      return [style.gridTemplateColumns.split(' ').map(parseFloat),style.gap,getComputedStyle(el.firstChild).borderRadius]
    })
    const [cols,gap,radius]=await dimensions()
    assert.ok(Math.abs(cols[0]/cols[1]-699/493)<.01)
    assert.deepEqual([gap,radius],['24px','12px'])
    assert.equal(await grid.locator('li').count(),5)
    assert.equal(await grid.locator('li:nth-child(3)[aria-current]').count(),1)
    assert.equal(await grid.locator('input,button').count(),0)
    const summary=(await grid.innerText()).replace(/\s/g,'')
    for(const amount of ['3kg×Rp7.000/kg','Rp21.000','Rp10.000','Rp31.000']) assert.ok(summary.includes(amount),amount)
    log.push(['U3',cols,gap,radius,'step 3/5, 31000'])
    await snap('U3')
    for(const width of [1024,1023,390]){
      await page.setViewportSize({width,height:844})
      const [tracks]=await dimensions()
      assert.equal(tracks.length,width>=1024?2:1)
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      await back.focus()
      await page.keyboard.press('Shift+Tab')
      assert.ok(!await back.evaluate(el=>el===document.activeElement))
      await page.keyboard.press('Tab')
      assert.ok(await back.evaluate(el=>el===document.activeElement && parseFloat(getComputedStyle(el).outlineWidth)>0))
      log.push(['U4',width,tracks,'focus visible'])
      await snap('U4-'+width)
    }
    await page.setViewportSize({width:1280,height:1280})
  }
  if(stage==='T3'||stage==='demo'){
    await page.reload()
    await page.locator('.weighing').waitFor()
    await back.focus()
    await page.keyboard.press('Enter')
    await page.waitForURL('**/customer?demo=menimbang#pesanan-aktif')
    await page.waitForSelector('#history-list')
    await snap('U5-list')
    await track('/customer')
    await page.locator('.tracking li:nth-child(2)[aria-current]').waitFor()
    await snap('U7-pickup')
    await track()
    assert.match(await page.locator('.weighing').innerText(),/Rp\s*31\.000/)
    assert.ok(await read()===before)
    await snap('U5-repeat')
    log.push('U5 refresh, Enter, reset, repeat 31000, storage unchanged. U7 normal step 2')
    const write=value=>page.evaluate(v=>localStorage.setItem('rapih.in.customer.orders',v),value)
    for(const patch of [{unit:'pcs',quantity:3},{status:'review',actual:4,total:38000}]){
      const data=JSON.parse(before)
      Object.assign(data.find(o=>o.id==='RPH-1041'),patch)
      await write(JSON.stringify(data))
      await page.reload()
      await back.waitFor()
      assert.equal(await page.getByText('Sedang Menimbang',{exact:true}).count(),0)
      await snap('U6-'+(patch.unit||patch.status))
    }
    await write(before)
    await page.goto(detail.replace('1041','1048'))
    await back.waitFor()
    assert.equal(await page.locator('.weighing').count(),0)
    await back.click()
    await page.locator('[data-order="RPH-1048"] .sheet-btn').click()
    const dialog=await page.locator('dialog[open]').innerText()
    assert.match(dialog,/4\s*kg/)
    assert.match(dialog,/Rp\s*38\.000/)
    await snap('U6-price')
    log.push('U6 pcs, changed status, review excluded, 4 kg 38000')
  }
  // Next cases
  assert.deepEqual(errors,[])
  log.push('0 external, 0 page errors')
}catch(e){
  await snap('failure').catch(()=>{})
  log.push(e.name,e.message.slice(0,180))
  throw e
}finally{
  console.log(dir,log)
  writeFileSync(dir+'/log.json',JSON.stringify(log,null,2))
  await browser.close()
  await server.close()
}

