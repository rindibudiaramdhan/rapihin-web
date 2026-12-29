import { sql } from 'drizzle-orm'
import { bigint, check, index, primaryKey, text, timestamp, unique, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import { appSchema } from './identity'
import { partnerProfiles } from './profiles'
import { earnings } from './fulfillment'

const time = (name: string) => timestamp(name,{ withTimezone:true })
const created = () => time('created_at').notNull().defaultNow()
const money = (name: string) => bigint(name,{ mode:'bigint' }).notNull()
const id = () => uuid('id').primaryKey().defaultRandom()

export const wallets = appSchema.table('wallets', {
  partner: uuid('partner_id').primaryKey().references(() => partnerProfiles.userId),
  currency: text('currency').notNull().default('IDR'),
  created: created(),
}, t => [check('wallet_idr',sql`${t.currency}='IDR'`)])

const wallet = () => uuid('wallet_id').notNull().references(() => wallets.partner)

export const withdrawals = appSchema.table('withdrawals', {
  id: id(), wallet: wallet(), amount: money('amount'), key: uuid('request_key').notNull(),
  reference: uuid('transfer_ref').notNull().defaultRandom().unique(),
  destination: text('destination').notNull().default('SIM-LOCAL'),
  status: text('status').notNull().default('pending'),
  created: created(), finished: time('finished_at'),
}, t => [
  unique('withdrawal_key').on(t.wallet,t.key),
  uniqueIndex('one_open_transfer').on(t.wallet).where(sql`${t.status} IN ('pending','unknown')`),
  check('transfer_local',sql`${t.amount}>0 AND ${t.destination}='SIM-LOCAL'`),
  check('transfer_state',sql`(${t.status} IN ('pending','unknown') AND ${t.finished} IS NULL)
    OR (${t.status} IN ('failed','paid') AND ${t.finished} IS NOT NULL)`),
])

export const withdrawalItems = appSchema.table('withdrawal_items', {
  withdrawal: uuid('withdrawal_id').notNull().references(() => withdrawals.id),
  earning: uuid('earning_id').notNull().references(() => earnings.id),
  released: time('released_at'),
}, t => [
  primaryKey({ columns:[t.withdrawal,t.earning] }),
  uniqueIndex('allocated_earning').on(t.earning).where(sql`${t.released} IS NULL`),
])

export const walletTransactions = appSchema.table('wallet_transactions', {
  id: id(), wallet: wallet(), created: created(), kind: text('kind').notNull(),
  earning: uuid('earning_id').references(() => earnings.id),
  withdrawal: uuid('withdrawal_id').references(() => withdrawals.id),
  available: money('available_delta'), held: money('held_delta'),
}, t => [
  index('wallet_history').on(t.wallet,t.created,t.id),
  unique('earning_event').on(t.earning,t.kind),
  unique('transfer_event').on(t.withdrawal,t.kind),
  uniqueIndex('one_transfer_result').on(t.withdrawal).where(sql`${t.kind} IN ('failed','paid')`),
  check('ledger_source',sql`(${t.kind} IN ('earned','release') AND ${t.earning} IS NOT NULL AND ${t.withdrawal} IS NULL)
    OR (${t.kind} IN ('reserve','failed','paid') AND ${t.withdrawal} IS NOT NULL AND ${t.earning} IS NULL)`),
  check('ledger_deltas',sql`(${t.kind}='earned' AND ${t.available}=0 AND ${t.held}>=0)
    OR (${t.kind} IN ('release','failed') AND ${t.available}>0 AND ${t.available}=-${t.held})
    OR (${t.kind}='reserve' AND ${t.available}<0 AND ${t.available}=-${t.held})
    OR (${t.kind}='paid' AND ${t.available}=0 AND ${t.held}<0)`),
])
