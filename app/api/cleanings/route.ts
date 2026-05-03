import { NextRequest } from 'next/server'
import { z } from 'zod'
import { SQL, and, lte, gte } from 'drizzle-orm'
import { getDb } from '@/db/client'
import { cleanings } from '@/db/schema'
import { ok, fail } from '@/lib/api'

export const runtime = 'edge'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const from = searchParams.get('from')
  const to = searchParams.get('to')

  try {
    const db = getDb()
    const conditions: SQL[] = []
    if (from) conditions.push(gte(cleanings.date, from))
    if (to) conditions.push(lte(cleanings.date, to))
    const rows = conditions.length
      ? await db.select().from(cleanings).where(and(...conditions))
      : await db.select().from(cleanings)
    return ok(rows)
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Failed to list cleanings', 500)
  }
}

const createSchema = z.object({
  date: z.string().min(1),
  block_type: z.enum(['half', 'full']),
  notes: z.string().optional(),
})

export async function POST(req: NextRequest) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return fail('Invalid JSON')
  }

  const parsed = createSchema.safeParse(body)
  if (!parsed.success) return fail(parsed.error.message)

  const { date, block_type, notes } = parsed.data
  const now = Date.now()

  try {
    const db = getDb()
    const rows = await db
      .insert(cleanings)
      .values({
        date,
        block_type,
        source: 'manual',
        notes: notes ?? null,
        done: 0,
        created_at: now,
        updated_at: now,
      })
      .returning()
    return ok(rows[0])
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Failed to create cleaning', 500)
  }
}
