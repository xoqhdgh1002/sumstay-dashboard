'use client'

import { useState, useEffect } from 'react'
import { kstToday, addDays, formatKstDate } from '@/lib/date'
import EmptyState from '@/components/ui/EmptyState'
import Sheet from '@/components/ui/Sheet'

interface Cleaning {
  id: string
  date: string
  block_type: 'half' | 'full'
  notes: string | null
  done: number | boolean
  source: 'auto' | 'manual'
}

function groupByDate(cleanings: Cleaning[]): { date: string; items: Cleaning[] }[] {
  const map = new Map<string, Cleaning[]>()
  for (const c of cleanings) {
    const existing = map.get(c.date) ?? []
    map.set(c.date, [...existing, c])
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, items]) => ({ date, items }))
}

export default function CleaningPage() {
  const today = kstToday()
  const to = addDays(today, 60)

  const [cleanings, setCleanings] = useState<Cleaning[]>([])
  const [loading, setLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [addDate, setAddDate] = useState(today)
  const [addBlockType, setAddBlockType] = useState<'half' | 'full'>('full')
  const [addNotes, setAddNotes] = useState('')
  const [saving, setSaving] = useState(false)

  function fetchCleanings() {
    setLoading(true)
    fetch(`/api/cleanings?from=${today}&to=${to}`)
      .then((r) => r.json())
      .then((res) => {
        const typed = res as { success: boolean; data: Cleaning[] }
        if (typed.success) setCleanings(typed.data)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchCleanings()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function toggleDone(id: string, current: boolean) {
    const updated = cleanings.map((c) =>
      c.id === id ? { ...c, done: !current } : c
    )
    setCleanings(updated)
    await fetch(`/api/cleanings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ done: !current }),
    })
  }

  async function toggleBlockType(id: string, current: 'half' | 'full') {
    const next: 'half' | 'full' = current === 'half' ? 'full' : 'half'
    const updated = cleanings.map((c) =>
      c.id === id ? { ...c, block_type: next } : c
    )
    setCleanings(updated)
    await fetch(`/api/cleanings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ block_type: next }),
    })
  }

  async function deleteCleaning(id: string) {
    if (!confirm('이 청소 일정을 삭제할까요?')) return
    setCleanings(cleanings.filter((c) => c.id !== id))
    await fetch(`/api/cleanings/${id}`, { method: 'DELETE' })
  }

  async function handleAdd() {
    setSaving(true)
    try {
      const res = await fetch('/api/cleanings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: addDate,
          block_type: addBlockType,
          notes: addNotes || undefined,
        }),
      })
      const data = await res.json() as { success: boolean }
      if (data.success) {
        setAddOpen(false)
        setAddDate(today)
        setAddBlockType('full')
        setAddNotes('')
        fetchCleanings()
      }
    } finally {
      setSaving(false)
    }
  }

  const groups = groupByDate(cleanings)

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
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 600 }}>청소</h1>
          <p style={{ fontSize: 12, color: 'var(--color-ink-2)', marginTop: 2 }}>오늘부터 60일</p>
        </div>
        <button
          onClick={() => setAddOpen(true)}
          className="btn btn-primary"
          style={{ fontSize: 13, padding: '8px 14px', minHeight: 44 }}
        >
          + 추가
        </button>
      </header>

      <div style={{ padding: '0 0 16px' }}>
        {loading && (
          <p style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--color-ink-2)', fontSize: 14 }}>
            불러오는 중...
          </p>
        )}
        {!loading && cleanings.length === 0 && (
          <EmptyState
            title="청소 일정 없음"
            subtitle="예약 체크아웃 후 자동으로 생성되거나 직접 추가하세요"
            icon={
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M3 22l3-3" /><path d="M6 19l2-2" />
                <path d="M10 15l8-8a2 2 0 0 0-3-3L7 12" />
                <path d="M10 15l-1 1a2 2 0 0 1-3-3l1-1" />
              </svg>
            }
          />
        )}
        {groups.map(({ date, items }) => (
          <div key={date}>
            <div
              style={{
                padding: '14px 16px 6px',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--color-ink-2)',
              }}
            >
              {formatKstDate(date)}
              {date === today && (
                <span
                  style={{
                    marginLeft: 6,
                    background: 'var(--color-accent)',
                    color: 'white',
                    borderRadius: 4,
                    padding: '1px 5px',
                    fontSize: 10,
                  }}
                >
                  오늘
                </span>
              )}
            </div>
            {items.map((c) => {
              const isDone = Boolean(c.done)
              return (
                <div
                  key={c.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 16px',
                    borderBottom: '1px solid var(--color-border)',
                    background: 'var(--color-surface)',
                    opacity: isDone ? 0.6 : 1,
                  }}
                >
                  {/* Done checkbox */}
                  <button
                    onClick={() => toggleDone(c.id, isDone)}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      border: `2px solid ${isDone ? 'var(--color-accent)' : 'var(--color-border)'}`,
                      background: isDone ? 'var(--color-accent)' : 'transparent',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      minHeight: 44,
                      minWidth: 44,
                    }}
                    aria-label={isDone ? '완료 취소' : '완료 표시'}
                  >
                    {isDone && (
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      {/* Block type toggle */}
                      <button
                        onClick={() => toggleBlockType(c.id, c.block_type)}
                        className="chip"
                        style={{
                          background: c.block_type === 'full'
                            ? 'var(--color-cleaning-light)'
                            : 'var(--color-surface-2)',
                          color: c.block_type === 'full'
                            ? 'var(--color-cleaning)'
                            : 'var(--color-ink-1)',
                          border: `1px solid ${c.block_type === 'full' ? 'var(--color-cleaning)' : 'var(--color-border)'}`,
                          cursor: 'pointer',
                          minHeight: 28,
                        }}
                      >
                        {c.block_type === 'full' ? '종일' : '반일'}
                      </button>
                      {c.source === 'auto' && (
                        <span style={{ fontSize: 11, color: 'var(--color-ink-2)' }}>자동</span>
                      )}
                    </div>
                    {c.notes && (
                      <p style={{ fontSize: 12, color: 'var(--color-ink-2)', marginTop: 3 }}>
                        {c.notes}
                      </p>
                    )}
                  </div>

                  {/* Delete button (manual only) */}
                  {c.source === 'manual' && (
                    <button
                      onClick={() => deleteCleaning(c.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--color-ink-2)',
                        padding: 8,
                        minHeight: 44,
                        minWidth: 44,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      aria-label="삭제"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                      </svg>
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        ))}
      </div>

      {/* Add cleaning sheet */}
      <Sheet open={addOpen} onClose={() => setAddOpen(false)} title="청소 일정 추가">
        <div style={{ padding: '16px 16px 32px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <label className="label">
            날짜
            <input
              type="date"
              className="input"
              value={addDate}
              onChange={(e) => setAddDate(e.target.value)}
              min={today}
            />
          </label>

          <div>
            <span
              className="label"
              style={{ marginBottom: 8, display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--color-ink-1)' }}
            >
              청소 블록
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              {(['half', 'full'] as const).map((bt) => (
                <button
                  key={bt}
                  onClick={() => setAddBlockType(bt)}
                  className="btn"
                  style={{
                    flex: 1,
                    background: addBlockType === bt ? 'var(--color-accent)' : 'var(--color-surface-2)',
                    color: addBlockType === bt ? 'white' : 'var(--color-ink-1)',
                    border: `1px solid ${addBlockType === bt ? 'var(--color-accent)' : 'var(--color-border)'}`,
                  }}
                >
                  {bt === 'half' ? '반일' : '종일'}
                </button>
              ))}
            </div>
          </div>

          <label className="label">
            메모 (선택)
            <input
              type="text"
              className="input"
              value={addNotes}
              onChange={(e) => setAddNotes(e.target.value)}
              placeholder="특이사항 입력..."
            />
          </label>

          <button
            onClick={handleAdd}
            className="btn btn-primary"
            style={{ marginTop: 4, minHeight: 48 }}
            disabled={saving}
          >
            {saving ? '저장 중...' : '추가하기'}
          </button>
        </div>
      </Sheet>
    </div>
  )
}
