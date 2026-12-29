import { Hono } from 'hono'
import type { Client } from 'pg'
import type { AuthEnv, requireRoles } from './routes'
import { transaction } from './service'
import { quoteHistory } from './quotes'
import { input, record, result, uuid } from './profile-utils'

const eligible = `o.status='requested' AND o.version=1 AND o.customer_id<>$1
  AND o.slot_start>clock_timestamp()
  AND EXISTS (SELECT 1 FROM app.partner_service_areas s
    JOIN app.service_areas a ON a.id=s.area_id AND a.active
    JOIN app.partner_availability v ON v.partner_id=s.partner_id AND v.available
    WHERE s.partner_id=$1 AND s.area_id=o.area_id)
  AND NOT EXISTS (SELECT 1 FROM app.order_assignments WHERE partner_id=$1 AND ended_at IS NULL)`

const summary = `o.public_code AS code, o.slot_start AS start, o.slot_end AS "end",
  o.address_snapshot->>'area' AS area, i.name, i.amount, i.unit`

// Use the same profile lock as coverage changes, then lock the order before responding.
async function lockPartner(db: Client, partner: string) {
  const { rows } = await db.query(`SELECT p.status FROM app.partner_profiles p
    JOIN app.users u ON u.id=p.user_id WHERE p.user_id=$1 AND u.status='active' FOR UPDATE OF p`,[partner])
  return rows[0]?.status === 'aktif'
}

async function inbox(db: Client, partner: string) {
  if (!await lockPartner(db,partner)) return { offers: [], task: null }
  const { rows: [task] } = await db.query(`SELECT ${summary},o.address_snapshot AS address,
    o.status,o.version,${quoteHistory}
    FROM app.order_assignments x JOIN app.orders o ON o.id=x.order_id
    JOIN app.order_items i ON i.order_id=o.id
    WHERE x.partner_id=$1 AND x.ended_at IS NULL AND o.status IN ('accepted','pickup','review','disputed','payment','paid')`,[partner])
  if (task) return { offers: [], task }

  await db.query(`UPDATE app.order_offers SET state='expired'
    WHERE partner_id=$1 AND state='pending' AND expires_at<=clock_timestamp()`,[partner])
  // A busy order can be picked up by the next refresh. Never wait for it while expiring offers.
  await db.query(`INSERT INTO app.order_offers(order_id,partner_id,expires_at)
    SELECT o.id,$1,least(o.slot_start,clock_timestamp()+interval '5 minutes')
    FROM app.orders o WHERE ${eligible}
      AND NOT EXISTS (SELECT 1 FROM app.order_offers f WHERE f.order_id=o.id AND f.partner_id=$1
        AND f.state IN ('pending','declined'))
    ORDER BY o.slot_start,o.id FOR UPDATE OF o SKIP LOCKED`,[partner])
  const { rows } = await db.query(`SELECT ${summary},f.id,f.expires_at AS expires
    FROM app.order_offers f JOIN app.orders o ON o.id=f.order_id
    JOIN app.order_items i ON i.order_id=o.id
    WHERE f.partner_id=$1 AND f.state='pending' AND f.expires_at>clock_timestamp() AND ${eligible}
    ORDER BY o.slot_start,o.id`,[partner])
  return { offers: rows, task: null }
}

async function respond(db: Client, partner: string, id: string, accept: boolean) {
  if (!await lockPartner(db,partner)) return false
  const { rows: [order] } = await db.query(`SELECT o.id FROM app.orders o
    JOIN app.order_offers f ON f.order_id=o.id WHERE f.partner_id=$1 AND f.id=$2
    AND ${eligible} FOR UPDATE OF o`,[partner,id])
  if (!order) return false
  const saved = await db.query(`UPDATE app.order_offers SET state=$3,responded_at=clock_timestamp()
    WHERE id=$1 AND partner_id=$2 AND state='pending' AND expires_at>clock_timestamp()`,
    [id,partner,accept ? 'accepted' : 'declined'])
  if (!saved.rowCount) return false
  if (!accept) {
    await record(db,partner,'offer_declined',id,'offer')
    return true
  }
  await db.query(`UPDATE app.orders SET status='accepted',version=2 WHERE id=$1`,[order.id])
  await db.query(`INSERT INTO app.order_assignments(order_id,partner_id,offer_id) VALUES ($1,$2,$3)`,
    [order.id,partner,id])
  await db.query(`UPDATE app.order_offers SET state='closed' WHERE order_id=$1 AND state='pending'`,[order.id])
  await db.query(`INSERT INTO app.order_status_histories(order_id,version,actor_id,from_status,to_status,reason)
    VALUES ($1,2,$2,'requested','accepted','offer_accepted')`,[order.id,partner])
  await record(db,partner,'order_accepted',order.id,'order')
  return true
}

export function dispatchRoutes(guard: typeof requireRoles) {
  const routes = new Hono<AuthEnv>()
  routes.use('*',guard('mitra'))
  routes.post('/sync', async c => {
    const partner = c.get('account').id
    return c.json(await transaction(c.env,db => inbox(db,partner)))
  })
  routes.post('/respond', async c => {
    const { id, decision } = await input(c,['id','decision'])
    if (typeof id !== 'string' || !uuid.test(id) || (decision !== 'accept' && decision !== 'decline')) {
      return c.json({ error: 'invalid_input' },400)
    }
    const partner = c.get('account').id
    return result(c,await transaction(c.env,db => respond(db,partner,id,decision === 'accept')))
  })
  return routes
}
