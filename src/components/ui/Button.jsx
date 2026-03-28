import { useState } from 'react'

const variants = {
  primary: {
    base:  { background: 'var(--color-primary)',      color: '#fff',                      border: 'none' },
    hover: { background: 'var(--color-primary-hover)', color: '#fff',                      border: 'none' },
  },
  secondary: {
    base:  { background: 'var(--color-surface-alt)',  color: 'var(--color-text)',          border: '1px solid var(--color-border)' },
    hover: { background: 'var(--color-border)',        color: 'var(--color-text)',          border: '1px solid var(--color-border)' },
  },
  danger: {
    base:  { background: 'var(--color-danger)',       color: '#fff',                       border: 'none' },
    hover: { background: '#b91c1c',                    color: '#fff',                       border: 'none' },
  },
  ghost: {
    base:  { background: 'transparent',               color: 'var(--color-text-muted)',    border: '1px solid var(--color-border)' },
    hover: { background: 'var(--color-surface-alt)',   color: 'var(--color-text)',          border: '1px solid var(--color-border)' },
  },
}

export default function Button({
  children, onClick, variant = 'primary',
  size = 'md', disabled = false, icon: Icon,
  fullWidth = false,
}) {
  const [hovered, setHovered] = useState(false)
  const v       = variants[variant] || variants.primary
  const style   = hovered && !disabled ? v.hover : v.base
  const padding = size === 'sm' ? '0.4rem 0.85rem' : '0.6rem 1.25rem'
  const fontSize = size === 'sm' ? '0.8rem' : '0.875rem'

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...style,
        padding,
        fontSize,
        fontWeight: 600,
        borderRadius: 'var(--radius-sm)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.55 : 1,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.4rem',
        transition: 'all 0.15s ease',
        whiteSpace: 'nowrap',
        width: fullWidth ? '100%' : undefined,
        transform: hovered && !disabled ? 'translateY(-1px)' : 'translateY(0)',
        boxShadow: hovered && !disabled ? 'var(--shadow-md)' : 'none',
      }}
    >
      {Icon && <Icon size={size === 'sm' ? 13 : 15} strokeWidth={2.2} />}
      {children}
    </button>
  )
}