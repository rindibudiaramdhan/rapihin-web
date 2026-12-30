import { Hono, type Context } from 'hono'
import type { Client } from 'pg'
import type { AuthEnv, requireRoles } from './routes'
import { transaction } from './service'
import { lockPartner } from './dispatch'
import { input, record, uuid } from './profile-utils'

const clear = `NOT EXISTS (SELECT 1 FROM app.complaints q WHERE q.order_id=e.order_id AND q.status='open')`

// Amounts stay exact in SQL and travel as decimal strings.
export async function balance(db: Client, partner: string) {
  const { rows:[row] } = await db.query(`WITH ledger AS (
    SELECT coalesce(sum(available_delta),0) available,coalesce(sum(held_delta),0) held
    FROM app.wallet_transactions WHERE wallet_id=$1
  ), totals AS (
    SELECT coalesce(sum(net_amount) FILTER (WHERE status='held'),0) waiting,
      coalesce(sum(net_amount) FILTER (WHERE status='held' AND ${clear}),0) unreleased,
      coalesce(sum(net_amount) FILTER (WHERE status='available' AND NOT (${clear})),0) blocked,
      coalesce(sum(net_amount) FILTER (WHERE status='reserved'),0) reserved,
      coalesce(sum(net_amount) FILTER (WHERE status='available'),0) eligible
    FROM app.earnings e WHERE partner_id=$1
  )
  SELECT available-blocked AS available,held+blocked AS held,unreleased,reserved,
    waiting-unreleased+blocked AS disputed,
    available=eligible AND held=waiting+reserved AND NOT EXISTS (
      SELECT w.id FROM app.withdrawals w LEFT JOIN app.withdrawal_items i ON i.withdrawal_id=w.id
      LEFT JOIN app.earnings e ON e.id=i.earning_id WHERE w.wallet_id=$1 GROUP BY w.id
      HAVING sum(e.net_amount) IS DISTINCT FROM w.amount OR bool_or(e.partner_id<>w.wallet_id
        OR (w.status='failed')<>(i.released_at IS NOT NULL)
        OR (w.status='paid' AND e.status<>'paid')
        OR (w.status IN ('pending','unknown') AND e.status<>'reserved'))
    ) AS consistent FROM ledger,totals`,[partner])
  return row
}

type Change = (db: Client, partner: string, available: string) => Promise<string | false>

async function mutate(c: Context<AuthEnv>, change: Change) {
  const partner = c.get('account').id
  const id = await transaction(c.env,async db => {
    if (!await lockPartner(db,partner)) return null
    const before = await balance(db,partner)
    if (!before.consistent) return false
    const saved = await change(db,partner,before.available)
    if (saved && !(await balance(db,partner)).consistent) throw new Error('wallet mismatch')
    return saved
  })
  if (id === null) return c.json({ error:'forbidden' },403)
  return id ? c.json({ id }) : c.json({ error:'stale_state' },409)
}

async function release(db: Client, partner: string) {
  const result = await db.query(`WITH moved AS (
    UPDATE app.earnings e SET status='available',eligible_at=now()
    WHERE partner_id=$1 AND status='held' AND net_amount>0 AND ${clear} RETURNING id,net_amount
  ) INSERT INTO app.wallet_transactions(wallet_id,earning_id,kind,available_delta,held_delta)
    SELECT $1,id,'release',net_amount,-net_amount FROM moved`,[partner])
  if (!result.rowCount) return false
  await record(db,partner,'wallet_release',partner,'wallet')
  return partner
}

async function withdraw(db: Client, partner: string, key: string, amount: string, available: string) {
  const { rows:[existing] } = await db.query(`SELECT id,amount FROM app.withdrawals
    WHERE wallet_id=$1 AND request_key=$2`,[partner,key])
  if (existing) return existing.amount === amount && existing.id
  if (available !== amount) return false
  const { rows:[transfer] } = await db.query(`INSERT INTO app.withdrawals(wallet_id,amount,request_key)
    VALUES ($1,$2,$3) ON CONFLICT DO NOTHING RETURNING id`,[partner,amount,key])
  if (!transfer) return false
  await db.query(`WITH moved AS (
    UPDATE app.earnings e SET status='reserved' WHERE partner_id=$1 AND status='available'
      AND ${clear} RETURNING id
  ) INSERT INTO app.withdrawal_items(withdrawal_id,earning_id) SELECT $2,id FROM moved`,[partner,transfer.id])
  await db.query(`INSERT INTO app.wallet_transactions(wallet_id,withdrawal_id,kind,available_delta,held_delta)
    VALUES ($1,$2,'reserve',-$3::bigint,$3::bigint)`,[partner,transfer.id,amount])
  await record(db,partner,'withdrawal_requested',transfer.id,'withdrawal')
  return transfer.id
}

async function simulate(db: Client, partner: string, id: string, outcome: string) {
  const { rows:[transfer] } = await db.query(`UPDATE app.withdrawals SET status=$3,
    finished_at=CASE WHEN $3='unknown' THEN NULL ELSE now() END
    WHERE wallet_id=$1 AND id=$2 AND (status='pending' OR (status='unknown' AND $3<>'unknown'))
    RETURNING amount`,[partner,id,outcome])
  if (!transfer) return false
  if (outcome !== 'unknown') {
    const failed = outcome === 'failed'
    await db.query(`UPDATE app.earnings e SET status=$3 FROM app.withdrawal_items i
      WHERE i.withdrawal_id=$2 AND i.earning_id=e.id AND e.partner_id=$1 AND e.status='reserved'`,
      [partner,id,failed ? 'available':'paid'])
    if (failed) await db.query('UPDATE app.withdrawal_items SET released_at=now() WHERE withdrawal_id=$1',[id])
    await db.query(`INSERT INTO app.wallet_transactions(wallet_id,withdrawal_id,kind,available_delta,held_delta)
      VALUES ($1,$2,$3,$4,-$5::bigint)`,[partner,id,outcome,failed ? transfer.amount : '0',transfer.amount])
  }
  await record(db,partner,'withdrawal_'+outcome,id,'withdrawal')
  return id
}

export function walletRoutes(guard: typeof requireRoles) {
  const routes = new Hono<AuthEnv>()
  routes.use('*', async (c, next) => c.env.APP_ENV === 'test' ? next() : c.notFound())
  routes.use('*',guard('mitra'))
  routes.get('/summary',async c => {
    const partner = c.get('account').id
    const data = await transaction(c.env,async db => {
      if (!await lockPartner(db,partner)) return null
      const totals = await balance(db,partner)
      const { rows:history } = await db.query(`SELECT t.id,t.created_at AS time,t.kind,
        t.available_delta AS available,t.held_delta AS held,coalesce(o.public_code,w.transfer_ref::text) AS reference
        FROM app.wallet_transactions t LEFT JOIN app.earnings e ON e.id=t.earning_id
        LEFT JOIN app.orders o ON o.id=e.order_id LEFT JOIN app.withdrawals w ON w.id=t.withdrawal_id
        WHERE t.wallet_id=$1 ORDER BY t.created_at DESC,t.id DESC LIMIT 30`,[partner])
      const { rows:transfers } = await db.query(`SELECT id,amount,status,destination,transfer_ref AS reference
        FROM app.withdrawals WHERE wallet_id=$1 ORDER BY created_at DESC,id DESC LIMIT 10`,[partner])
      return { ...totals,history,transfers }
    })
    return data ? c.json(data) : c.json({ error:'forbidden' },403)
  })
  routes.post('/release',c => mutate(c,release))
  routes.post('/withdraw',async c => {
    const { key,amount } = await input(c,['key','amount'])
    if (typeof key !== 'string' || !uuid.test(key) || typeof amount !== 'string' || !/^[1-9][0-9]{0,18}$/.test(amount))
      return c.json({ error:'invalid_input' },400)
    return mutate(c,(db,p,a) => withdraw(db,p,key,amount,a))
  })
  routes.post('/simulate',async c => {
    const { id,outcome } = await input(c,['id','outcome'])
    if (typeof id !== 'string' || !uuid.test(id) || typeof outcome !== 'string' || !['unknown','paid','failed'].includes(outcome))
      return c.json({ error:'invalid_input' },400)
    return mutate(c,(db,p) => simulate(db,p,id,outcome))
  })
  return routes
}
