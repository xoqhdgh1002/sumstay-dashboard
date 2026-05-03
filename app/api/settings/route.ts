import { NextRequest } from 'next/server'
import { z } from 'zod'
import { getDb } from '@/db/client'
import { settings } from '@/db/schema'
import { ok, fail } from '@/lib/api'

export const runtime = 'edge'

const SETTINGS_DEFAULTS = {
  id: 1,
  telegram_bot_token: null,
  telegram_chat_id: null,
  notify_new_booking: 1,
  notify_pre_checkin: 1,
  notify_cleaning: 1,
  cleaning_default_block: 'half',
  pre_checkin_hour_kst: 18,
  cleaning_reminder_hour_kst: 8,
  dashboard_password: null,
  updated_at: 0,
}

export async function GET() {
  try {
    const db = getDb()
    const rows = await db.select().from(settings).limit(1)
    return ok(rows.length > 0 ? rows[0] : SETTINGS_DEFAULTS)
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Failed to get settings', 500)
  }
}

const patchSchema = z.object({
  telegram_bot_token: z.string().nullable().optional(),
  telegram_chat_id: z.string().nullable().optional(),
  notify_new_booking: z.boolean().optional(),
  notify_pre_checkin: z.boolean().optional(),
  notify_cleaning: z.boolean().optional(),
  cleaning_default_block: z.enum(['half', 'full']).optional(),
  pre_checkin_hour_kst: z.number().int().optional(),
  cleaning_reminder_hour_kst: z.number().int().optional(),
  dashboard_password: z.string().nullable().optional(),
})

export async function PATCH(req: NextRequest) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return fail('Invalid JSON')
  }

  const parsed = patchSchema.safeParse(body)
  if (!parsed.success) return fail(parsed.error.message)

  const input = parsed.data
  const now = Date.now()
  const updates: Record<string, unknown> = { updated_at: now }

  if (input.telegram_bot_token !== undefined) updates.telegram_bot_token = input.telegram_bot_token
  if (input.telegram_chat_id !== undefined) updates.telegram_chat_id = input.telegram_chat_id
  if (input.notify_new_booking !== undefined) updates.notify_new_booking = input.notify_new_booking ? 1 : 0
  if (input.notify_pre_checkin !== undefined) updates.notify_pre_checkin = input.notify_pre_checkin ? 1 : 0
  if (input.notify_cleaning !== undefined) updates.notify_cleaning = input.notify_cleaning ? 1 : 0
  if (input.cleaning_default_block !== undefined) updates.cleaning_default_block = input.cleaning_default_block
  if (input.pre_checkin_hour_kst !== undefined) updates.pre_checkin_hour_kst = input.pre_checkin_hour_kst
  if (input.cleaning_reminder_hour_kst !== undefined) updates.cleaning_reminder_hour_kst = input.cleaning_reminder_hour_kst
  if (input.dashboard_password !== undefined) updates.dashboard_password = input.dashboard_password

  try {
    const db = getDb()
    const rows = await db
      .insert(settings)
      .values({ ...SETTINGS_DEFAULTS, ...updates } as typeof settings.$inferInsert)
      .onConflictDoUpdate({ target: settings.id, set: updates })
      .returning()
    return ok(rows[0])
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Failed to update settings', 500)
  }
}
