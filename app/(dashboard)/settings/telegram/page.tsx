'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Settings {
  telegram_token: string | null
  telegram_chat_id: string | null
  notify_new_booking: number | boolean
  notify_checkin_day_before: number | boolean
  notify_cleaning: number | boolean
  default_block_type: 'half' | 'full'
}

const DEFAULT_SETTINGS: Settings = {
  telegram_token: '',
  telegram_chat_id: '',
  notify_new_booking: true,
  notify_checkin_day_before: true,
  notify_cleaning: true,
  default_block_type: 'full',
}

interface ToggleProps {
  value: boolean
  onChange: (v: boolean) => void
}

function Toggle({ value, onChange }: ToggleProps) {
  return (
    <button
      onClick={() => onChange(!value)}
      style={{
        width: 48,
        height: 28,
        borderRadius: 14,
        background: value ? 'var(--color-accent)' : 'var(--color-border)',
        border: 'none',
        cursor: 'pointer',
        position: 'relative',
        transition: 'background 0.2s',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 3,
          left: value ? 22 : 3,
          width: 22,
          height: 22,
          borderRadius: '50%',
          background: 'white',
          transition: 'left 0.2s',
          boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
        }}
      />
    </button>
  )
}

export default function TelegramPage() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null)
  const [saveMsg, setSaveMsg] = useState('')

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((res) => {
        const typed = res as { success: boolean; data: Partial<Settings> | null }
        if (typed.success && typed.data) {
          setSettings((prev) => ({ ...prev, ...typed.data }))
        }
      })
      .finally(() => setLoading(false))
  }, [])

  async function handleSave() {
    setSaving(true)
    setSaveMsg('')
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          telegram_token: settings.telegram_token,
          telegram_chat_id: settings.telegram_chat_id,
          notify_new_booking: settings.notify_new_booking,
          notify_checkin_day_before: settings.notify_checkin_day_before,
          notify_cleaning: settings.notify_cleaning,
          default_block_type: settings.default_block_type,
        }),
      })
      const data = await res.json() as { success: boolean }
      if (data.success) {
        setSaveMsg('저장되었습니다')
        setTimeout(() => setSaveMsg(''), 2500)
      }
    } finally {
      setSaving(false)
    }
  }

  async function handleTest() {
    if (!settings.telegram_token || !settings.telegram_chat_id) {
      setTestResult({ ok: false, msg: '토큰과 Chat ID를 먼저 입력하세요' })
      return
    }
    setTesting(true)
    setTestResult(null)
    try {
      const res = await fetch('/api/telegram/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: settings.telegram_token,
          chat_id: settings.telegram_chat_id,
        }),
      })
      const data = await res.json() as { success: boolean; error?: string }
      if (data.success) {
        setTestResult({ ok: true, msg: '테스트 메시지 전송 성공!' })
      } else {
        setTestResult({ ok: false, msg: data.error ?? '전송 실패' })
      }
    } catch {
      setTestResult({ ok: false, msg: '네트워크 오류' })
    } finally {
      setTesting(false)
    }
  }

  function updateSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  if (loading) {
    return (
      <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--color-ink-2)' }}>
        불러오는 중...
      </div>
    )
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
        <h1 style={{ fontSize: 18, fontWeight: 600 }}>알림 설정</h1>
      </header>

      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Bot setup help */}
        <div
          style={{
            background: 'var(--color-accent-light)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 14px',
            fontSize: 13,
            color: 'var(--color-accent)',
            lineHeight: 1.5,
          }}
        >
          텔레그램에서 @BotFather에게 /newbot 입력하여 봇 생성 → 토큰 받기.<br />
          봇과 대화를 시작한 후 Chat ID를 @userinfobot에서 확인하세요.
        </div>

        {/* Credentials */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-ink-1)' }}>봇 설정</h2>

          <label className="label">
            Bot Token
            <input
              className="input"
              value={settings.telegram_token ?? ''}
              onChange={(e) => updateSetting('telegram_token', e.target.value)}
              placeholder="123456789:ABC..."
              type="password"
            />
          </label>

          <label className="label">
            Chat ID
            <input
              className="input"
              value={settings.telegram_chat_id ?? ''}
              onChange={(e) => updateSetting('telegram_chat_id', e.target.value)}
              placeholder="-100123456789"
            />
          </label>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={handleTest}
              className="btn btn-ghost"
              style={{ flex: 1, minHeight: 44 }}
              disabled={testing}
            >
              {testing ? '전송 중...' : '테스트 메시지 전송'}
            </button>
          </div>

          {testResult && (
            <p
              style={{
                fontSize: 13,
                color: testResult.ok ? 'var(--color-accent)' : 'var(--color-danger)',
                padding: '6px 0',
              }}
            >
              {testResult.msg}
            </p>
          )}
        </div>

        {/* Notification toggles */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-ink-1)', marginBottom: 12 }}>
            알림 종류
          </h2>

          {[
            { key: 'notify_new_booking' as const, label: '새 예약 알림' },
            { key: 'notify_checkin_day_before' as const, label: '체크인 전날 알림' },
            { key: 'notify_cleaning' as const, label: '청소 알림' },
          ].map(({ key, label }, i, arr) => (
            <div
              key={key}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 0',
                borderBottom: i < arr.length - 1 ? '1px solid var(--color-border)' : 'none',
                minHeight: 48,
              }}
            >
              <span style={{ fontSize: 14, color: 'var(--color-ink-0)' }}>{label}</span>
              <Toggle
                value={Boolean(settings[key])}
                onChange={(v) => updateSetting(key, v)}
              />
            </div>
          ))}
        </div>

        {/* Default block type */}
        <div className="card">
          <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-ink-1)', marginBottom: 12 }}>
            청소 기본 블록
          </h2>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['half', 'full'] as const).map((bt) => (
              <button
                key={bt}
                onClick={() => updateSetting('default_block_type', bt)}
                className="btn"
                style={{
                  flex: 1,
                  background: settings.default_block_type === bt ? 'var(--color-accent)' : 'var(--color-surface-2)',
                  color: settings.default_block_type === bt ? 'white' : 'var(--color-ink-1)',
                  border: `1px solid ${settings.default_block_type === bt ? 'var(--color-accent)' : 'var(--color-border)'}`,
                  minHeight: 48,
                }}
              >
                {bt === 'half' ? '반일' : '종일'}
              </button>
            ))}
          </div>
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          className="btn btn-primary"
          style={{ width: '100%', minHeight: 50, fontSize: 15 }}
          disabled={saving}
        >
          {saving ? '저장 중...' : '설정 저장'}
        </button>
        {saveMsg && (
          <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--color-accent)' }}>{saveMsg}</p>
        )}
      </div>
    </div>
  )
}
