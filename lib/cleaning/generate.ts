import { eq, and } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import * as schema from '@/db/schema'
import { now } from '@/lib/date'

type Db = ReturnType<typeof drizzle<typeof schema>>

export async function regenerateCleanings(db: Db, dates: string[]): Promise<void> {
  const settingsRow = await db.select().from(schema.settings).get()
  const defaultBlock = settingsRow?.cleaning_default_block ?? 'half'

  for (const date of dates) {
    const checkouts = await db
      .select()
      .from(schema.bookings)
      .where(and(eq(schema.bookings.check_out, date), eq(schema.bookings.status, 'confirmed')))

    const existing = await db
      .select()
      .from(schema.cleanings)
      .where(eq(schema.cleanings.date, date))
      .get()

    if (existing?.source === 'manual') continue

    if (checkouts.length === 0) {
      if (existing && existing.source === 'auto') {
        await db.delete(schema.cleanings).where(eq(schema.cleanings.id, existing.id))
      }
      continue
    }

    const checkins = await db
      .select()
      .from(schema.bookings)
      .where(and(eq(schema.bookings.check_in, date), eq(schema.bookings.status, 'confirmed')))

    const blockType = checkins.length > 0 ? 'half' : defaultBlock
    const sourceBookingId = checkouts[0].id
    const ts = now()

    if (existing) {
      await db
        .update(schema.cleanings)
        .set({ block_type: blockType, source_booking_id: sourceBookingId, updated_at: ts })
        .where(eq(schema.cleanings.id, existing.id))
    } else {
      await db.insert(schema.cleanings).values({
        date,
        block_type: blockType,
        source: 'auto',
        source_booking_id: sourceBookingId,
        done: 0,
        created_at: ts,
        updated_at: ts,
      })
    }
  }
}
