import { getRequestContext } from '@cloudflare/next-on-pages'
import { drizzle } from 'drizzle-orm/d1'
import * as schema from './schema'

export function getDb() {
  const { env } = getRequestContext()
  return drizzle((env as { DB: D1Database }).DB, { schema })
}
