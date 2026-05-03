const SPECIAL_CHARS = /[_*[\]()~`>#+=|{}.!\-\\]/g

export function escapeMarkdownV2(s: string): string {
  return s.replace(SPECIAL_CHARS, (c) => `\\${c}`)
}

export async function sendTelegramMessage(
  botToken: string,
  chatId: string,
  text: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'MarkdownV2' }),
    })

    if (!res.ok) {
      const body = await res.text()
      return { ok: false, error: `Telegram API error ${res.status}: ${body}` }
    }

    return { ok: true }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    }
  }
}
