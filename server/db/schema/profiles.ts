import { sql } from 'drizzle-orm'
import { boolean, check, index, integer, primaryKey, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core'
import { appSchema, users } from './identity'

const owner = () => uuid('user_id').primaryKey().references(() => users.id)
const partner = () => uuid('partner_id').notNull().references(() => partnerProfiles.userId)
const created = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow()

export const customerProfiles = appSchema.table('customer_profiles', {
  userId: owner(),
  preferredName: text('preferred_name').notNull(),
}, t => [check('valid_name', sql`length(trim(${t.preferredName})) between 1 and 60`)])

export const partnerProfiles = appSchema.table('partner_profiles', {
  userId: owner(),
  experience: text('experience').notNull(),
  vehicle: text('vehicle').notNull(),
  revision: integer('revision').notNull().default(1),
  status: text('status').notNull().default('verifikasi'),
}, t => [
  check('profile_fields', sql`${t.revision}>0 AND length(trim(${t.experience})) between 1 and 300
    AND length(trim(${t.vehicle})) between 1 and 60`),
  check('partner_status', sql`${t.status} IN ('verifikasi','revisi','ditolak','training','aktif','ditangguhkan')`),
  index('review_queue').on(t.status, t.userId),
])

export const verifications = appSchema.table('hr_verifications', {
  partnerId: partner(),
  revision: integer('revision').notNull(),
  reviewer: uuid('reviewer_id').notNull().references(() => users.id),
  decision: text('decision').notNull(),
  reason: text('reason').notNull(),
  createdAt: created(),
}, t => [
  primaryKey({ columns: [t.partnerId, t.revision] }),
  check('review_valid', sql`${t.reviewer}<>${t.partnerId} AND ${t.revision}>0
    AND ${t.decision} IN ('revisi','ditolak','training') AND length(trim(${t.reason})) between 1 and 300`),
])

export const materials = appSchema.table('training_materials', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: text('code').notNull(),
  version: integer('version').notNull(),
  content: text('content').notNull(),
  required: boolean('required').notNull(),
}, t => [unique().on(t.code, t.version)])

export const progress = appSchema.table('training_progress', {
  partnerId: partner(),
  material: uuid('material_id').notNull().references(() => materials.id),
  createdAt: created(),
}, t => [primaryKey({ columns: [t.partnerId, t.material] })])
