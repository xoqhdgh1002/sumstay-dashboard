import { NextRequest } from 'next/server'
import { and, lte, gte, eq } from 'drizzle-orm'
import { getDb } from '@/db/client'
import { bookings, platforms } from '@/db/schema'
import { ok, fail } from '@/lib/api'

export const runtime = 'edge'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)

  const todayMs = new Date()
  const defaultFrom = todayMs.toISOString().slice(0, 10)
  const defaultTo = new Date(todayMs.getTime() + 60 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10)

  const from = searchParams.get('from') ?? defaultFrom
  const to = searchParams.get('to') ?? defaultTo

  try {
    const db = getDb()
    const rows = await db
      .select({
        id: bookings.id,
        platform_id: bookings.platform_id,
        platform_name: platforms.name,
        platform_color: platforms.color,
        summary: bookings.summary,
        check_in: bookings.check_in,
        check_out: bookings.check_out,
        guest_name: bookings.guest_name,
        status: bookings.status,
      })
      .from(bookings)
      .innerJoin(platforms, eq(bookings.platform_id, platforms.id))
      .where(
        and(
          lte(bookings.check_in, to),
          gte(bookings.check_out, from)
        )
      )
    return ok(rows)
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Failed to list bookings', 500)
  }
}
