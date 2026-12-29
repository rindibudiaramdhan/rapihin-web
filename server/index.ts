import { Hono } from 'hono'
import { auth } from './auth/routes'
import { checkLocalDatabase, type LocalBindings } from './db/local'

const app = new Hono<{ Bindings: LocalBindings }>()

app.use('*', async (c, next) => {
  c.header('Cache-Control', 'no-store')
  await next()
})
app.route('/api/auth', auth)
app.get('/api/health', c => c.json({ status: 'ok' }))
app.get('/api/ready', async c => {
  if (c.env.APP_ENV !== 'local') return c.notFound()
  const ready = await checkLocalDatabase(c.env).catch(() => false)
  return ready ? c.json({ status: 'ready' }) : c.json({ status: 'unavailable' }, 503)
})
app.notFound(c => c.json({ error: 'not_found' }, 404))
app.onError((_error, c) => c.json({ error: 'internal_error' }, 500))

export default app
