export default function SelectFilter({ value, onChange, options, placeholder = 'All' }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        padding: '0.55rem 0.9rem',
        borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--color-border)',
        background: 'var(--color-surface)',
        color: value ? 'var(--color-text)' : 'var(--color-text-muted)',
        fontSize: '0.875rem',
        outline: 'none',
        cursor: 'pointer',
        minWidth: '140px',
      }}
    >
      <option value="">{placeholder}</option>
      {options.map(opt => (
        <option key={opt} value={opt}>{opt}</option>
      ))}
    </select>
  )
}