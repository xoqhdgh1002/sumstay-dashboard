import { NextRequest } from 'next/server'
import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { getDb } from '@/db/client'
import { platforms, bookings } from '@/db/schema'
import { ok, fail } from '@/lib/api'

export const runtime = 'edge'

const patchSchema = z.object({
  name: z.string().min(1).optional(),
  ical_url: z.string().url().optional(),
  color: z.string().min(1).optional(),
  enabled: z.boolean().optional(),
})

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const platformId = parseInt(id, 10)
  if (isNaN(platformId)) return fail('Invalid id')

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return fail('Invalid JSON')
  }

  const parsed = patchSchema.safeParse(body)
  if (!parsed.success) return fail(parsed.error.message)

  const { name, ical_url, color, enabled } = parsed.data
  const updates: Record<string, unknown> = { updated_at: Date.now() }
  if (name !== undefined) updates.name = name
  if (ical_url !== undefined) updates.ical_url = ical_url
  if (color !== undefined) updates.color = color
  if (enabled !== undefined) updates.enabled = enabled ? 1 : 0

  try {
    const db = getDb()
    const rows = await db
      .update(platforms)
      .set(updates)
      .where(eq(platforms.id, platformId))
      .returning()
    if (rows.length === 0) return fail('Platform not found', 404)
    return ok(rows[0])
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Failed to update platform', 500)
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const platformId = parseInt(id, 10)
  if (isNaN(platformId)) return fail('Invalid id')

  try {
    const db = getDb()
    await db.delete(bookings).where(eq(bookings.platform_id, platformId))
    const rows = await db
      .delete(platforms)
      .where(eq(platforms.id, platformId))
      .returning()
    if (rows.length === 0) return fail('Platform not found', 404)
    return ok({ deleted: true })
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Failed to delete platform', 500)
  }
}
