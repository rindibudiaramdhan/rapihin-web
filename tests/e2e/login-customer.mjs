import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { release } from 'node:os'

const dir = process.env.QA_DIR || join('test-results', 'login-' + Date.now())
mkdirSync(dir, { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 5186 } })
let browser
try {
  await server.listen()
  browser = await chromium.launch(process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'msedge' })
  const report = {
    time: new Date(), revision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
    os: process.platform + ' ' + release(), node: process.version, browser: browser.version(), results: [],
  }
  const roles = ['Customer', 'Customer', 'Mitra', 'HR', 'Admin', 'Customer', 'Customer', 'Customer', 'Customer']
  for (const [i, role] of roles.entries()) {
    const id = 'LC-0' + (i + 1)
    const mobile = i === 5 || i === 6
    const viewport = mobile ? { width: 390, height: 844 }
      : i === 8 ? { width: 1366, height: 768 } : { width: 1280, height: 1132 }
    const email = i === 1 || i === 6
    const publicLogin = ['Customer', 'Mitra'].includes(role)
    const phone = publicLogin && !email
    const path = '/' + role.toLowerCase() + '/login' + (email ? '?method=email' : '')
    const page = await browser.newPage({ viewport, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', e => errors.push(e.name))
    try {
      await page.goto(new URL(path, server.resolvedUrls.local[0]).href)
      await page.locator('.login-content h1').waitFor({ timeout: 10000 })
      if (i === 7) {
        await page.locator('#phone').fill('123')
        await page.locator('button[type=submit]').click()
      }
      await page.evaluate(() => document.fonts.ready)
      const data = await page.evaluate(() => {
        const rect = selector => {
          const { x, y, width, height } = document.querySelector(selector).getBoundingClientRect()
          return [x, y, width, height].map(Math.round)
        }
        const text = selector => document.querySelector(selector)?.innerText.trim() || ''
        return {
          title: text('h1'), method: text('.methods [aria-pressed=true]'),
          action: text('button[type=submit]'), error: text('#login-error'),
          overflow: document.documentElement.scrollWidth - innerWidth,
          intro: rect('.intro-panel'), card: rect('.login-content'), photo: rect('.service-photo'),
          footer: rect('footer'),
          photoLoaded: document.querySelector('.service-photo img').naturalWidth > 0,
        }
      })
      const visible = selector => page.locator(selector).isVisible()
      if (data.title !== (role === 'Customer' ? 'Masuk ke Akun Anda' : role === 'Mitra' ? 'Masuk ke Akun Mitra' : 'Masuk ke akun ' + role)
        || data.overflow > 0 || !data.photoLoaded) errors.push('page')
      if (mobile ? data.card[1] + data.card[3] > data.photo[1]
        : data.intro[0] + data.intro[2] > data.card[0]) errors.push('layout')
      const phoneLabel = publicLogin ? 'Nomor WhatsApp / HP' : 'WhatsApp'
      if (publicLogin ? data.method !== (phone ? phoneLabel : 'Email') : await visible('.methods')) errors.push('method')
      if (phone) {
        if (!await visible('#phone') || !await page.getByText('+62', { exact: true }).isVisible()
          || !data.action.includes('OTP')) errors.push('phone')
      } else if (!await visible('#email') || !await visible('#password')
        || !await page.getByText('Lupa kata sandi?').isVisible()) errors.push('email')
      if (role === 'Mitra' && !await visible('a[href="/mitra/register"]')) errors.push('register')
      if (i === 7 && !data.error.includes('nomor Indonesia')) errors.push('validation')
      if (role === 'Customer') {
        if (!await page.getByText('Home Care & Services').isVisible()) errors.push('brand')
        for (const text of ['Dipercaya 1.200+ Pelanggan', 'Tepat Waktu', 'Harga Transparan', 'Status Pesanan']) {
          if (!await page.getByText(text, { exact: true }).isVisible()) errors.push(text)
        }
        if (!await page.locator('.customer-brand img').evaluate(img => img.naturalWidth > 0)) errors.push('logo')
        if (viewport.width === 1280) {
          if (data.intro.join() !== '48,104,572,878' || data.photo.join() !== '88,424,492,192'
            || data.card[0] !== 660 || data.card[2] !== 572 || data.footer[3] !== 66) errors.push('geometry')
        }
      }
      const file = id + '-' + viewport.width + 'x' + viewport.height + '.png'
      await page.screenshot({ path: join(dir, file), fullPage: true })
      report.results.push({ id, path, viewport, file, ...data, errors })
      writeFileSync(join(dir, 'hasil.json'), JSON.stringify(report, null, 2))
      if (errors.length) throw new Error(id + ': ' + errors.join(', '))
      if (i === 8) {
        await page.getByRole('link', { name: 'Syarat & Kebijakan' }).click()
        await page.locator('.policy').waitFor()
        const articles = await page.locator('article').count()
        await page.screenshot({ path: join(dir, 'LC-10.png') })
        report.results.push({ id: 'LC-10', file: 'LC-10.png', articles, errors: articles === 5 ? [] : ['policy'] })
        if (articles !== 5) throw new Error('LC-10: policy')
        await page.getByRole('link', { name: 'Kembali ke login' }).click()
        const name = 'Hubungi Customer Support'
        const trigger = page.getByRole('button', { name })
        await trigger.click()
        const dialog = page.getByRole('dialog', { name })
        const body = await dialog.innerText()
        await page.screenshot({ path: join(dir, 'LC-11.png') })
        await dialog.getByRole('button', { name: 'Tutup' }).click()
        const restored = await trigger.evaluate(el => el === document.activeElement)
        const ok = body.includes('07.00–21.00 WIB') && restored && !await dialog.isVisible()
        report.results.push({ id: 'LC-11', file: 'LC-11.png', body, restored, errors: ok ? [] : ['dialog'] })
      }
    } finally {
      await page.close()
    }
  }
  writeFileSync(join(dir, 'hasil.json'), JSON.stringify(report, null, 2) + '\n')
  console.log(JSON.stringify(report))
  if (report.results.some(r => r.errors.length)) process.exitCode = 1
} finally {
  await browser?.close()
  await server.close()
}
