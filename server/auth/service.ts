import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import type { Client } from 'pg'
import { scryptAsync } from '@noble/hashes/scrypt.js'
import { withDatabase, type LocalBindings } from '../db/local'
import { localCode } from './local-code.mjs'
import { sendOtp, testDelivery } from './notifications'

export const roles = ['customer', 'mitra', 'hr', 'admin'] as const
export type Role = typeof roles[number]
export type Contact = { channel: 'email' | 'phone', value: string }
export type Account = { id: string, displayName: string, roles: Role[] }
export const sessionSeconds = 8 * 3600
const tokenHash = (token: string) => createHash('sha256').update(token).digest('hex')
const destination = (key: string, contact: Contact) =>
  createHmac('sha256', key).update('contact:' + contact.value).digest('hex')

export async function transaction<T>(env: LocalBindings, work: (db: Client) => Promise<T>) {
  return withDatabase(env, async db => {
    await db.query('BEGIN')
    try {
      const result = await work(db)
      await db.query('COMMIT')
      return result
    } catch (error) {
      await db.query('ROLLBACK')
      throw error
    }
  })
}

function audit(db: Client, action: string, target: string, actor: string | null, denied = false) {
  return db.query(`INSERT INTO app.audit_logs(actor_id,action,object_type,object_id,request_id,outcome)
    VALUES ($1,$2,$3,$4,$5,$6)`, [actor, action, action === 'logout' ? 'session' : 'challenge',
    target, randomUUID(), denied ? 'denied' : 'success'])
}

export async function issue(env: LocalBindings, key: string, contact: Contact, role: Role, purpose: 'register' | 'login') {
  const simulated = testDelivery(env)
  if (!simulated && (!env.NOTIFICATIONS || !env.NOTIFICATION_TOKEN)) return 'unavailable'
  const provider = contact.channel === 'email' ? 'smtp' : 'saga'
  const reference = role + (simulated ? ':' : ':' + provider + ':') + randomUUID()
  const id = await transaction(env, async db => {
    const hash = destination(key, contact)
    // Serialize issuance for a destination across both endpoints and all roles.
    await db.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [hash])
    const recent = await db.query(`SELECT id FROM app.auth_challenges
      WHERE destination_hash=$1 AND created_at > now()-interval '10 minutes' LIMIT 3`, [hash])
    if (recent.rows.length >= 3) return null
    const result = await db.query<{ id: string }>(`
      INSERT INTO app.auth_challenges(purpose,channel,destination_hash,provider_ref,max_attempts,expires_at)
      VALUES ($1,$2,$3,$4,5,now()+interval '5 minutes') RETURNING id`,
    [purpose, contact.channel, hash, reference])
    return result.rows[0].id
  })
  if (!id) return null
  if (simulated) return { challengeId: id, expiresIn: 300 }

  // Commit the rate limit before contacting the notification service. The private reference is not the public challenge ID.
  if (!await sendOtp(env, contact.value, localCode(key, reference), contact.channel)) {
    await withDatabase(env, db => db.query(
      'UPDATE app.auth_challenges SET consumed_at=clock_timestamp() WHERE id=$1 AND consumed_at IS NULL', [id]))
    return 'unavailable'
  }
  return { challengeId: id, expiresIn: 300, delivery: contact.channel === 'email' ? 'email' : 'whatsapp' }
}

async function hashPassword(password: string) {
  const salt = randomBytes(16)
  const hash = await scryptAsync(password, salt, { N: 32768, r: 8, p: 3, dkLen: 32 })
  return ['scrypt', 32768, 8, 3, salt.toString('base64'), Buffer.from(hash).toString('base64')].join('$')
}

async function register(db: Client, contact: Contact, role: Role, name: string, password?: string) {
  if (role !== 'customer' && role !== 'mitra') return null
  const phone = contact.channel === 'phone'
  const created = await db.query<{ id: string }>(`
    INSERT INTO app.users(phone_e164,email_normalized,display_name,password_hash)
    VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING id`,
  [phone ? contact.value : null, phone ? null : contact.value, name, password ? await hashPassword(password) : null])
  const id = created.rows[0]?.id
  if (!id) return null
  await db.query(`UPDATE app.users SET status='active',
    phone_verified_at=CASE WHEN phone_e164 IS NOT NULL THEN now() END,
    email_verified_at=CASE WHEN email_normalized IS NOT NULL THEN now() END WHERE id=$1`, [id])
  await db.query(`INSERT INTO app.user_roles(user_id,role_id)
    VALUES ($1,(SELECT id FROM app.roles WHERE code=$2))`, [id, role])
  return id
}

async function login(db: Client, contact: Contact, role: Role) {
  const result = await db.query<{ id: string }>(`SELECT u.id FROM app.users u
    JOIN app.user_roles ur ON ur.user_id=u.id JOIN app.roles r ON r.id=ur.role_id
    WHERE u.status='active' AND r.code=$1 AND
      ((u.phone_e164=$2 AND u.phone_verified_at IS NOT NULL) OR
       (u.email_normalized=$2 AND u.email_verified_at IS NOT NULL))`, [role, contact.value])
  return result.rows[0]?.id
}

export function verify(env: LocalBindings, key: string, contact: Contact, id: string, code: string, name: string,
  address?: { street: string, password: string }) {
  return transaction(env, async db => {
    const result = await db.query<{ purpose: 'register' | 'login', role: Role, destination_hash: string, provider_ref: string }>(
      `SELECT purpose, split_part(provider_ref, ':', 1) AS role, destination_hash, provider_ref
       FROM app.auth_challenges WHERE id=$1 AND purpose IN ('login','register')
       AND consumed_at IS NULL AND attempts < max_attempts AND expires_at > clock_timestamp()
       FOR UPDATE`, [id])
    const row = result.rows[0]
    if (!row) return null
    const simulated = testDelivery(env)
    const provider = contact.channel === 'email' ? 'smtp' : 'saga'
    const prefix = row.role + (simulated ? ':' : ':' + provider + ':')
    if (!row.provider_ref.startsWith(prefix) || row.provider_ref.length !== prefix.length + 36 ||
        row.destination_hash !== destination(key, contact) ||
        !timingSafeEqual(Buffer.from(code), Buffer.from(localCode(key, simulated ? id : row.provider_ref)))) {
      // Return normally so the failed attempt is committed.
      await db.query('UPDATE app.auth_challenges SET attempts=attempts+1 WHERE id=$1', [id])
      await audit(db, 'verify', id, null, true)
      return null
    }
    if (address && (row.purpose !== 'register' || row.role !== 'customer' || contact.channel !== 'phone')) return null
    await db.query('UPDATE app.auth_challenges SET consumed_at=clock_timestamp() WHERE id=$1', [id])
    const userId = row.purpose === 'register'
      ? await register(db, contact, row.role, name, address?.password)
      : await login(db, contact, row.role)
    if (!userId) {
      await audit(db, row.purpose, id, null, true)
      // Only disclose a matching active account after this registration OTP was verified.
      if (row.purpose === 'register' && row.role === 'customer' && contact.channel === 'phone'
          && await login(db, contact, row.role)) {
        return { error: 'customer_exists' } as const
      }
      return null
    }
    if (address) {
      // Only match a unique, complete district segment. Never infer coverage from a street name.
      const parts = address.street.split(',').map(part => part.trim().toLowerCase())
      await db.query(`INSERT INTO app.addresses(customer_id,area_id,label,recipient,phone,street,is_main)
        VALUES ($1, COALESCE(
          (SELECT (array_agg(id))[1] FROM app.service_areas WHERE active AND lower(name)=ANY($2::text[]) HAVING count(*)=1),
          (SELECT id FROM app.service_areas WHERE code='UNASSIGNED' AND NOT active)
        ),'Rumah',$3,$4,$5,true)`, [userId, parts, name, contact.value, address.street])
    }
    const token = randomBytes(32).toString('hex')
    await db.query(`INSERT INTO app.sessions(user_id,token_hash,expires_at)
      VALUES ($1,$2,now()+$3*interval '1 second')`, [userId, tokenHash(token), sessionSeconds])
    await audit(db, row.purpose, id, userId)
    return token
  })
}

export function account(env: LocalBindings, token: string) {
  return withDatabase(env, async db => {
    const result = await db.query<Account>(`
      SELECT u.id, u.display_name AS "displayName", array_agg(r.code ORDER BY r.code) AS roles
      FROM app.sessions s JOIN app.users u ON u.id=s.user_id
      JOIN app.user_roles ur ON ur.user_id=u.id JOIN app.roles r ON r.id=ur.role_id
      WHERE s.token_hash=$1 AND s.revoked_at IS NULL AND s.expires_at>now() AND u.status='active'
      GROUP BY u.id`, [tokenHash(token)])
    return result.rows[0]
  })
}

export function logout(env: LocalBindings, token: string) {
  return transaction(env, async db => {
    const result = await db.query<{ id: string, user_id: string }>(`UPDATE app.sessions
      SET revoked_at=now() WHERE token_hash=$1 AND revoked_at IS NULL RETURNING id,user_id`, [tokenHash(token)])
    const session = result.rows[0]
    if (session) await audit(db, 'logout', session.id, session.user_id)
  })
}
