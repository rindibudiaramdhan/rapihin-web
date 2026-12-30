import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { scryptAsync } from '@noble/hashes/scrypt.js'
import type { Client } from 'pg'

export function credentials(body: unknown) {
  if (!body || typeof body !== 'object' || Object.keys(body).some(k => !['username','password'].includes(k))) return
  const { username, password } = body as Record<string, unknown>
  if (typeof username !== 'string' || !/^[a-z0-9][a-z0-9_.-]{2,63}$/i.test(username.trim()) ||
      typeof password !== 'string' || !password.length || password.length > 128) return
  return { username: username.trim().toLowerCase(), password }
}

export const sessionDigest = (token: string, subject?: string) =>
  createHash('sha256').update(subject ? 'admin:' + subject + ':' + token : token).digest('hex')

// Run inside a transaction so concurrent attempts share a single failure window.
export async function passwordLogin(db: Client, input: { username: string, password: string },
  lifetime: number, subject?: string) {
  const { rows:[user] } = await db.query(`SELECT u.id,u.password_hash,
      CASE WHEN u.admin_window > now()-interval '10 minutes' THEN u.admin_failures ELSE 0 END failures
    FROM app.users u JOIN app.user_roles ur ON ur.user_id=u.id JOIN app.roles r ON r.id=ur.role_id
    WHERE u.admin_username=$1 AND u.status='active' AND r.code='admin' FOR UPDATE OF u`,[input.username])
  if (user?.failures >= 5) return { error:'rate_limited' } as const
  const parts = user?.password_hash?.split('$')
  const valid = parts?.length === 6 && parts.slice(0,4).join('$') === 'scrypt$32768$8$3'
  const salt = valid ? Buffer.from(parts[4],'base64') : randomBytes(16)
  const expected = valid ? Buffer.from(parts[5],'base64') : Buffer.alloc(32)
  const actual = await scryptAsync(input.password,salt,{ N:32768,r:8,p:3,dkLen:32 })
  const match = expected.length === actual.length && timingSafeEqual(actual,expected) && valid
  if (!user) return { error:'invalid_credentials' } as const
  await db.query(`UPDATE app.users SET admin_failures=$2,
    admin_window=CASE WHEN $2=0 THEN NULL WHEN $2=1 THEN now() ELSE admin_window END
    WHERE id=$1`,[user.id,match ? 0 : user.failures+1])
  await db.query(`INSERT INTO app.audit_logs(actor_id,action,object_type,object_id,request_id,outcome)
    VALUES ($1,'admin_password_login','user',$1,gen_random_uuid(),$2)`,[user.id,match ? 'success' : 'denied'])
  if (!match) return { error:'invalid_credentials' } as const
  const token = randomBytes(32).toString('hex')
  await db.query(`INSERT INTO app.sessions(user_id,token_hash,expires_at)
    VALUES ($1,$2,now()+$3*interval '1 second')`,[user.id,sessionDigest(token,subject),lifetime])
  return { token } as const
}
