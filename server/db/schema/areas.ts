import { sql } from 'drizzle-orm'
import { boolean, check, index, primaryKey, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import { appSchema, users } from './identity'
import { partnerProfiles } from './profiles'

export const serviceAreas = appSchema.table('service_areas', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  active: boolean('active').notNull().default(true),
})

const area = () => uuid('area_id').notNull().references(() => serviceAreas.id)
const partner = () => uuid('partner_id').notNull().references(() => partnerProfiles.userId)

export const addresses = appSchema.table('addresses', {
  id: uuid('id').primaryKey().defaultRandom(),
  customer: uuid('customer_id').notNull().references(() => users.id),
  area: area(),
  label: text('label').notNull(),
  recipient: text('recipient').notNull(),
  phone: text('phone').notNull(),
  street: text('street').notNull(),
  note: text('note').notNull().default(''),
  main: boolean('is_main').notNull().default(false),
  archived: timestamp('archived_at', { withTimezone: true }),
}, t => [
  uniqueIndex('customer_main_address').on(t.customer).where(sql`${t.main} AND ${t.archived} IS NULL`),
  index('customer_addresses').on(t.customer),
  check('address_fields', sql`length(trim(${t.label})) between 1 and 40
    AND length(trim(${t.recipient})) between 1 and 100 AND length(trim(${t.street})) between 1 and 300
    AND length(${t.note})<=200 AND ${t.phone} ~ '^[+]628[0-9]{7,12}$'`),
])

export const partnerAreas = appSchema.table('partner_service_areas', {
  partner: partner(),
  area: area(),
}, t => [
  primaryKey({ columns: [t.partner, t.area] }),
  index('partners_by_area').on(t.area, t.partner),
])

export const availability = appSchema.table('partner_availability', {
  partner: partner().primaryKey(),
  available: boolean('available').notNull().default(false),
  changed: timestamp('changed_at', { withTimezone: true }).notNull().defaultNow(),
})
