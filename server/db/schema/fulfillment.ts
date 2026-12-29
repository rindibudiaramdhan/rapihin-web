import { sql } from 'drizzle-orm'
import { bigint, check, foreignKey, index, integer, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core'
import { orders } from './orders'
import { appSchema } from './identity'
import { partnerProfiles } from './profiles'

const time = (name: string) => timestamp(name,{ withTimezone:true })
const money = (name: string) => bigint(name,{ mode:'bigint' }).notNull()

export const handovers = appSchema.table('handovers', {
  order: uuid('order_id').primaryKey().references(() => orders.id),
  partner: uuid('partner_id').notNull().references(() => partnerProfiles.userId),
  recipient: text('recipient').notNull(),
  note: text('note').notNull(),
  delivered: time('delivered_at').notNull().defaultNow(),
}, t => [
  unique('handover_partner').on(t.order,t.partner),
  check('handover_details',sql`length(trim(${t.recipient})) BETWEEN 1 AND 100 AND length(${t.note})<=180`),
])

export const earnings = appSchema.table('earnings', {
  id: uuid('id').primaryKey().defaultRandom(),
  order: uuid('order_id').notNull().unique(),
  partner: uuid('partner_id').notNull(),
  service: money('service_amount'),
  bps: integer('commission_bps').notNull(),
  fee: money('commission'),
  net: money('net_amount'),
  status: text('status').notNull().default('held'),
  eligible: time('eligible_at'),
  created: time('created_at').notNull().defaultNow(),
}, t => [
  foreignKey({ columns:[t.order,t.partner],foreignColumns:[handovers.order,handovers.partner] }),
  index('partner_earnings').on(t.partner,t.created),
  check('earning_state',sql`(${t.status}='held' AND ${t.eligible} IS NULL) OR
    (${t.status} IN ('available','reserved','paid') AND ${t.eligible} IS NOT NULL)`),
  check('earning_amounts',sql`${t.service}>0 AND ${t.bps} BETWEEN 0 AND 10000 AND
    ${t.fee}=round(${t.service}::numeric*${t.bps}/10000) AND ${t.net}=${t.service}-${t.fee}`),
])
