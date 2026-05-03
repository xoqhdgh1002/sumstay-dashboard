export function toKstDate(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date).replace(/\. /g, '-').replace('.', '').trim()
}

export function kstToday(): string {
  return toKstDate(new Date())
}

export function formatKstDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-')
  return `${y}년 ${parseInt(m)}월 ${parseInt(d)}일`
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T00:00:00+09:00')
  d.setDate(d.getDate() + days)
  return toKstDate(d)
}

export function now(): number {
  return Date.now()
}
