import type { Context } from 'hono'
import type { Client } from 'pg'
import type { AuthEnv } from './routes'

type Ctx = Context<AuthEnv>
export const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/
export const text = (v: unknown, max: number) =>
  typeof v === 'string' && v.length <= max && !v.includes('\0') ? v.trim() : ''

export async function input(c: Ctx, keys: string[]) {
  const body = await c.req.json<Record<string, unknown>>().catch(() => null)
  if (!body || typeof body !== 'object' || Object.keys(body).some(k => !keys.includes(k))) return {}
  return body
}

export async function record(db: Client, actor: string, action: string, target = actor, type = 'profile') {
  await db.query(`INSERT INTO app.audit_logs(actor_id,action,object_type,object_id,request_id,outcome)
    VALUES ($1,$2,$4,$3,gen_random_uuid(),'success')`, [actor, action, target, type])
}

export function result(c: Ctx, saved: boolean) {
  return saved ? c.body(null, 204) : c.json({ error: 'stale_state' }, 409)
}
