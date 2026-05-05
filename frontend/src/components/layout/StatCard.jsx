import { useState } from 'react'

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'var(--color-primary)', trend }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: 'var(--color-surface)',
        border: `1px solid ${hovered ? color + '44' : 'var(--color-border)'}`,
        borderRadius: 'var(--radius-md)',
        padding: '1.25rem 1.5rem',
        boxShadow: hovered ? `var(--shadow-md), 0 0 0 3px ${color}11` : 'var(--shadow-sm)',
        display: 'flex', flexDirection: 'column', gap: '0.5rem',
        flex: 1, minWidth: '180px',
        transition: 'all 0.2s ease',
        transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
        cursor: 'default',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{
          fontSize: '0.75rem', fontWeight: 700,
          color: 'var(--color-text-muted)',
          textTransform: 'uppercase', letterSpacing: '0.06em',
        }}>
          {title}
        </span>
        {Icon && (
          <div style={{
            background: color + '18',
            borderRadius: 'var(--radius-sm)',
            padding: '0.4rem',
            display: 'flex', alignItems: 'center',
            transition: 'background 0.2s ease',
          }}>
            <Icon size={18} color={color} strokeWidth={2} />
          </div>
        )}
      </div>

      <p style={{
        fontSize: '1.85rem', fontWeight: 800,
        color: 'var(--color-text)', lineHeight: 1,
        letterSpacing: '-0.02em',
      }}>
        {value}
      </p>

      {subtitle && (
        <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
          {subtitle}
        </p>
      )}

      {trend !== undefined && (
        <p style={{
          fontSize: '0.78rem', fontWeight: 700,
          color: trend > 0 ? 'var(--color-success)' : 'var(--color-danger)',
          display: 'flex', alignItems: 'center', gap: '0.2rem',
        }}>
          {trend > 0 ? '▲' : '▼'} {Math.abs(trend)}% vs last month
        </p>
      )}
    </div>
  )
}