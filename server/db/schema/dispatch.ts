import { sql } from 'drizzle-orm'
import { check, index, timestamp, text, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import { appSchema } from './identity'
import { orders } from './orders'
import { partnerProfiles } from './profiles'

const time = (name: string) => timestamp(name, { withTimezone: true })
const pair = () => ({
  id: uuid('id').primaryKey().defaultRandom(),
  order: uuid('order_id').notNull().references(() => orders.id),
  partner: uuid('partner_id').notNull().references(() => partnerProfiles.userId),
})

export const offers = appSchema.table('order_offers', {
  ...pair(),
  created: time('created_at').notNull().defaultNow(),
  expires: time('expires_at').notNull(),
  state: text('state').notNull().default('pending'),
  responded: time('responded_at'),
}, t => [
  check('offer_valid', sql`${t.expires}>${t.created} AND ${t.state} IN ('pending','accepted','declined','expired','closed')`),
  uniqueIndex('one_pending_offer').on(t.order,t.partner).where(sql`${t.state}='pending'`),
  index('partner_inbox').on(t.partner,t.state,t.expires),
])

export const assignments = appSchema.table('order_assignments', {
  ...pair(),
  offer: uuid('offer_id').notNull().unique().references(() => offers.id),
  accepted: time('accepted_at').notNull().defaultNow(),
  ended: time('ended_at'),
  reason: text('end_reason'),
}, t => [
  uniqueIndex('one_order_assignment').on(t.order).where(sql`${t.ended} IS NULL`),
  uniqueIndex('one_partner_assignment').on(t.partner).where(sql`${t.ended} IS NULL`),
])
