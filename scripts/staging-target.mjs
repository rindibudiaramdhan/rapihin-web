import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'

const read = file => JSON.parse(readFileSync(new URL('../server/' + file, import.meta.url), 'utf8'))
const pinned = read('staging-target.json')

export function validateWorker(config, bindingId = pinned.hyperdrive) {
  const allowed = {
    name: 'rapihin-web-staging', main: 'staging.ts', compatibility_date: '2026-12-01',
    compatibility_flags: ['nodejs_compat'], workers_dev: true, preview_urls: false,
    vars: { APP_ENV: 'staging' },
    services: [{ binding: 'NOTIFICATIONS', service: 'rapihin-notification-staging' }],
    assets: { directory: '../dist-staging',
      run_worker_first: ['/api', '/api/*', '/customer/api', '/customer/api/*'] },
  }
  if (bindingId) allowed.hyperdrive = [{ binding: 'HYPERDRIVE', id: bindingId }]
  if (!isDeepStrictEqual(config, allowed)) throw new Error('Unexpected staging configuration')
}

// Compare independently observed provider metadata, never accept a connection URL as authority.
export function verifyTarget(observed, operation, expected = pinned) {
  const deploy = operation === 'deploy'
  const role = deploy ? expected.application : expected.migrator
  if ((!deploy && operation !== 'migrate') ||
      expected.account !== 'adf61519dfa2a79072cd16c4c49449f8' ||
      expected.organization !== 'org-patient-queen-77813967' ||
      expected.worker !== 'rapihin-web-staging' || expected.database !== 'neondb' ||
      expected.application !== 'rapihin_staging_app' || expected.migrator !== 'rapihin_staging_migrator' ||
      !expected.project || expected.project === 'dry-lake-10512710' ||
      !/^br-[a-z0-9-]+$/.test(expected.branch) ||
      !/^ep-[a-z0-9-]+\.(?:c-\d+\.)?ap-southeast-1\.aws\.neon\.tech$/.test(expected.host) ||
      expected.host.includes('-pooler.') ||
      ['account', 'worker', 'organization', 'project', 'branch', 'host', 'database']
        .some(key => observed[key] !== expected[key]) || observed.role !== role ||
      (deploy && (!/^[a-f0-9]{32}$/.test(expected.hyperdrive) ||
        observed.hyperdrive !== expected.hyperdrive || observed.cacheDisabled !== true ||
        !expected.hostname || observed.hostname !== expected.hostname ||
        !expected.accessDomain || observed.accessDomain !== expected.accessDomain ||
        observed.previewsEnabled !== false || observed.accessVerified !== true))) {
    throw new Error('Staging target rejected')
  }
}

export function checkCloudTarget(observed, operation) {
  verifyTarget(observed, operation)
  validateWorker(read('wrangler.staging.jsonc'), pinned.hyperdrive)
}
