import { defineConfig } from 'drizzle-kit'

// Offline schema tooling only. No connection string or production fallback.
export default defineConfig({
  dialect: 'postgresql',
  schema: './server/db/schema.ts',
  schemaFilter: ['app'],
  out: './db/migrations',
})
