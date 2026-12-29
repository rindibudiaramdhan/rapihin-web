import { Hono } from 'hono'
import type { Client } from 'pg'
import type { AuthEnv, requireRoles } from './routes'
import { input, record, result, text } from './profile-utils'
import { transaction } from './service'

type Pricing = { unit: string, minimum: number, rate: string, delivery: string }

// Amount and minimum are grams for kg services, otherwise whole pieces.
export function price(row: Pricing, amount: number) {
  if (!Number.isInteger(amount) || amount < 1 || amount > 2147483647 ||
      (row.unit === 'kg' && (amount < 500 || amount > 30000 || amount % 100))) return null
  const divisor = row.unit === 'kg' ? 1000n : 1n
  const subtotal = (BigInt(row.rate) * BigInt(Math.max(amount,row.minimum)) + divisor / 2n) / divisor
  const total = subtotal + BigInt(row.delivery)
  if (total > 9223372036854775807n) return null
  return { subtotal: String(subtotal), delivery: row.delivery, total: String(total) }
}

// Both views read the same revisions. Keep money as decimal strings in JSON.
export const quoteHistory = `COALESCE((SELECT json_agg(json_build_object(
  'revision',q.revision,'amount',m.amount,'subtotal',q.subtotal::text,'delivery',q.delivery::text,
  'total',q.total::text,'decision',q.decision,'reason',q.reason,'created',q.created_at,'decided',q.decided_at)
  ORDER BY q.revision) FROM app.order_quotes q JOIN app.order_weight_records m ON m.id=q.measurement_id
  WHERE q.order_id=o.id),'[]'::json) AS quotes`

type Current = { id: string, status: string, version: number }

async function advance(db: Client, actor: string, order: Current, status: string, action: string) {
  await db.query('UPDATE app.orders SET status=$2,version=version+1 WHERE id=$1',[order.id,status])
  await db.query(`INSERT INTO app.order_status_histories(order_id,version,actor_id,from_status,to_status,reason)
    VALUES ($1,$2,$3,$4,$5,$6)`,[order.id,order.version+1,actor,order.status,status,action])
  await record(db,actor,action,order.id,'order')
  return true
}

const positive = (n: unknown): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n > 0 && n <= 2147483647
const validCode = (v: unknown) => typeof v === 'string' && /^RPH-[A-F0-9]{16}$/.test(v)

export function quoteRoutes(guard: typeof requireRoles) {
  const routes = new Hono<AuthEnv>()
  for (const action of ['pickup','measure'] as const) {
    routes.post('/' + action,guard('mitra'),async c => {
      const keys = action === 'pickup' ? ['code','version'] : ['code','version','amount']
      const { code, version, amount } = await input(c,keys)
      if (!validCode(code) || !positive(version) || (action === 'measure' && !positive(amount))) {
        return c.json({ error:'invalid_input' },400)
      }
      const actor = c.get('account').id
      const saved = await transaction(c.env,async db => {
        const { rows:[order] } = await db.query(`SELECT o.id,o.status,o.version,i.id AS item,
          i.unit,i.minimum,i.rate,i.delivery FROM app.orders o JOIN app.order_items i ON i.order_id=o.id
          JOIN app.order_assignments x ON x.order_id=o.id AND x.ended_at IS NULL
          JOIN app.partner_profiles p ON p.user_id=x.partner_id
          WHERE o.public_code=$1 AND x.partner_id=$2 AND p.status='aktif' AND o.version=$3
          FOR UPDATE OF o,p`,[code,actor,version])
        if (!order) return false
        if (action === 'pickup') {
          return order.status === 'accepted' && advance(db,actor,order,'pickup','start_pickup')
        }
        if (!['pickup','disputed'].includes(order.status)) return false
        const cost = price(order,Number(amount))
        if (!cost) return null
        const { rows:[measurement] } = await db.query(`INSERT INTO app.order_weight_records
          (order_id,item_id,revision,actor_id,unit,amount)
          SELECT $1,$2,coalesce(max(revision),0)+1,$3,$4,$5 FROM app.order_quotes WHERE order_id=$1
          RETURNING id,revision`,[order.id,order.item,actor,order.unit,amount])
        await db.query(`INSERT INTO app.order_quotes(order_id,revision,measurement_id,subtotal,delivery,total)
          VALUES ($1,$2,$3,$4,$5,$6)`,[order.id,measurement.revision,measurement.id,cost.subtotal,cost.delivery,cost.total])
        return advance(db,actor,order,'review','measure')
      })
      return saved === null ? c.json({ error:'invalid_amount' },400) : result(c,saved)
    })
  }

  routes.post('/decide',guard('customer'),async c => {
    const { code, version, revision, decision, reason } = await input(c,['code','version','revision','decision','reason'])
    if (!validCode(code) || !positive(version) || !positive(revision) ||
        (decision !== 'approve' && decision !== 'dispute') ||
        (decision === 'dispute' ? !text(reason,300) : reason !== undefined)) {
      return c.json({ error:'invalid_input' },400)
    }
    const actor = c.get('account').id
    const approve = decision === 'approve'
    return result(c,await transaction(c.env,async db => {
      const { rows:[order] } = await db.query<Current>(`SELECT id,status,version FROM app.orders
        WHERE public_code=$1 AND customer_id=$2 AND status='review' AND version=$3 FOR UPDATE`,[code,actor,version])
      if (!order) return false
      const updated = await db.query(`UPDATE app.order_quotes SET decision=$3,reason=$4,decided_by=$5,
        decided_at=clock_timestamp() WHERE order_id=$1 AND revision=$2 AND decision='pending'`,
        [order.id,revision,approve ? 'approved' : 'disputed',approve ? null : text(reason,300),actor])
      if (!updated.rowCount) return false
      return advance(db,actor,order,approve ? 'payment' : 'disputed',approve ? 'approve_quote' : 'dispute_quote')
    }))
  })
  return routes
}
