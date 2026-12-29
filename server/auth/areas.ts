import { Hono } from 'hono'
import type { AuthEnv, requireRoles } from './routes'
import { input, record, result, text, uuid } from './profile-utils'
import { withDatabase } from '../db/local'
import { transaction } from './service'

const validId = (v: unknown): v is string => typeof v === 'string' && uuid.test(v)

export function areaRoutes(guard: typeof requireRoles) {
  const routes = new Hono<AuthEnv>()
  routes.get('/areas', guard('customer','mitra'), async c => {
    const areas = await withDatabase(c.env, db => db.query(
      'SELECT id,name,code FROM app.service_areas WHERE active ORDER BY name'))
    return c.json(areas.rows)
  })

  routes.get('/addresses', guard('customer'), async c => {
    const addresses = await withDatabase(c.env, db => db.query(`
      SELECT a.id,a.label,a.recipient,a.phone,a.street,a.note,a.is_main AS main,
        a.area_id AS area,s.name,s.active
      FROM app.addresses a JOIN app.service_areas s ON s.id=a.area_id
      WHERE customer_id=$1 AND archived_at IS NULL ORDER BY is_main DESC,label,a.id`, [c.get('account').id]))
    return c.json(addresses.rows)
  })

  routes.post('/addresses', guard('customer'), async c => {
    const owner = c.get('account').id
    const body = await input(c, ['action','id','area','recipient','phone','street','note','label'])
    const { action, id, area } = body
    const label = text(body.label, 40)
    const recipient = text(body.recipient, 100)
    const phone = text(body.phone, 30).replace(/[ ()-]/g, '').replace(/^(?:0|62)/, '+62')
    const street = text(body.street, 300)
    const note = text(body.note, 200)
    if ((action !== 'save' && action !== 'main' && action !== 'archive') ||
        ((id !== undefined || action !== 'save') && !validId(id)) ||
        (action === 'save' && (!label || !recipient || !street || !validId(area) ||
          !/^\+628\d{7,12}$/.test(phone) || (body.note !== undefined &&
            (typeof body.note !== 'string' || body.note.length > 200 || body.note.includes('\0')))))) {
      return c.json({ error: 'invalid_input' }, 400)
    }
    return result(c, await transaction(c.env, async db => {
      // Serialize even the first two inserts when there is no address row to lock.
      await db.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [owner])
      const { rows } = await db.query(`SELECT a.id,a.is_main,s.active FROM app.addresses a
        JOIN app.service_areas s ON s.id=a.area_id
        WHERE a.customer_id=$1 AND a.archived_at IS NULL`, [owner])
      const current = rows.find(row => row.id === id)
      if (id && !current) return false
      let target = id
      if (action === 'archive') {
        if (current.is_main) return false
        await db.query('UPDATE app.addresses SET archived_at=now() WHERE customer_id=$1 AND id=$2', [owner,id])
      } else if (action === 'main') {
        if (!current.active) return false
        await db.query('UPDATE app.addresses SET is_main=false WHERE customer_id=$1 AND is_main', [owner])
        await db.query('UPDATE app.addresses SET is_main=true WHERE customer_id=$1 AND id=$2', [owner,id])
      } else {
        const active = await db.query('SELECT id FROM app.service_areas WHERE active AND id=$1', [area])
        if (!active.rowCount) return false
        const values = [owner,area,label,recipient,phone,street,note]
        if (id) {
          await db.query(`UPDATE app.addresses SET area_id=$2,label=$3,recipient=$4,phone=$5,street=$6,note=$7
            WHERE customer_id=$1 AND id=$8`, [...values,id])
        } else {
          const inserted = await db.query(`INSERT INTO app.addresses
            (customer_id,area_id,label,recipient,phone,street,note,is_main)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`, [...values,!rows.length])
          target = inserted.rows[0].id
        }
      }
      await record(db, owner, 'address_' + action, target as string, 'address')
      return true
    }))
  })

  routes.get('/coverage', guard('mitra'), async c => {
    const { rows } = await withDatabase(c.env, db => db.query(`
      SELECT coalesce(v.available,false) AS available, v.changed_at AS changed,
        ARRAY(SELECT a.id FROM app.partner_service_areas s JOIN app.service_areas a ON a.id=s.area_id
          WHERE s.partner_id=p.user_id AND a.active ORDER BY a.name) AS areas,
        p.status='aktif' AND u.status='active' AND coalesce(v.available,false)
          AND NOT EXISTS (SELECT 1 FROM app.order_assignments x WHERE x.partner_id=p.user_id AND x.ended_at IS NULL) AS ready
      FROM app.partner_profiles p JOIN app.users u ON u.id=p.user_id
      LEFT JOIN app.partner_availability v ON v.partner_id=p.user_id WHERE p.user_id=$1`, [c.get('account').id]))
    const row = rows[0]
    return c.json({ available: row?.available ?? false, changed: row?.changed ?? null,
      areas: row?.areas ?? [], eligibleAreas: row?.ready ? row.areas : [] })
  })

  routes.post('/coverage', guard('mitra'), async c => {
    const { areas, available } = await input(c, ['areas','available'])
    if (!Array.isArray(areas) || !areas.every(validId) || new Set(areas).size !== areas.length ||
        typeof available !== 'boolean' || (available && !areas.length)) {
      return c.json({ error: 'invalid_input' }, 400)
    }
    const { id } = c.get('account')
    return result(c, await transaction(c.env, async db => {
      const profile = await db.query('SELECT status FROM app.partner_profiles WHERE user_id=$1 FOR UPDATE', [id])
      if (profile.rows[0]?.status !== 'aktif') return false
      const active = await db.query('SELECT id FROM app.service_areas WHERE active AND id=ANY($1)', [areas])
      if (active.rowCount !== areas.length) return false
      await db.query('DELETE FROM app.partner_service_areas WHERE partner_id=$1', [id])
      await db.query(`INSERT INTO app.partner_service_areas(partner_id,area_id)
        SELECT $1,unnest($2::uuid[])`, [id,areas])
      await db.query(`INSERT INTO app.partner_availability(partner_id,available) VALUES ($1,$2)
        ON CONFLICT (partner_id) DO UPDATE SET available=excluded.available,changed_at=now()`, [id,available])
      await record(db, id, available ? 'partner_available' : 'partner_pause')
      return true
    }))
  })
  return routes
}
