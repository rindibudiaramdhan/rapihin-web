import assert from 'node:assert/strict'
import test from 'node:test'
import { checkCloudTarget, verifyTarget } from '../scripts/staging-target.mjs'

const pin = {
  hostname: 'staging.example.test', accessDomain: 'team.example.test',
  account: 'adf61519dfa2a79072cd16c4c49449f8', worker: 'rapihin-web-staging',
  organization: 'org-patient-queen-77813967', project: 'example-123', branch: 'br-example',
  host: 'ep-example.ap-southeast-1.aws.neon.tech', database: 'neondb',
  application: 'rapihin_staging_app', migrator: 'rapihin_staging_migrator', hyperdrive: 'a'.repeat(32),
}
const facts = { ...pin, role: pin.application, accessVerified: true, cacheDisabled: true, previewsEnabled: false }
test('Singapore cell must match the verified direct staging endpoint', () => {
  const observed = { ...facts, project: 'proud-shape-36088417', branch: 'br-aged-poetry-bs8xxfib',
    host: 'ep-aged-mud-bsd5fqhn.c-7.ap-southeast-1.aws.neon.tech', role: pin.migrator }
  checkCloudTarget(observed, 'migrate')
  assert.throws(() => checkCloudTarget({ ...observed, role: pin.application }, 'deploy'), /rejected/)
  for (const host of [observed.host.replace('c-7', 'c-8'), observed.host.replace('.c-7', '-pooler.c-7'),
    observed.host + '.example.test']) {
    assert.throws(() => checkCloudTarget({ ...observed, host }, 'migrate'), /rejected/)
  }
})
test('deployment requires an isolated Worker, protected access and uncached application binding', () => {
  verifyTarget(facts, 'deploy', pin)
  for (const [key, value] of Object.entries({
    account: '', worker: 'rapihin-web', organization: '', project: 'dry-lake-10512710',
    hostname: 'production.example.test', accessDomain: 'other.example.test', previewsEnabled: true,
    branch: 'br-other', host: 'ep-other.ap-southeast-1.aws.neon.tech', database: 'postgres',
    role: pin.migrator, hyperdrive: null, accessVerified: false, cacheDisabled: false,
  })) assert.throws(() => verifyTarget({ ...facts, [key]: value }, 'deploy', pin), /rejected/)
})
test('migration refuses production, incomplete pins, pooled host and the runtime role', () => {
  const migration = { ...facts, role: pin.migrator }
  verifyTarget(migration, 'migrate', pin)
  assert.throws(() => verifyTarget(facts, 'migrate', pin), /rejected/)
  for (const change of [{ project: 'dry-lake-10512710' }, { project: null }, { branch: null },
    { host: pin.host.replace('example.', 'example-pooler.') }, { worker: 'rapihin-web' }]) {
    assert.throws(() => verifyTarget({ ...migration, ...change }, 'migrate', { ...pin, ...change }), /rejected/)
  }
})
