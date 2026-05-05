export default function FormField({ label, error, children, required }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
      <label style={{
        fontSize: '0.82rem', fontWeight: 600,
        color: 'var(--color-text)',
      }}>
        {label}
        {required && <span style={{ color: 'var(--color-danger)', marginLeft: '2px' }}>*</span>}
      </label>
      {children}
      {error && (
        <p style={{ fontSize: '0.75rem', color: 'var(--color-danger)' }}>{error}</p>
      )}
    </div>
  )
}