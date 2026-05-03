import { eq, and, notInArray } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import * as schema from '@/db/schema'
import { fetchIcal } from './fetch'
import { parseIcal } from './parse'
import { regenerateCleanings } from '@/lib/cleaning/generate'
import { now } from '@/lib/date'

type Db = ReturnType<typeof drizzle<typeof schema>>

type Platform = typeof schema.platforms.$inferSelect

export type SyncResult = {
  platformId: number
  newBookings: number[]
  updatedBookings: number[]
  cancelledBookings: number[]
  error: string | null
}

export async function syncPlatform(db: Db, platform: Platform): Promise<SyncResult> {
  const result: SyncResult = {
    platformId: platform.id,
    newBookings: [],
    updatedBookings: [],
    cancelledBookings: [],
    error: null,
  }

  const fetched = await fetchIcal(platform.ical_url)

  if (!fetched.ok) {
    result.error = fetched.error
    await db
      .update(schema.platforms)
      .set({ last_sync_at: now(), last_sync_status: 'error', last_sync_error: fetched.error, updated_at: now() })
      .where(eq(schema.platforms.id, platform.id))
    return result
  }

  const events = parseIcal(fetched.text)
  const ts = now()
  const affectedDates: string[] = []
  const feedUids: string[] = []

  for (const event of events) {
    feedUids.push(event.uid)

    const existing = await db
      .select()
      .from(schema.bookings)
      .where(and(eq(schema.bookings.platform_id, platform.id), eq(schema.bookings.external_uid, event.uid)))
      .get()

    if (!existing) {
      const inserted = await db
        .insert(schema.bookings)
        .values({
          platform_id: platform.id,
          external_uid: event.uid,
          summary: event.summary,
          description: event.description,
          check_in: event.checkIn,
          check_out: event.checkOut,
          guest_name: null,
          status: 'confirmed',
          raw_ics: event.rawIcs,
          first_seen_at: ts,
          last_seen_at: ts,
          created_at: ts,
          updated_at: ts,
        })
        .returning({ id: schema.bookings.id })
        .get()

      if (inserted) {
        result.newBookings.push(inserted.id)
        affectedDates.push(event.checkOut)
      }
    } else {
      const changed =
        existing.check_in !== event.checkIn ||
        existing.check_out !== event.checkOut ||
        existing.summary !== event.summary ||
        existing.raw_ics !== event.rawIcs

      if (changed) {
        affectedDates.push(existing.check_out)
        affectedDates.push(event.checkOut)
      } else {
        affectedDates.push(existing.check_out)
      }

      await db
        .update(schema.bookings)
        .set({
          summary: event.summary,
          description: event.description,
          check_in: event.checkIn,
          check_out: event.checkOut,
          raw_ics: event.rawIcs,
          last_seen_at: ts,
          updated_at: ts,
        })
        .where(eq(schema.bookings.id, existing.id))

      result.updatedBookings.push(existing.id)
    }
  }

  if (feedUids.length > 0) {
    const disappeared = await db
      .select({ id: schema.bookings.id, check_out: schema.bookings.check_out })
      .from(schema.bookings)
      .where(
        and(
          eq(schema.bookings.platform_id, platform.id),
          eq(schema.bookings.status, 'confirmed'),
          notInArray(schema.bookings.external_uid, feedUids),
        ),
      )

    for (const row of disappeared) {
      await db
        .update(schema.bookings)
        .set({ status: 'cancelled', updated_at: ts })
        .where(eq(schema.bookings.id, row.id))

      result.cancelledBookings.push(row.id)
      affectedDates.push(row.check_out)
    }
  }

  await db
    .update(schema.platforms)
    .set({ last_sync_at: ts, last_sync_status: 'ok', last_sync_error: null, updated_at: ts })
    .where(eq(schema.platforms.id, platform.id))

  const uniqueDates = [...new Set(affectedDates)]
  if (uniqueDates.length > 0) {
    await regenerateCleanings(db, uniqueDates)
  }

  return result
}

export async function syncAllPlatforms(db: Db): Promise<SyncResult[]> {
  const platforms = await db
    .select()
    .from(schema.platforms)
    .where(eq(schema.platforms.enabled, 1))

  return Promise.all(platforms.map((p) => syncPlatform(db, p)))
}
