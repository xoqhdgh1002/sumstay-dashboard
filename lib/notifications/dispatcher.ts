import { eq, and, inArray } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import * as schema from '@/db/schema'
import { sendTelegramMessage } from '@/lib/telegram/client'
import { newBookingMessage, preCheckinMessage, cleaningReminderMessage } from '@/lib/telegram/messages'
import { addDays, kstToday, now } from '@/lib/date'

type Db = ReturnType<typeof drizzle<typeof schema>>

async function getSettings(db: Db) {
  return db.select().from(schema.settings).get()
}

async function alreadySent(db: Db, kind: string, refType: string, refId: number): Promise<boolean> {
  const row = await db
    .select()
    .from(schema.notificationLog)
    .where(
      and(
        eq(schema.notificationLog.kind, kind),
        eq(schema.notificationLog.ref_type, refType),
        eq(schema.notificationLog.ref_id, refId),
      ),
    )
    .get()
  return row !== undefined
}

async function logNotification(
  db: Db,
  kind: string,
  refType: string,
  refId: number,
  success: boolean,
  error?: string,
): Promise<void> {
  await db
    .insert(schema.notificationLog)
    .values({ kind, ref_type: refType, ref_id: refId, sent_at: now(), success: success ? 1 : 0, error: error ?? null })
    .onConflictDoNothing()
}

export async function dispatchNewBookingNotifications(db: Db, bookingIds: number[]): Promise<void> {
  const settings = await getSettings(db)
  if (!settings?.telegram_bot_token || !settings.telegram_chat_id || !settings.notify_new_booking) return

  const bookings = await db
    .select()
    .from(schema.bookings)
    .where(inArray(schema.bookings.id, bookingIds))

  for (const booking of bookings) {
    if (await alreadySent(db, 'new_booking', 'booking', booking.id)) continue

    const platform = await db
      .select()
      .from(schema.platforms)
      .where(eq(schema.platforms.id, booking.platform_id))
      .get()

    const text = newBookingMessage({
      platformName: platform?.name ?? String(booking.platform_id),
      checkIn: booking.check_in,
      checkOut: booking.check_out,
      guestName: booking.guest_name,
    })

    const sent = await sendTelegramMessage(settings.telegram_bot_token, settings.telegram_chat_id, text)
    await logNotification(db, 'new_booking', 'booking', booking.id, sent.ok, !sent.ok ? sent.error : undefined)
  }
}

export async function dispatchPreCheckinReminders(db: Db): Promise<void> {
  const settings = await getSettings(db)
  if (!settings?.telegram_bot_token || !settings.telegram_chat_id || !settings.notify_pre_checkin) return

  const tomorrow = addDays(kstToday(), 1)
  const bookings = await db
    .select()
    .from(schema.bookings)
    .where(and(eq(schema.bookings.check_in, tomorrow), eq(schema.bookings.status, 'confirmed')))

  for (const booking of bookings) {
    if (await alreadySent(db, 'pre_checkin', 'booking', booking.id)) continue

    const platform = await db
      .select()
      .from(schema.platforms)
      .where(eq(schema.platforms.id, booking.platform_id))
      .get()

    const text = preCheckinMessage({
      platformName: platform?.name ?? String(booking.platform_id),
      checkIn: booking.check_in,
      guestName: booking.guest_name,
    })

    const sent = await sendTelegramMessage(settings.telegram_bot_token, settings.telegram_chat_id, text)
    await logNotification(db, 'pre_checkin', 'booking', booking.id, sent.ok, !sent.ok ? sent.error : undefined)
  }
}

export async function dispatchCleaningReminders(db: Db): Promise<void> {
  const settings = await getSettings(db)
  if (!settings?.telegram_bot_token || !settings.telegram_chat_id || !settings.notify_cleaning) return

  const today = kstToday()
  const cleanings = await db
    .select()
    .from(schema.cleanings)
    .where(eq(schema.cleanings.date, today))

  for (const cleaning of cleanings) {
    if (await alreadySent(db, 'cleaning_reminder', 'cleaning', cleaning.id)) continue

    const text = cleaningReminderMessage({
      date: cleaning.date,
      blockType: cleaning.block_type as 'half' | 'full',
    })

    const sent = await sendTelegramMessage(settings.telegram_bot_token, settings.telegram_chat_id, text)
    await logNotification(db, 'cleaning_reminder', 'cleaning', cleaning.id, sent.ok, !sent.ok ? sent.error : undefined)
  }
}
