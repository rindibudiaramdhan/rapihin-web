import test from 'node:test'
import assert from 'node:assert/strict'
import target from '../../server/staging-target.json' with { type: 'json' }
import { digest } from '../../scripts/staging-migration.mjs'
import { docker, stagingFixture } from './staging-fixture.mjs'
const columns = `SELECT table_name, column_name, udt_name, is_nullable
  FROM information_schema.columns WHERE table_schema='app'
  ORDER BY table_name,column_name`
const constraints = `SELECT conrelid::regclass::text AS tab, conname, pg_get_constraintdef(oid) AS definition
  FROM pg_constraint WHERE connamespace='app'::regnamespace AND contype IN ('f','p','u','x')
  ORDER BY tab, conname`

test('clean baseline, local comparison, permissions, replay and restore', async t => {
  const { id, db, connect, local, run } = await stagingFixture(t)
  await assert.rejects(run(), /Staging identity rejected/)
  await db.query("SELECT set_config('neon.project_id',$1,false)", [target.project])
  const applied = await run()
  assert.deepEqual(applied, [{ version: 0, checksum: digest }])
  assert.deepEqual(await run(), applied)
  await db.query('RESET ROLE')
  await db.query("UPDATE rapihin_migrations.history SET checksum = 'unexpected'")
  await db.query('SET ROLE neondb_owner')
  await assert.rejects(run(), /Unknown migration history/)
  await db.query('RESET ROLE')
  await db.query('UPDATE rapihin_migrations.history SET checksum = $1', [digest])
  const excluded = ['complaint_files','refunds']
  const localColumns = (await local.query(columns)).rows
  assert.equal(new Set(localColumns.map(r => r.table_name)).size, 41)
  // Local OTP registration adds a credential that is absent from the immutable Access-only baseline.
  assert.deepEqual((await db.query(columns)).rows, localColumns.filter(r => !excluded.includes(r.table_name)
    && !(r.table_name === 'users' && ['password_hash','admin_username','admin_failures','admin_window'].includes(r.column_name))))
  assert.deepEqual((await db.query(constraints)).rows,
    (await local.query(constraints)).rows.filter(r => !excluded.includes(r.tab.replace('app.', ''))))
  t.diagnostic('41 local -> 39 cloud, matching names/types/nullability and PK, FK, unique, exclusion constraints')
  const names = (await db.query("SELECT tablename FROM pg_tables WHERE schemaname='app'")).rows
  for (const { tablename } of names) {
    assert.equal((await db.query('SELECT count(*)::int AS n FROM app.' + tablename)).rows[0].n,
      tablename === 'roles' ? 4 : 0, tablename)
  }
  await db.query('SET ROLE rapihin_staging_app')
  await db.query("INSERT INTO app.users(display_name,email_normalized) VALUES ('Uji','test@example.invalid')")
  await db.query("INSERT INTO app.customer_profiles SELECT id,'Uji' FROM app.users")
  await db.query("INSERT INTO app.user_roles(user_id,role_id) SELECT u.id,r.id FROM app.users u, app.roles r WHERE r.code='customer'")
  for (const sql of ['SELECT * FROM app.payments','SELECT * FROM rapihin_migrations.history',
    'CREATE TABLE app.forbidden(id int)', "INSERT INTO app.user_roles(user_id,role_id) SELECT u.id,r.id FROM app.users u, app.roles r WHERE r.code='admin'"]) {
    await assert.rejects(db.query(sql), { code: '42501' })
  }
  await db.query('RESET ROLE')
  await db.query('SET ROLE neondb_owner')
  assert.deepEqual(await run(), applied)
  await db.query('RESET ROLE')
  docker('exec',id,'pg_dump','-U','postgres','-Fc','-f','/tmp/cloud.dump','neondb')
  docker('exec',id,'pg_restore','--exit-on-error','-U','postgres','-d','restored','/tmp/cloud.dump')
  const restored = await connect('restored')
  for (const sql of [columns,constraints,'SELECT * FROM rapihin_migrations.history',
    "SELECT table_name,grantee,privilege_type FROM information_schema.role_table_grants WHERE table_schema='app' ORDER BY 1,2,3",
    "SELECT table_name,column_name,grantee,privilege_type FROM information_schema.column_privileges WHERE table_schema='app' ORDER BY 1,2,3,4",
    ...names.map(({tablename}) => 'SELECT * FROM app.' + tablename + ' ORDER BY 1')]) {
    assert.deepEqual((await restored.query(sql)).rows, (await db.query(sql)).rows)
  }
  t.diagnostic('replay before and after fixture, role isolation, restore and data comparison passed')
})
