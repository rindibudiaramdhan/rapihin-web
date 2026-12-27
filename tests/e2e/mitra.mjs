import { chromium } from 'playwright-core'
import { dashboardTests } from './dashboard.mjs'
import { orderFlowTests } from './order-flow.mjs'
import { incomeTests } from './income.mjs'
import { transferTests } from './transfers.mjs'
import { journeyTests } from './journey.mjs'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'

const dir = process.env.QA_DIR || join('test-results', 'mitra-' + Date.now())
mkdirSync(dir, { recursive: true })
const baseURL = process.env.QA_URL || 'http://localhost:5173'
const browser = await chromium.launch({
  channel: process.env.CHROMIUM_PATH ? undefined : 'chromium',
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--use-fake-device-for-media-stream'],
})
const source = await browser.newPage({ viewport: { width: 360, height: 180 } })
await source.setContent('<body style="background:#d5fbef;color:#006b61;display:grid;place-items:center;font:24px sans-serif">RAPIH.IN · CONTOH</body>')
const png = { name: 'contoh.png', mimeType: 'image/png', buffer: await source.screenshot() }
const pdf = { name: 'contoh.pdf', mimeType: 'application/pdf', buffer: await source.pdf({ width: '360px', height: '180px', printBackground: true }) }
await source.close()

const report = {
  date: new Date(), node: process.version, chromium: browser.version(), os: process.platform,
  revision: execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(),
  results: {},
}
const sizes = [[320,568],[375,667],[390,844],[430,932],[768,1024],[1024,768],[1280,800],[1440,900]]
const filter = new RegExp(process.argv[2] || '.')
// TC-09 sampai TC-18 membuka HR, DM-02 membuka tab Customer.
const crossRole = /^(E2E-|AL-|TC-(09|1[0-8])$|DM-02$)/
const name = 'Sari Contoh'
const address = 'Jl. Melati No. 14, Cilandak, Jakarta Selatan'
const email = 'sari@example.test'
const phone = '0812-3456-7890'
const password = randomUUID()

async function scenario(id, width, height, run) {
  if (process.env.QA_SUITE === 'mitra' && crossRole.test(id)) return
  if (process.env.QA_SUITE === 'integration' && !crossRole.test(id)) return
  if (!filter.test(id)) return
  const context = await browser.newContext({ baseURL, viewport: { width, height }, reducedMotion: 'reduce' })
  // Keep the Friday scheduler out of tests that expect a fresh, unclaimed balance.
  if (/^(PC-|SAL-|FIN-|DM-|AL-|E2E-)/.test(id)) {
    await context.clock.install({ time: new Date(id === 'PC-06' ? '2026-12-18T10:15:00+07:00' : '2026-12-13T11:00:00+07:00') })
  }
  context.setDefaultTimeout(6000)
  const errors = []
  context.on('page', tab => tab.on('pageerror', e => errors.push(e.name)))
  const page = await context.newPage()
  const record = { width, height, files: [], time: new Date() }
  report.results[id] = record
  async function snap(suffix = '', target = page) {
    const file = id + suffix + '.png'
    await target.screenshot({ path: join(dir, file), fullPage: !target.boundingBox, animations: 'disabled' })
    record.files.push(file)
  }
  async function account(overrides = {}) {
    for (const [key, value] of Object.entries({ name, phone, email, password, ...overrides })) {
      await page.fill('#' + key, value)
    }
    await page.setInputFiles('#identity', pdf)
    await page.waitForSelector('.file-preview canvas:visible')
    await page.setInputFiles('#selfie', png)
    await page.waitForFunction(() => document.querySelector('.file-preview img')?.naturalWidth > 0)
  }
  const submit = () => page.click('.reg-form [type=submit]')
  async function additional(accept = true) {
    await account()
    await submit()
    for (const key of ['vehicle', 'area', 'experience']) await page.selectOption('#' + key, { index: 1 })
    await page.fill('#address', address)
    if (accept) await page.check('#accepted')
  }
  async function send(fail = false) {
    if (fail) await page.check('.demo-failure input')
    await submit()
    await page.waitForSelector(fail ? '.causes' : '.stages')
  }
  try {
    await page.goto('/mitra/register')
    await page.waitForSelector('#name')
    record.actual = await run({ context, page, snap, account, additional, submit, send, record })
    assert.deepEqual(errors, [])
    record.status = 'Lulus'
  } catch (error) {
    if (id.startsWith('CAM-')) {
      record.dialog = await page.locator('.selfie-camera').allInnerTexts()
      record.mediaError = await page.evaluate(() => window.mediaError)
      await snap('-diagnosis')
    }
    record.status = 'Gagal'
    record.error = error.message.replaceAll(password, '[redacted]').split('\n')[0]
    record.location = error.stack.match(/[\w-]+\.mjs:\d+:\d+/)?.[0]
    process.exitCode = 1
  } finally {
    console.log(id, record.status, record.error || record.actual, record.location || '')
    writeFileSync(join(dir, 'results.json'), JSON.stringify(report, null, 2))
    await context.close()
  }
}

async function visual(screen, width, height) {
  return scenario('UI-' + screen + '-' + width, width, height, async ({page, account, submit, additional, send, snap, record}) => {
    if (screen === 'B') {
      await account()
      await submit()
      await page.waitForSelector('#vehicle')
    }
    if ('CD'.includes(screen)) {
      await additional()
      await send(screen === 'D')
    }
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(Array.from(document.images, image => image.decode()))
      window.scrollTo(0, 0)
    })
    await snap()
    const m = await page.evaluate(() => {
      const rect = selector => document.querySelector(selector)?.getBoundingClientRect()
      const link = document.querySelector('.result-actions a')
      const controls = [...document.querySelectorAll('button, a, input, textarea, select, h1, h2, label, img')]
      return {
        documentWidth: document.documentElement.scrollWidth, height: document.body.scrollHeight,
        outside: controls.filter(el => {
          const r = el.getBoundingClientRect()
          return r.x < -1 || r.right > innerWidth + 1
        }).map(el => el.tagName),
        card: Math.round(rect('.reg-form,article').width),
        columns: document.querySelector('.reg-layout') ? getComputedStyle(document.querySelector('.reg-layout')).gridTemplateColumns : '',
        offset: rect('#vehicle') ? rect('#vehicle').y - rect('#area').y : null,
        padding: link && [getComputedStyle(link).paddingLeft, getComputedStyle(link).paddingRight],
        linkHeight: link?.offsetHeight,
      }
    })
    record.measurements = m
    assert.equal(m.documentWidth, width)
    assert.deepEqual(m.outside, [])
    if (m.columns) assert.equal(m.columns.split(' ').length, width >= 1024 ? 2 : 1)
    if (screen === 'B' && width >= 768) assert.equal(m.offset, 0)
    if (screen === 'C') assert.deepEqual(m.padding, Array(2).fill(width < 768 ? '16px' : '28px'))
    if (width === 1280) assert.equal(m.card, m.columns ? 677 : 848)
    return 'Kartu ' + m.card + ' px, luapan 0 px' +
      (m.columns ? ', ' + m.columns.split(' ').length + ' kolom' : '') +
      (m.padding ? ', padding ' + m.padding.join('/') : '')
  })
}

async function functional(n) {
  return scenario('TC-' + String(n).padStart(2, '0'), 375, 667, async ({
    context, page, snap, account, additional, submit, send,
  }) => {
    const alerts = page.locator('[role=alert]')
    const focus = () => page.evaluate(() => document.activeElement.id)
    if (n === 1) {
      await submit()
      await snap()
      assert.equal(await alerts.count(), 6)
      assert.equal(await focus(), 'name')
      return '6 pesan, fokus di Nama Lengkap.'
    }
    if ([2,3,4].includes(n)) {
      const [key, value, expected] = {
        2: ['email','demo@','email yang valid'],
        3: ['phone','123','81234567890'],
        4: ['password',password.slice(0,7),'8 karakter'],
      }[n]
      await account({ [key]: value })
      await submit()
      await snap('', page.locator('#' + key).locator('../..'))
      assert.equal(await alerts.count(), 1)
      assert.equal(await focus(), key)
      const text = await alerts.innerText()
      assert(text.includes(expected))
      return text
    }
    if (n === 5 || n === 6) {
      const invalid = n === 5
        ? { ...png, buffer: Buffer.concat([png.buffer, Buffer.alloc(5242880)]) }
        : { name: 'teks.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('teks') }
      await page.setInputFiles('#identity', invalid)
      await page.waitForSelector('#identity-info [role=alert]')
      await snap('-ditolak', page.locator('.reg-upload').first())
      assert((await alerts.innerText()).includes(n === 5 ? '5 MB' : 'format'))
      if (n === 5) {
        await page.setInputFiles('#identity', png)
        await page.waitForFunction(() => document.querySelector('.file-preview img')?.naturalWidth > 0)
      } else {
        await account()
        assert(await page.evaluate(async () => {
          const canvas = document.querySelector('.file-preview canvas')
          const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
          let dark = 0
          for (let i = 0; i < pixels.length; i += 4) {
            if (pixels[i] < 80 && pixels[i + 3] === 255) dark++
          }
          return dark > 100 && dark < canvas.width * canvas.height / 2
        }))
      }
      assert.equal(await alerts.count(), 0)
      await snap('-valid', page.locator('.reg-form section').last())
      return n === 5 ? invalid.buffer.length + ' byte ditolak, PNG pengganti tampil.' : 'JPG palsu ditolak, halaman PDF terlukis di kanvas dan PNG tampil.'
    }
    if (n === 7) {
      await additional()
      await page.locator('[name=capacity]').last().check()
      await page.click('.reg-back')
      for (const [key, value] of Object.entries({ name, email, phone, password })) {
        assert(await page.inputValue('#' + key) === value)
      }
      assert.equal(await page.locator('.file-preview').count(), 2)
      await snap('-kembali', page.locator('.reg-form'))
      await submit()
      assert.equal(await page.inputValue('#address'), address)
      assert(await page.isChecked('#accepted'))
      assert(await page.locator('[name=capacity]').last().isChecked())
      await snap('-lanjut', page.locator('.reg-form'))
      return '4 isian akun, kedua berkas, alamat, pilihan >70 kg dan persetujuan tetap ada.'
    }
    const terms = page.getByText('Baca Syarat', { exact: false })
    if (n === 8) {
      await additional(false)
      await submit()
      await page.waitForSelector('#accepted-error')
      await terms.scrollIntoViewIfNeeded()
      const y = await page.evaluate(() => scrollY)
      await terms.click()
      await page.waitForSelector('.terms')
      await snap('-syarat', page.locator('.finish'))
      await page.click('.finish button')
      await terms.waitFor()
      assert(Math.abs(await page.evaluate(() => scrollY) - y) <= 1)
      await snap('', page.locator('.reg-form'))
      assert.equal(await page.inputValue('#address'), address)
      assert(!await page.isChecked('#accepted'))
      await page.waitForSelector('#accepted-error')
      await page.click('.reg-back')
      for (const [key, value] of Object.entries({ name, email, phone, password })) {
        assert(await page.inputValue('#' + key) === value)
      }
      await page.waitForSelector('.file-preview canvas:visible')
      await page.waitForSelector('.file-preview img:visible')
      await snap('-akun', page.locator('.reg-form'))
      return 'Posisi kembali dalam 1 px, validasi, alamat, 4 isian, PDF dan foto utuh. Belum dicentang.'
    }
    if (n === 19) {
      const key = k => page.keyboard.press(k)
      await key('Tab')
      assert.equal(await focus(), 'name')
      await key('Tab')
      assert.equal(await focus(), 'phone')
      await key('Shift+Tab')
      assert.equal(await focus(), 'name')
      assert(await page.locator('.reg-control').first().evaluate(el => getComputedStyle(el).outlineStyle !== 'none'))
      await snap('-fokus', page.locator('.reg-control').first().locator('..'))
      await account()
      await page.focus('.reg-form [type=submit]')
      await key('Enter')
      await page.waitForSelector('#vehicle')
      for (const id of ['vehicle','area','address']) {
        await key('Tab')
        assert.equal(await focus(), id)
        if (id === 'address') await page.keyboard.type(address)
        else await key('ArrowDown')
      }
      await key('Tab')
      await key('ArrowRight')
      assert(await page.locator('[name=capacity]').last().isChecked())
      await key('Tab')
      assert.equal(await focus(), 'experience')
      await key('ArrowDown')
      await key('Tab')
      await key('Space')
      assert(await page.isChecked('#accepted'))
      await key('Tab')
      await key('Enter')
      await page.waitForSelector('.terms')
      await page.goBack()
      await terms.waitFor()
      assert(await page.isChecked('#accepted'))
      await snap('-kembali', page.locator('.reg-additional'))
      assert(await terms.evaluate(el => el === document.activeElement))
      await key('Tab')
      await key('Enter')
      await page.waitForSelector('.stages')
      await snap('-hasil')
      return 'Kembali browser memulihkan fokus dan centang. Pengiriman dengan keyboard berhasil.'
    }

    const hr = await context.newPage()
    await hr.setViewportSize({ width: 1280, height: 800 })
    await hr.goto('/hr/login')
    await hr.getByText('Gunakan akun demo').click()
    await hr.click('.login-form .primary')
    await hr.waitForSelector('.ops-table')
    const rows = hr.locator('tbody tr')
    const initial = await rows.count()
    const row = rows.filter({ hasText: name })
    const open = () => row.getByRole('button').click()
    await additional()
    if (n === 18) {
      await page.evaluate(() => {
        window.originalSet = Storage.prototype.setItem
        Storage.prototype.setItem = () => { throw new DOMException('Blocked', 'SecurityError') }
      })
      await submit()
      await page.getByText('Profil belum tersimpan.', { exact: false }).waitFor()
      await snap('-diblokir')
      assert.equal(await rows.count(), initial)
      await page.evaluate(() => { Storage.prototype.setItem = window.originalSet })
      await page.click('.result-actions .secondary')
      await page.waitForSelector('.stages')
    } else {
      await send([10,11,12].includes(n))
    }
    if ([10,11,12].includes(n)) {
      await snap('-gagal')
      assert.equal(await rows.count(), initial)
      if (n === 10) {
        await snap('-hr', hr)
        return 'Layar gagal. Profil HR tetap ' + initial + '.'
      }
      if (n === 11) {
        await page.click('.result-actions .edit')
        await page.fill('#name', 'Rini Contoh')
        await submit()
        await send()
        await hr.getByText('Rini Contoh').waitFor()
        assert.equal(await rows.count(), initial + 1)
        assert.equal(await row.count(), 0)
        assert((await page.innerText('.summary')).includes('Rini Contoh'))
        await snap('-hasil')
        await snap('-hr', hr)
        return 'Nama berubah menjadi Rini Contoh pada ringkasan dan satu profil HR.'
      }
      const retry = page.locator('.result-actions .secondary')
      await retry.dblclick()
      assert(await retry.isDisabled())
      await snap('-proses', page.locator('.result-actions'))
      await page.waitForSelector('.stages')
    }
    await row.first().waitFor()
    assert.equal(await rows.count(), initial + 1)
    assert.equal(await row.count(), 1)
    assert((await row.innerText()).includes('Menunggu verifikasi'))
    const summary = await page.innerText('.summary')
    for (const value of [name, email, address, '+62 81234567890','30–70 kg/hari']) assert(summary.includes(value))
    for (const secret of [password, png.name, pdf.name]) assert(!summary.includes(secret))
    const db = await page.evaluate(() => JSON.stringify(localStorage))
    for (const secret of [password, email, address, '81234567890', png.name, pdf.name]) assert(!db.includes(secret))
    if ([9,12,18].includes(n)) {
      await snap('-hasil')
      await snap('-hr', hr)
      return ({
        9: '5 nilai sesuai, tanpa sandi atau berkas. HR +1 menunggu verifikasi.',
        12: 'Tombol terkunci saat klik ganda. HR +1 setelah kirim ulang.',
        18: 'Penulisan ditolak lalu dipulihkan. 5 nilai tetap dan HR +1.',
      })[n]
    }
    await page.click('.result-actions a')
    if (n === 13 || n === 14) {
      await page.click('.join a')
      const field = n === 13 ? 'email' : 'phone'
      await account(n === 13 ? { email: email.toUpperCase(), phone: '081234567891' }
        : { email: 'lain@example.test', phone: '+62 812 345 67890' })
      await submit()
      await page.waitForSelector('#' + field + '-feedback [role=alert]')
      await snap('', page.locator('.reg-form section').first())
      assert.equal(await alerts.count(), 1)
      const message = await alerts.innerText()
      assert(message.includes('terdaftar'))
      return message
    }
    if (n === 17) {
      await page.click('.methods button:first-child')
      await page.fill('#phone', '81234567890')
      await page.click('.login-form .primary')
      await page.fill('#otp', await page.innerText('#code-hint b'))
    } else {
      await page.fill('#email', email)
      await page.fill('#password', password)
    }
    await page.click('.login-form .primary')
    await page.getByText('Menunggu verifikasi HR').waitFor()
    assert((await page.innerText('.applicant-panel')).includes(name))
    await snap('-awal')
    await open()
    if (n === 15) {
      await hr.getByText('Setujui untuk training').click()
      await page.waitForSelector('.training-item')
      assert(await page.isDisabled('.partner-form button'))
      for (const box of await page.locator('.training-item input').all()) await box.check()
      await snap('-training')
      await page.getByText('Selesaikan training').click()
      await page.getByText('Buka dashboard demo Mitra').click()
      await page.locator('.hello h1').filter({ hasText: name }).waitFor()
      await row.getByText('Aktif').waitFor()
      await snap('-dashboard')
      await snap('-hr', hr)
      return 'Menunggu → training → Aktif di HR. Dashboard menyapa Sari Contoh.'
    }
    if (n === 16) {
      await hr.fill('textarea','Jelaskan pengalaman')
      await hr.getByText('Minta revisi').click()
      await page.fill('.partner-form textarea','Dua tahun')
      assert((await page.innerText('.applicant-panel')).includes('Jelaskan pengalaman'))
      await snap('-revisi')
      await page.getByText('Kirim revisi').click()
      await page.getByText('Menunggu verifikasi HR').waitFor()
      await row.getByText('Menunggu verifikasi').waitFor()
      await open()
      assert((await hr.innerText('.ops-detail')).includes('Dua tahun'))
      await snap('-hr', hr)
      return 'Catatan terbaca, HR melihat Dua tahun dan Menunggu verifikasi.'
    }
    await hr.fill('textarea','Belum sesuai')
    await hr.getByText('Tolak calon mitra').click()
    await page.getByText('Pendaftaran ditolak').waitFor()
    assert((await page.innerText('.applicant-panel')).includes('Belum sesuai'))
    assert.equal(await page.locator('.partner-grid').count(), 0)
    await snap('-ditolak')
    return 'OTP membuka profil yang tepat. Alasan terlihat, dashboard operasional tersembunyi.'
  })
}

async function cameraTest(n, width, height) {
  return scenario('CAM-0' + n, width, height, async ({ page, context, snap, account, submit }) => {
    const trigger = page.getByRole('button', { name: 'Ambil Foto', exact: true })
    const modal = page.locator('dialog.selfie-camera')
    const click = text => modal.getByRole('button', { name: text }).click()
    let choosers = 0
    page.on('filechooser', () => choosers++)
    if (n === 5) {
      await page.setInputFiles('#selfie', pdf)
      await page.waitForSelector('#selfie-info [role=alert]')
      assert.match(await page.innerText('#selfie-info'), /JPG atau PNG/)
      await snap('-pdf', page.locator('.selfie-box'))
      await account()
      await snap('-valid', page.locator('.reg-form section').last())
      await submit()
      await page.waitForSelector('#vehicle')
      return 'PDF selfie ditolak, PDF identitas dan PNG diterima.'
    }
    if (n === 2) await page.setInputFiles('#selfie', png)
    await context.grantPermissions(n === 3 ? [] : ['camera'])
    await page.evaluate(mode => {
      const original = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
      window.cameraTracks = []
      navigator.mediaDevices.getUserMedia = async constraints => {
        window.cameraOptions = constraints
        if (mode === 4) throw new DOMException('No camera', 'NotFoundError')
        if (mode === 6) await new Promise(resolve => { window.allowCamera = resolve })
        const media = await original(constraints).catch(error => {
          window.mediaError = error.name + ' ' + error.message
          throw error
        })
        window.cameraTracks.push(...media.getTracks())
        return media
      }
    }, n)
    const stopped = count => page.waitForFunction(expected =>
      window.cameraTracks.length === expected && window.cameraTracks.every(track => track.readyState === 'ended'), count)
    await trigger.click()
    await modal.waitFor()
    assert.equal(choosers, 0)
    if (n === 6) {
      await snap('-izin', modal)
      await click('Tutup kamera')
      await page.evaluate(() => window.allowCamera())
      await stopped(1)
      assert.equal(await modal.count(), 0)
      return 'Dialog tertutup dan track yang datang terlambat berstatus ended.'
    }
    if (n === 3 || n === 4) {
      const text = await modal.locator('[role=alert]').innerText()
      assert(text.includes(n === 3 ? 'ditolak' : 'tidak ditemukan'))
      assert.equal(choosers, 0)
      await snap('-pesan', modal)
      if (n === 4) return 'Kamera tidak ditemukan, 0 pemilih berkas.'
      const chooser = page.waitForEvent('filechooser')
      await click('Unggah Foto')
      await (await chooser).setFiles(png)
      await page.waitForSelector('.file-preview img')
      assert.equal(choosers, 1)
      await snap('-alternatif', page.locator('.reg-form section').last())
      return 'Izin ditolak, pemilih hanya muncul setelah Unggah Foto ditekan.'
    }
    const video = modal.locator('video')
    await video.waitFor()
    const { audio, video: options } = await page.evaluate(() => window.cameraOptions)
    assert.equal(audio, false)
    assert.equal(options.facingMode.ideal, 'user')
    assert.equal(await video.evaluate(el => el.srcObject.getAudioTracks().length), 0)
    assert(await video.evaluate(el => el.videoWidth > 0))
    assert(await modal.evaluate(el => el.scrollWidth <= el.clientWidth))
    await snap('-kamera', modal)
    if (n === 2) {
      await page.keyboard.press('Escape')
      await stopped(1)
      await modal.waitFor({ state: 'detached' })
      assert(await trigger.evaluate(el => el === document.activeElement))
      assert.match(await page.innerText('#selfie-info'), /contoh.png/)
      await snap('-batal', page.locator('.reg-form section').last())
      return 'Escape menutup kamera, track ended, foto lama dan fokus kembali.'
    }
    await click('Potret')
    await stopped(1)
    await snap('-tinjau', modal)
    await click('Ambil Ulang')
    await video.waitFor()
    await click('Potret')
    await stopped(2)
    await click('Gunakan Foto')
    await page.waitForFunction(() => document.querySelector('.file-preview img')?.naturalWidth > 0)
    assert.match(await page.innerText('#selfie-info'), /selfie.jpg/)
    assert(await page.evaluate(async () => {
      const blob = await (await fetch(document.querySelector('.file-preview img').src)).blob()
      return blob.type === 'image/jpeg' && blob.size > 0 && blob.size <= 5 * 1024 * 1024
    }))
    assert.equal(choosers, 0)
    await snap('-foto', page.locator('.reg-form section').last())
    for (const [key, value] of Object.entries({ name, email, phone, password })) await page.fill('#' + key, value)
    await page.setInputFiles('#identity', png)
    await page.waitForSelector('#identity-info span')
    await page.waitForFunction(() => document.querySelectorAll('.file-preview img').length === 2)
    await submit()
    await page.waitForSelector('#vehicle')
    await page.click('.reg-back')
    assert.match(await page.innerText('#selfie-info'), /selfie.jpg/)
    return '2 potret, 2 track ended, 0 audio, 0 pemilih berkas. JPEG tampil.'
  })
}

try {
  await journeyTests(scenario, { name, email, password })
  await dashboardTests(scenario, sizes)
  await transferTests(scenario)
  await incomeTests(scenario, sizes)
  await orderFlowTests(scenario)
  await scenario('SY-01', 375, 667, async ({ page, snap }) => {
    const info = page.locator('.requirements')
    const text = await info.innerText()
    for (const phrase of ['minimal 21 tahun', 'KTP yang masih berlaku', 'kendaraan yang aman', 'rekening bank atas nama pemilik atau Mitra']) {
      assert(text.includes(phrase))
    }
    assert((await info.boundingBox()).y < (await page.locator('#name').boundingBox()).y)
    assert.match(await page.innerText('#identity-info'), /Unggah contoh KTP/)
    assert.doesNotMatch(await page.innerText('.reg-form'), /\bSIM\b|paspor/i)
    assert.deepEqual(await page.locator('form input').evaluateAll(nodes => nodes.map(el => el.id)),
      ['name', 'phone', 'email', 'password', 'identity', 'selfie'])
    await snap()
    return 'Empat syarat sebelum nama, unggah contoh KTP, enam isian lama.'
  })
  await scenario('SY-02', 320, 568, async ({ page, additional, snap, send }) => {
    await additional()
    const vehicle = page.locator('#vehicle')
    const note = page.locator('#vehicle-note')
    await vehicle.selectOption('Tidak')
    await note.waitFor()
    assert.equal(await vehicle.getAttribute('aria-describedby'), 'vehicle-note')
    assert((await note.boundingBox()).y < (await page.locator('#area').boundingBox()).y)
    await vehicle.selectOption('Ya')
    await note.waitFor({ state: 'hidden' })
    await vehicle.selectOption('Tidak')
    await page.getByText('Baca Syarat', { exact: false }).click()
    await page.click('.terms .back')
    await note.waitFor()
    assert.equal(await vehicle.inputValue(), 'Tidak')
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await snap('-kendaraan')
    await send()
    const profile = await page.evaluate(() => JSON.parse(localStorage.getItem('rapih.in.applicants'))[0])
    assert.equal(profile.name, name)
    assert.equal(profile.vehicle, 'Tidak')
    assert.equal(profile.status, 'verifikasi')
    await snap('-hasil')
    return 'Peringatan dinamis, Tidak bertahan setelah S&K, status verifikasi.'
  })
  const cameraSizes = [[375,667], [1280,800], [320,568], [390,844], [375,667], [375,667]]
  for (const [i, size] of cameraSizes.entries()) await cameraTest(i + 1, ...size)
  for (const [w,h] of sizes) {
    await scenario('SK-' + w, w, h, async ({ page, snap }) => {
      await page.goto('/mitra/register?dokumen=syarat')
      await page.waitForSelector('.terms')
      await page.evaluate(() => document.fonts.ready)
      if (w < 1024) await page.click('.terms .toggle')
      const metrics = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        width: document.querySelector('.terms article').offsetWidth,
        count: document.querySelectorAll('.terms section').length,
      }))
      await snap()
      assert.equal(metrics.overflow, 0)
      assert.equal(metrics.count, 5)
      if (w === 1280) assert.equal(metrics.width, 811)
      for (const link of await page.locator('#contents a').all()) {
        await link.press('Enter')
        assert.equal(await link.getAttribute('aria-current'), 'location')
        assert.equal(await link.getAttribute('href'), '#' + await page.evaluate(() => document.activeElement.id))
      }
      await page.click('.support button')
      await page.waitForSelector('dialog[open]')
      await page.keyboard.press('Escape')
      await page.click('.terms .back')
      await page.waitForSelector('#name:visible')
      return 'Isi ' + metrics.width + ' px, luapan 0 px, 5 tautan dan sorotan, bantuan dan langkah 1.'
    })
    for (const screen of 'ABCD') await visual(screen,w,h)
  }
  for (let n = 1; n <= 19; n++) await functional(n)
  // Supplemental checks only. They do not replace the physical-device tests.
  await scenario('SIM-20', 375, 667, async ({ page, additional, snap }) => {
    await additional()
    await page.focus('#address')
    await page.setViewportSize({ width: 667, height: 375 })
    assert.equal(await page.inputValue('#address'), address)
    await page.locator('.reg-form [type=submit]').scrollIntoViewIfNeeded()
    await snap()
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
    return 'Rotasi viewport mempertahankan alamat dan tombol dapat dijangkau.'
  })
  await scenario('SIM-21', 320, 568, async ({ page, snap }) => {
    assert.equal(await page.getAttribute('#selfie', 'accept'), 'image/jpeg,image/png')
    await page.setInputFiles('#selfie', [])
    await page.setInputFiles('#selfie', { ...png, name: 'contoh'.repeat(24) + '.png' })
    await page.waitForSelector('.file-preview img')
    await snap('', page.locator('.reg-form section').last())
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
    await page.getByText('Hapus berkas').click()
    assert.equal(await page.locator('.file-preview').count(), 0)
    return 'Nama panjang membungkus dan berkas dapat dihapus di Chromium.'
  })
  assert(Object.keys(report.results).length > 0, 'Filter tidak memilih kasus apa pun')
} finally {
  await browser.close()
}
