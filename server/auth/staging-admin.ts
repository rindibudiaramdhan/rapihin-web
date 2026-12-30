import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose'
import target from '../staging-target.json'
import { credentials, passwordLogin, sessionDigest } from './admin-password'
import { lifetime, transaction, type StagingEnv } from './staging-customer'

const origin = 'https://' + target.hostname
const issuer = 'https://' + target.accessDomain
const keys = createRemoteJWKSet(new URL(issuer + '/cdn-cgi/access/certs'))
const cookie = '__Host-rapihin_admin'
const options = { path: '/', secure: true, httpOnly: true, sameSite: 'Strict' } as const

export function stagingAdmin(resolveKey: JWTVerifyGetKey = keys) {
  const api = new Hono<{ Bindings: StagingEnv & { ADMIN_ACCESS_AUD?: string }, Variables: { subject: string } }>()
  api.use('*', async (c,next) => {
    const audience = c.env.ADMIN_ACCESS_AUD
    if (c.env.APP_ENV !== 'staging' || new URL(c.req.url).origin !== origin ||
        !audience || audience === target.customerAudience) return c.json({ error:'not_found' },404)
    if (c.req.method === 'POST' && (c.req.header('Origin') !== origin ||
        c.req.header('X-Rapihin-Request') !== '1' ||
        c.req.header('Content-Type')?.split(';')[0] !== 'application/json')) return c.json({ error:'forbidden' },403)
    try {
      const { payload } = await jwtVerify(c.req.header('Cf-Access-Jwt-Assertion') ?? '',resolveKey,{
        issuer,audience,algorithms:['RS256'],requiredClaims:['exp','iat','sub'],
      })
      if (payload.type !== 'app' || !payload.sub) return c.json({ error:'forbidden' },403)
      c.set('subject',payload.sub)
    } catch { return c.json({ error:'unauthorized' },401) }
    await next()
  })
  api.use('*',bodyLimit({maxSize:2048}))
  api.post('/admin/login/password', async c => {
    const input = credentials(await c.req.json().catch(() => null))
    if (!input) return c.json({error:'invalid_input'},400)
    const result = await transaction(c.env,db => passwordLogin(db,input,lifetime,c.get('subject')))
    if (result.error) return c.json({error:result.error},result.error === 'rate_limited' ? 429 : 401)
    setCookie(c,cookie,result.token,{...options,maxAge:lifetime})
    return c.json({authenticated:true})
  })
  api.get('/me', async c => {
    const token = getCookie(c,cookie)
    if (!token) return c.json({ error:'unauthorized' },401)
    const user = await transaction(c.env,async db => (await db.query(`
      SELECT u.id, u.display_name AS "displayName" FROM app.sessions s
      JOIN app.users u ON u.id=s.user_id JOIN app.user_roles ur ON ur.user_id=u.id
      JOIN app.roles r ON r.id=ur.role_id
      WHERE s.token_hash=$1 AND s.revoked_at IS NULL AND s.expires_at>now()
        AND u.status='active' AND r.code='admin'`,[sessionDigest(token,c.get('subject'))])).rows[0])
    return user ? c.json({...user,roles:['admin']}) : c.json({ error:'unauthorized' },401)
  })
  api.post('/logout',async c => {
    const token = getCookie(c,cookie)
    if (token) await transaction(c.env,db => db.query(`UPDATE app.sessions SET revoked_at=now()
      WHERE token_hash=$1 AND revoked_at IS NULL`,[sessionDigest(token,c.get('subject'))]))
    deleteCookie(c,cookie,options)
    return c.body(null,204)
  })
  return api
}
