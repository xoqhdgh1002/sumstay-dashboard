import { NextRequest } from 'next/server'
import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { getDb } from '@/db/client'
import { cleanings } from '@/db/schema'
import { ok, fail } from '@/lib/api'

export const runtime = 'edge'

const patchSchema = z.object({
  block_type: z.enum(['half', 'full']).optional(),
  notes: z.string().optional(),
  done: z.boolean().optional(),
})

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const cleaningId = parseInt(id, 10)
  if (isNaN(cleaningId)) return fail('Invalid id')

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return fail('Invalid JSON')
  }

  const parsed = patchSchema.safeParse(body)
  if (!parsed.success) return fail(parsed.error.message)

  const { block_type, notes, done } = parsed.data
  const updates: Record<string, unknown> = { updated_at: Date.now() }
  if (block_type !== undefined) updates.block_type = block_type
  if (notes !== undefined) updates.notes = notes
  if (done !== undefined) updates.done = done ? 1 : 0

  try {
    const db = getDb()
    const rows = await db
      .update(cleanings)
      .set(updates)
      .where(eq(cleanings.id, cleaningId))
      .returning()
    if (rows.length === 0) return fail('Cleaning not found', 404)
    return ok(rows[0])
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Failed to update cleaning', 500)
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const cleaningId = parseInt(id, 10)
  if (isNaN(cleaningId)) return fail('Invalid id')

  try {
    const db = getDb()
    const existing = await db
      .select({ source: cleanings.source })
      .from(cleanings)
      .where(eq(cleanings.id, cleaningId))
    if (existing.length === 0) return fail('Cleaning not found', 404)
    if (existing[0].source !== 'manual') {
      return fail('Only manual cleanings can be deleted', 403)
    }
    await db.delete(cleanings).where(eq(cleanings.id, cleaningId))
    return ok({ deleted: true })
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Failed to delete cleaning', 500)
  }
}
