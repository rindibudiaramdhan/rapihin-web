import { Hono } from 'hono'

// No approved database target yet. Never fall back to a local or injected URL.
const app = new Hono<{ Bindings: { APP_ENV: string, HYPERDRIVE?: unknown } }>()
app.use('*', async (c, next) => {
  c.header('Cache-Control', 'no-store')
  if (c.env.APP_ENV !== 'staging' || c.env.HYPERDRIVE !== undefined) {
    return c.json({ status: 'unavailable' }, 503)
  }
  await next()
})
app.get('/api/health', c => c.json({ status: 'ok' }))
app.get('/api/ready', c => c.json({ status: 'unavailable' }, 503))
app.notFound(c => c.json({ error: 'not_found' }, 404))
export default app
