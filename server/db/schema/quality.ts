import { sql } from 'drizzle-orm'
import { bigint, boolean, check, index, integer, primaryKey, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core'
import { assignments } from './dispatch'
import { payments } from './payments'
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

export const complaintEvents = appSchema.table('complaint_events',{
  order:uuid('order_id').notNull().references(() => complaints.order),
  version:integer('version').notNull(), author:actor('actor_id').notNull(),
  action:text('action').notNull(), note:text('note').notNull(), created:created(),
},t => [
  primaryKey({ columns:[t.order,t.version] }),
  check('complaint_event_valid',sql`${t.version}>0 AND ${t.action} IN ('report','resolve','escalate','reopen')
    AND length(trim(${t.note})) BETWEEN 1 AND 500`),
])

export const chatMessages = appSchema.table('chat_messages',{
  id:uuid('id').primaryKey().defaultRandom(),
  assignment:uuid('assignment_id').references(() => assignments.id),
  complaint:uuid('complaint_id').references(() => complaints.order),
  sender:actor('sender_id').notNull(), key:uuid('client_key').notNull(),
  message:text('message').notNull(), created:created(),
}, t => [
  check('chat_target',sql`num_nonnulls(${t.assignment},${t.complaint})=1 AND length(trim(${t.message})) BETWEEN 1 AND 500`),
  unique('assignment_message').on(t.assignment,t.sender,t.key),
  unique('support_message').on(t.complaint,t.sender,t.key),
])

export const refunds = appSchema.table('refunds',{
  payment:uuid('payment_id').primaryKey().references(() => payments.id),
  order:uuid('order_id').notNull().unique().references(() => complaints.order),
  key:uuid('request_key').notNull().unique(), admin:actor('admin_id').notNull(),
  amount:bigint('amount',{ mode:'bigint' }).notNull(), reason:text('reason').notNull(),
  status:text('status').notNull().default('simulated'), created:created(),
},t => [check('refund_valid',sql`${t.amount}>0 AND ${t.status}='simulated'
  AND length(trim(${t.reason})) BETWEEN 1 AND 500`)])

export const complaintFiles = appSchema.table('complaint_files',{
  order:uuid('order_id').primaryKey().references(() => complaints.order),
  width:integer('width').notNull(), height:integer('height').notNull(),
  rgb:text('rgb').notNull(), created:created(),
},t => [check('complaint_pixels',sql`${t.width} BETWEEN 1 AND 512 AND ${t.height} BETWEEN 1 AND 512
  AND length(${t.rgb})=4*${t.width}*${t.height} AND ${t.rgb} !~ '[^A-Za-z0-9+/]'`)])
