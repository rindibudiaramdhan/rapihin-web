import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { startApi, localBindings } from '../../scripts/dev-api.mjs'

async function check(base, path, status, body) {
  const res = await fetch(new URL(path, base))
  const json = await res.json()
  assert.equal(res.status, status)
  assert.match(res.headers.get('content-type'), /application\/json/)
  assert.equal(res.headers.get('cache-control'), 'no-store')
  assert.deepEqual(json, body)
}

test('Vite → Hono → Drizzle → rapihin_dev', async t => {
  const worker = await startApi({ watch: false, port: 0 })
  t.after(() => worker.stop())
  const vite = await createServer({ server: { host: '127.0.0.1', port: 0,
    proxy: { '^/api(?:/|\\?|$)': 'http://127.0.0.1:' + worker.port } }, logLevel: 'silent' })
  t.after(() => vite.close())
  await vite.listen()
  const base = vite.resolvedUrls.local[0]
  const page = await fetch(new URL('/hr/login', base))
  assert.equal(page.status, 200)
  assert.match(await page.text(), /id="app"/)
  await check(base, '/api/health', 200, { status: 'ok' })
  await check(base, '/api/ready', 200, { status: 'ready' })
  await check(base, '/api/rute-tidak-ada', 404, { error: 'not_found' })
})

test('Wrong local password returns 503 without details and keeps health live', async t => {
  const bindings = { APP_ENV: 'local', LOCAL_DB_PASSWORD: '0'.repeat(64) }
  const worker = await startApi({ port: 0, watch: false, bindings })
  t.after(() => worker.stop())
  const base = 'http://127.0.0.1:' + worker.port
  await check(base, '/api/ready', 503, { status: 'unavailable' })
  await check(base, '/api/health', 200, { status: 'ok' })
})

test('Local readiness route is absent outside development', async t => {
  const bindings = { ...localBindings(), APP_ENV: 'unexpected' }
  const worker = await startApi({ port: 0, watch: false, bindings })
  t.after(() => worker.stop())
  await check('http://127.0.0.1:' + worker.port, '/api/ready', 404, { error: 'not_found' })
})
