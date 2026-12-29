import { sql } from 'drizzle-orm'
import { bigint, boolean, check, foreignKey, jsonb, text, timestamp, unique, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import { appSchema } from './identity'
import { orders } from './orders'
import { quotes } from './quotes'

const id = () => uuid('id').primaryKey().defaultRandom()
const time = (name: string) => timestamp(name,{ withTimezone:true })
const provider = () => text('provider').notNull().default('local')
const created = () => time('created_at').notNull().defaultNow()

export const payments = appSchema.table('payments', {
  id: id(),
  order: uuid('order_id').notNull().references(() => orders.id),
  quote: uuid('quote_id').notNull(),
  provider: provider(),
  external: uuid('external_id').notNull().defaultRandom(),
  method: text('method').notNull(),
  amount: bigint('amount',{ mode:'bigint' }).notNull(),
  currency: text('currency').notNull().default('IDR'),
  status: text('status').notNull().default('pending'),
  created: created(),
  expires: time('expires_at').notNull(),
  paid: time('paid_at'),
  applied: time('applied_at'),
}, t => [
  foreignKey({ columns:[t.order,t.quote], foreignColumns:[quotes.order,quotes.id] }),
  unique('payment_reference').on(t.provider,t.external),
  uniqueIndex('applied_payment').on(t.order).where(sql`${t.applied} IS NOT NULL`),
  uniqueIndex('pending_payment').on(t.order).where(sql`${t.status}='pending'`),
  check('payment_terms', sql`${t.amount}>0 AND ${t.currency}='IDR' AND ${t.method} IN ('QRIS','VA')
    AND ${t.expires}>${t.created}`),
  check('payment_state', sql`(${t.status} IN ('pending','expired','failed') AND ${t.paid} IS NULL AND ${t.applied} IS NULL)
    OR (${t.status}='paid' AND ${t.paid} IS NOT NULL AND ${t.applied} IS NOT NULL)
    OR (${t.status}='reconcile' AND ${t.paid} IS NOT NULL AND ${t.applied} IS NULL)`),
])

export const paymentEvents = appSchema.table('payment_events', {
  id: id(), provider: provider(), event: uuid('event_id').notNull(),
  payment: uuid('payment_id').references(() => payments.id),
  reference: uuid('external_id').notNull(),
  kind: text('kind').notNull(),
  verified: boolean('verified').notNull(),
  outcome: text('outcome').notNull(),
  received: created(),
  amount: text('reported_amount').notNull(),
  currency: text('currency').notNull(),
}, t => [unique('provider_event').on(t.provider,t.event)])

export const receipts = appSchema.table('receipts', {
  id: id(), payment: uuid('payment_id').notNull().unique().references(() => payments.id),
  number: text('number').notNull().unique(),
  details: jsonb('details').notNull(),
  issued: created(),
})
