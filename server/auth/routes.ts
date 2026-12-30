import { testDelivery } from './notifications'
import { Hono, type MiddlewareHandler } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import type { LocalBindings } from '../db/local'
import { text } from './profile-utils'
import { profileRoutes } from './profiles'
import { orderRoutes, tariffRoutes } from './orders'
import { dispatchRoutes } from './dispatch'
import { walletRoutes } from './wallet'
import { qualityRoutes } from './quality'
import { chatRoutes } from './chat'
import { quoteRoutes } from './quotes'
import { paymentRoutes } from './payments'
import { account, issue, logout, roles, sessionSeconds, transaction, verify, type Account, type Contact, type Role } from './service'
import { credentials, passwordLogin } from './admin-password'

export type AuthEnv = { Bindings: LocalBindings, Variables: { account: Account } }
const cookie = 'rapihin_session'
const cookieOptions = { path: '/api', httpOnly: true, sameSite: 'Strict' } as const
const isRole = (input: unknown): input is Role => roles.some(role => role === input)
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/

function contactOf(input: unknown): Contact | null {
  if (typeof input !== 'string' || input.length > 254) return null
  const value = input.trim().toLowerCase()
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) return { channel: 'email', value }
  const phone = value.replace(/[\s()-]/g, '').replace(/^(?:0|62)/, '+62')
  return /^\+628\d{7,12}$/.test(phone) ? { channel: 'phone', value: phone } : null
}

export function requireRoles(...allowed: Role[]): MiddlewareHandler<AuthEnv> {
  return async (c, next) => {
    const token = getCookie(c, cookie)
    const user = token && /^[a-f0-9]{64}$/.test(token) && await account(c.env, token)
    if (!user) return c.json({ error: 'unauthorized' }, 401)
    if (!user.roles.some(role => allowed.includes(role))) return c.json({ error: 'forbidden' }, 403)
    c.set('account', user)
    await next()
  }
}

export const auth = new Hono<AuthEnv>()
auth.use('*', async (c, next) => {
  if (!['local', 'test'].includes(c.env.APP_ENV) || !/^[a-f0-9]{64}$/.test(c.env.LOCAL_OTP_KEY ?? '')) {
    return c.notFound()
  }
  if (c.req.method === 'POST') {
    const origin = c.req.header('Origin') ?? ''
    const testOrigin = c.env.APP_ENV === 'test' && c.env.LOCAL_TEST_ORIGIN
    const allowed = testOrigin
      ? origin === testOrigin && /^http:\/\/127\.0\.0\.1:\d{1,5}$/.test(origin)
      : /^http:\/\/(localhost|127\.0\.0\.1):(5173|8787)$/.test(origin)
    if (!allowed ||
        c.req.header('X-Rapihin-Request') !== '1') return c.json({ error: 'forbidden' }, 403)
    if (c.req.header('Content-Type')?.split(';')[0].trim() !== 'application/json') {
      return c.json({ error: 'json_required' }, 415)
    }
  }
  await next()
})
auth.use('*', (c,next) => bodyLimit({
  maxSize:c.req.path === '/api/auth/quality/report' ? 1052672 : 4096,
  onError:c => c.json({ error:'too_large' },413),
})(c,next))

for (const path of ['register', 'login', 'admin/login'] as const) {
  auth.post('/' + path, async c => {
    const body = await c.req.json<Record<string, unknown>>().catch(() => null)
    const contact = contactOf(body?.identifier)
    if (contact?.channel === 'email' && !testDelivery(c.env)) return c.json({ error: 'invalid_input' }, 400)
    const purpose = path === 'register' ? 'register' : 'login'
    if (path === 'admin/login' && body?.role !== undefined && body.role !== 'admin') {
      return c.json({ error: 'invalid_input' }, 400)
    }
    const role = path === 'admin/login' ? 'admin' : body?.role
    if (!contact || !isRole(role)) return c.json({ error: 'invalid_input' }, 400)
    if (purpose === 'register' && role !== 'customer' && role !== 'mitra') {
      return c.json({ error: 'forbidden' }, 403)
    }
    const issued = await issue(c.env, c.env.LOCAL_OTP_KEY!, contact, role, purpose)
    if (!issued) return c.json({ error: 'rate_limited' }, 429)
    if (issued === 'unavailable') return c.json({ error: 'otp_unavailable' }, 503)
    return c.json(issued, 202)
  })
}

auth.post('/admin/login/password', async c => {
  const input = credentials(await c.req.json().catch(() => null))
  if (!input) return c.json({ error: 'invalid_input' }, 400)
  const result = await transaction(c.env, db => passwordLogin(db, input, sessionSeconds))
  if (result.error) return c.json({ error: result.error }, result.error === 'rate_limited' ? 429 : 401)
  setCookie(c, cookie, result.token, { ...cookieOptions, maxAge: sessionSeconds, secure: c.req.url.startsWith('https:') })
  return c.json({ authenticated: true })
})

auth.post('/verify-otp', async c => {
  const body = await c.req.json<Record<string, unknown>>().catch(() => null)
  const contact = contactOf(body?.identifier)
  if (contact?.channel === 'email' && !testDelivery(c.env)) return c.json({ error: 'invalid_input' }, 400)
  const name = typeof body?.displayName === 'string' ? body.displayName.trim() : ''
  if (!body || !contact || typeof body.challengeId !== 'string' || !uuid.test(body.challengeId) ||
      typeof body.code !== 'string' || !/^\d{6}$/.test(body.code) || name.length > 100) {
    return c.json({ error: 'invalid_input' }, 400)
  }
  const street = text(body.street, 300)
  const password = typeof body.password === 'string' ? body.password : ''
  const withAddress = body.street !== undefined || body.password !== undefined
  if (withAddress && (contact.channel !== 'phone' || !name || !street || password.length < 6 ||
      password.length > 128 || body.consent !== true)) {
    return c.json({ error: 'invalid_input' }, 400)
  }
  const token = await verify(c.env, c.env.LOCAL_OTP_KEY!, contact, body.challengeId, body.code, name || 'Pengguna',
    withAddress ? { street, password } : undefined)
  if (!token) return c.json({ error: 'verification_failed' }, 401)
  if (typeof token !== 'string') return c.json(token, 409)
  setCookie(c, cookie, token, { ...cookieOptions, maxAge: sessionSeconds, secure: c.req.url.startsWith('https:') })
  return c.json({ authenticated: true })
})

auth.route('/profiles', profileRoutes(requireRoles))
auth.route('/orders', orderRoutes(requireRoles))
const tariffs = tariffRoutes(requireRoles)
auth.route('/admin/tariffs', tariffs)
auth.route('/tariffs', tariffs)
auth.route('/dispatch', dispatchRoutes(requireRoles))
auth.route('/wallet', walletRoutes(requireRoles))
auth.route('/quality', qualityRoutes(requireRoles))
auth.route('/chat', chatRoutes(requireRoles))
auth.route('/quotes', quoteRoutes(requireRoles))
auth.route('/payments', paymentRoutes(requireRoles))
auth.get('/me', requireRoles(...roles), c => c.json(c.get('account')))
auth.post('/logout', async c => {
  const token = getCookie(c, cookie)
  if (token) await logout(c.env, token)
  deleteCookie(c, cookie, cookieOptions)
  return c.body(null, 204)
})
