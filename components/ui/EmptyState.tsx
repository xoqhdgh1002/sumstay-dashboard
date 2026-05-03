interface EmptyStateProps {
  title: string
  subtitle?: string
  icon?: React.ReactNode
}

export default function EmptyState({ title, subtitle, icon }: EmptyStateProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 24px',
        gap: 8,
        textAlign: 'center',
      }}
    >
      {icon && (
        <div style={{ color: 'var(--color-ink-2)', marginBottom: 8 }}>
          {icon}
        </div>
      )}
      <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--color-ink-1)' }}>
        {title}
      </p>
      {subtitle && (
        <p style={{ fontSize: 14, color: 'var(--color-ink-2)' }}>
          {subtitle}
        </p>
      )}
    </div>
  )
}
