import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const dir = 'docs/testing/beranda-login/bukti/desain/' + Date.now()
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch(process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'msedge' })
console.log(dir, browser.version(), process.version, new Date().toISOString())
try {
  for (const local of [false, true]) {
    const server = await createServer({ mode: local ? 'auth' : 'development', server: { host: '127.0.0.1', port: 0 } })
    await server.listen()
    const page = await browser.newPage({ viewport: local ? {width:320,height:720} : {width:1280,height:1374} })
    page.setDefaultTimeout(8000)
    page.setDefaultNavigationTimeout(30000)
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    const login = local ? '/customer/login' : '/customer/akun/masuk'
    const home = local ? '/customer' : '/customer/beranda'
    const base = server.resolvedUrls.local[0].slice(0,-1)
    const snap = name => page.screenshot({ path: dir + '/' + name + '.png', fullPage:true })
    let signed = false, reject = true
    const user = { id:'test', displayName:'Laras Contoh', roles:['customer'] }
    const replies = {
      login:{challengeId:'fixture', delivery:'whatsapp'},
      'profiles/customer':{preferredName:'Laras'},
      'profiles/areas':[{id:'a',name:'Tebet'}],
      'profiles/addresses':local ? [] : [{id:'1',label:'Rumah',recipient:'Laras',street:'Jl. Contoh 1',name:'Tebet',active:true,area:'a',main:true}],
      'orders/list':local ? [] : [5000,3500,3000].map((amount,i) => ({
        code:['RPN-1042','RPN-1038','RPN-1025'][i], status:i ? 'delivered' : 'ironing',
        name:'Setrika', amount, unit:'kg', start:'2026-12-19T02:30:00Z',
        history:[{at:['2026-12-19','2025-05-12','2025-05-04'][i]}],
        address:{area:'Tebet'}, estimate:35000, payments:[],
        quotes:[{decision:'approved',amount,total:[60000,38000,30000][i],subtotal:25000,delivery:5000}],
      })),
      'orders/catalog':{services:[{id:'s',name:'Setrika',area:'a',unit:'kg',rate:7000,minimum:1000}],perfumes:[],slots:[]},
    }
    await page.route('**/api/auth/**', route => {
      const path = route.request().url().split('/api/auth/')[1]
      if (path === 'verify-otp') signed = !reject
      if (path === 'logout') signed = false
      if (path === 'me' || path === 'verify-otp') return route.fulfill({status:signed ? 200 : 401, json:signed ? user : {}})
      if (path === 'logout') return route.fulfill({status:204})
      return route.fulfill({json:replies[path]})
    })
    try {
      await page.goto(base + login)
      await page.locator('#identifier').fill(local ? '081200000001' : 'laras@example.test')
      const submit = page.locator('.login-form .primary')
      for (const invalid of [true,false]) {
        if (invalid) await submit.click()
        reject = invalid
        await page.locator('#otp').fill('000000')
        await submit.click()
        if (invalid) {
          await page.getByRole('alert').waitFor()
          assert.equal(page.url(), base + login)
        }
      }
      await page.locator('#customer-title').waitFor()
      assert.equal(page.url(), base + home)
      assert.match(await page.locator('h1').innerText(), /Halo, Laras!/)
      await page.addInitScript(() => {
        window.guestFormShown = false
        new MutationObserver(() => {
          if (document.querySelector('#identifier, #name, #phone, #email')) window.guestFormShown = true
        }).observe(document, { childList: true, subtree: true })
      })
      const guestPaths = local
        ? [login, '/customer/register', '/customer/register/email']
        : [login, '/customer/login', '/customer/login?step=register', '/customer/register']
      for (const path of guestPaths) {
        await page.goto(base + path)
        await page.locator('#customer-title').waitFor()
        assert.equal(page.url(), base + home)
        assert.equal(await page.evaluate(() => window.guestFormShown), false)
        console.log(path, '->', home, 'without guest form')
      }
      await page.reload()
      await page.locator('.customer-summary').waitFor()
      assert.equal(await page.locator('.care-grid article').count(), 3)
      assert.equal(await page.locator('tbody tr').count(), local ? 0 : 3)
      assert.equal(await page.locator('#profil').isVisible(), false)
      await page.evaluate(() => document.fonts.ready)
      await snap(local ? 'mobile' : 'desktop')
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), page.viewportSize().width)
      if (!local) {
        for (const selector of ['.customer-hero','.customer-summary','.care-grid article','.order-sheet']) {
          console.log(selector, await page.locator(selector).first().boundingBox())
        }
        assert.equal(await page.locator('progress').getAttribute('value'), '2')
        await page.setViewportSize({width:390,height:844})
        await snap('active-mobile')
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
        await page.locator('.customer-summary button').click()
        await page.locator('#order-RPN-1042:focus').waitFor()
        await snap('detail')
        await page.locator('.back').click()
        await page.locator('.customer-profile-trigger').click()
        await page.locator('.profile-link').click()
        await page.locator('#profil:focus').waitFor()
        await page.locator('.back').click()
        await page.locator('.customer-nav button').last().click()
        await page.locator('#bantuan').waitFor()
        await page.locator('.back').click()
        await page.locator('.history-toggle').click()
        await page.locator('.checkout').waitFor()
        await page.locator('.back').click()
        await page.locator('.account-footer a').click()
        await page.locator('.policy footer a').click()
        await page.locator('.customer-summary').waitFor()
        assert.equal(page.url(), base + home)
        await page.locator('.sheet-btn.accent').click()
        await page.locator('#order-RPN-1042:focus').waitFor()
        await page.locator('.back').click()
      }
      await page.locator('.order-cta').click()
      await page.locator(local ? '#profil:focus' : '.checkout form').waitFor()
      await snap(local ? 'profil' : 'order')
      await page.locator('.customer-profile-trigger').click()
      await page.locator('.customer-logout').click()
      await page.locator('#identifier').waitFor()
      await page.goto(base + home)
      await page.locator('#identifier').waitFor()
      assert.equal(page.url(), base + login)
      await page.goto(base + '/customer/register')
      await page.locator('#name').waitFor()
      await snap(local ? 'guest-mobile' : 'guest-desktop')
      if (!local) {
        await page.goto(base + '/customer/login')
        await page.locator('#login-title').waitFor()
        await page.evaluate(() => sessionStorage.setItem('rapih.in.login-demo', 'customer'))
        for (const path of ['/customer/login', '/customer/register']) {
          await page.goto(base + path)
          await page.locator('#customer-title').waitFor()
          assert.equal(page.url(), base + '/customer')
        }
        await snap('demo')
      }
      assert.deepEqual(errors, [])
      console.log(home, 'invalid rejected, login, reload, CTA, logout, guest redirect OK')
    } finally {
      await page.close()
      await server.close()
    }
  }
} finally { await browser.close() }
