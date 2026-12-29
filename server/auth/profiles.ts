import { Hono, type Context } from 'hono'
import type { Client } from 'pg'
import type { AuthEnv, requireRoles } from './routes'
import { withDatabase } from '../db/local'
import { transaction } from './service'

type Ctx = Context<AuthEnv>
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/
const text = (v: unknown, max: number) =>
  typeof v === 'string' && v.length <= max && !v.includes('\0') ? v.trim() : ''

async function input(c: Ctx, keys: string[]) {
  const body = await c.req.json<Record<string, unknown>>().catch(() => null)
  if (!body || typeof body !== 'object' || Object.keys(body).some(k => !keys.includes(k))) return {}
  return body
}

async function record(db: Client, actor: string, action: string, target = actor) {
  await db.query(`INSERT INTO app.audit_logs(actor_id,action,object_type,object_id,request_id,outcome)
    VALUES ($1,$2,'profile',$3,gen_random_uuid(),'success')`, [actor, action, target])
}

function result(c: Ctx, saved: boolean) {
  return saved ? c.body(null, 204) : c.json({ error: 'stale_state' }, 409)
}

export function profileRoutes(guard: typeof requireRoles) {
  const routes = new Hono<AuthEnv>()
  routes.get('/customer', guard('customer'), async c => {
    const { rows } = await withDatabase(c.env, db => db.query(
      'SELECT preferred_name AS "preferredName" FROM app.customer_profiles WHERE user_id=$1',
      [c.get('account').id]))
    return c.json(rows[0] ?? null)
  })
  routes.post('/customer', guard('customer'), async c => {
    const name = text((await input(c, ['preferredName'])).preferredName, 60)
    if (!name) return c.json({ error: 'invalid_input' }, 400)
    const { id } = c.get('account')
    await transaction(c.env, async db => {
      await db.query(`INSERT INTO app.customer_profiles(user_id,preferred_name) VALUES ($1,$2)
        ON CONFLICT (user_id) DO UPDATE SET preferred_name=excluded.preferred_name`, [id, name])
      await record(db, id, 'customer_update')
    })
    return c.body(null, 204)
  })

  routes.get('/mitra', guard('mitra'), async c => {
    const { rows } = await withDatabase(c.env, db => db.query(`
      SELECT p.experience,p.vehicle,p.revision,p.status,h.reason,
        CASE WHEN p.status='training' THEN (
          SELECT json_build_object('id',m.id,'content',m.content)
          FROM app.training_materials m WHERE m.required AND NOT EXISTS (
            SELECT 1 FROM app.training_progress t WHERE t.partner_id=p.user_id AND t.material_id=m.id)
          ORDER BY m.code,m.version LIMIT 1
        ) END AS material
      FROM app.partner_profiles p LEFT JOIN app.hr_verifications h
        ON h.partner_id=p.user_id AND h.revision=p.revision WHERE p.user_id=$1`, [c.get('account').id]))
    return c.json(rows[0] ?? null)
  })
  routes.post('/mitra', guard('mitra'), async c => {
    const body = await input(c, ['experience','vehicle','revision'])
    const experience = text(body.experience, 300)
    const vehicle = text(body.vehicle, 60)
    const revision = body.revision
    if (!experience || !vehicle || !validRevision(revision)) return c.json({ error: 'invalid_input' }, 400)
    const { id } = c.get('account')
    return result(c, await transaction(c.env, async db => {
      const saved = revision === 0
        ? await db.query(`INSERT INTO app.partner_profiles(user_id,experience,vehicle)
            VALUES ($1,$2,$3) ON CONFLICT DO NOTHING`, [id, experience, vehicle])
        : await db.query(`UPDATE app.partner_profiles SET experience=$2, vehicle=$3,
            status='verifikasi', revision=revision+1 WHERE user_id=$1 AND status='revisi'
            AND revision=$4`, [id, experience, vehicle, revision])
      if (!saved.rowCount) return false
      await record(db, id, 'partner_submit')
      return true
    }))
  })

  routes.get('/hr', guard('hr'), async c => {
    const { rows } = await withDatabase(c.env, db => db.query(`
      SELECT p.user_id AS id,u.display_name AS name,p.experience,p.vehicle,p.revision
      FROM app.partner_profiles p JOIN app.users u ON u.id=p.user_id
      WHERE p.status='verifikasi' AND p.user_id<>$1 ORDER BY p.user_id`, [c.get('account').id]))
    return c.json(rows)
  })
  routes.post('/hr', guard('hr'), async c => {
    const { id, revision, decision, reason } = await input(c, ['id','revision','decision','reason'])
    const actor = c.get('account').id
    if (typeof id !== 'string' || !uuid.test(id) || !validRevision(revision) || !revision ||
        typeof decision !== 'string' || !['revisi','training','ditolak'].includes(decision) ||
        !text(reason, 300)) return c.json({ error: 'invalid_input' }, 400)
    if (actor === id) return c.json({ error: 'forbidden' }, 403)
    return result(c, await transaction(c.env, async db => {
      const saved = await db.query(`UPDATE app.partner_profiles SET status=$3
        WHERE user_id=$1 AND revision=$2 AND status='verifikasi'`, [id, revision, decision])
      if (!saved.rowCount) return false
      await db.query(`INSERT INTO app.hr_verifications(partner_id,revision,reviewer_id,decision,reason)
        VALUES ($1,$2,$3,$4,$5)`, [id, revision, actor, decision, text(reason, 300)])
      await record(db, actor, 'hr_' + decision, id)
      return true
    }))
  })

  routes.post('/training', guard('mitra'), async c => {
    const { material } = await input(c, ['material'])
    if (typeof material !== 'string' || !uuid.test(material)) return c.json({ error: 'invalid_input' }, 400)
    const { id } = c.get('account')
    return result(c, await transaction(c.env, async db => {
      const profile = await db.query(`SELECT 1 FROM app.partner_profiles
        WHERE user_id=$1 AND status='training' FOR UPDATE`, [id])
      if (!profile.rowCount) return false
      const done = await db.query(`INSERT INTO app.training_progress(partner_id,material_id)
        SELECT $1,id FROM app.training_materials WHERE id=$2 AND required ON CONFLICT DO NOTHING`, [id, material])
      if (!done.rowCount) return false
      await record(db, id, 'training_complete')
      const active = await db.query(`UPDATE app.partner_profiles SET status='aktif' WHERE user_id=$1
        AND NOT EXISTS (SELECT 1 FROM app.training_materials m WHERE m.required AND NOT EXISTS (
          SELECT 1 FROM app.training_progress t WHERE t.partner_id=$1 AND t.material_id=m.id))`, [id])
      if (active.rowCount) await record(db, id, 'partner_activate')
      return true
    }))
  })
  return routes
}

function validRevision(n: unknown): n is number {
  return typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < 2147483647
}
