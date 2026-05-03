import { NextRequest } from 'next/server'
import { eq } from 'drizzle-orm'
import { getDb } from '@/db/client'
import { bookings, platforms } from '@/db/schema'
import { ok, fail } from '@/lib/api'

export const runtime = 'edge'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const bookingId = parseInt(id, 10)
  if (isNaN(bookingId)) return fail('Invalid id')

  try {
    const db = getDb()
    const rows = await db
      .select({
        id: bookings.id,
        platform_id: bookings.platform_id,
        platform_name: platforms.name,
        platform_color: platforms.color,
        external_uid: bookings.external_uid,
        summary: bookings.summary,
        description: bookings.description,
        check_in: bookings.check_in,
        check_out: bookings.check_out,
        guest_name: bookings.guest_name,
        status: bookings.status,
        raw_ics: bookings.raw_ics,
        first_seen_at: bookings.first_seen_at,
        last_seen_at: bookings.last_seen_at,
        created_at: bookings.created_at,
        updated_at: bookings.updated_at,
      })
      .from(bookings)
      .innerJoin(platforms, eq(bookings.platform_id, platforms.id))
      .where(eq(bookings.id, bookingId))
    if (rows.length === 0) return fail('Booking not found', 404)
    return ok(rows[0])
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Failed to get booking', 500)
  }
}
