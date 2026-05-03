import { getRequestContext } from '@cloudflare/next-on-pages'

export type Env = {
  DB: D1Database
  SYNC_SECRET: string
  DASHBOARD_PASSWORD?: string
}

export function getEnv(): Env {
  return getRequestContext().env as Env
}
