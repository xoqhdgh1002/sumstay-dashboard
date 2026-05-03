'use client'

import { useState, useEffect } from 'react'
import Sheet from '@/components/ui/Sheet'
import { kstToday, formatKstDate } from '@/lib/date'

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

const DAY_LABELS = ['일', '월', '화', '수', '목', '금', '토']

function getMonthRange(year: number, month: number): { from: string; to: string } {
  const from = `${year}-${String(month + 1).padStart(2, '0')}-01`
  const lastDay = new Date(year, month + 1, 0).getDate()
  const to = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
  return { from, to }
}

function getDaysInMonth(year: number, month: number): (number | null)[] {
  const firstDow = new Date(year, month, 1).getDay()
  const lastDay = new Date(year, month + 1, 0).getDate()
  const cells: (number | null)[] = Array(firstDow).fill(null)
  for (let d = 1; d <= lastDay; d++) cells.push(d)
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

function padDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function bookingsForDay(bookings: Booking[], dateStr: string): Booking[] {
  return bookings.filter((b) => b.check_in <= dateStr && b.check_out > dateStr)
}

export default function CalendarPage() {
  const today = kstToday()
  const todayYear = parseInt(today.slice(0, 4))
  const todayMonth = parseInt(today.slice(5, 7)) - 1

  const [year, setYear] = useState(todayYear)
  const [month, setMonth] = useState(todayMonth)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(false)
  const [sheetDay, setSheetDay] = useState<string | null>(null)

  useEffect(() => {
    const { from, to } = getMonthRange(year, month)
    setLoading(true)
    fetch(`/api/bookings?from=${from}&to=${to}`)
      .then((r) => r.json())
      .then((res) => {
        const typed = res as { success: boolean; data: Booking[] }
        if (typed.success) setBookings(typed.data)
      })
      .finally(() => setLoading(false))
  }, [year, month])

  function prevMonth() {
    if (month === 0) { setYear(year - 1); setMonth(11) }
    else setMonth(month - 1)
  }

  function nextMonth() {
    if (month === 11) { setYear(year + 1); setMonth(0) }
    else setMonth(month + 1)
  }

  function goToday() {
    setYear(todayYear)
    setMonth(todayMonth)
  }

  const cells = getDaysInMonth(year, month)
  const sheetBookings = sheetDay ? bookingsForDay(bookings, sheetDay) : []

  return (
    <div>
      {/* Sticky Header */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          background: 'var(--color-bg)',
          borderBottom: '1px solid var(--color-border)',
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <button
          onClick={prevMonth}
          className="btn btn-ghost"
          style={{ padding: '8px 10px', minHeight: 44 }}
          aria-label="이전 달"
        >
          ‹
        </button>
        <div style={{ flex: 1, textAlign: 'center', fontWeight: 600, fontSize: 17 }}>
          {year}년 {month + 1}월
          {loading && <span style={{ fontSize: 12, color: 'var(--color-ink-2)', marginLeft: 6 }}>로딩중...</span>}
        </div>
        <button
          onClick={goToday}
          className="btn btn-ghost"
          style={{ padding: '6px 10px', fontSize: 13, minHeight: 44 }}
        >
          오늘
        </button>
        <button
          onClick={nextMonth}
          className="btn btn-ghost"
          style={{ padding: '8px 10px', minHeight: 44 }}
          aria-label="다음 달"
        >
          ›
        </button>
      </header>

      {/* Day-of-week header */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        {DAY_LABELS.map((d, i) => (
          <div
            key={d}
            style={{
              textAlign: 'center',
              padding: '8px 0',
              fontSize: 12,
              fontWeight: 600,
              color: i === 0 ? '#EF4444' : i === 6 ? '#3B82F6' : 'var(--color-ink-2)',
            }}
          >
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
        {cells.map((day, idx) => {
          if (day === null) {
            return (
              <div
                key={`empty-${idx}`}
                style={{
                  minHeight: 72,
                  borderRight: '1px solid var(--color-border)',
                  borderBottom: '1px solid var(--color-border)',
                  background: 'var(--color-surface-2)',
                }}
              />
            )
          }
          const dateStr = padDate(year, month, day)
          const dayBookings = bookingsForDay(bookings, dateStr)
          const isToday = dateStr === today
          const dow = (new Date(year, month, day).getDay())

          return (
            <button
              key={dateStr}
              onClick={() => setSheetDay(dateStr)}
              style={{
                minHeight: 72,
                borderRight: '1px solid var(--color-border)',
                borderBottom: '1px solid var(--color-border)',
                padding: '4px 3px',
                background: isToday ? 'var(--color-accent-light)' : 'var(--color-surface)',
                cursor: 'pointer',
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              <span
                style={{
                  fontSize: 13,
                  fontWeight: isToday ? 700 : 400,
                  color: isToday
                    ? 'white'
                    : dow === 0
                    ? '#EF4444'
                    : dow === 6
                    ? '#3B82F6'
                    : 'var(--color-ink-0)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: isToday ? 'var(--color-accent)' : 'transparent',
                }}
              >
                {day}
              </span>
              {dayBookings.slice(0, 2).map((b) => (
                <span
                  key={b.id}
                  style={{
                    display: 'block',
                    fontSize: 10,
                    padding: '1px 4px',
                    borderRadius: 3,
                    background: b.platform_color,
                    color: 'white',
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                    maxWidth: '100%',
                  }}
                >
                  {b.platform_name}
                </span>
              ))}
              {dayBookings.length > 2 && (
                <span style={{ fontSize: 9, color: 'var(--color-ink-2)', paddingLeft: 2 }}>
                  +{dayBookings.length - 2}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Day detail sheet */}
      <Sheet
        open={sheetDay !== null}
        onClose={() => setSheetDay(null)}
        title={sheetDay ? formatKstDate(sheetDay) : undefined}
      >
        <div style={{ padding: '12px 16px 32px' }}>
          {sheetBookings.length === 0 ? (
            <p style={{ color: 'var(--color-ink-2)', fontSize: 14, textAlign: 'center', padding: '24px 0' }}>
              이 날 예약이 없습니다
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {sheetBookings.map((b) => (
                <div key={b.id} className="card" style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      background: b.platform_color,
                      flexShrink: 0,
                      marginTop: 3,
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span
                        className="chip"
                        style={{ background: b.platform_color, color: 'white', fontSize: 11 }}
                      >
                        {b.platform_name}
                      </span>
                      {b.guest_name && (
                        <span style={{ fontSize: 13, fontWeight: 500 }}>{b.guest_name}</span>
                      )}
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--color-ink-1)', marginTop: 4 }}>
                      {b.check_in} ~ {b.check_out}
                    </p>
                    {b.summary && (
                      <p style={{ fontSize: 12, color: 'var(--color-ink-2)', marginTop: 2 }}>{b.summary}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Sheet>
    </div>
  )
}
