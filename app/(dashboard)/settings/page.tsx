import Link from 'next/link'

export default function SettingsPage() {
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
        <h1 style={{ fontSize: 18, fontWeight: 600 }}>설정</h1>
      </header>

      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Platform management */}
        <Link href="/settings/platforms" style={{ textDecoration: 'none' }}>
          <div
            className="card"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              cursor: 'pointer',
              minHeight: 72,
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-accent-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <line x1="8" y1="21" x2="16" y2="21" />
                <line x1="12" y1="17" x2="12" y2="21" />
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-ink-0)' }}>플랫폼 관리</p>
              <p style={{ fontSize: 13, color: 'var(--color-ink-2)', marginTop: 2 }}>
                Airbnb, 야놀자 등 예약 플랫폼 연동
              </p>
            </div>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-ink-2)" strokeWidth="2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </div>
        </Link>

        {/* Telegram notifications */}
        <Link href="/settings/telegram" style={{ textDecoration: 'none' }}>
          <div
            className="card"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              cursor: 'pointer',
              minHeight: 72,
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 'var(--radius-md)',
                background: '#E8F4FD',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#229ED9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-ink-0)' }}>알림 설정</p>
              <p style={{ fontSize: 13, color: 'var(--color-ink-2)', marginTop: 2 }}>
                텔레그램 봇을 통해 예약 알림 받기
              </p>
            </div>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-ink-2)" strokeWidth="2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </div>
        </Link>

        {/* App info */}
        <div className="card" style={{ marginTop: 8 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 14, color: 'var(--color-ink-1)' }}>앱 이름</span>
              <span style={{ fontSize: 14, fontWeight: 500 }}>섬숨쉼 대시보드</span>
            </div>
            <div
              style={{
                height: 1,
                background: 'var(--color-border)',
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 14, color: 'var(--color-ink-1)' }}>버전</span>
              <span style={{ fontSize: 14, color: 'var(--color-ink-2)' }}>1.0.0</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
