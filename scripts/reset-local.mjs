import { readFileSync } from 'node:fs'
import { createInterface } from 'node:readline/promises'
import { pathToFileURL } from 'node:url'
import { Client } from 'pg'

function databaseName(target) {
  if (target !== 'dev' && target !== 'test') throw new Error('Target lokal harus dev atau test.')
  return 'rapihin_' + target
}

export async function resetLocal(client, target, confirm) {
  const database = databaseName(target)
  const role = database + '_migrator'
  const { rows: [identity] } = await client.query(`
    SELECT current_database() AS db, current_user AS role, pg_get_userbyid(nspowner) AS owner
    FROM pg_namespace WHERE nspname = 'app'`)
  if (client.host !== '127.0.0.1' || identity?.db !== database || identity.role !== role || identity.owner !== role) {
    throw new Error('Identitas database lokal tidak sesuai.')
  }

  const { rows: [counts] } = await client.query(`
    SELECT (SELECT count(*) FROM app.users) AS accounts,
           (SELECT count(*) FROM app.auth_challenges) AS challenges,
           (SELECT count(*) FROM app.orders) AS orders`)
  if (!await confirm(database, counts)) return false

  await client.query('BEGIN')
  try {
    await client.query("SET LOCAL lock_timeout = '5s'")
    // Serialize against migrate-local.mjs. Do not cascade into new or unrelated tables.
    await client.query('SELECT pg_advisory_xact_lock(9102501)')
    await client.query(`TRUNCATE TABLE
      app.users, app.user_roles, app.sessions, app.auth_challenges, app.audit_logs,
      app.customer_profiles, app.partner_profiles, app.hr_verifications, app.training_progress,
      app.addresses, app.partner_availability, app.partner_service_areas,
      app.orders, app.order_items, app.order_status_histories, app.order_assignments,
      app.order_offers, app.order_quotes, app.order_weight_records, app.handovers,
      app.payments, app.payment_events, app.receipts, app.refunds, app.earnings,
      app.wallets, app.wallet_transactions, app.withdrawals, app.withdrawal_items,
      app.complaints, app.complaint_files, app.complaint_events, app.ratings,
      app.rating_moderations, app.chat_messages
      RESTRICT`)
    await client.query('COMMIT')
    return true
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  }
}

async function main() {
  const [target, flag, ...extra] = process.argv.slice(2)
  const database = databaseName(target)
  if (extra.length || (flag !== undefined && flag !== '--dry-run')) {
    throw new Error('Hanya opsi --dry-run yang tersedia.')
  }
  const client = new Client({
    host: '127.0.0.1', port: target === 'dev' ? 5432 : 5433,
    database, user: database + '_migrator', ssl: false, connectionTimeoutMillis: 5000,
    password: readFileSync(new URL(`../.local-db/${target}/migrator`, import.meta.url), 'utf8'),
  })
  try {
    await client.connect()
    const done = await resetLocal(client, target, async (name, counts) => {
      console.log(`${name} · ${counts.accounts} akun, ${counts.challenges} permintaan OTP, ${counts.orders} pesanan.`)
      console.log('Reset menghapus seluruh akun semua peran, sesi, OTP, transaksi, chat dan riwayat lokal secara permanen.')
      if (flag === '--dry-run') return false
      if (!process.stdin.isTTY) throw new Error('Gunakan terminal interaktif untuk konfirmasi.')
      const prompt = createInterface({ input: process.stdin, output: process.stdout })
      try {
        return (await prompt.question('Ketik RESET untuk melanjutkan, atau Enter untuk batal: ')) === 'RESET'
      } finally { prompt.close() }
    })
    console.log(done ? 'Reset selesai. Muat ulang halaman registrasi untuk menguji kembali.' : 'Tidak ada data yang diubah.')
  } finally { await client.end() }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    console.error('Reset gagal.', error.message)
    process.exitCode = 1
  })
}
