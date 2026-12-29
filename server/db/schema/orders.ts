import { sql } from 'drizzle-orm'
import { bigint, boolean, check, index, integer, jsonb, primaryKey, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core'
import { appSchema, users } from './identity'
import { addresses, serviceAreas } from './areas'

const id = () => uuid('id').primaryKey().defaultRandom()
const time = (name: string) => timestamp(name, { withTimezone: true })
const money = (name: string) => bigint(name, { mode: 'bigint' }).notNull()
const catalog = () => ({
  id: id(), code: text('code').notNull().unique(), name: text('name').notNull(),
  active: boolean('active').notNull().default(true),
})
export const services = appSchema.table('services', catalog())
export const perfumes = appSchema.table('perfume_options', catalog())
const area = () => uuid('area_id').notNull().references(() => serviceAreas.id)
const service = () => uuid('service_id').notNull().references(() => services.id)
const pricing = () => ({
  unit: text('unit').notNull(), rate: money('rate'), minimum: integer('minimum').notNull(),
  delivery: money('delivery'), commission: integer('commission_bps').notNull(),
})

export const tariffs = appSchema.table('tariffs', {
  id: id(), service: service(), area: area(), ...pricing(),
  start: time('valid_from').notNull(), end: time('valid_until'),
}, t => [
  check('tariff_valid', sql`${t.unit} IN ('kg','pcs') AND ${t.rate}>0 AND ${t.minimum}>0
    AND ${t.delivery}>=0 AND ${t.commission} BETWEEN 0 AND 10000 AND ${t.start}<${t.end}`),
])

export const orders = appSchema.table('orders', {
  id: id(), code: text('public_code').notNull().unique(),
  customer: uuid('customer_id').notNull().references(() => users.id),
  area: area(), address: uuid('address_id').notNull().references(() => addresses.id),
  snapshot: jsonb('address_snapshot').notNull(),
  perfume: uuid('perfume_id').notNull().references(() => perfumes.id),
  perfumeName: text('perfume_name').notNull(),
  start: time('slot_start').notNull(), end: time('slot_end').notNull(),
  status: text('status').notNull().default('requested'), version: integer('version').notNull().default(1),
  key: uuid('idempotency_key').notNull(), hash: text('request_hash').notNull(),
  createdAt: time('created_at').notNull().defaultNow(),
}, t => [
  unique('orders_request').on(t.customer,t.key),
  index('customer_orders').on(t.customer,t.createdAt),
  check('order_valid', sql`${t.start}<${t.end} AND ${t.version}>0 AND ${t.status} IN
    ('requested','accepted','pickup','review','disputed','payment','paid','ironing','ready','returning','delivered','cancelled')`),
])

const order = () => uuid('order_id').notNull().references(() => orders.id)
export const items = appSchema.table('order_items', {
  id: id(), order: order().unique(), service: service(), name: text('name').notNull(),
  tariff: uuid('tariff_id').notNull().references(() => tariffs.id),
  ...pricing(), amount: integer('amount').notNull(), estimate: money('estimate'),
}, t => [unique('item_order_id').on(t.order,t.id),
  check('item_valid', sql`${t.estimate}>0 AND ${t.rate}>0 AND ${t.minimum}>0 AND ${t.delivery}>=0 AND
  ((${t.unit}='kg' AND ${t.amount} BETWEEN 500 AND 30000 AND ${t.amount}%100=0)
    OR (${t.unit}='pcs' AND ${t.amount}>0))`)])

export const histories = appSchema.table('order_status_histories', {
  order: order(), version: integer('version').notNull(),
  actor: uuid('actor_id').notNull().references(() => users.id),
  from: text('from_status'), to: text('to_status').notNull(), reason: text('reason').notNull(),
  createdAt: time('created_at').notNull().defaultNow(),
}, t => [primaryKey({ columns: [t.order,t.version] })])
