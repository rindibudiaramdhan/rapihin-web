import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose'
import { lifetime, openSession, useSession, type StagingEnv } from './staging-customer'
import target from '../staging-target.json'
import { consumeEmail, issueEmail } from './staging-otp'

const origin = 'https://' + target.hostname
const issuer = 'https://' + target.accessDomain
const keys = createRemoteJWKSet(new URL(issuer + '/cdn-cgi/access/certs'))
const cookie = '__Host-rapihin_staging'
const options = { path: '/', secure: true, httpOnly: true, sameSite: 'Strict' } as const

export function customerRoutes(resolveKey: JWTVerifyGetKey = keys) {
  const api = new Hono<{ Bindings: StagingEnv }>()
  api.use('*', bodyLimit({ maxSize: 1024, onError: c => c.json({ error: 'too_large' }, 413) }))
  api.on(['POST', 'GET'], ['/', '/session', '/me', '/profile', '/logout'], async c => {
    c.header('Cache-Control', 'no-store')
    const action = c.req.path.split('/').pop()
    if (!action || (c.req.method === 'GET' ? action !== 'me' : !['session','profile','logout'].includes(action))) {
      return c.json({ error: 'not_found' }, 404)
    }
    if (c.env.APP_ENV !== 'staging' || new URL(c.req.url).origin !== origin ||
        (c.req.method === 'POST' && (c.req.header('Origin') !== origin ||
          c.req.header('X-Rapihin-Request') !== '1' ||
          c.req.header('Content-Type')?.split(';')[0] !== 'application/json'))) {
      return c.json({ error: 'forbidden' }, 403)
    }
    const jwt = c.req.header('Cf-Access-Jwt-Assertion')
    if (!jwt) return c.json({ error: 'unauthorized' }, 401)
    let identity: string
    try {
      const { payload } = await jwtVerify(jwt, resolveKey, {
        issuer, audience: target.customerAudience, algorithms: ['RS256'], requiredClaims: ['exp', 'iat','sub'],
      })
      if (payload.type !== 'app' || typeof payload.email !== 'string' || !payload.email.includes('@')) {
        return c.json({ error: 'forbidden' }, 403)
      }
      identity = payload.email.trim().toLowerCase()
    } catch {
      return c.json({ error: 'unauthorized' }, 401)
    }

    const body = action === 'me' ? {} : await c.req.json().catch(() => null)
    if (!body || typeof body !== 'object' || Array.isArray(body) ||
        Object.keys(body).some(k => action === 'session' ? !['challengeId','code'].includes(k)
          : action !== 'profile' || k !== 'name')) {
      return c.json({ error: 'invalid_input' }, 400)
    }
    if (action === 'session') {
      if (!Object.keys(body).length) {
        const issued = await issueEmail(c.env, identity)
        if (typeof issued === 'string') return c.json({ error: issued }, issued === 'rate_limited' ? 429 : 503)
        return c.json(issued, 202)
      }
      if (!('challengeId' in body) || !('code' in body) || typeof body.challengeId !== 'string' || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(body.challengeId)
          || typeof body.code !== 'string' || !/^\d{6}$/.test(body.code)) return c.json({ error: 'invalid_input' }, 400)
      if (!await consumeEmail(c.env, identity, body.challengeId, body.code)) return c.json({ error: 'invalid_otp' }, 401)
      const result = await openSession(c.env, identity)
      if (result.error) return c.json({ error: result.error }, result.error === 'rate_limited' ? 429 : 403)
      setCookie(c, cookie, result.token, { ...options, maxAge: lifetime })
      return c.json({ name: result.name })
    }
    const token = getCookie(c, cookie)
    if (!token || !/^[a-f0-9]{64}$/.test(token)) return c.json({ error: 'unauthorized' }, 401)
    const name = 'name' in body && typeof body.name === 'string' ? body.name.trim() : ''
    if (action === 'profile' && (!name || name.length > 60 || /[\p{Cc}\p{Cf}]/u.test(name))) {
      return c.json({ error: 'invalid_input' }, 400)
    }
    const user = await useSession(c.env, identity, token,
      action === 'profile' ? 'save' : action === 'logout' ? 'logout' : 'me', name)
    if (action === 'logout' || !user) deleteCookie(c, cookie, options)
    if (!user) return c.json({ error: 'unauthorized' }, 401)
    return action === 'logout' ? c.body(null, 204) : c.json(user)
  })
  api.onError((_error, c) => c.json({ error: 'unavailable' }, 503))
  return api
}
