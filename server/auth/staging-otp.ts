import { randomUUID, timingSafeEqual } from 'node:crypto'
import { localCode } from './local-code.mjs'
import { sendOtp } from './notifications'
import { digest, transaction, type StagingEnv } from './staging-customer'

// The address comes exclusively from the validated Access assertion.
const destination = (identity: string) => digest('staging-otp:' + identity)

export async function issueEmail(env: StagingEnv, identity: string) {
  const key = env.NOTIFICATION_TOKEN
  if (!env.NOTIFICATIONS || !key || key.length < 32) return 'unavailable'
  const hash = destination(identity)
  const reference = 'customer:smtp:' + randomUUID()
  const id = await transaction(env, async db => {
    await db.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [hash])
    const recent = await db.query(`SELECT id FROM app.auth_challenges WHERE destination_hash=$1
      AND created_at > now()-interval '10 minutes' LIMIT 3`, [hash])
    if (recent.rows.length >= 3) return null
    const result = await db.query<{ id: string }>(`INSERT INTO app.auth_challenges
      (purpose,channel,destination_hash,provider_ref,max_attempts,expires_at)
      VALUES ('login','email',$1,$2,5,now()+interval '5 minutes') RETURNING id`, [hash, reference])
    return result.rows[0].id
  })
  if (!id) return 'rate_limited'
  if (!await sendOtp(env, identity, localCode(key, reference), 'email')) {
    await transaction(env, db => db.query(
      'UPDATE app.auth_challenges SET consumed_at=clock_timestamp() WHERE id=$1 AND consumed_at IS NULL', [id]))
    return 'unavailable'
  }
  return { challengeId: id, delivery: 'email', expiresIn: 300 }
}

export async function consumeEmail(env: StagingEnv, identity: string, id: string, code: string) {
  const key = env.NOTIFICATION_TOKEN
  if (!key || key.length < 32) return false
  return transaction(env, async db => {
    const { rows: [row] } = await db.query(`SELECT provider_ref FROM app.auth_challenges
      WHERE id=$1 AND destination_hash=$2 AND purpose='login' AND channel='email'
      AND consumed_at IS NULL AND attempts < max_attempts AND expires_at > clock_timestamp()
      FOR UPDATE`, [id, destination(identity)])
    if (!row) return false
    const valid = timingSafeEqual(Buffer.from(code), Buffer.from(localCode(key, row.provider_ref)))
    await db.query(valid
      ? 'UPDATE app.auth_challenges SET consumed_at=clock_timestamp() WHERE id=$1'
      : 'UPDATE app.auth_challenges SET attempts=attempts+1 WHERE id=$1', [id])
    return valid
  })
}
