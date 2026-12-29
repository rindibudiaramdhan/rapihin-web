import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { parseEnv } from 'node:util'
import { createServer } from 'vite'

function files(dir) {
  return readdirSync(dir, { recursive: true })
    .map(name => dir + '/' + name).filter(path => statSync(path).isFile())
}

test('Local database credentials stay out of dist and Vite responses', async t => {
  const paths = files('.local-db')
  const values = paths.map(path => readFileSync(path, 'utf8'))
  assert.equal(values.length, existsSync('.local-db/otp.key') ? 7 : 6)
  const backup = '.env.neon-production.backup'
  if (existsSync(backup)) {
    paths.push(backup)
    const env = parseEnv(readFileSync(backup, 'utf8'))
    for (const key of ['DATABASE_URL', 'DATABASE_URL_UNPOOLED']) {
      if (env[key]) values.push(env[key], new URL(env[key]).password)
    }
  }
  const assets = files('dist')
  assert.ok(assets.includes('dist/index.html'))
  for (const path of assets) {
    const data = readFileSync(path)
    assert.equal(values.some(value => value && data.includes(value)), false)
  }
  const vite = await createServer({ logLevel: 'silent', server: { host: '127.0.0.1', port: 5199 } })
  t.after(() => vite.close())
  await vite.listen()
  for (const path of paths) {
    const result = await fetch(new URL(path, vite.resolvedUrls.local[0]))
    await result.body?.cancel()
    assert.equal(result.status, 403)
  }
  t.diagnostic(`assets=${assets.length}, matches=0, blocked=${paths.length}`)
})
