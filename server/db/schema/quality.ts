import { sql } from 'drizzle-orm'
import { boolean, check, index, integer, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { appSchema, users } from './identity'
import { handovers } from './fulfillment'

const order = () => uuid('order_id').primaryKey().references(() => handovers.order)
const actor = (name: string) => uuid(name).references(() => users.id)
const created = () => timestamp('created_at',{ withTimezone:true }).notNull().defaultNow()

export const ratings = appSchema.table('ratings',{
  order:order(), customer:actor('customer_id').notNull(), score:integer('score').notNull(), created:created(),
},t => [check('rating_range',sql`${t.score} BETWEEN 1 AND 5`)])

export const ratingModerations = appSchema.table('rating_moderations',{
  order:uuid('order_id').notNull().references(() => ratings.order),
  version:integer('version').notNull(), hidden:boolean('hidden').notNull(),
  reason:text('reason').notNull(), admin:actor('admin_id').notNull(), created:created(),
},t => [
  primaryKey({ columns:[t.order,t.version] }),
  check('moderation_valid',sql`${t.version}>0 AND length(trim(${t.reason})) BETWEEN 1 AND 300`),
])

export const complaints = appSchema.table('complaints',{
  order:order(), customer:actor('customer_id').notNull(), category:text('category').notNull(),
  detail:text('detail').notNull(), created:created(), status:text('status').notNull().default('open'),
  admin:actor('admin_id'), resolution:text('resolution'), resolved:timestamp('resolved_at',{ withTimezone:true }),
},t => [
  index('complaint_queue').on(t.status,t.created),
  check('complaint_input',sql`${t.category} IN ('quality','damage','missing','other')
    AND length(trim(${t.detail})) BETWEEN 1 AND 500`),
  check('complaint_state',sql`(${t.status}='open' AND ${t.admin} IS NULL AND ${t.resolution} IS NULL AND ${t.resolved} IS NULL)
    OR (${t.status}='resolved' AND ${t.admin} IS NOT NULL AND ${t.admin}<>${t.customer}
      AND ${t.resolution} IS NOT NULL AND length(trim(${t.resolution})) BETWEEN 1 AND 500 AND ${t.resolved} IS NOT NULL)`),
])

export const complaintFiles = appSchema.table('complaint_files',{
  order:uuid('order_id').primaryKey().references(() => complaints.order),
  width:integer('width').notNull(), height:integer('height').notNull(),
  rgb:text('rgb').notNull(), created:created(),
},t => [check('complaint_pixels',sql`${t.width} BETWEEN 1 AND 512 AND ${t.height} BETWEEN 1 AND 512
  AND length(${t.rgb})=4*${t.width}*${t.height} AND ${t.rgb} !~ '[^A-Za-z0-9+/]'`)])
