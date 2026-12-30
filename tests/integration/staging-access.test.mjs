import assert from 'node:assert/strict'
import test from 'node:test'
import target from '../../server/staging-target.json' with { type: 'json' }

// Explicit remote smoke test. Never follow a redirect or log its query parameters.
assert.equal(target.hostname, 'rapihin-web-staging.budiaramdhanrindi.workers.dev')
assert.equal(target.accessDomain, 'summer-breeze-1797.cloudflareaccess.com')
for (const path of ['/', '/status', '/api/health', '/api/ready', '/customer/', '/customer/api/me']) {
  test('anonymous Access challenge ' + path, async () => {
    const response = await fetch('https://' + target.hostname + path, {
      redirect: 'manual', credentials: 'omit', signal: AbortSignal.timeout(12000),
    })
    await response.body?.cancel()
    assert.equal(response.status, 302)
    const location = new URL(response.headers.get('location'))
    assert.equal(location.origin, 'https://' + target.accessDomain)
    assert.equal(location.pathname, '/cdn-cgi/access/login/' + target.hostname)
  })
}
