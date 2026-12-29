import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { Client } from 'pg'

const secret = role => readFileSync(new URL('../../.local-db/test/' + role, import.meta.url), 'utf8')

export async function authFixture(ids, key = randomBytes(32).toString('hex')) {
  const db = new Client({ host: '127.0.0.1', port: 5433, database: 'rapihin_test',
    user: 'rapihin_test_migrator', password: secret('migrator'), ssl: false })
  await db.connect()
  async function cleanup() {
    try {
      // Only identities created by this test's successful registration events.
      const { rows } = await db.query(`SELECT actor_id FROM app.audit_logs WHERE action='register'
        AND outcome='success' AND object_id=ANY($1::uuid[])`, [ids])
      const users = rows.map(row => row.actor_id)
      await db.query('BEGIN')
      await db.query('DELETE FROM app.chat_messages WHERE sender_id=ANY($1)', [users])
      await db.query('DELETE FROM app.complaint_files WHERE order_id IN (SELECT order_id FROM app.complaints WHERE customer_id=ANY($1))', [users])
      await db.query('DELETE FROM app.refunds WHERE order_id IN (SELECT order_id FROM app.complaints WHERE customer_id=ANY($1))', [users])
      await db.query('DELETE FROM app.complaint_events WHERE order_id IN (SELECT order_id FROM app.complaints WHERE customer_id=ANY($1))', [users])
      await db.query('DELETE FROM app.complaints WHERE customer_id=ANY($1)', [users])
      await db.query('DELETE FROM app.rating_moderations WHERE order_id IN (SELECT order_id FROM app.ratings WHERE customer_id=ANY($1))', [users])
      await db.query('DELETE FROM app.ratings WHERE customer_id=ANY($1)', [users])
      await db.query('DELETE FROM app.wallet_transactions WHERE wallet_id=ANY($1)', [users])
      await db.query('DELETE FROM app.withdrawal_items WHERE withdrawal_id IN (SELECT id FROM app.withdrawals WHERE wallet_id=ANY($1))', [users])
      await db.query('DELETE FROM app.withdrawals WHERE wallet_id=ANY($1)', [users])
      await db.query('DELETE FROM app.wallets WHERE partner_id=ANY($1)', [users])
      await db.query('DELETE FROM app.earnings WHERE order_id IN (SELECT id FROM app.orders WHERE customer_id=ANY($1))', [users])
      await db.query('DELETE FROM app.handovers WHERE order_id IN (SELECT id FROM app.orders WHERE customer_id=ANY($1))', [users])
      const payments = 'SELECT p.id FROM app.payments p JOIN app.orders o ON p.order_id=o.id WHERE o.customer_id=ANY($1)'
      await db.query('DELETE FROM app.receipts WHERE payment_id IN (' + payments + ')', [users])
      await db.query('DELETE FROM app.payment_events WHERE payment_id IN (' + payments + ')', [users])
      await db.query('DELETE FROM app.payments WHERE id IN (' + payments + ')', [users])
      await db.query('DELETE FROM app.order_quotes WHERE order_id IN (SELECT id FROM app.orders WHERE customer_id=ANY($1))', [users])
      await db.query('DELETE FROM app.order_weight_records WHERE order_id IN (SELECT id FROM app.orders WHERE customer_id=ANY($1))', [users])
      await db.query('DELETE FROM app.order_assignments WHERE partner_id=ANY($1) OR order_id IN (SELECT id FROM app.orders WHERE customer_id=ANY($1))', [users])
      await db.query('DELETE FROM app.order_offers WHERE partner_id=ANY($1) OR order_id IN (SELECT id FROM app.orders WHERE customer_id=ANY($1))', [users])
      await db.query('DELETE FROM app.order_status_histories WHERE order_id IN (SELECT id FROM app.orders WHERE customer_id=ANY($1))', [users])
      await db.query('DELETE FROM app.order_items WHERE order_id IN (SELECT id FROM app.orders WHERE customer_id=ANY($1))', [users])
      await db.query('DELETE FROM app.orders WHERE customer_id=ANY($1)', [users])
      await db.query('DELETE FROM app.addresses WHERE customer_id=ANY($1)', [users])
      await db.query('DELETE FROM app.partner_service_areas WHERE partner_id=ANY($1)', [users])
      await db.query('DELETE FROM app.partner_availability WHERE partner_id=ANY($1)', [users])
      await db.query('DELETE FROM app.training_progress WHERE partner_id=ANY($1)', [users])
      await db.query('DELETE FROM app.hr_verifications WHERE partner_id=ANY($1)', [users])
      await db.query('DELETE FROM app.partner_profiles WHERE user_id=ANY($1)', [users])
      await db.query('DELETE FROM app.customer_profiles WHERE user_id=ANY($1)', [users])
      await db.query('DELETE FROM app.audit_logs WHERE actor_id=ANY($1) OR object_id=ANY($2)', [users, ids])
      await db.query('DELETE FROM app.auth_challenges WHERE id=ANY($1)', [ids])
      await db.query('DELETE FROM app.sessions WHERE user_id=ANY($1)', [users])
      await db.query('DELETE FROM app.user_roles WHERE user_id=ANY($1)', [users])
      await db.query('DELETE FROM app.users WHERE id=ANY($1)', [users])
      await db.query('COMMIT')
    } finally { await db.end() }
  }
  const bindings = { APP_ENV: 'test', LOCAL_DB_PASSWORD: secret('app'), LOCAL_OTP_KEY: key,
    LOCAL_PAYMENT_KEY: randomBytes(32).toString('hex') }
  return { db, bindings, cleanup }
}
