'use client'

import { useState, useEffect } from 'react'
import { kstToday, addDays, formatKstDate } from '@/lib/date'
import EmptyState from '@/components/ui/EmptyState'

interface Booking {
  id: string
  platform_id: string
  platform_name: string
  platform_color: string
  summary: string
  check_in: string
  check_out: string
  guest_name: string | null
  status: string
}

function getWeekLabel(dateStr: string, today: string): string {
  const todayDate = new Date(today + 'T00:00:00')
  const d = new Date(dateStr + 'T00:00:00')
  const diffDays = Math.floor((d.getTime() - todayDate.getTime()) / 86400000)

  if (diffDays < 0) return '지난 예약'
  if (diffDays < 7) return '이번 주'
  if (diffDays < 14) return '다음 주'

  // Calculate month/week number
  const month = d.getMonth() + 1
  const weekOfMonth = Math.ceil(d.getDate() / 7)
  const weekLabels = ['첫째', '둘째', '셋째', '넷째', '다섯째']
  return `${month}월 ${weekLabels[weekOfMonth - 1] ?? ''}주`
}

function groupByWeek(bookings: Booking[], today: string): { label: string; items: Booking[] }[] {
  const groups: Map<string, Booking[]> = new Map()
  for (const b of bookings) {
    const label = getWeekLabel(b.check_in, today)
    const existing = groups.get(label) ?? []
    groups.set(label, [...existing, b])
  }
  return Array.from(groups.entries()).map(([label, items]) => ({ label, items }))
}

export default function BookingsPage() {
  const today = kstToday()
  const to = addDays(today, 60)

  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/bookings?from=${today}&to=${to}`)
      .then((r) => r.json())
      .then((res) => {
        const typed = res as { success: boolean; data: Booking[]; error?: string }
        if (typed.success) {
          setBookings(typed.data)
        } else {
          setError(typed.error ?? '불러오기 실패')
        }
      })
      .catch(() => setError('네트워크 오류'))
      .finally(() => setLoading(false))
  }, [today, to])

  const groups = groupByWeek(bookings, today)

  return (
    <div>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          background: 'var(--color-bg)',
          borderBottom: '1px solid var(--color-border)',
          padding: '12px 16px',
        }}
      >
        <h1 style={{ fontSize: 18, fontWeight: 600 }}>예약</h1>
        <p style={{ fontSize: 12, color: 'var(--color-ink-2)', marginTop: 2 }}>
          오늘부터 60일 이내
        </p>
      </header>

      <div style={{ padding: '0 0 16px' }}>
        {loading && (
          <p style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--color-ink-2)', fontSize: 14 }}>
            불러오는 중...
          </p>
        )}
        {error && (
          <p style={{ padding: '16px', color: 'var(--color-danger)', fontSize: 14 }}>{error}</p>
        )}
        {!loading && !error && bookings.length === 0 && (
          <EmptyState
            title="예약 없음"
            subtitle="앞으로 60일 내 예약이 없습니다"
            icon={
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            }
          />
        )}
        {groups.map(({ label, items }) => (
          <div key={label}>
            <div
              style={{
                padding: '14px 16px 6px',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--color-ink-2)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              {label}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {items.map((b) => (
                <div
                  key={b.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
                    padding: '12px 16px',
                    borderBottom: '1px solid var(--color-border)',
                    background: 'var(--color-surface)',
                  }}
                >
                  {/* Color dot */}
                  <div
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      background: b.platform_color,
                      flexShrink: 0,
                      marginTop: 4,
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span
                        className="chip"
                        style={{ background: b.platform_color, color: 'white', fontSize: 11 }}
                      >
                        {b.platform_name}
                      </span>
                      {b.guest_name && (
                        <span style={{ fontSize: 14, fontWeight: 500 }}>{b.guest_name}</span>
                      )}
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--color-ink-1)', marginTop: 4 }}>
                      {formatKstDate(b.check_in)} ~ {formatKstDate(b.check_out)}
                    </p>
                    {b.summary && (
                      <p
                        style={{
                          fontSize: 12,
                          color: 'var(--color-ink-2)',
                          marginTop: 2,
                          overflow: 'hidden',
                          whiteSpace: 'nowrap',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {b.summary}
                      </p>
                    )}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: 'var(--color-ink-2)',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    {b.status === 'confirmed' ? '확정' : b.status === 'cancelled' ? '취소' : b.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
