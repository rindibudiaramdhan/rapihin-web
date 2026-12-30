export function localTarget(env: { APP_ENV: string, HYPERDRIVE?: unknown, LOCAL_TEST_DB_PORT?: string }) {
  if (env.HYPERDRIVE !== undefined) return null
  if (env.APP_ENV === 'local') return { host: '127.0.0.1', port: 5432, database: 'rapihin_dev' }
  if (env.APP_ENV === 'test') {
    const port = Number(env.LOCAL_TEST_DB_PORT ?? 5433)
    if (!Number.isInteger(port) || port < 1024 || port > 65535 || port === 5432) return null
    return { host: '127.0.0.1', port, database: 'rapihin_test' }
  }
  return null
}
