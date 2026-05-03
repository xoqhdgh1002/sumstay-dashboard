import { NextRequest } from 'next/server'
import { z } from 'zod'
import { getDb } from '@/db/client'
import { platforms } from '@/db/schema'
import { ok, fail } from '@/lib/api'

export const runtime = 'edge'

export async function GET() {
  try {
    const db = getDb()
    const rows = await db.select().from(platforms)
    return ok(rows)
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Failed to list platforms', 500)
  }
}

const createSchema = z.object({
  name: z.string().min(1),
  ical_url: z.string().url(),
  color: z.string().min(1),
  enabled: z.boolean().optional(),
})

export async function POST(req: NextRequest) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return fail('Invalid JSON')
  }

  const parsed = createSchema.safeParse(body)
  if (!parsed.success) {
    return fail(parsed.error.message)
  }

  const { name, ical_url, color, enabled } = parsed.data
  const now = Date.now()

  try {
    const db = getDb()
    const rows = await db
      .insert(platforms)
      .values({
        name,
        ical_url,
        color,
        enabled: enabled === false ? 0 : 1,
        created_at: now,
        updated_at: now,
      })
      .returning()
    return ok(rows[0])
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Failed to create platform', 500)
  }
}
