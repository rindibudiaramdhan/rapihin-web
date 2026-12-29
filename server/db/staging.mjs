import { Client } from 'pg'
import target from '../staging-target.json' with { type: 'json' }

const identity = `SELECT current_setting('neon.project_id', true) AS project,
         current_setting('neon.branch_id', true) AS branch,
         current_setting('neon.endpoint_id', true) AS endpoint,
         current_database() AS database, current_user AS role,
         has_schema_privilege(current_user, 'app', 'USAGE') AS can_use,
         has_schema_privilege(current_user, 'app', 'CREATE') AS can_create,
         has_database_privilege(current_user, current_database(), 'CREATE') AS can_create_schema,
         pg_has_role(current_user, 'neon_superuser', 'MEMBER') AS admin`

export async function checkStagingDatabase(env, DatabaseClient = Client) {
  try {
    return await withStagingDatabase(env, () => true, DatabaseClient)
  } catch {
    return false
  }
}

export async function withStagingDatabase(env, action, DatabaseClient = Client) {
  if (env.APP_ENV !== 'staging' || !env.HYPERDRIVE?.connectionString) {
    throw new Error('Unavailable')
  }
  let client
  try {
    client = new DatabaseClient({
      connectionString: env.HYPERDRIVE.connectionString,
      connectionTimeoutMillis: 5000, query_timeout: 3000,
    })
    await client.connect()
    const { rows: [row] } = await client.query(identity)
    const valid = row?.project === target.project && row.branch === target.branch &&
      row.endpoint === target.host.split('.')[0] && row.database === target.database &&
      row.role === target.application && row.can_use === true && row.can_create === false &&
      row.can_create_schema === false && row.admin === false
    if (!valid) throw new Error('Unexpected database identity')
    return await action(client)
  } finally {
    if (client) await client.end().catch(() => {})
  }
}
