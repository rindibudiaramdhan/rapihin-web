import { Hono } from 'hono'
import type { AuthEnv, requireRoles } from './routes'
import { transaction } from './service'
import { input, record, result, text, uuid } from './profile-utils'
import { balance } from './wallet'

const latest = `LEFT JOIN LATERAL (
  SELECT version,hidden,reason FROM app.rating_moderations WHERE order_id=r.order_id
  ORDER BY version DESC LIMIT 1
) m ON true`

function pixels(value: unknown) {
  if (!value || typeof value!=='object') return null
  const { width,height,rgb } = value as Record<string,unknown>
  if (typeof width!=='number' || typeof height!=='number' || typeof rgb!=='string' ||
    ![width,height].every(n=>Number.isInteger(n) && n>0 && n<=512) ||
    rgb.length!==4*width*height || /[^A-Za-z0-9+/]/.test(rgb)) return null
  return { width,height,rgb }
}

export const caseHistory = `(SELECT json_agg(json_build_object('action',v.action,'note',v.note,
  'version',v.version,'at',v.created_at) ORDER BY v.version) FROM app.complaint_events v WHERE v.order_id=q.order_id)`

export function qualityRoutes(guard: typeof requireRoles) {
  const routes = new Hono<AuthEnv>()
  routes.get('/stats',guard('mitra'),async c => {
    const { rows } = await transaction(c.env,db => db.query(`
      SELECT r.score,count(*)::int AS total FROM app.ratings r
      JOIN app.handovers h ON h.order_id=r.order_id
      JOIN app.partner_profiles p ON p.user_id=h.partner_id
      ${latest}
      WHERE p.user_id=$1 AND p.status='aktif' AND m.hidden IS NOT TRUE
      GROUP BY r.score ORDER BY r.score DESC`,[c.get('account').id]))
    return c.json(rows)
  })

  routes.get('/ratings',guard('admin'),async c => {
    const page = c.req.query('page') ?? '0'
    if (!/^\d{1,6}$/.test(page)) return c.json({ error:'invalid_page' },400)
    const { rows } = await transaction(c.env,db => db.query(`
      SELECT o.public_code AS code,u.display_name AS partner,r.score,r.created_at AS created,
        coalesce(m.version,0) AS version,coalesce(m.hidden,false) AS hidden,m.reason
      FROM app.ratings r JOIN app.orders o ON o.id=r.order_id
      JOIN app.handovers h ON h.order_id=r.order_id JOIN app.users u ON u.id=h.partner_id
      ${latest}
      WHERE r.customer_id<>$1 AND h.partner_id<>$1
      ORDER BY r.created_at DESC,r.order_id LIMIT 11 OFFSET $2`,[c.get('account').id,Number(page)*10]))
    return c.json({ items:rows.slice(0,10),more:rows.length>10 })
  })

  routes.post('/moderate',guard('admin'),async c => {
    const { code,version,hidden,reason } = await input(c,['code','version','hidden','reason'])
    if (typeof code!=='string' || !/^RPH-[A-F0-9]{16}$/.test(code) || typeof hidden!=='boolean'
      || typeof version!=='number' || !Number.isInteger(version) || version<0 || version>=2147483647
      || !text(reason,300)) return c.json({ error:'invalid_input' },400)
    const actor = c.get('account').id
    return result(c,await transaction(c.env,async db => {
      // Concurrent decisions for one revision compete for the same primary key.
      const { rows:[saved] } = await db.query(`INSERT INTO app.rating_moderations
        (order_id,version,hidden,reason,admin_id)
        SELECT r.order_id,$3::int+1,$4,$5,$2 FROM app.ratings r
        JOIN app.orders o ON o.id=r.order_id JOIN app.handovers h ON h.order_id=r.order_id
        ${latest}
        WHERE o.public_code=$1 AND r.customer_id<>$2 AND h.partner_id<>$2
          AND coalesce(m.version,0)=$3 AND coalesce(m.hidden,false)<>$4
        ON CONFLICT DO NOTHING RETURNING order_id`,[code,actor,version,hidden,text(reason,300)])
      if (!saved) return false
      await record(db,actor,hidden?'rating_hidden':'rating_restored',saved.order_id,'rating')
      return true
    }))
  })

  routes.get('/photo/:code',guard('customer','admin'),async c => {
    const actor = c.get('account')
    const photo = await transaction(c.env,async db => {
      const { rows:[file] } = await db.query(`SELECT f.order_id,f.width,f.height,f.rgb
        FROM app.complaint_files f JOIN app.orders o ON o.id=f.order_id
        JOIN app.handovers h ON h.order_id=f.order_id WHERE o.public_code=$1
        AND ((o.customer_id=$2 AND $3) OR ($4 AND o.customer_id<>$2 AND h.partner_id<>$2))`,
        [c.req.param('code'),actor.id,actor.roles.includes('customer'),actor.roles.includes('admin')])
      if (!file) return null
      await record(db,actor.id,'photo_viewed',file.order_id,'complaint')
      return { width:file.width,height:file.height,rgb:file.rgb }
    })
    c.header('Cache-Control','private, no-store')
    return photo ? c.json(photo) : c.notFound()
  })

  routes.get('/queue',guard('admin'),async c => {
    const rows = await transaction(c.env,async db => (await db.query(`
      SELECT o.public_code AS code,q.category,q.detail,q.created_at AS created,e.status AS earning,
        (SELECT amount FROM app.payments WHERE order_id=o.id AND applied_at IS NOT NULL) AS charged,
        (SELECT amount FROM app.refunds WHERE order_id=o.id) AS refunded,
        ${caseHistory} AS events,
        EXISTS(SELECT 1 FROM app.complaint_files f WHERE f.order_id=q.order_id) AS photo
      FROM app.complaints q JOIN app.orders o ON o.id=q.order_id
      JOIN app.earnings e ON e.order_id=q.order_id
      WHERE q.status='open' AND q.customer_id<>$1 AND e.partner_id<>$1
      ORDER BY q.created_at,q.order_id`,[c.get('account').id])).rows)
    return c.json(rows)
  })

  for (const action of ['rate','report','resolve','escalate','reopen','refund']) {
    const staff = action==='resolve' || action==='escalate' || action==='refund'
    const keys = action==='rate' ? ['score'] : action==='report' ? ['category','detail','photo']
      : action==='refund' ? ['version','key','amount','note']
      : ['version',action==='resolve'?'resolution':'note']
    routes.post('/'+action,guard(staff ? 'admin':'customer'),async c => {
      if (action === 'refund' && c.env.APP_ENV !== 'test') return c.notFound()
      const { code,score,category,detail,resolution,photo,version,note,key,amount } = await input(c,['code',...keys])
      const message = text(action==='report'?detail:action==='resolve'?resolution:note,500)
      if ((staff || action==='reopen') && (!message || !Number.isSafeInteger(version)))
        return c.json({ error:'invalid_input' },400)
      const file = pixels(photo)
      if (photo!==undefined && !file) return c.json({ error:'invalid_photo' },400)
      if (typeof code !== 'string' || !/^RPH-[A-F0-9]{16}$/.test(code) ||
          (action==='rate' && (typeof score!=='number' || !Number.isInteger(score) || score<1 || score>5)) ||
          (action==='report' && (typeof category!=='string' || !['quality','damage','missing','other'].includes(category)
            || !text(detail,500))) || (action==='resolve' && !text(resolution,500))) {
        return c.json({ error:'invalid_input' },400)
      }
      const actor = c.get('account').id
      return result(c,await transaction(c.env,async db => {
        // Serialize holds with wallet mutations, even for a deactivated partner.
        const { rows:[order] } = await db.query(`SELECT o.id,h.partner_id FROM app.orders o
          JOIN app.handovers h ON h.order_id=o.id JOIN app.partner_profiles p ON p.user_id=h.partner_id
          WHERE o.public_code=$1 AND o.status='delivered' AND
          ${staff ? 'o.customer_id<>$2 AND h.partner_id<>$2' : 'o.customer_id=$2'}
          FOR UPDATE OF p`,[code,actor])
        if (!order) return false
        if (staff || action==='reopen') {
          if (action==='refund') {
            if (typeof key!=='string' || !uuid.test(key) || typeof amount!=='string') return false
            const { rows:[existing] } = await db.query(`SELECT request_key,amount,reason,admin_id
              FROM app.refunds WHERE order_id=$1`,[order.id])
            if (existing) return existing.request_key===key && existing.amount===amount &&
              existing.reason===message && existing.admin_id===actor
          }
          const { rows:[last] } = await db.query(`SELECT version,action FROM app.complaint_events
            WHERE order_id=$1 ORDER BY version DESC LIMIT 1`,[order.id])
          if (!last || last.version!==version || (action==='reopen')!==(last.action==='resolve') ||
              (action==='escalate' && last.action==='escalate')) return false
          if (action==='refund') {
            // Only a settled payout with matching receipt and ledger can be compensated.
            const { rows:[payment] } = await db.query(`SELECT p.id,p.amount FROM app.payments p
              JOIN app.receipts r ON r.payment_id=p.id AND r.details->>'total'=p.amount::text
              JOIN app.earnings e ON e.order_id=p.order_id AND e.status='paid'
              JOIN app.withdrawal_items i ON i.earning_id=e.id AND i.released_at IS NULL
              JOIN app.withdrawals w ON w.id=i.withdrawal_id AND w.status='paid' AND w.wallet_id=e.partner_id
              JOIN app.wallet_transactions t ON t.withdrawal_id=w.id AND t.wallet_id=w.wallet_id
                AND t.kind='paid' AND t.held_delta=-w.amount
              WHERE p.order_id=$1 AND p.status='paid' AND p.applied_at IS NOT NULL AND p.provider='local'
              FOR UPDATE OF p`,[order.id])
            if (!payment || payment.amount!==amount || !(await balance(db,order.partner_id)).consistent) return false
            const insert = await db.query(`INSERT INTO app.refunds(payment_id,order_id,request_key,admin_id,amount,reason)
              VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING`,[payment.id,order.id,key,actor,amount,message])
            if (!insert.rowCount) return false
          }
          if (action==='resolve' || action==='refund') await db.query(`UPDATE app.complaints SET status='resolved',
            resolved_at=now(),admin_id=$2,resolution=$3 WHERE order_id=$1`,[order.id,actor,message])
          if (action==='reopen') await db.query(`UPDATE app.complaints SET status='open',
            resolved_at=NULL,admin_id=NULL,resolution=NULL WHERE order_id=$1`,[order.id])
          await db.query(`INSERT INTO app.complaint_events(order_id,version,actor_id,action,note)
            VALUES ($1,$2,$3,$4,$5)`,[order.id,last.version+1,actor,action==='refund'?'resolve':action,message])
          await record(db,actor,'quality_'+action,order.id,'order')
          return true
        }
        const saved = action==='rate'
          ? await db.query(`INSERT INTO app.ratings(order_id,customer_id,score)
            VALUES ($1,$2,$3) ON CONFLICT DO NOTHING`,[order.id,actor,score])
          : await db.query(`INSERT INTO app.complaints(order_id,customer_id,category,detail)
              VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING`,[order.id,actor,category,message])
        if (!saved.rowCount) return false
        if (action==='report') await db.query(`INSERT INTO app.complaint_events(order_id,version,actor_id,action,note)
          VALUES ($1,1,$2,'report',$3)`,[order.id,actor,message])
        if (file) await db.query(`INSERT INTO app.complaint_files(order_id,width,height,rgb)
          VALUES ($1,$2,$3,$4)`,[order.id,file.width,file.height,file.rgb])
        await record(db,actor,'quality_'+action,order.id,'order')
        return true
      }))
    })
  }
  return routes
}
