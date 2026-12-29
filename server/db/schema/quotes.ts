import { sql } from 'drizzle-orm'
import { bigint, check, foreignKey, integer, text, timestamp, unique, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import { appSchema, users } from './identity'
import { items, orders } from './orders'

const revisionFields = () => ({
  id: uuid('id').primaryKey().defaultRandom(),
  order: uuid('order_id').notNull().references(() => orders.id),
  revision: integer('revision').notNull(),
  created: timestamp('created_at', { withTimezone:true }).notNull().defaultNow(),
})

export const measurements = appSchema.table('order_weight_records', {
  ...revisionFields(),
  item: uuid('item_id').notNull(),
  actor: uuid('actor_id').notNull().references(() => users.id),
  unit: text('unit').notNull(),
  amount: integer('amount').notNull(),
}, t => [
  unique('measurement_revision').on(t.order,t.revision),
  unique('measurement_source').on(t.order,t.id,t.revision),
  foreignKey({ columns:[t.order,t.item], foreignColumns:[items.order,items.id] }),
  check('measurement_valid', sql`${t.revision}>0 AND ((${t.unit}='kg' AND ${t.amount} BETWEEN 500 AND 30000
    AND ${t.amount}%100=0) OR (${t.unit}='pcs' AND ${t.amount}>0))`),
])

const amount = (name: string) => bigint(name,{ mode:'bigint' }).notNull()
export const quotes = appSchema.table('order_quotes', {
  ...revisionFields(),
  measurement: uuid('measurement_id').notNull(),
  subtotal: amount('subtotal'),
  delivery: amount('delivery'),
  total: amount('total'),
  decision: text('decision').notNull().default('pending'),
  decidedAt: timestamp('decided_at', { withTimezone:true }),
  decidedBy: uuid('decided_by').references(() => users.id),
  reason: text('reason'),
}, t => [
  unique('quote_revision').on(t.order,t.revision),
  unique('quote_order_id').on(t.order,t.id),
  foreignKey({ name:'quote_measurement', columns:[t.order,t.measurement,t.revision],
    foreignColumns:[measurements.order,measurements.id,measurements.revision] }),
  uniqueIndex('accepted_quote').on(t.order).where(sql`${t.decision}='approved'`),
  uniqueIndex('open_quote').on(t.order).where(sql`${t.decision}='pending'`),
  check('quote_amounts', sql`${t.subtotal}>0 AND ${t.delivery}>=0 AND ${t.total}=${t.subtotal}+${t.delivery}`),
  check('quote_decision', sql`(${t.decision}='pending' AND ${t.decidedAt} IS NULL AND ${t.decidedBy} IS NULL AND ${t.reason} IS NULL)
    OR (${t.decidedAt} IS NOT NULL AND ${t.decidedBy} IS NOT NULL AND
      ((${t.decision}='approved' AND ${t.reason} IS NULL) OR
       (${t.decision}='disputed' AND ${t.reason} IS NOT NULL AND length(trim(${t.reason})) BETWEEN 1 AND 300)))`),
])
