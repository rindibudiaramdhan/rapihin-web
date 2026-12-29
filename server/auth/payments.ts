import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import { Hono } from 'hono'
import type { Client } from 'pg'
import type { AuthEnv, requireRoles } from './routes'
import { transaction } from './service'
import { input, record, uuid } from './profile-utils'
import { withDatabase, type LocalBindings } from '../db/local'

export const paymentHistory = `COALESCE((SELECT json_agg(json_build_object(
  'reference',p.external_id,'method',p.method,'amount',p.amount::text,'created',p.created_at,
  'expires',p.expires_at,'paid',p.paid_at,'status',CASE WHEN p.status='pending' AND
    p.expires_at<=clock_timestamp() THEN 'expired' ELSE p.status END,
  'receipt',CASE WHEN r.number IS NOT NULL THEN json_build_object('number',r.number,
    'issued',r.created_at,'details',r.details) END) ORDER BY p.created_at DESC)
  FROM app.payments p LEFT JOIN app.receipts r ON r.payment_id=p.id
  WHERE p.order_id=o.id),'[]'::json) AS payments`

type Notice = {
  event: string, reference: string, amount: string, currency: string, kind: 'paid' | 'failed' | 'expired'
}
const sign = (key: string, raw: string) => createHmac('sha256',key).update(raw).digest('hex')
const isId = (v: unknown) => typeof v === 'string' && uuid.test(v)

async function issue(db: Client, owner: string, code: string, method: string) {
  const { rows:[order] } = await db.query(`SELECT o.id,q.id AS quote,q.total FROM app.orders o
    JOIN app.order_quotes q ON q.order_id=o.id AND q.decision='approved'
    WHERE o.customer_id=$1 AND o.public_code=$2 AND o.status='payment' FOR UPDATE OF o`,[owner,code])
  if (!order) return null
  await db.query(`UPDATE app.payments SET status='expired' WHERE order_id=$1
    AND status='pending' AND expires_at<=clock_timestamp()`,[order.id])
  const { rows:[old] } = await db.query(`SELECT external_id,method FROM app.payments
    WHERE order_id=$1 AND status='pending'`,[order.id])
  if (old) return old.method === method ? old.external_id : null
  const { rows:[payment] } = await db.query(`INSERT INTO app.payments(order_id,quote_id,method,amount,expires_at)
    VALUES ($1,$2,$3,$4,clock_timestamp()+interval '15 minutes') RETURNING id,external_id`,
    [order.id,order.quote,method,order.total])
  await record(db,owner,'payment_issued',payment.id,'payment')
  return payment.external_id
}

async function processEvent(db: Client, n: Notice) {
  // Serialize all attempts for one order before locking the specific attempt.
  const { rows:[order] } = await db.query(`SELECT o.id,o.status,o.customer_id,o.public_code,o.version
    FROM app.payments p JOIN app.orders o ON o.id=p.order_id
    WHERE p.provider='local' AND p.external_id=$1 FOR UPDATE OF o`,[n.reference])
  const payment = order && (await db.query(`SELECT p.*,p.expires_at<=clock_timestamp() AS late,
    q.total,q.revision,q.subtotal,q.delivery,q.decision,m.amount AS quantity,m.unit,i.name
    FROM app.payments p JOIN app.order_quotes q ON q.id=p.quote_id
    JOIN app.order_weight_records m ON m.id=q.measurement_id JOIN app.order_items i ON i.id=m.item_id
    WHERE p.provider='local' AND p.external_id=$1 FOR UPDATE OF p`,[n.reference])).rows[0]

  let outcome: string
  if (!payment) outcome = 'unmatched'
  else if (n.amount !== payment.amount || n.amount !== payment.total ||
      n.currency !== payment.currency || payment.decision !== 'approved') outcome = 'mismatch'
  else if (payment.paid_at) outcome = 'ignored'
  else if (n.kind === 'paid') {
    outcome = order.status === 'payment' && payment.status === 'pending' && !payment.late
      ? 'applied' : 'reconcile'
  } else if (payment.status !== 'pending') outcome = 'ignored'
  else outcome = payment.late ? 'expired' : n.kind

  const event = await db.query(`INSERT INTO app.payment_events
    (event_id,payment_id,external_id,kind,verified,outcome,reported_amount,currency)
    VALUES ($1,$2,$3,$4,true,$5,$6,$7) ON CONFLICT (provider,event_id) DO NOTHING`,
    [n.event,payment?.id,n.reference,n.kind,outcome,n.amount,n.currency])
  if (!event.rowCount) return 'duplicate'
  if (outcome === 'applied') {
    await db.query(`UPDATE app.payments SET status='paid',paid_at=clock_timestamp(),
      applied_at=clock_timestamp() WHERE id=$1`,[payment.id])
    const receipt = { v:1, code:order.public_code, method:payment.method, revision:payment.revision,
      service:payment.name, quantity:payment.quantity, unit:payment.unit, subtotal:payment.subtotal,
      delivery:payment.delivery, total:payment.total, currency:payment.currency }
    await db.query(`INSERT INTO app.receipts(payment_id,number,details) VALUES ($1,$2,$3)`,
      [payment.id,'SIM/' + order.public_code,receipt])
    await db.query("UPDATE app.orders SET status='paid',version=version+1 WHERE id=$1",[order.id])
    await db.query(`INSERT INTO app.order_status_histories(order_id,version,actor_id,from_status,to_status,reason)
      VALUES ($1,$2,$3,'payment','paid','local_payment_confirmed')`,[order.id,order.version+1,order.customer_id])
    await record(db,order.customer_id,'local_payment_confirmed',payment.id,'payment')
  } else if (outcome === 'reconcile') {
    await db.query("UPDATE app.payments SET status='reconcile',paid_at=clock_timestamp() WHERE id=$1",[payment.id])
  } else if (outcome === 'expired' || outcome === 'failed') {
    await db.query('UPDATE app.payments SET status=$2 WHERE id=$1',[payment.id,outcome])
  }
  return outcome
}

// Only the local simulator and test webhook use this protocol.
async function receive(env: LocalBindings, raw: string, signature: string) {
  if (!/^[a-f0-9]{64}$/.test(signature) ||
      !timingSafeEqual(Buffer.from(signature),Buffer.from(sign(env.LOCAL_PAYMENT_KEY!,raw)))) return null
  let n: Notice
  try { n = JSON.parse(raw) } catch { return null }
  if (!n || !isId(n.event) || !isId(n.reference) || typeof n.amount !== 'string' ||
      !/^[1-9]\d{0,18}$/.test(n.amount) || typeof n.currency !== 'string' ||
      !/^[A-Z]{3}$/.test(n.currency) || !['paid','failed','expired'].includes(n.kind)) return null
  return transaction(env,db => processEvent(db,n))
}

export function paymentRoutes(guard: typeof requireRoles) {
  const routes = new Hono<AuthEnv>()
  routes.use('*',async (c,next) => {
    if (!['local','test'].includes(c.env.APP_ENV) || !/^[a-f0-9]{64}$/.test(c.env.LOCAL_PAYMENT_KEY ?? '')) {
      return c.notFound()
    }
    await next()
  })
  routes.post('/issue',guard('customer'),async c => {
    const { code,method } = await input(c,['code','method'])
    if (typeof code !== 'string' || !/^RPH-[A-F0-9]{16}$/.test(code) || (method !== 'QRIS' && method !== 'VA')) {
      return c.json({ error:'invalid_input' },400)
    }
    const reference = await transaction(c.env,db => issue(db,c.get('account').id,code,method))
    return reference ? c.json({ reference }) : c.json({ error:'not_payable' },409)
  })
  routes.post('/simulate',guard('customer'),async c => {
    const { reference,kind } = await input(c,['reference','kind'])
    if (!isId(reference) || (kind !== 'paid' && kind !== 'failed')) return c.json({ error:'invalid_input' },400)
    const { rows:[row] } = await withDatabase(c.env,db => db.query(`SELECT p.amount,p.currency
      FROM app.payments p JOIN app.orders o ON o.id=p.order_id WHERE p.external_id=$1 AND p.provider='local'
      AND o.customer_id=$2 AND p.status='pending' AND p.expires_at>clock_timestamp()`,
      [reference,c.get('account').id]))
    if (!row) return c.json({ error:'not_payable' },409)
    const raw = JSON.stringify({ ...row,reference,kind,event:randomUUID() })
    const outcome = await receive(c.env,raw,sign(c.env.LOCAL_PAYMENT_KEY!,raw))
    return c.json({ outcome })
  })
  routes.post('/webhook',async c => {
    if (c.env.APP_ENV !== 'test') return c.notFound()
    const outcome = await receive(c.env,await c.req.text(),c.req.header('X-Local-Signature') ?? '')
    return outcome ? c.json({ outcome }) : c.json({ error:'invalid_notice' },401)
  })
  return routes
}
