const variants = {
  success: { bg: 'rgba(22,163,74,0.12)',  color: 'var(--color-success)' },
  warning: { bg: 'rgba(217,119,6,0.12)',  color: 'var(--color-warning)' },
  danger:  { bg: 'rgba(220,38,38,0.12)',  color: 'var(--color-danger)'  },
  primary: { bg: 'rgba(37,99,235,0.12)',  color: 'var(--color-primary)' },
  muted:   { bg: 'var(--color-surface-alt)', color: 'var(--color-text-muted)' },
}

export default function Badge({ label, variant = 'primary' }) {
  const s = variants[variant] || variants.primary
  return (
    <span style={{
      background: s.bg,
      color: s.color,
      padding: '0.2rem 0.65rem',
      borderRadius: '99px',
      fontSize: '0.72rem',
      fontWeight: 600,
      whiteSpace: 'nowrap',
    }}>
      {label}
    </span>
  )
}