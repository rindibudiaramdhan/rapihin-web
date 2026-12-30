import { sql } from 'drizzle-orm'
import {
  check, index, integer, pgPolicy, pgSchema, primaryKey, text, timestamp, uuid,
} from 'drizzle-orm/pg-core'

export const appSchema = pgSchema('app')
const id = () => uuid('id').primaryKey().defaultRandom()
const time = (name: string) => timestamp(name, { withTimezone: true })
const created = () => time('created_at').notNull().defaultNow()

export const users = appSchema.table('users', {
  id: id(),
  phone: text('phone_e164').unique(),
  email: text('email_normalized').unique(),
  phoneVerifiedAt: time('phone_verified_at'),
  emailVerifiedAt: time('email_verified_at'),
  displayName: text('display_name').notNull(),
  passwordHash: text('password_hash'),
  adminUsername: text('admin_username').unique(),
  adminFailures: integer('admin_failures').notNull().default(0),
  adminWindow: time('admin_window'),
  status: text('status').notNull().default('pending'),
  version: integer('version').notNull().default(1),
  createdAt: created(),
  updatedAt: time('updated_at').notNull().defaultNow(),
}, t => [
  check('contact_required', sql`${t.phone} IS NOT NULL OR ${t.email} IS NOT NULL`),
  check('users_admin_username_check', sql`${t.adminUsername} ~ '^[a-z0-9][a-z0-9_.-]{2,63}$'`),
  check('phone_format', sql`${t.phone} ~ '^[+][1-9][0-9]{1,14}$'`),
  check('email_format', sql`${t.email} = lower(${t.email}) AND ${t.email} ~ '^[^@[:space:]]+@[^@[:space:]]+$'`),
  check('phone_present', sql`${t.phoneVerifiedAt} IS NULL OR ${t.phone} IS NOT NULL`),
  check('email_present', sql`${t.emailVerifiedAt} IS NULL OR ${t.email} IS NOT NULL`),
  check('user_status', sql`${t.status} IN ('pending', 'active', 'suspended', 'disabled')`),
  check('active_verified', sql`${t.status} <> 'active' OR ${t.phoneVerifiedAt} IS NOT NULL OR ${t.emailVerifiedAt} IS NOT NULL`),
  check('user_fields', sql`btrim(${t.displayName}) <> '' AND ${t.version} > 0`),
])

export const roles = appSchema.table('roles', {
  id: id(),
  code: text('code').notNull().unique(),
  createdAt: created(),
}, t => [check('role_code', sql`${t.code} IN ('customer', 'mitra', 'hr', 'admin')`)])

const userRef = (name: string) => uuid(name).references(() => users.id, { onDelete: 'restrict' })

export const userRoles = appSchema.table('user_roles', {
  userId: userRef('user_id').notNull(),
  roleId: uuid('role_id').notNull().references(() => roles.id, { onDelete: 'restrict' }),
  grantedBy: userRef('granted_by'),
  grantedAt: time('granted_at').notNull().defaultNow(),
}, t => [
  primaryKey({ columns: [t.userId, t.roleId] }),
  index('user_roles_role').on(t.roleId),
  pgPolicy('read_memberships', { for: 'select', using: sql`true` }),
  pgPolicy('public_registration', {
    for: 'insert',
    withCheck: sql`granted_by IS NULL AND role_id IN
      (SELECT id FROM app.roles WHERE code IN ('customer', 'mitra'))`,
  }),
]).enableRLS()

export const sessions = appSchema.table('sessions', {
  id: id(),
  userId: userRef('user_id').notNull(),
  tokenHash: text('token_hash').notNull().unique(),
  createdAt: created(),
  expiresAt: time('expires_at').notNull(),
  revokedAt: time('revoked_at'),
}, t => [
  check('session_digest', sql`${t.tokenHash} ~ '^[0-9a-f]{64}$'`),
  check('session_window', sql`${t.expiresAt} > ${t.createdAt} AND ${t.revokedAt} >= ${t.createdAt}`),
  index('sessions_by_user').on(t.userId, t.expiresAt).where(sql`${t.revokedAt} IS NULL`),
])

export const authChallenges = appSchema.table('auth_challenges', {
  id: id(),
  userId: userRef('user_id'),
  purpose: text('purpose').notNull(),
  channel: text('channel').notNull(),
  destinationHash: text('destination_hash').notNull(),
  providerRef: text('provider_ref').notNull().unique(),
  attempts: integer('attempts').notNull().default(0),
  maxAttempts: integer('max_attempts').notNull(),
  createdAt: created(),
  expiresAt: time('expires_at').notNull(),
  consumedAt: time('consumed_at'),
}, t => [
  check('challenge_purpose', sql`${t.purpose} IN ('register', 'login', 'recovery')`),
  check('challenge_channel', sql`${t.channel} IN ('phone', 'email')`),
  check('destination_digest', sql`${t.destinationHash} ~ '^[0-9a-f]{64}$'`),
  check('attempt_limit', sql`${t.maxAttempts} > 0 AND ${t.attempts} BETWEEN 0 AND ${t.maxAttempts}`),
  check('challenge_window', sql`${t.expiresAt} > ${t.createdAt} AND
    ${t.consumedAt} >= ${t.createdAt} AND ${t.consumedAt} < ${t.expiresAt}`),
  index('challenges_lookup').on(t.destinationHash, t.purpose, t.createdAt),
])

export const auditLogs = appSchema.table('audit_logs', {
  id: id(),
  actorId: userRef('actor_id'), // NULL for system events.
  action: text('action').notNull(),
  objectType: text('object_type').notNull(),
  objectId: uuid('object_id').notNull(),
  requestId: text('request_id').notNull(),
  outcome: text('outcome').notNull(),
  reasonCode: text('reason_code'),
  createdAt: created(),
}, t => [
  check('audit_outcome', sql`${t.outcome} IN ('success', 'denied', 'failure')`),
  index('audit_object').on(t.objectType, t.objectId, t.createdAt),
  index('audit_request').on(t.requestId),
])
