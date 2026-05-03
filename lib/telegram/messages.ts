import { formatKstDate } from '@/lib/date'
import { escapeMarkdownV2 } from './client'

type NewBookingOpts = {
  platformName: string
  checkIn: string
  checkOut: string
  guestName?: string | null
}

type PreCheckinOpts = {
  platformName: string
  checkIn: string
  guestName?: string | null
}

type CleaningReminderOpts = {
  date: string
  blockType: 'half' | 'full'
}

export function newBookingMessage(opts: NewBookingOpts): string {
  const lines = [
    `🆕 새 예약 \\(${escapeMarkdownV2(opts.platformName)}\\)`,
    `체크인: ${escapeMarkdownV2(formatKstDate(opts.checkIn))}`,
    `체크아웃: ${escapeMarkdownV2(formatKstDate(opts.checkOut))}`,
  ]
  if (opts.guestName) {
    lines.push(`게스트: ${escapeMarkdownV2(opts.guestName)}`)
  }
  return lines.join('\n')
}

export function preCheckinMessage(opts: PreCheckinOpts): string {
  const guestPart = opts.guestName ? ` — ${escapeMarkdownV2(opts.guestName)}` : ''
  return [
    `🛎 내일 체크인${guestPart} \\(${escapeMarkdownV2(opts.platformName)}\\)`,
    escapeMarkdownV2(formatKstDate(opts.checkIn)),
  ].join('\n')
}

export function cleaningReminderMessage(opts: CleaningReminderOpts): string {
  const blockLabel = opts.blockType === 'half' ? '반일' : '종일'
  return [
    `🧹 오늘 청소 — ${blockLabel}`,
    escapeMarkdownV2(formatKstDate(opts.date)),
  ].join('\n')
}
