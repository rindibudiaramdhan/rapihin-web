// Smoke test against the running local Vite and Worker processes.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright-core'

const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const executablePath = process.env.CHROMIUM_PATH ||
  (existsSync(chromium.executablePath()) ? chromium.executablePath() : edge)
const browser = await chromium.launch({ executablePath })
try {
  const page = await browser.newPage()
  const origin = 'http://127.0.0.1:5173'
  await page.route('**/*', route => new URL(route.request().url()).origin === origin
    ? route.continue() : route.abort())
  await page.goto(origin + '/hr/login')
  await page.locator('#app[data-v-app]').waitFor()
  const results = await page.evaluate(async () => {
    const { getApiHealth } = await import('/src/api/health.js')
    return [await getApiHealth(), await (await fetch('/api/ready')).json()]
  })
  assert.deepEqual(results, [{ status: 'ok' }, { status: 'ready' }])
  console.log(browser.version(), 'Vue mounted, health=ok, ready=ready')
} finally {
  await browser.close()
}
