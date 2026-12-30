import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { startApi } from '../../scripts/dev-api.mjs'

// Run against a dedicated local Worker, using only the session created here.
const credentials = JSON.parse(readFileSync(new URL('../../.local-db/admin.local.json', import.meta.url)))
const worker = await startApi({ watch: false })
const origin = 'http://127.0.0.1:' + worker.port
const login = 'admin/login/password'
let cookie

async function request(path, data, appHeader = true) {
  const method = data ? 'POST' : 'GET'
  const response = await fetch(origin + '/api/auth/' + path, {
    method, redirect: 'error', signal: AbortSignal.timeout(15000),
    headers: {
      Origin: origin, 'Content-Type': 'application/json',
      ...(appHeader && { 'X-Rapihin-Request': '1' }),
      ...(cookie && { Cookie: cookie }),
    },
    body: JSON.stringify(data),
  })
  console.log(method, path, response.status)
  return response
}

try {
  console.log(new Date().toISOString(), process.version, origin)
  assert.equal(worker.port, 8787)
  for (const [appHeader, expected] of [[true, 400], [false, 403]]) {
    const invalid = await request(login, { username: 'example' }, appHeader)
    assert.equal(invalid.status, expected)
    assert.ok(!invalid.headers.has('set-cookie'))
  }
  const response = await request(login, credentials)
  assert.equal(response.status, 200)
  const header = response.headers.get('set-cookie')
  assert.ok(header?.startsWith('rapihin_session='))
  cookie = header.split(';')[0]
  for (const flag of ['HttpOnly', 'SameSite=Strict', 'Path=/api']) assert.ok(header.includes(flag))
  assert.ok((await response.json()).authenticated === true)
  console.log('authenticated=true, cookie HttpOnly, SameSite=Strict, Path=/api')
  const me = await request('me')
  assert.equal(me.status, 200)
  assert.ok((await me.json()).roles.includes('admin'))
  console.log('role=admin')
  assert.equal((await request('admin/tariffs')).status, 200)
  assert.equal((await request('logout', {})).status, 204)
  assert.equal((await request('me')).status, 401)
  assert.equal((await request('admin/tariffs')).status, 401)
  cookie = undefined
} finally {
  try {
    if (cookie) await request('logout', {})
  } finally { await worker.stop() }
}
