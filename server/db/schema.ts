import { pgSchema } from 'drizzle-orm/pg-core'

// db/local/init.sql creates this namespace. Business tables start with M01.
export const appSchema = pgSchema('app')
