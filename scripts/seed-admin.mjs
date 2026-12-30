import { randomBytes, scryptSync } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { Client } from 'pg'
import target from '../server/staging-target.json' with { type: 'json' }

const localFile = new URL('../.local-db/admin.local.json', import.meta.url)

function localCredentials() {
  try {
    writeFileSync(localFile, JSON.stringify({
      username: 'admin', password: randomBytes(18).toString('base64url'),
    }, null, 2) + '\n', { flag: 'wx', mode: 0o600 })
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
  }
  return JSON.parse(readFileSync(localFile, 'utf8'))
}

export async function seedAdmin(db, { username, password }) {
  if (typeof username !== 'string' || !/^[a-z0-9][a-z0-9_.-]{2,63}$/.test(username) ||
      typeof password !== 'string' || password.trim().length < 16 || password.length > 128) {
    throw new Error('Gunakan username 3–64 karakter dan kata sandi 16–128 karakter.')
  }
  const salt = randomBytes(16)
  const hash = scryptSync(password, salt, 32, { N:32768, r:8, p:3, maxmem:64*1024*1024 })
  const stored = ['scrypt',32768,8,3,salt.toString('base64'),hash.toString('base64')].join('$')
  const email = 'seed-admin-' + username + '@example.invalid'
  await db.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',[email])
  const { rows:[existing] } = await db.query(`SELECT u.id, u.email_normalized, u.status,
    EXISTS(SELECT FROM app.user_roles ur JOIN app.roles r ON r.id=ur.role_id
      WHERE ur.user_id=u.id AND r.code='admin') AS admin
    FROM app.users u WHERE admin_username=$1 FOR UPDATE`,[username])
  if (existing) {
    if (existing.email_normalized !== email || existing.status !== 'active' || !existing.admin) {
      throw new Error('Konflik akun. Seeder tidak mengubah akun atau peran yang sudah ada.')
    }
    return false
  }
  const {rows:[user]} = await db.query(`INSERT INTO app.users
    (admin_username,password_hash,email_normalized,email_verified_at,display_name,status)
    VALUES ($1,$2,$3,now(),'Administrator','active') RETURNING id`,[username,stored,email])
  await db.query(`INSERT INTO app.user_roles(user_id,role_id)
    VALUES ($1,(SELECT id FROM app.roles WHERE code='admin'))`,[user.id])
  return true
}

export async function setupStaging(db) {
  const { rows:[row] } = await db.query(`SELECT current_setting('neon.project_id',true) project,
    current_setting('neon.branch_id',true) branch, current_setting('neon.endpoint_id',true) endpoint,
    current_database() AS db, current_user AS owner`)
  if (row.project !== target.project || row.branch !== target.branch ||
      row.endpoint !== target.host.split('.')[0] || row.db !== target.database || row.owner !== 'neondb_owner') {
    throw new Error('Identitas staging tidak sesuai.')
  }
  await db.query('SELECT pg_advisory_xact_lock(9102502)')
  await db.query('SET LOCAL ROLE rapihin_staging_migrator')
  await db.query("SET LOCAL rapihin.app_role = 'rapihin_staging_app'")
  await db.query('ALTER TABLE app.users ADD COLUMN IF NOT EXISTS password_hash text')
  const { rowCount } = await db.query(`SELECT FROM information_schema.columns
    WHERE table_schema='app' AND table_name='users' AND column_name='admin_username'`)
  if (!rowCount) await db.query(readFileSync(new URL('../db/migrations/0017_admin_login.sql', import.meta.url),'utf8'))
}

async function main(mode) {
  if (!['local','staging'].includes(mode)) throw new Error('Target tidak dikenal.')
  const staging = mode === 'staging'
  const credentials = staging ? {
    username:process.env.STAGING_ADMIN_USERNAME, password:process.env.STAGING_ADMIN_PASSWORD,
  } : localCredentials()
  if (staging && (!credentials.username || !credentials.password || !process.env.STAGING_OWNER_PASSWORD)) {
    throw new Error('Kredensial staging wajib diisi secara terpisah.')
  }
  const db = new Client(staging ? {
    host:target.host, port:5432, database:target.database, user:'neondb_owner',
    password:process.env.STAGING_OWNER_PASSWORD, ssl:{ rejectUnauthorized:true },
  } : {
    host:'127.0.0.1', port:5432, database:'rapihin_dev', user:'rapihin_dev_migrator',
    password:readFileSync(new URL('../.local-db/dev/migrator', import.meta.url),'utf8'), ssl:false,
  })
  await db.connect()
  try {
    await db.query('BEGIN')
    if (staging) await setupStaging(db)
    const created = await seedAdmin(db, credentials)
    await db.query('COMMIT')
    console.log(created ? 'Admin dibuat.' : 'Admin sudah ada. Kata sandi tidak diubah.')
    if (!staging) console.log('Kredensial lokal di .local-db/admin.local.json')
  } catch (error) {
    await db.query('ROLLBACK')
    throw error
  } finally { await db.end() }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv[2]).catch(error => {
    console.error('Seeder gagal.', error.code ?? error.message)
    process.exitCode = 1
  })
}
