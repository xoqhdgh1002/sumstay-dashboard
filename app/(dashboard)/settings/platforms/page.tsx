'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { PLATFORM_COLORS } from '@/lib/colors'
import Sheet from '@/components/ui/Sheet'
import EmptyState from '@/components/ui/EmptyState'

interface Platform {
  id: string
  name: string
  ical_url: string
  color: string
  enabled: number | boolean
  last_sync_at: number | null
  last_sync_status: string | null
  last_sync_error: string | null
}

function timeAgo(ts: number | null): string {
  if (!ts) return '없음'
  const diffMs = Date.now() - ts
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return '방금 전'
  if (mins < 60) return `${mins}분 전`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}시간 전`
  const days = Math.floor(hrs / 24)
  return `${days}일 전`
}

interface PlatformFormValues {
  name: string
  ical_url: string
  color: string
  enabled: boolean
}

const EMPTY_FORM: PlatformFormValues = {
  name: '',
  ical_url: '',
  color: PLATFORM_COLORS[0].hex,
  enabled: true,
}

export default function PlatformsPage() {
  const [platforms, setPlatforms] = useState<Platform[]>([])
  const [loading, setLoading] = useState(true)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<PlatformFormValues>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [syncing, setSyncing] = useState<string | null>(null)

  function fetchPlatforms() {
    setLoading(true)
    fetch('/api/platforms')
      .then((r) => r.json())
      .then((res) => {
        const typed = res as { success: boolean; data: Platform[] }
        if (typed.success) setPlatforms(typed.data)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchPlatforms()
  }, [])

  function openAdd() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setSheetOpen(true)
  }

  function openEdit(p: Platform) {
    setEditingId(p.id)
    setForm({
      name: p.name,
      ical_url: p.ical_url,
      color: p.color,
      enabled: Boolean(p.enabled),
    })
    setSheetOpen(true)
  }

  async function handleSave() {
    setSaving(true)
    try {
      if (editingId) {
        await fetch(`/api/platforms/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
      } else {
        await fetch('/api/platforms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
      }
      setSheetOpen(false)
      fetchPlatforms()
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('이 플랫폼을 삭제할까요? 관련 예약도 함께 삭제될 수 있습니다.')) return
    await fetch(`/api/platforms/${id}`, { method: 'DELETE' })
    fetchPlatforms()
  }

  async function handleSync(id: string) {
    setSyncing(id)
    try {
      await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform_id: id }),
      })
      fetchPlatforms()
    } finally {
      setSyncing(null)
    }
  }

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
          gap: 12,
        }}
      >
        <Link
          href="/settings"
          style={{
            color: 'var(--color-ink-1)',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            minHeight: 44,
            minWidth: 44,
            fontSize: 20,
          }}
        >
          ←
        </Link>
        <h1 style={{ fontSize: 18, fontWeight: 600, flex: 1 }}>플랫폼 관리</h1>
        <button
          onClick={openAdd}
          className="btn btn-primary"
          style={{ fontSize: 13, padding: '8px 14px', minHeight: 44 }}
        >
          + 추가
        </button>
      </header>

      <div style={{ padding: '8px 0 16px' }}>
        {loading && (
          <p style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--color-ink-2)', fontSize: 14 }}>
            불러오는 중...
          </p>
        )}
        {!loading && platforms.length === 0 && (
          <EmptyState
            title="등록된 플랫폼 없음"
            subtitle="+ 추가 버튼으로 예약 플랫폼을 연동하세요"
          />
        )}
        {platforms.map((p) => (
          <div
            key={p.id}
            style={{
              padding: '14px 16px',
              borderBottom: '1px solid var(--color-border)',
              background: 'var(--color-surface)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {/* Color dot */}
              <div
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  background: p.color,
                  flexShrink: 0,
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{p.name}</span>
                  {!Boolean(p.enabled) && (
                    <span
                      className="chip"
                      style={{ background: 'var(--color-surface-2)', color: 'var(--color-ink-2)', fontSize: 10 }}
                    >
                      비활성
                    </span>
                  )}
                </div>
                <p style={{ fontSize: 12, color: 'var(--color-ink-2)', marginTop: 2 }}>
                  {p.last_sync_error
                    ? `오류: ${p.last_sync_error.slice(0, 40)}`
                    : `마지막 동기화: ${timeAgo(p.last_sync_at)}`}
                </p>
                {p.last_sync_status === 'error' && (
                  <p style={{ fontSize: 11, color: 'var(--color-danger)', marginTop: 2 }}>
                    동기화 실패
                  </p>
                )}
              </div>
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <button
                  onClick={() => handleSync(p.id)}
                  disabled={syncing === p.id}
                  className="btn btn-ghost"
                  style={{ fontSize: 12, padding: '6px 10px', minHeight: 36 }}
                >
                  {syncing === p.id ? '...' : '동기화'}
                </button>
                <button
                  onClick={() => openEdit(p)}
                  className="btn btn-ghost"
                  style={{ fontSize: 12, padding: '6px 10px', minHeight: 36 }}
                >
                  편집
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit sheet */}
      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editingId ? '플랫폼 편집' : '플랫폼 추가'}
      >
        <div style={{ padding: '16px 16px 32px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <label className="label">
            이름
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="예: 에어비앤비"
            />
          </label>

          <label className="label">
            iCal URL
            <input
              className="input"
              value={form.ical_url}
              onChange={(e) => setForm({ ...form, ical_url: e.target.value })}
              placeholder="https://..."
              type="url"
            />
          </label>

          <div>
            <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-ink-1)', display: 'block', marginBottom: 8 }}>
              색상
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
              {PLATFORM_COLORS.map((c) => (
                <button
                  key={c.hex}
                  onClick={() => setForm({ ...form, color: c.hex })}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: c.hex,
                    border: form.color === c.hex ? '3px solid var(--color-ink-0)' : '2px solid transparent',
                    cursor: 'pointer',
                    outline: form.color === c.hex ? '2px solid white' : 'none',
                    outlineOffset: '-4px',
                  }}
                  title={c.name}
                />
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12, color: 'var(--color-ink-2)' }}>직접 입력:</span>
              <input
                className="input"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                placeholder="#FF5A5F"
                style={{ flex: 1 }}
              />
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 6,
                  background: form.color,
                  border: '1px solid var(--color-border)',
                  flexShrink: 0,
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 14, color: 'var(--color-ink-1)' }}>활성화</span>
            <button
              onClick={() => setForm({ ...form, enabled: !form.enabled })}
              style={{
                width: 48,
                height: 28,
                borderRadius: 14,
                background: form.enabled ? 'var(--color-accent)' : 'var(--color-border)',
                border: 'none',
                cursor: 'pointer',
                position: 'relative',
                transition: 'background 0.2s',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 3,
                  left: form.enabled ? 22 : 3,
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  background: 'white',
                  transition: 'left 0.2s',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                }}
              />
            </button>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button
              onClick={handleSave}
              className="btn btn-primary"
              style={{ flex: 1, minHeight: 48 }}
              disabled={saving || !form.name || !form.ical_url}
            >
              {saving ? '저장 중...' : editingId ? '저장' : '추가하기'}
            </button>
            {editingId && (
              <button
                onClick={() => handleDelete(editingId)}
                className="btn btn-danger"
                style={{ minHeight: 48, padding: '10px 16px' }}
              >
                삭제
              </button>
            )}
          </div>
        </div>
      </Sheet>
    </div>
  )
}
