import { useState } from 'react'
import { Zap, X } from 'lucide-react'

export default function DemoBanner() {
  const [visible, setVisible] = useState(true)
  if (!visible) return null

  return (
    <div style={{
      background: 'linear-gradient(90deg, #2563eb, #7c3aed)',
      color: '#fff',
      padding: '0.55rem 1.5rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '0.75rem',
      fontSize: '0.82rem',
      fontWeight: 500,
      position: 'relative',
      zIndex: 200,
    }}>
      <Zap size={14} strokeWidth={2.5} />
      <span>
        <strong>Demo Mode</strong> — This is a frontend-only prototype.
        All data is simulated and resets on refresh.
        Login with <strong>admin@clinic.com</strong> / <strong>123456</strong>
      </span>
      <button
        onClick={() => setVisible(false)}
        style={{
          position: 'absolute', right: '1rem',
          background: 'rgba(255,255,255,0.15)',
          border: 'none', borderRadius: '4px',
          color: '#fff', cursor: 'pointer',
          display: 'flex', alignItems: 'center',
          padding: '3px',
        }}
      >
        <X size={14} />
      </button>
    </div>
  )
}