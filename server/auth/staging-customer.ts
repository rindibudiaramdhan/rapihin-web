import { createHash, randomBytes, randomUUID } from 'node:crypto'
import type { Client } from 'pg'
import type { NotificationBindings } from './notifications'
import { withStagingDatabase } from '../db/staging.mjs'

export type StagingEnv = NotificationBindings & { APP_ENV: string, HYPERDRIVE?: { connectionString: string } }
export const digest = (value: string) => createHash('sha256').update(value).digest('hex')
export const lifetime = 30 * 60

export async function transaction<T>(env: StagingEnv, action: (db: Client) => Promise<T>): Promise<T> {
  return withStagingDatabase(env, async (db: Client) => {
    await db.query('BEGIN')
    try {
      const result = await action(db)
      await db.query('COMMIT')
      return result
    } catch (error) {
      await db.query('ROLLBACK')
      throw error
    }
  })
}

// A stable synthetic address keeps real operator details out of app tables and logs.
const address = (identity: string) => digest('staging-customer:' + identity) + '@example.invalid'
const tokenHash = (identity: string, token: string) => digest(identity + ':' + token)
const customerOnly = `u.status='active' AND u.email_verified_at IS NOT NULL
  AND (SELECT array_agg(r.code) FROM app.user_roles ur JOIN app.roles r ON r.id=ur.role_id
       WHERE ur.user_id=u.id) = ARRAY['customer']::text[]`

async function audit(db: Client, id: string, action: string) {
  await db.query(`INSERT INTO app.audit_logs(actor_id,action,object_type,object_id,request_id,outcome)
    VALUES ($1,$2,'customer',$1,$3,'success')`, [id, action, randomUUID()])
}

export function openSession(env: StagingEnv, identity: string) {
  return transaction(env, async db => {
    const email = address(identity)
    await db.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [email])
    const created = await db.query(`INSERT INTO app.users(email_normalized,display_name)
      VALUES ($1,'Pelanggan Uji') ON CONFLICT (email_normalized) DO NOTHING RETURNING id`, [email])
    if (created.rowCount) {
      const id = created.rows[0].id
      await db.query("UPDATE app.users SET email_verified_at=now(), status='active' WHERE id=$1", [id])
      await db.query(`INSERT INTO app.user_roles(user_id,role_id)
        VALUES ($1,(SELECT id FROM app.roles WHERE code='customer'))`, [id])
      await db.query("INSERT INTO app.customer_profiles(user_id,preferred_name) VALUES ($1,'Pelanggan Uji')", [id])
      await audit(db, id, 'register')
    }
    const { rows: [user] } = await db.query(`SELECT u.id, p.preferred_name AS name
      FROM app.users u JOIN app.customer_profiles p ON p.user_id=u.id
      WHERE u.email_normalized=$1 AND ${customerOnly} FOR UPDATE OF u`, [email])
    if (!user) return { error: 'forbidden' } as const
    const recent = await db.query(`SELECT id FROM app.sessions WHERE user_id=$1
      AND created_at>now()-interval '10 minutes' LIMIT 3`, [user.id])
    if (recent.rows.length >= 3) return { error: 'rate_limited' } as const
    const token = randomBytes(32).toString('hex')
    await db.query(`INSERT INTO app.sessions(user_id,token_hash,expires_at)
      VALUES ($1,$2,now()+$3*interval '1 second')`, [user.id, tokenHash(identity, token), lifetime])
    await audit(db, user.id, 'login')
    return { token, name: user.name as string }
  })
}

export function useSession(env: StagingEnv, identity: string, token: string,
  action: 'me' | 'save' | 'logout', name = '') {
  return transaction(env, async db => {
    const { rows: [user] } = await db.query(`SELECT u.id, s.id AS session, p.preferred_name AS name
      FROM app.sessions s JOIN app.users u ON u.id=s.user_id JOIN app.customer_profiles p ON p.user_id=u.id
      WHERE s.token_hash=$1 AND s.revoked_at IS NULL AND s.expires_at>clock_timestamp()
      AND u.email_normalized=$2 AND ${customerOnly} FOR UPDATE OF s, u`, [tokenHash(identity, token), address(identity)])
    if (!user) return null
    if (action === 'logout') {
      await db.query('UPDATE app.sessions SET revoked_at=now() WHERE id=$1', [user.session])
      await audit(db, user.id, 'logout')
    } else if (action === 'save') {
      await db.query('UPDATE app.customer_profiles SET preferred_name=$1 WHERE user_id=$2', [name, user.id])
      await audit(db, user.id, 'profile.update')
    }
    return { name: action === 'save' ? name : user.name as string }
  })
}
