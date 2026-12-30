import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const stage = Number(process.argv[2])
const dir = process.env.QA_DIR || `docs/testing/register-customer/bukti/tahap-${stage}/${Date.now()}`
mkdirSync(dir, { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 5186, strictPort: true } })
const report = {
  time: new Date(), os: process.platform, node: process.version,
  revision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  local: execFileSync('git', ['status', '--short', '--', 'src', 'tests'], { encoding: 'utf8' }).trim(),
  results: [],
}
const sizes = height => [[320,568],[375,667],[390,844],[412,915],[550,900],[551,900],[768,1024],[879,900],[880,900],[881,900],[1024,768],[1280,height],[1440,900]]
let browser, page, row
const el = selector => page.locator(selector)
const dimensions = async selector => el(selector).evaluateAll(nodes => nodes.map(n => [n.offsetWidth, n.offsetHeight]))
async function capture(label) {
  const { width, height } = page.viewportSize()
  const file = row.id + '-' + label + '-' + width + 'x' + height + '.png'
  await page.screenshot({ path: dir + '/' + file, fullPage: true, mask: [el('#password:not(:placeholder-shown), #otp, .terminal code, #code-hint, .customer-home')] })
  row.files.push(file)
}
async function openForm() {
  await page.goto('/customer/register')
  await el('.signup form').waitFor()
  await page.evaluate(() => document.fonts.ready)
}
async function checkSizes(height, label) {
  for (const [width, h] of sizes(height)) {
    await page.setViewportSize({ width, height: h })
    await capture(label)
    if (label === 'form') {
      if (width >= 375) {
        const tops = await el('form footer span').evaluateAll(nodes => nodes.map(n => n.offsetTop))
        assert.equal(tops[0], tops[1], 'Footer sejajar pada ' + width)
      }
      const address = el('#address')
      await address.focus()
      if (width === 551) await capture('alamat')
      assert.equal(await address.getAttribute('placeholder'), 'Jalan, nomor, patokan')
      assert.equal(await address.getAttribute('aria-describedby'), 'address-hint')
      assert.equal(await el('#address-hint').innerText(), 'Nama jalan, nomor rumah, atau patokan')
      const metrics = await address.evaluate(input => {
        const hint = document.getElementById('address-hint')
        const box = hint.getBoundingClientRect()
        const button = input.nextElementSibling.getBoundingClientRect()
        const ctx = document.createElement('canvas').getContext('2d')
        ctx.font = getComputedStyle(input, '::placeholder').font
        return {
          text: Math.ceil(ctx.measureText(input.placeholder).width),
          available: input.clientWidth,
          placed: innerWidth > 550
            ? box.right <= button.left && box.bottom <= input.getBoundingClientRect().bottom
            : box.top >= Math.max(input.getBoundingClientRect().bottom, button.bottom),
          visible: hint.offsetHeight > 0 && hint.scrollWidth <= hint.clientWidth && hint.scrollHeight <= hint.clientHeight,
        }
      })
      await address.blur()
      row.address ??= []
      row.address.push({ width, ...metrics })
      assert.ok(metrics.text <= metrics.available && metrics.placed && metrics.visible, 'Alamat pada ' + width)
    }
    const overflow = await page.evaluate(() => {
      const doc = document.documentElement
      return [doc.scrollWidth - innerWidth, ...Array.from(document.querySelectorAll('main button, main input, main a'))
        .filter(n => n.getBoundingClientRect().left < 0 || n.getBoundingClientRect().right > innerWidth || (n.matches('button') && n.scrollWidth > n.clientWidth))
        .map(n => n.id || n.tagName)]
    })
    assert.deepEqual(overflow, [0], 'Overflow ' + width + ' ' + JSON.stringify(overflow))
  }
}
async function test(n, run) {
  row = { id: 'T' + stage + '-0' + n, files: [] }
  report.results.push(row)
  const outside = [], errors = []
  const context = await browser.newContext({ baseURL: server.resolvedUrls.local[0], viewport: { width: 1280, height: 960 } })
  try {
    page = await context.newPage()
    page.setDefaultTimeout(8000)
    page.on('pageerror', e => errors.push(e.name))
    await context.route(/^https?:/, route => {
      const url = new URL(route.request().url())
      if (url.origin === new URL(server.resolvedUrls.local[0]).origin) return route.continue()
      outside.push(url.hostname)
      return route.abort()
    })
    await page.route('**/api/auth/register', route => route.fulfill({ status: 202, json: { challengeId: crypto.randomUUID() } }))
    await page.route('**/api/auth/verify-otp', route => route.fulfill({ json: { authenticated: true } }))
    row.actual = await run()
    assert.deepEqual(errors, [])
    assert.deepEqual(outside, [])
    row.status = 'Lulus'
    console.log(row.id, row.actual)
  } catch (e) {
    row.status = 'Gagal'
    row.error = e.name + ' ' + e.message.split('\n')[0]
    await capture('gagal').catch(() => {})
    throw e
  } finally {
    row.external = outside.length
    row.pageErrors = errors
    writeFileSync(dir + '/hasil.json', JSON.stringify(report, null, 2))
    await context.close()
  }
}

const send = () => el('.signup button[type=submit]').click()
const focusId = () => page.evaluate(() => document.activeElement.id)
async function fillForm(name = 'Budi Santoso', phone = '81234567890') {
  await openForm()
  await enterData(name, phone)
}
async function enterData(name = 'Budi Santoso', phone = '81234567890') {
  await el('#name').fill(name)
  await el('#phone').fill(phone)
  await el('#address').fill('Jl. Contoh No. 12')
  await el('#password').fill(crypto.randomUUID())
  await el('#consent').check()
}
async function failNext() {
  await page.route('**/api/auth/register', route => route.fulfill({ status: 503 }), { times: 1 })
}
async function verifyOtp() {
  await el('#otp').fill('123456')
  await send()
  await el('.signup-result ol').waitFor()
}

async function locate(accept = true) {
  page.once('dialog', dialog => accept ? dialog.accept() : dialog.dismiss())
  await el('#address + button').click()
}

async function mockLocation() {
  await page.context().grantPermissions(['geolocation'])
  await page.context().setGeolocation({ latitude: -6.1754, longitude: 106.8272 })
  await page.route('https://photon.komoot.io/reverse?*', route => {
    const params = new URL(route.request().url()).searchParams
    assert.equal(Number(params.get('lat')), -6.1754)
    assert.equal(Number(params.get('lon')), 106.8272)
    return route.fulfill({ json: { features: [
      { properties: { type: 'city', name: 'Kota Uji' } },
      { properties: { street: 'Jalan Uji', housenumber: '42', city: 'Kota Uji' } },
    ] } })
  })
}

async function success() {
  await fillForm()
  await send()
  await verifyOtp()
}
const support = () => el('.signup-actions button:last-child')

try {
  console.log(dir)
  await server.listen()
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'msedge' })
  report.browser = browser.version()
  if (stage === 1) {
    await test(1, async () => {
      await page.goto('/customer/login')
      await page.getByText('Daftar Sekarang', { exact: true }).click()
      await el('.signup h1').waitFor()
      assert.equal(new URL(page.url()).pathname, '/customer/register')
      assert.equal(await el('.signup h1').textContent(), 'Buat Akun Anda')
      await capture('daftar')
      return '/customer/register · Buat Akun Anda'
    })
    await test(2, async () => {
      await openForm()
      const layout = await dimensions('.signup-grid > *')
      assert.deepEqual(await el('.signup footer span').allInnerTexts(), ['Data Aman & Terenkripsi', 'Gratis Biaya Pendaftaran'])
      assert.doesNotMatch(await el('.signup').innerText(), /demo|simulasi|fiktif/i)
      assert.equal(await el('.signup-field:has(#phone) small').innerText(), 'Notifikasi status via WhatsApp.')
      const gap = await el('.signup-grid').evaluate(n => getComputedStyle(n).columnGap)
      const fields = await dimensions('.signup-control')
      const submit = await dimensions('.signup button[type=submit]')
      await capture('desktop')
      assert.deepEqual(layout.map(d => d[0]), [388,556])
      assert.equal(layout[1][1], 730)
      assert.equal(gap, '32px')
      assert.deepEqual(fields, Array(4).fill([490,56]))
      assert.deepEqual(submit, [[490,54]])
      return JSON.stringify({ layout, gap, fields, submit })
    })
    await test(3, async () => {
      await openForm()
      await checkSizes(960, 'form')
      return '13 viewport, selisih lebar 0 px, semua kontrol dalam layar'
    })
    await test(4, async () => {
      await openForm()
      await el('#name').focus()
      for (const [key, id] of [['Tab','phone'], ['Shift+Tab','name']]) {
        await page.keyboard.press(key)
        assert.equal(await page.evaluate(() => document.activeElement.id), id)
        assert.equal(await el('#' + id).evaluate(n => n.matches(':focus-visible') && getComputedStyle(n).outlineStyle !== 'none'), true)
        await capture(id)
      }
      return 'Tab ke phone, Shift+Tab ke name, outline terlihat'
    })
    await test(5, async () => {
      await page.addInitScript(() => sessionStorage.setItem('rapih.in.login-demo', 'customer'))
      await page.goto('/customer/register')
      await el('.customer-home').waitFor()
      assert.equal(new URL(page.url()).pathname, '/customer')
      await capture('guard')
      return '/customer · dashboard terdeteksi, isi disamarkan'
    })
  }
if (stage === 2) {
    await test(1, async () => {
      await openForm()
      await send()
      assert.equal(await el('[aria-invalid=true]').count(), 5)
      assert.equal(await focusId(), 'name')
      await capture('kosong')
      return '5 invalid, fokus nama'
    })
    await test(2, async () => {
      await openForm()
      for (const value of ['081234567890', '81234567890', '+62 812-3456-7890', '812']) {
        await el('#phone').fill(value)
        await send()
        assert.equal(await el('#phone').getAttribute('aria-invalid'), String(value === '812'))
      }
      await capture('nomor')
      return '3 format diterima, 812 ditolak'
    })
    await test(3, async () => {
      await openForm()
      for (const length of [5, 6]) {
        await el('#password').fill(crypto.randomUUID().slice(0, length))
        await send()
        assert.equal(await el('#password').getAttribute('aria-invalid'), String(length < 6))
      }
      for (const type of ['text','password']) {
        await el('#password + button').click()
        assert.equal(await el('#password').getAttribute('type'), type)
      }
      await capture('sandi')
      return '5 ditolak, 6 diterima, tampil dan sembunyi berfungsi'
    })
    await test(4, async () => {
      await openForm()
      await mockLocation()
      await locate()
      await page.getByText(/Periksa kembali alamat/).waitFor()
      assert.equal(await el('#address').inputValue(), 'Jalan Uji No. 42, Kota Uji')
      assert.equal(await el('.signup a[href*="openstreetmap.org"]').count(), 0)
      assert.doesNotMatch(await el('.signup').innerText(), /OpenStreetMap/i)
      await capture('lokasi')
      await page.setViewportSize({ width: 390, height: 844 })
      await capture('lokasi')
      await el('#address').fill('Jl. Contoh 77')
      assert.equal(await el('#address').inputValue(), 'Jl. Contoh 77')
      return 'Koordinat browser sesuai, alamat hasil peta dapat diedit'
    })
    await test(5, async () => {
      await fillForm()
      await locate(false)
      assert.equal(await el('[role=status]').count(), 0)
      await page.context().grantPermissions([])
      await locate()
      await page.getByText(/Izin lokasi ditolak/).waitFor()
      assert.equal(await el('#address').inputValue(), 'Jl. Contoh No. 12')
      await capture('manual')
      await mockLocation()
      const endpoint = 'https://photon.komoot.io/reverse?*'
      await page.route(endpoint, route => route.fulfill({ status: 503 }))
      await locate()
      await page.getByText(/Periksa koneksi atau ketik/).waitFor()
      assert.equal(await el('#address').inputValue(), 'Jl. Contoh No. 12')
      await capture('offline')
      await page.route(endpoint, async route => {
        await el('#address').fill('Jl. Manual 99')
        await route.fallback()
      })
      await locate()
      await page.waitForFunction(() => document.querySelector('#address').value === 'Jl. Manual 99')
      assert.equal(await el('#address + button').isEnabled(), true)
      assert.equal(await el('[role=status]').count(), 0)
      return 'Batal, izin ditolak, HTTP 503 dan edit saat pencarian menjaga alamat manual'
    })
    await test(6, async () => {
      await fillForm()
      await capture('sebelum')
      for (const [doc, title] of [['terms','Syarat & Ketentuan'],['privacy','Kebijakan Privasi']]) {
        await el('.signup-consent a[href*="' + doc + '"]').click()
        await el('.policy').waitFor()
        assert.equal((await el('.policy button[aria-pressed=true]').innerText()).trim(), title)
        if (doc === 'privacy') await el('.policy a[href="https://www.openstreetmap.org/copyright"]').waitFor()
        await capture(doc)
        await el('.policy nav a[href="/customer/register"]').click()
        assert.equal(await el('#name').inputValue(), 'Budi Santoso')
        assert.equal(await el('#phone').inputValue(), '81234567890')
        assert.equal(await el('#address').inputValue(), 'Jl. Contoh No. 12')
        assert.equal((await el('#password').inputValue()).length, 36)
        assert.ok(await el('#consent').isChecked())
      }
      await capture('kembali')
      return 'Dua filter tepat, seluruh isian dan persetujuan tetap'
    })
    await test(7, async () => {
      await fillForm()
      await el('#consent').uncheck()
      await send()
      assert.equal(await focusId(), 'consent')
      await capture('persetujuan')
      await page.keyboard.press('Space')
      assert.ok(await el('#consent').isChecked())
      assert.equal(await el('[aria-invalid=true]').count(), 0)
      return 'Kirim diblokir, Space mengaktifkan persetujuan'
    })
  }
if (stage === 3) {
    await test(7, async () => {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.route('**/api/auth/verify-otp', route => route.fulfill({ status: 409, json: { error: 'customer_exists' } }))
      await page.route('**/api/auth/me', route => route.fulfill({ status: 401 }))
      await fillForm()
      await send()
      await el('#otp').fill('123456')
      await send()
      await page.getByText('Nomor sudah terdaftar').waitFor()
      await capture('existing')
      await page.getByRole('link', { name: 'Masuk dengan OTP baru' }).click()
      await el('#identifier').waitFor()
      assert.equal(new URL(page.url()).pathname, '/customer/akun/masuk')
      await capture('backend-login')
      return 'Nomor terdaftar menuju login backend'
    })
    await test(1, async () => {
      await success()
      assert.equal(await el('.result-label').innerText(), 'Akun Terverifikasi')
      assert.equal(await page.evaluate(() => sessionStorage.getItem('rapih.in.login-demo')), null)
      await capture('berhasil')
      return 'Terverifikasi tanpa sesi demo'
    })
    await test(2, async () => {
      await page.setViewportSize({ width: 1280, height: 977 })
      await success()
      assert.equal((await dimensions('.signup-result article'))[0][0], 672)
      assert.deepEqual(await dimensions('.result-icon'), [[80,80]])
      assert.equal(await el('.signup-result li').count(), 3)
      assert.equal(await el('.signup-actions > *').count(), 2)
      await capture('desktop')
      return '672 px, ikon 80×80, tiga tahap, dua aksi'
    })
    await test(3, async () => {
      await fillForm('Dara Contoh', '081234561234')
      const password = await el('#password').inputValue()
      await send()
      await verifyOtp()
      await el('.signup-summary').waitFor()
      assert.deepEqual(await el('dd').allTextContents(), ['Dara Contoh', '+62 812-3456-1234'])
      assert.ok(!(await el('main').innerText()).includes(password))
      await capture('ringkasan')
      return 'Nama dan nomor alternatif cocok, sandi tidak tampil'
    })
    await test(4, async () => {
      await fillForm()
      let requests = 0
      page.on('request', r => { if (r.url().endsWith('/api/auth/register')) requests++ })
      await el('.signup form').evaluate(form => {
        form.requestSubmit()
        form.requestSubmit()
      })
      await verifyOtp()
      assert.equal(requests, 1)
      assert.equal(await el('.signup-result').count(), 1)
      await capture('ganda')
      return 'Dua submit menghasilkan satu permintaan dan satu hasil'
    })
    await test(5, async () => {
      await fillForm()
      await send()
      await el('#otp').waitFor()
      await el('.signup-otp button[type=button]').click()
      assert.equal(await el('#name').inputValue(), 'Budi Santoso')
      await capture('ubah')
      return 'Ubah data mempertahankan nama'
    })
    await test(6, async () => {
      await success()
      await support().click()
      await el('dialog[open]').waitFor()
      await capture('cs')
      await page.keyboard.press('Escape')
      await el('dialog').waitFor({ state: 'hidden' })
      assert.ok(await support().evaluate(n => n === document.activeElement))
      return 'Dialog tertutup, fokus kembali ke CS'
    })
  }
if (stage === 4) {
    async function fail() {
      await fillForm()
      await failNext()
      await send()
      await el('article.failed').waitFor()
    }
    const retry = () => page.getByRole('button', { name: 'Coba Daftar Ulang' }).click()
    await test(1, async () => {
      await fail()
      assert.equal(await el('.failed dd').first().innerText(), 'Budi Santoso')
      await capture('gagal')
      return 'Hasil gagal, ringkasan Budi, akun belum dibuat'
    })
    await test(2, async () => {
      await page.setViewportSize({ width: 1280, height: 991 })
      await fail()
      await capture('desktop')
      assert.equal((await dimensions('.failed'))[0][0], 672)
      assert.deepEqual((await dimensions('.solutions section')).map(d => d[0]), [287,287])
      return 'Kartu 672 px dan dua solusi 287 px'
    })
    await test(3, async () => {
      await fail()
      await retry()
      assert.equal(await el('#name').inputValue(), 'Budi Santoso')
      assert.equal(await el('#phone').inputValue(), '81234567890')
      assert.equal(await el('#address').inputValue(), 'Jl. Contoh No. 12')
      await capture('draf')
      return 'Nama, nomor dan alamat tetap'
    })
    await test(4, async () => {
      await fail()
      await retry()
      await send()
      await verifyOtp()
      assert.equal(await el('.signup-result').count(), 1)
      await capture('pulih')
      return 'Satu hasil berhasil setelah gagal sekali'
    })
    await test(5, async () => {
      await fail()
      await support().click()
      await el('dialog').getByText(/Nomor resmi/).waitFor()
      await capture('cs')
      return 'Bantuan tersedia pada kegagalan'
    })
    await test(6, async () => {
      await fail()
      await page.reload()
      await el('.signup form').waitFor()
      assert.deepEqual(await el('.signup-control input').evaluateAll(nodes => nodes.map(n => n.value)), ['', '', '', ''])
      assert.ok(!await el('#consent').isChecked())
      await capture('refresh')
      return 'Empat isian kosong, persetujuan tidak aktif'
    })
  }
if (stage === 5) {
    const reset = async () => {
      await page.reload()
      await el('.signup form').waitFor()
      assert.equal(await el('.signup-control input').evaluateAll(nodes => nodes.some(n => n.value)), false)
      assert.ok(!await el('#consent').isChecked())
    }
    await test(1, async () => {
      await openForm()
      await checkSizes(960, 'form')
      await enterData()
      await send()
      await verifyOtp()
      await checkSizes(977, 'sukses')
      await reset()
      await enterData()
      await failNext()
      await send()
      await el('.failed').waitFor()
      await checkSizes(991, 'gagal')
      return '39 tampilan, tidak ada overflow atau kontrol terpotong'
    })
    await test(2, async () => {
      await fillForm()
      await el('#consent').focus()
      const key = k => page.keyboard.press(k)
      await key('Tab')
      assert.ok(await el('.signup-consent a').first().evaluate(n => n.matches(':focus-visible')))
      await key('Enter')
      const back = el('.policy nav a[href="/customer/register"]')
      await back.focus()
      await key('Enter')
      await el('.signup button[type=submit]').focus()
      await key('Enter')
      await el('#otp').fill('123456')
      await key('Enter')
      await el('.signup-result h1:focus').waitFor()
      await key('Tab')
      await key('Tab')
      assert.ok(await support().evaluate(n => n.matches(':focus-visible')))
      await key('Enter')
      await el('dialog[open]').waitFor()
      await capture('dialog')
      await key('Escape')
      await el('dialog').waitFor({ state: 'hidden' })
      assert.ok(await support().evaluate(n => n === document.activeElement))
      await capture('fokus')
      return 'Dokumen, kirim, dialog dan fokus kembali dengan keyboard'
    })
    await test(3, async () => {
      await openForm()
      for (const failed of [false,true,false,true]) {
        await enterData()
        if (failed) await failNext()
        await send()
        if (failed) await el('.failed').waitFor()
        else await verifyOtp()
        await reset()
      }
      await capture('reset')
      return 'Dua siklus berhasil dan gagal, 4 kali reset bersih'
    })
    await test(4, async () => {
      await fillForm()
      await page.context().grantPermissions([])
      await locate()
      await page.getByText(/Izin lokasi ditolak/).waitFor()
      await mockLocation()
      await locate()
      await page.getByText(/Periksa kembali alamat/).waitFor()
      await failNext()
      await send()
      await support().click()
      await el('dialog button').first().click()
      await page.keyboard.press('Escape')
      await el('.signup-actions button').first().click()
      await send()
      await verifyOtp()
      await capture('lokal')
      return 'Lokasi dan pengiriman gagal lalu pulih, nol HTTP eksternal'
    })
  }
} finally {
  await browser?.close()
  await server.close()
}
