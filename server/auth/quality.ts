import { Hono } from 'hono'
import type { AuthEnv, requireRoles } from './routes'
import { transaction } from './service'
import { input, record, result, text } from './profile-utils'

export function qualityRoutes(guard: typeof requireRoles) {
  const routes = new Hono<AuthEnv>()
  routes.get('/queue',guard('admin'),async c => {
    const rows = await transaction(c.env,async db => (await db.query(`
      SELECT o.public_code AS code,q.category,q.detail,q.created_at AS created,e.status AS earning
      FROM app.complaints q JOIN app.orders o ON o.id=q.order_id
      JOIN app.earnings e ON e.order_id=q.order_id
      WHERE q.status='open' AND q.customer_id<>$1 AND e.partner_id<>$1
      ORDER BY q.created_at,q.order_id`,[c.get('account').id])).rows)
    return c.json(rows)
  })

  for (const action of ['rate','report','resolve']) {
    const keys = action==='rate' ? ['score'] : action==='report' ? ['category','detail'] : ['resolution']
    routes.post('/'+action,guard(action==='resolve' ? 'admin':'customer'),async c => {
      const { code,score,category,detail,resolution } = await input(c,['code',...keys])
      if (typeof code !== 'string' || !/^RPH-[A-F0-9]{16}$/.test(code) ||
          (action==='rate' && (typeof score!=='number' || !Number.isInteger(score) || score<1 || score>5)) ||
          (action==='report' && (typeof category!=='string' || !['quality','damage','missing','other'].includes(category)
            || !text(detail,500))) || (action==='resolve' && !text(resolution,500))) {
        return c.json({ error:'invalid_input' },400)
      }
      const actor = c.get('account').id
      return result(c,await transaction(c.env,async db => {
        // Serialize holds with wallet mutations, even for a deactivated partner.
        const { rows:[order] } = await db.query(`SELECT o.id FROM app.orders o
          JOIN app.handovers h ON h.order_id=o.id JOIN app.partner_profiles p ON p.user_id=h.partner_id
          WHERE o.public_code=$1 AND o.status='delivered' AND
          ${action==='resolve' ? 'o.customer_id<>$2 AND h.partner_id<>$2' : 'o.customer_id=$2'}
          FOR UPDATE OF p`,[code,actor])
        if (!order) return false
        const saved = action==='rate'
          ? await db.query(`INSERT INTO app.ratings(order_id,customer_id,score)
            VALUES ($1,$2,$3) ON CONFLICT DO NOTHING`,[order.id,actor,score])
          : action==='report'
            ? await db.query(`INSERT INTO app.complaints(order_id,customer_id,category,detail)
              VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING`,[order.id,actor,category,text(detail,500)])
            : await db.query(`UPDATE app.complaints SET status='resolved',resolved_at=now(),admin_id=$2,resolution=$3
              WHERE order_id=$1 AND status='open'`,[order.id,actor,text(resolution,500)])
        if (!saved.rowCount) return false
        await record(db,actor,'quality_'+action,order.id,'order')
        return true
      }))
    })
  }
  return routes
}
