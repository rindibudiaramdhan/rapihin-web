export function localTarget(env: { APP_ENV: string, HYPERDRIVE?: unknown }) {
  if (env.HYPERDRIVE !== undefined) return null
  if (env.APP_ENV === 'local') return { host: '127.0.0.1', port: 5432, database: 'rapihin_dev' }
  if (env.APP_ENV === 'test') return { host: '127.0.0.1', port: 5433, database: 'rapihin_test' }
  return null
}
