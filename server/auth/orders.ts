import { createHash, randomUUID } from 'node:crypto'
import type { Client } from 'pg'
import { Hono } from 'hono'
import type { AuthEnv, requireRoles } from './routes'
import { withDatabase } from '../db/local'
import { transaction } from './service'
import { caseHistory } from './quality'
import { input, record, result, uuid } from './profile-utils'
import { price, quoteHistory } from './quotes'
import { paymentHistory } from './payments'

const slots = ['08:00','13:00','16:00']
const fields = ['address','tariff','perfume','amount','day','slot']
const isId = (v: unknown): v is string => typeof v === 'string' && uuid.test(v)
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex')
const active = `t.valid_from<=now() AND (t.valid_until IS NULL OR t.valid_until>now()) AND s.active AND a.active`

function parse(body: Record<string,unknown>) {
  const { address,tariff,perfume,amount,day,slot } = body
  if (!isId(address) || !isId(tariff) || !isId(perfume) || typeof amount !== 'number' ||
      !Number.isInteger(amount) || amount < 1 || amount > 2147483647 ||
      typeof day !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(day) ||
      typeof slot !== 'string' || !slots.includes(slot)) return null
  const start = new Date(day + 'T' + slot + ':00+07:00')
  if (!Number.isFinite(+start) || start.toISOString().slice(0,10) !== day) return null
  return { address,tariff,perfume,amount,start }
}

type RequestData = NonNullable<ReturnType<typeof parse>>

async function estimate(db: Client, owner: string, data: RequestData) {
  if (+data.start <= Date.now()) return null
  const { rows: [row] } = await db.query(`SELECT t.*,s.name,p.name AS perfume,
    jsonb_build_object('v',1,'area',a.name,'recipient',d.recipient,'phone',d.phone,
      'street',d.street,'note',d.note) AS snapshot
    FROM app.addresses d JOIN app.service_areas a ON a.id=d.area_id
    JOIN app.tariffs t ON t.area_id=a.id JOIN app.services s ON s.id=t.service_id
    JOIN app.perfume_options p ON p.id=$4 AND p.active
    WHERE d.id=$1 AND d.customer_id=$2 AND d.archived_at IS NULL AND t.id=$3 AND ${active}`,
    [data.address,owner,data.tariff,data.perfume])
  const cost = row && price(row,data.amount)
  return cost ? { row, quote: { ...cost, fingerprint: digest([owner,data,row]) } } : null
}

async function history(db: Client, actor: string, id: string, previous?: 'requested' | 'accepted') {
  const status = previous ? 'cancelled' : 'requested'
  await db.query(`INSERT INTO app.order_status_histories(order_id,version,actor_id,from_status,to_status,reason)
    VALUES ($1,$2,$3,$4,$5,$6)`, [id,previous === 'accepted' ? 3 : previous ? 2 : 1,actor,previous ?? null,status,
    previous ? 'customer_cancel' : 'checkout'])
  await record(db, actor, 'order_' + status, id, 'order')
}

export function tariffRoutes(guard: typeof requireRoles) {
  const routes = new Hono<AuthEnv>()
  routes.use('*', guard('admin'))
  const regular = `${active} AND s.code='daily' AND t.unit='kg'`

  routes.get('/', async c => {
    const rows = await withDatabase(c.env, async db => (await db.query(`
      SELECT t.id, a.name, t.rate::text AS rate FROM app.tariffs t
      JOIN app.services s ON s.id=t.service_id JOIN app.service_areas a ON a.id=t.area_id
      WHERE ${regular} ORDER BY a.name`)).rows)
    return c.json(rows)
  })

  routes.post('/', async c => {
    const { id, previous, rate } = await input(c, ['id', 'previous', 'rate'])
    if (!isId(id) || typeof previous !== 'string' || !/^[1-9]\d{0,18}$/.test(previous)
        || typeof rate !== 'number' || !Number.isSafeInteger(rate) || rate <= 0) {
      return c.json({ error: 'invalid_rate' }, 400)
    }
    const saved = await transaction(c.env, async db => {
      const updated = await db.query(`UPDATE app.tariffs t SET rate=$1
        FROM app.services s, app.service_areas a
        WHERE t.id=$2 AND t.rate::text=$3 AND s.id=t.service_id AND a.id=t.area_id
        AND ${regular}`, [rate, id, previous])
      if (!updated.rowCount) return false
      await record(db, c.get('account').id, 'tariff_update', id, 'tariff')
      return true
    })
    return result(c, saved)
  })
  return routes
}

export function orderRoutes(guard: typeof requireRoles) {
  const routes = new Hono<AuthEnv>()
  routes.use('*', guard('customer'))
  routes.get('/catalog', async c => {
    const data = await withDatabase(c.env, async db => {
      const services = await db.query(`SELECT t.id,t.area_id AS area,s.code,s.name,t.unit,t.rate,t.minimum,t.delivery
        FROM app.tariffs t JOIN app.services s ON s.id=t.service_id
        JOIN app.service_areas a ON a.id=t.area_id WHERE ${active} ORDER BY s.code`)
      const perfumes = await db.query("SELECT id,name FROM app.perfume_options WHERE active ORDER BY code='none' DESC,name")
      return { services: services.rows, perfumes: perfumes.rows, slots }
    })
    return c.json(data)
  })

  routes.post('/estimate', async c => {
    const data = parse(await input(c, fields))
    const owner = c.get('account').id
    const result = data && await withDatabase(c.env, db => estimate(db,owner,data))
    return result ? c.json(result.quote) : c.json({ error: 'invalid_selection' }, 400)
  })

  routes.post('/create', async c => {
    const body = await input(c, [...fields,'key','fingerprint'])
    const data = parse(body)
    const { key, fingerprint } = body
    if (!data || !isId(key) || typeof fingerprint !== 'string' || !/^[a-f0-9]{64}$/.test(fingerprint)) {
      return c.json({ error: 'invalid_input' }, 400)
    }
    const owner = c.get('account').id
    const hash = digest([data,fingerprint])
    const result = await transaction(c.env, async db => {
      // Share the address writer's lock. Replays must work even after a slot expires.
      await db.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [owner])
      const { rows: [old] } = await db.query(`SELECT public_code,request_hash FROM app.orders
        WHERE customer_id=$1 AND idempotency_key=$2`, [owner,key])
      if (old) return old.request_hash === hash ? { code: old.public_code, replay: true } : null
      const priced = await estimate(db,owner,data)
      if (!priced || priced.quote.fingerprint !== fingerprint) return null
      const { row, quote } = priced
      const code = 'RPH-' + randomUUID().replaceAll('-','').slice(0,16).toUpperCase()
      const { rows: [order] } = await db.query(`INSERT INTO app.orders(public_code,customer_id,area_id,address_id,
        address_snapshot,perfume_id,perfume_name,slot_start,slot_end,idempotency_key,request_hash)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
        [code,owner,row.area_id,data.address,row.snapshot,data.perfume,row.perfume,data.start,
          new Date(+data.start + 10800000),key,hash])
      await db.query(`INSERT INTO app.order_items(order_id,service_id,name,tariff_id,unit,rate,minimum,
        delivery,commission_bps,amount,estimate) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [order.id,row.service_id,row.name,row.id,row.unit,row.rate,row.minimum,row.delivery,
          row.commission_bps,data.amount,quote.total])
      await history(db,owner,order.id)
      return { code, replay: false }
    })
    return result ? c.json(result, result.replay ? 200 : 201) : c.json({ error: 'checkout_conflict' }, 409)
  })

  routes.get('/list', async c => {
    const { rows } = await withDatabase(c.env, db => db.query(`
      SELECT o.public_code AS code,o.status,o.version,o.address_snapshot AS address,o.perfume_name AS perfume,
        o.slot_start AS start,o.slot_end AS "end",i.name,i.amount,i.unit,i.estimate,
        ${quoteHistory},${paymentHistory},
        (SELECT x.id FROM app.order_assignments x WHERE x.order_id=o.id AND x.ended_at IS NULL) AS assignment,
        (SELECT score FROM app.ratings WHERE order_id=o.id) AS score,
        (SELECT json_build_object('category',q.category,'detail',q.detail,'status',q.status,'resolution',q.resolution,
          'events',${caseHistory},
          'refund',(SELECT amount::text FROM app.refunds WHERE order_id=o.id),
          'photo',EXISTS(SELECT 1 FROM app.complaint_files f WHERE f.order_id=q.order_id))
          FROM app.complaints q WHERE q.order_id=o.id) AS complaint,
        (SELECT json_build_object('recipient',h.recipient,'note',h.note,'at',h.delivered_at)
          FROM app.handovers h WHERE h.order_id=o.id) AS handover,
        (SELECT json_agg(json_build_object('version',h.version,'status',h.to_status,'at',h.created_at) ORDER BY h.version)
          FROM app.order_status_histories h WHERE h.order_id=o.id) AS history
      FROM app.orders o JOIN app.order_items i ON i.order_id=o.id
      WHERE o.customer_id=$1 ORDER BY o.created_at DESC`, [c.get('account').id]))
    return c.json(rows)
  })

  routes.post('/cancel', async c => {
    const { code } = await input(c,['code'])
    if (typeof code !== 'string' || !/^RPH-[A-F0-9]{16}$/.test(code)) return c.json({ error: 'invalid_input' },400)
    const owner = c.get('account').id
    const ok = await transaction(c.env, async db => {
      const { rows: [order] } = await db.query(`SELECT id,status FROM app.orders
        WHERE customer_id=$1 AND public_code=$2 AND status IN ('requested','accepted') FOR UPDATE`, [owner,code])
      if (!order) return false
      await db.query("UPDATE app.orders SET status='cancelled',version=version+1 WHERE id=$1",[order.id])
      await db.query("UPDATE app.order_offers SET state='closed' WHERE order_id=$1 AND state='pending'",[order.id])
      await db.query(`UPDATE app.order_assignments SET ended_at=clock_timestamp(),end_reason='customer_cancel'
        WHERE order_id=$1 AND ended_at IS NULL`,[order.id])
      await history(db,owner,order.id,order.status)
      return true
    })
    return ok ? c.body(null,204) : c.json({ error: 'not_cancellable' },409)
  })
  return routes
}
