import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'

const stage = process.argv[2] || '3'
const dir = process.env.QA_DIR || join('test-results', 'customer-' + Date.now())
mkdirSync(dir, { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 5186 } })
let browser
try {
  await server.listen()
  browser = await chromium.launch(process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'msedge' })
  const report = {
    time: new Date(), browser: browser.version(), node: process.version, os: process.platform,
    revision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), results: [],
  }
  async function scenario(id, run) {
    const context = await browser.newContext({
      baseURL: server.resolvedUrls.local[0], viewport: { width: 1280, height: 1132 }, reducedMotion: 'reduce',
    })
    context.setDefaultTimeout(8000)
    const page = await context.newPage()
    const result = { id, screenshots: [] }
    report.results.push(result)
    const button = name => page.getByRole('button', { name, exact: true })
    const submit = () => page.locator('.login-form .primary').click()
    const verify = async () => {
      const code = await page.locator('#code-hint b').innerText()
      await page.fill('#otp', code)
      await submit()
    }
    const login = async (query = '') => {
      await page.goto('/customer/login' + query)
      await page.locator('.login-content').waitFor()
      await page.evaluate(() => document.fonts.ready)
    }
    const capture = async (suffix, tab = page) => {
      const file = id + '-' + suffix + '.png'
      const dashboard = !tab.url().includes('/login')
      await tab.screenshot({
        path: join(dir, file), fullPage: !dashboard,
        mask: dashboard ? [tab.locator('main, header')] : [tab.locator('#code-hint, #otp, #password:not(:placeholder-shown)')],
      })
      result.screenshots.push(file)
    }
    try {
      await run({ context, page, button, submit, login, capture, verify, result })
      result.status = 'Lulus'
      console.log(id, 'Lulus')
    } catch (error) {
      result.status = 'Gagal'
      result.error = error.name
      await capture('gagal').catch(() => {})
      throw error
    } finally {
      writeFileSync(join(dir, 'stage-' + stage + '.json'), JSON.stringify(report, null, 2))
      await context.close()
    }
  }
  const phoneLabel = 'Nomor WhatsApp / HP'
  if (stage === '3') {
    await scenario('T3-1', async ({ page, login, button, capture, result }) => {
      await login()
      const left = await page.locator('.intro-panel').boundingBox()
      result.cards = []
      for (const [method, input, action] of [[phoneLabel, '#phone', 'Masuk dengan OTP WhatsApp'], ['Email', '#email', 'Masuk']]) {
        await button(method).click()
        assert.equal(await button(method).getAttribute('aria-pressed'), 'true')
        assert.deepEqual(await page.locator('.intro-panel').boundingBox(), left)
        await button(action).waitFor()
        const heights = await page.locator('.methods, .login-form input, .login-form .primary').evaluateAll(els => els.map(el => el.offsetHeight))
        const card = await page.locator('.login-content').boundingBox()
        result.cards.push({ method, heights, card })
        await capture(input.slice(1))
        assert.equal(await page.locator(input).isVisible(), true)
        assert.ok(heights.every(h => h === 56))
      }
      await button(phoneLabel).click()
      assert.deepEqual(await page.locator('.intro-panel').boundingBox(), left)
    })
    await scenario('T3-2', async ({ page, login, submit, verify, capture }) => {
      await page.clock.install()
      await login()
      await page.fill('#phone', '812-3456-7890')
      await submit()
      await page.locator('#otp').waitFor()
      assert.match(await page.innerText('.description'), /\+62 81234567890/)
      await page.fill('#otp', '000000')
      await submit()
      assert.match(await page.innerText('#login-error'), /Kode salah/)
      await capture('salah')
      await page.clock.fastForward(121000)
      await page.getByText('Kode kedaluwarsa.', { exact: true }).waitFor()
      assert.ok(await page.locator('.login-form .primary').isDisabled())
      await capture('kedaluwarsa')
      await page.getByRole('button', { name: /Minta kode baru/ }).click()
      await verify()
      await page.locator('.customer-home').waitFor()
    })
    await scenario('T3-3', async ({ page, login, button, submit, capture }) => {
      await login('?method=email')
      await page.fill('#email', 'uji@example.test')
      await page.fill('#password', randomUUID())
      await button('Tampilkan kata sandi').click()
      assert.equal(await page.getAttribute('#password', 'type'), 'text')
      await button('Sembunyikan kata sandi').click()
      assert.equal(await page.getAttribute('#password', 'type'), 'password')
      await submit()
      assert.match(await page.innerText('#login-error'), /tidak sesuai/)
      await capture('ditolak')
      await button('Bantuan masuk').click()
      await capture('bantuan')
      await button('Gunakan akun demo').click()
      await page.locator('.login-form .primary:focus').waitFor()
      await submit()
      await page.locator('.customer-home').waitFor()
    })
    await scenario('T3-4', async ({ page, login, button, submit, capture, verify }) => {
      await login()
      await page.getByRole('link', { name: 'Daftar Sekarang' }).click()
      await page.fill('#name', 'Budi Santoso')
      await page.fill('#phone', '81234567890')
      await page.fill('#address', 'Jl. Contoh No. 12')
      await capture('daftar')
      await page.fill('#password', randomUUID())
      await page.check('#consent')
      await page.route('**/api/auth/register', route => route.fulfill({ status: 202, json: { challengeId: randomUUID() } }))
      await page.route('**/api/auth/verify-otp', route => route.fulfill({ json: { authenticated: true } }))
      await page.locator('.signup button[type=submit]').click()
      await page.fill('#otp', '123456')
      await page.locator('.signup button[type=submit]').click()
      await page.getByRole('link', { name: 'Buka Akun Saya' }).waitFor()
    })
    await scenario('T3-5', async ({ page, login, button, submit, capture, verify }) => {
      await login('?method=email')
      await button('Lupa kata sandi?').click()
      await page.fill('#email', 'customer@rapih.in.test')
      await submit()
      await verify()
      const password = randomUUID()
      await page.fill('#password', password)
      await submit()
      await page.locator('[role=status]').waitFor()
      await capture('pulih')
      await page.fill('#password', password)
      await submit()
      await page.locator('.customer-home').waitFor()
    })
  }
  if (stage === '4') {
    await scenario('T4-1', async ({ page, login, button, capture, result }) => {
      await login()
      result.layout = []
      for (const [width, height] of [[320,568],[390,844],[768,1024],[880,700],[881,700],[640,400]]) {
        await page.setViewportSize({ width, height })
        for (const method of [phoneLabel, 'Email']) {
          await button(method).click()
          await page.evaluate(() => document.fonts.ready)
          const name = width + 'x' + height + (method === 'Email' ? '-email' : '-phone')
          await capture(name)
          const layout = await page.evaluate(() => {
            const box = selector => document.querySelector(selector).getBoundingClientRect()
            const card = box('.login-content')
            const photo = box('.service-photo')
            const buttons = [...document.querySelectorAll('.login-content button')].filter(el => el.offsetWidth)
            const clipped = buttons.filter(el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
            return {
              overflow: document.documentElement.scrollWidth - innerWidth,
              clipped: clipped.map(el => el.innerText),
              separate: innerWidth <= 880 ? card.bottom <= photo.top : photo.right <= card.left,
              order: box('.methods').bottom <= box('.login-form input').top
                && box('.login-form input').bottom <= box('.login-form .primary').top,
            }
          })
          result.layout.push({ name, ...layout })
          assert.deepEqual(layout, { overflow: 0, clipped: [], separate: true, order: true })
        }
      }
    })
    await scenario('T4-2', async ({ page, login, button, capture }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await login()
      await button(phoneLabel).focus()
      await page.keyboard.press('Tab')
      await page.keyboard.press('Enter')
      assert.equal(await button('Email').getAttribute('aria-pressed'), 'true')
      assert.ok(await button('Email').evaluate(el => el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none'))
      await capture('keyboard')
      await page.keyboard.press('Shift+Tab')
      await page.keyboard.press('Space')
      assert.equal(await button(phoneLabel).getAttribute('aria-pressed'), 'true')
      await page.keyboard.press('Shift+Tab')
      await page.keyboard.press('Enter')
      await page.locator('dialog[open]').waitFor()
      assert.ok(await page.evaluate(() => !!document.activeElement.closest('dialog')))
      await capture('fokus')
      await page.keyboard.press('Escape')
      assert.ok(await button('Bantuan masuk').evaluate(el => el === document.activeElement))
      await page.fill('#phone', '123')
      await page.keyboard.press('Enter')
      await page.locator('#login-error[role=alert]').waitFor()
      assert.equal(await page.getAttribute('#phone', 'aria-invalid'), 'true')
      assert.match(await page.getAttribute('#phone', 'aria-describedby'), /login-error/)
      await capture('galat')
    })
    await scenario('T4-3', async ({ page, login, result, capture }) => {
      await login()
      result.ratios = await page.evaluate(() => {
        function luminance(rgb) {
          const [r, g, b] = rgb.match(/\d+/g).slice(0, 3).map(Number).map(n => n / 255)
            .map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)
          return .2126 * r + .7152 * g + .0722 * b
        }
        return ['.login-form .primary', '.methods [aria-pressed=true]', '#phone-hint', '.customer-intro span', '.demo-hint'].map(selector => {
          const element = document.querySelector(selector)
          let bg = element
          while (getComputedStyle(bg).backgroundColor === 'rgba(0, 0, 0, 0)') bg = bg.parentElement
          const foreground = getComputedStyle(element).color
          const background = getComputedStyle(bg).backgroundColor
          const a = luminance(foreground), b = luminance(background)
          return { selector, foreground, background, ratio: (Math.max(a,b) + .05) / (Math.min(a,b) + .05) }
        })
      })
      await capture('kontras')
      for (const pair of result.ratios) assert.ok(pair.ratio >= 4.5, pair.selector)
    })
  }
  if (stage === '5') {
    await scenario('T5-3', async ({ page, context, capture, result }) => {
      const tabs = new Map()
      result.sessions = []
      for (const [role, selector] of Object.entries({
        customer: '.customer-home', mitra: '.board', hr: '.ops', admin: '.ops',
      })) {
        const tab = role === 'customer' ? page : await context.newPage()
        tabs.set(role, tab)
        await tab.goto('/' + role + '/login')
        if (role === 'customer') await tab.getByRole('button', { name: 'Bantuan masuk' }).click()
        if (role === 'mitra') await tab.getByText('Hubungi Customer Support', {exact:true}).click()
        await tab.getByRole('button', { name: 'Gunakan akun demo' }).click()
        await tab.locator('.login-form .primary').click()
        await tab.waitForURL('**/' + role)
        await tab.locator(selector).waitFor()
        await tab.goto(role === 'customer' ? '/admin/login' : '/customer/login')
        await tab.waitForURL('**/' + role)
        await tab.locator(selector).waitFor()
        assert.equal(await tab.locator('html').getAttribute('data-role'), role)
        const file = 'T5-3-' + role + '.png'
        await tab.locator(selector + ' > header').first().screenshot({
          path: join(dir, file), mask: [tab.locator('.ops-account, .avatar, .customer-profile')],
        })
        result.screenshots.push(file)
        result.sessions.push({ role, redirectedTo: new URL(tab.url()).pathname, selector })
      }
      await page.locator('.customer-profile-trigger').click()
      await page.locator('.customer-logout').click()
      await page.waitForURL('**/customer/login')
      await page.goto('/customer')
      await page.waitForURL('**/customer/login')
      await page.locator('#phone').waitFor()
      await capture('keluar')
      for (const [role, tab] of tabs) {
        if (role === 'customer') continue
        await tab.reload()
        await tab.locator('header').first().waitFor()
        assert.equal(new URL(tab.url()).pathname, '/' + role)
      }
    })
  }
} finally {
  await browser?.close()
  await server.close()
}
