import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { finishIroning } from './finish-ironing.mjs'
import { appendFileSync, mkdirSync } from 'node:fs'

const dir = process.env.QA_DIR || 'test-results/daily-' + Date.now()
mkdirSync(dir, { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 5198 } })
await server.listen()
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
function log(text) {
  console.log(text)
  appendFileSync(dir + '/results.txt', text + '\n')
}
log(new Date().toISOString() + ' Chromium ' + browser.version())
async function login(p, role) {
  await p.goto('/' + role + '/login')
  if (role === 'customer') await p.getByRole('button', { name: 'Bantuan masuk' }).click()
  else await p.getByText('Hubungi Customer Support', { exact: true }).click()
  await p.getByText('Gunakan akun demo', { exact: true }).click()
  await p.click('.login-form .primary')
  await p.waitForSelector(role === 'mitra' ? '.daily' : '#pesanan-aktif')
  await p.evaluate(() => document.fonts.ready)
}
async function check(id, run) {
  if (process.argv.length > 2 && !process.argv.includes(id)) return
  const ctx = await browser.newContext({ baseURL: server.resolvedUrls.local[0], viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
  ctx.setDefaultTimeout(6500)
  const outside = []
  ctx.on('request', r => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).hostname !== '127.0.0.1') outside.push(r.resourceType())
  })
  await ctx.clock.install({ time: new Date('2026-12-29T' + (id === 'U07' ? '23:59:15' : '10:00:00') + '+07:00') })
  const p = await ctx.newPage()
  const snap = (name, target = p.locator('.summary')) => target.screenshot({
    path: dir + '/' + id + '-' + name + '.png', animations: 'disabled', ...(target === p ? { fullPage: true } : {}),
  })
  async function values(n, kg) {
    await p.locator('.daily strong').filter({ hasText: n + ' pesanan' }).waitFor()
    assert.deepEqual(await p.locator('.daily strong').allTextContents(), [n + ' pesanan', kg + ' kg'])
    assert.equal(await p.innerText('.bars div:last-child strong'), String(kg))
  }
  try {
    await login(p, 'mitra')
    await values(3, 4)
    const result = await run({ p, snap, ctx, values })
    assert.deepEqual(outside, [])
    log(id + ' Lulus · ' + result + ' · 0 eksternal')
  } catch (e) {
    log(id + ' Gagal · ' + e.message.slice(0, 320) + ' ' + e.stack.split('\n').find(l => l.includes('partner-daily.mjs'))?.split('partner-daily.mjs').pop())
    await snap('temuan', p).catch(() => {})
    process.exitCode = 1
  } finally { await ctx.close() }
}

await check('U04', async ({ p, snap }) => {
  const box = selector => p.locator(selector).boundingBox()
  const income = await box('.income')
  const a = await box('.daily section:first-child')
  const b = await box('.daily section:last-child')
  await snap('1280', p)
  assert(Math.abs(income.width - 493) < 2 && a.y === b.y)
  assert.equal(a.y - income.y - income.height, 24)
  assert.equal(b.x - a.x - a.width, 24)
  assert.equal((await box('.working')).y, (await box('.history')).y)
  return 'kolom ' + income.width + ', kartu ' + a.width + ', celah 24, tugas dan riwayat sejajar'
})
await check('U05', async ({ p, snap }) => {
  for (const width of [320, 599, 600, 768, 1023, 1024, 1200]) {
    await p.setViewportSize({ width, height: width === 320 ? 568 : width <= 600 ? 800 : 900 })
    await p.locator('.daily strong').first().evaluate(el => { el.textContent = '123456 pesanan' })
    await snap(width, p)
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
      [...document.querySelectorAll('.daily *')].every(el => !el.clientWidth || el.scrollWidth <= el.clientWidth)))
    const a = await p.locator('.daily section').first().boundingBox()
    const b = await p.locator('.daily section').last().boundingBox()
    assert.equal(a.y === b.y, width >= 600 && width !== 1024)
    await p.focus('#withdraw-link')
    await p.keyboard.press('Tab')
    assert.equal(await p.locator('.daily :focus').count(), 0)
  }
  await p.locator('.bell').press('Enter')
  await p.waitForSelector('dialog[open]')
  await p.keyboard.press('Escape')
  await p.locator('.income button').press('Enter')
  await p.waitForSelector('.payout-page')
  await p.goBack()
  await p.locator('#withdraw-link').press('Enter')
  await p.waitForURL('**/*panel=withdraw')
  await p.goBack()
  await p.waitForSelector('.daily')
  return '7 viewport tanpa luapan, 123456 pesanan, Tab/Enter/Esc, pencairan dan withdraw'
})

async function createOrder(ctx, onError) {
  const c = await ctx.newPage()
  await login(c, 'customer')
  await c.goto('/customer/pesanan/baru' + (onError ? '?gagal=pesanan' : ''))
  for (const name of ['Ambil foto demo', 'Gunakan foto']) await c.getByRole('button', { name, exact: true }).click()
  if (onError) {
    await c.click('.create-order button.main')
    await c.getByText(/Pesanan gagal dibuat/).waitFor()
    await onError(c)
  }
  await c.click('.create-order button.main')
  await c.waitForSelector('#pesanan-aktif')
}
async function finish(p) {
  const card = p.locator('#task-RPH-1043')
  if (!await card.isVisible()) await p.click('.working .more')
  await finishIroning(p, card)
}
async function journey({ p, ctx, values, snap }) {
  const balance = await p.innerText('.income .row:nth-child(2) strong')
  await snap('awal')
  await createOrder(ctx, async c => {
    await values(3, 4)
    await snap('gagal', c.getByText(/Pesanan gagal dibuat/))
  })
  await values(4, 4)
  await snap('masuk')
  await p.getByRole('switch').press('Space')
  await values(4, 4)
  await finish(p)
  await values(4, 6)
  await p.reload()
  await values(4, 6)
  assert.equal(await p.innerText('.income .row:nth-child(2) strong'), balance)
  await snap('akhir')
  return '3/4 → gagal 3/4 → 4/4, jeda tetap, selesai 4/6, reload 4/6 dan saldo tetap'
}
await check('U06', journey)
await check('U07', async ({ p, ctx, snap, values }) => {
  await snap('sebelum')
  await ctx.clock.fastForward(60000)
  await values(0, 0)
  await p.reload()
  await values(0, 0)
  await snap('sesudah')
  await createOrder(ctx)
  await values(1, 0)
  await snap('baru')
  return '23.59 → 00.00 WIB dalam 60 detik, 0/0 sesudah reload, 1/0 setelah dibuat'
})
await check('U08', async ({ p, values, snap }) => {
  await p.evaluate(() => {
    const save = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key === 'rapih.in.customer.orders') throw new Error('Storage blocked')
      return save.call(this, key, value)
    }
  })
  await finish(p)
  await values(3, 6)
  await p.waitForSelector('.partner-notice.warning')
  await snap('sementara', p)
  await p.reload()
  await values(3, 4)
  await snap('reload')
  return 'tulis pesanan diblokir, 6 kg dan peringatan, 4 kg setelah reload'
})
await check('U09', journey)
await browser.close()
await server.close()
