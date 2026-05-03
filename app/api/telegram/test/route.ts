import { NextRequest } from 'next/server'
import { z } from 'zod'
import { sendTelegramMessage } from '@/lib/telegram/client'
import { ok, fail } from '@/lib/api'

export const runtime = 'edge'

const bodySchema = z.object({
  token: z.string().min(1),
  chat_id: z.string().min(1),
})

export async function POST(req: NextRequest) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return fail('Invalid JSON')
  }

  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return fail(parsed.error.message)

  const { token, chat_id } = parsed.data

  try {
    const result = await sendTelegramMessage(token, chat_id, '✅ 섬숨쉼 대시보드 테스트 메시지입니다.')
    if (!result.ok) {
      return fail(result.error, 502)
    }
    return ok({ sent: true })
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Failed to send message', 500)
  }
}
