import { Hono } from 'hono'
import type { AuthEnv, requireRoles } from './routes'
import { transaction } from './service'
import { input, record, result, text } from './profile-utils'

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
        EXISTS(SELECT 1 FROM app.complaint_files f WHERE f.order_id=q.order_id) AS photo
      FROM app.complaints q JOIN app.orders o ON o.id=q.order_id
      JOIN app.earnings e ON e.order_id=q.order_id
      WHERE q.status='open' AND q.customer_id<>$1 AND e.partner_id<>$1
      ORDER BY q.created_at,q.order_id`,[c.get('account').id])).rows)
    return c.json(rows)
  })

  for (const action of ['rate','report','resolve']) {
    const keys = action==='rate' ? ['score'] : action==='report' ? ['category','detail','photo'] : ['resolution']
    routes.post('/'+action,guard(action==='resolve' ? 'admin':'customer'),async c => {
      const { code,score,category,detail,resolution,photo } = await input(c,['code',...keys])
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
        if (file) await db.query(`INSERT INTO app.complaint_files(order_id,width,height,rgb)
          VALUES ($1,$2,$3,$4)`,[order.id,file.width,file.height,file.rgb])
        await record(db,actor,'quality_'+action,order.id,'order')
        return true
      }))
    })
  }
  return routes
}
