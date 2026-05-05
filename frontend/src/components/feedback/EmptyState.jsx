import { PackageSearch, Users, ShoppingCart, BarChart2, SearchX, AlertCircle } from 'lucide-react'

const illustrations = {
  inventory: PackageSearch,
  patients:  Users,
  sales:     ShoppingCart,
  reports:   BarChart2,
  search:    SearchX,
  generic:   AlertCircle,
}

const colors = {
  inventory: 'var(--color-primary)',
  patients:  'var(--color-accent)',
  sales:     'var(--color-success)',
  reports:   'var(--color-warning)',
  search:    'var(--color-text-muted)',
  generic:   'var(--color-text-muted)',
}

export default function EmptyState({
  type     = 'generic',
  title,
  subtitle,
  action,
}) {
  const Icon  = illustrations[type] || illustrations.generic
  const color = colors[type]        || colors.generic

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '4rem 2rem',
      textAlign: 'center',
      gap: '1rem',
    }}>

      {/* Icon with layered background */}
      <div style={{ position: 'relative', marginBottom: '0.5rem' }}>
        <div style={{
          width: '90px', height: '90px',
          borderRadius: '50%',
          background: color + '10',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            width: '65px', height: '65px',
            borderRadius: '50%',
            background: color + '18',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon size={30} color={color} strokeWidth={1.5} />
          </div>
        </div>

        {/* Small decorative circles */}
        <div style={{
          position: 'absolute', top: '5px', right: '-2px',
          width: '14px', height: '14px', borderRadius: '50%',
          background: color + '30', border: `2px solid ${color}20`,
        }} />
        <div style={{
          position: 'absolute', bottom: '8px', left: '-4px',
          width: '10px', height: '10px', borderRadius: '50%',
          background: color + '20',
        }} />
      </div>

      {/* Text */}
      <div style={{ maxWidth: '300px' }}>
        <h3 style={{
          fontSize: '1rem', fontWeight: 700,
          color: 'var(--color-text)',
          marginBottom: '0.4rem',
        }}>
          {title}
        </h3>
        {subtitle && (
          <p style={{
            fontSize: '0.85rem',
            color: 'var(--color-text-muted)',
            lineHeight: 1.6,
          }}>
            {subtitle}
          </p>
        )}
      </div>

      {/* Optional action button */}
      {action && (
        <div style={{ marginTop: '0.5rem' }}>
          {action}
        </div>
      )}
    </div>
  )
}