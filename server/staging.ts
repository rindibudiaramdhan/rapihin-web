import { Hono } from 'hono'

import { checkStagingDatabase } from './db/staging.mjs'
import { customerRoutes } from './auth/staging-routes'
import { stagingAdmin } from './auth/staging-admin'
import target from './staging-target.json'

type Bindings = { APP_ENV: string, HYPERDRIVE?: { connectionString: string } }
const app = new Hono<{ Bindings: Bindings }>()
app.use('*', async (c, next) => {
  c.header('Cache-Control', 'no-store')
  if (c.env.APP_ENV !== 'staging' || (c.env.HYPERDRIVE !== undefined &&
      typeof c.env.HYPERDRIVE?.connectionString !== 'string')) {
    return c.json({ status: 'unavailable' }, 503)
  }
  await next()
})
app.route('/customer/api', customerRoutes())
app.route('/api/auth', stagingAdmin())
app.get('/api/health', c => c.json({ status: 'ok' }))
app.get('/api/ready', async c => {
  // The only public route is protected by the operator-only Cloudflare Access policy.
  if (new URL(c.req.url).hostname !== target.hostname || !c.req.header('Cf-Access-Jwt-Assertion')) {
    return c.json({ status: 'unavailable' }, 503)
  }
  return await checkStagingDatabase(c.env)
    ? c.json({ status: 'ready' })
    : c.json({ status: 'unavailable' }, 503)
})
app.onError((_error, c) => c.json({ status: 'unavailable' }, 503))
app.notFound(c => c.json({ error: 'not_found' }, 404))
export default app
