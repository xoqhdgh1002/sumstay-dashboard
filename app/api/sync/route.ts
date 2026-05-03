import { NextRequest } from 'next/server'
import { getDb } from '@/db/client'
import { ok, fail } from '@/lib/api'
import { syncAllPlatforms } from '@/lib/ical/sync'
import {
  dispatchNewBookingNotifications,
  dispatchPreCheckinReminders,
  dispatchCleaningReminders,
} from '@/lib/notifications/dispatcher'

export const runtime = 'edge'

export async function POST(req: NextRequest) {
  const secret = req.headers.get('X-Sync-Secret')
  const expectedSecret = (process.env as Record<string, string | undefined>).SYNC_SECRET
  if (!expectedSecret || secret !== expectedSecret) {
    return fail('Unauthorized', 401)
  }

  try {
    const db = getDb()
    const results = await syncAllPlatforms(db)

    const allNewIds = results.flatMap((r) => r.newBookings)
    await dispatchNewBookingNotifications(db, allNewIds)
    await dispatchPreCheckinReminders(db)
    await dispatchCleaningReminders(db)

    return ok(results)
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Sync failed', 500)
  }
}
