import { Hono } from 'hono'
import type { AuthEnv, requireRoles } from './routes'
import { input, record, text, uuid } from './profile-utils'
import { transaction } from './service'

export function chatRoutes(guard: typeof requireRoles) {
  const routes = new Hono<AuthEnv>()
  routes.post('/sync',guard('customer','mitra','admin'),async c => {
    const { code,thread,message,key } = await input(c,['code','thread','message','key'])
    const support = thread==='support'
    const sending = message!==undefined || key!==undefined
    const body = text(message,500)
    if (typeof code!=='string' || !/^RPH-[A-F0-9]{16}$/.test(code) ||
        typeof thread!=='string' || (!support && !uuid.test(thread)) ||
        (sending && (!body || typeof key!=='string' || !uuid.test(key)))) {
      return c.json({ error:'invalid_input' },400)
    }
    const { id,roles } = c.get('account')
    const messages = await transaction(c.env,async db => {
      // Lock the exact assignment or complaint so a concurrent closure cannot redirect a message.
      const { rows:[target] } = support
        ? await db.query(`SELECT q.order_id AS id,o.customer_id FROM app.complaints q
          JOIN app.orders o ON o.id=q.order_id JOIN app.handovers h ON h.order_id=o.id
          WHERE o.public_code=$1 AND q.status='open' AND ((o.customer_id=$2 AND $3)
            OR ($4 AND o.customer_id<>$2 AND h.partner_id<>$2)) FOR UPDATE OF q`,
          [code,id,roles.includes('customer'),roles.includes('admin')])
        : await db.query(`SELECT x.id,o.customer_id FROM app.order_assignments x
          JOIN app.orders o ON o.id=x.order_id JOIN app.partner_profiles p ON p.user_id=x.partner_id
          WHERE o.public_code=$1 AND x.id=$2 AND x.ended_at IS NULL
            AND ((o.customer_id=$3 AND $4) OR (x.partner_id=$3 AND $5 AND p.status='aktif'))
          FOR UPDATE OF x`,[code,thread,id,roles.includes('customer'),roles.includes('mitra')])
      if (!target) return null
      const column = support ? 'complaint_id' : 'assignment_id'
      if (sending) {
        const saved = await db.query(`INSERT INTO app.chat_messages(${column},sender_id,client_key,message)
          VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING id`,[target.id,id,key,body])
        if (saved.rowCount) await record(db,id,'message_sent',saved.rows[0].id,'chat')
        else {
          const replay = await db.query(`SELECT 1 FROM app.chat_messages WHERE ${column}=$1
            AND sender_id=$2 AND client_key=$3 AND message=$4`,[target.id,id,key,body])
          if (!replay.rowCount) return null
        }
      }
      const { rows } = await db.query(`SELECT id,message,created_at AS sent,
        CASE WHEN sender_id=$2 THEN 'Anda' WHEN sender_id=$3 THEN 'Pelanggan' ELSE $4::text END AS author
        FROM app.chat_messages WHERE ${column}=$1 AND created_at>now()-interval '30 days'
        ORDER BY created_at DESC,id DESC LIMIT 50`,[target.id,id,target.customer_id,support?'Admin':'Mitra'])
      return rows.reverse()
    })
    return messages ? c.json(messages) : c.json({ error:'chat_unavailable' },409)
  })
  return routes
}
