import { useNavigate }   from 'react-router-dom'
import { useLanguage }   from '../../context/LanguageContext'
import { useTheme }      from '../../context/ThemeContext'
import { Home, AlertCircle } from 'lucide-react'

export default function NotFoundPage() {
  const navigate  = useNavigate()
  const { t }     = useLanguage()
  const { theme } = useTheme()

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--color-bg)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      gap: '0',
      padding: '2rem',
      textAlign: 'center',
    }}>

      {/* Illustration */}
      <div style={{ position: 'relative', marginBottom: '2rem' }}>
        {/* Outer glow ring */}
        <div style={{
          width: '180px', height: '180px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 70%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto',
        }}>
          {/* Inner circle */}
          <div style={{
            width: '120px', height: '120px',
            borderRadius: '50%',
            background: 'var(--color-surface)',
            border: '2px solid var(--color-border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: 'var(--shadow-lg)',
          }}>
            <AlertCircle size={52} color="var(--color-primary)" strokeWidth={1.5} />
          </div>
        </div>

        {/* Floating dots decoration */}
        {[
          { top: '10px',  left: '10px',  size: '10px', opacity: 0.4 },
          { top: '20px',  right: '15px', size: '7px',  opacity: 0.3 },
          { bottom: '15px', left: '20px', size: '8px', opacity: 0.25 },
          { bottom: '10px', right: '10px', size: '12px', opacity: 0.2 },
        ].map((dot, i) => (
          <div key={i} style={{
            position: 'absolute',
            top: dot.top, left: dot.left,
            right: dot.right, bottom: dot.bottom,
            width: dot.size, height: dot.size,
            borderRadius: '50%',
            background: 'var(--color-primary)',
            opacity: dot.opacity,
          }} />
        ))}
      </div>

      {/* 404 number */}
      <h1 style={{
        fontSize: 'clamp(5rem, 15vw, 9rem)',
        fontWeight: 900,
        lineHeight: 1,
        letterSpacing: '-0.04em',
        background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        marginBottom: '0.5rem',
        userSelect: 'none',
      }}>
        404
      </h1>

      {/* Title */}
      <h2 style={{
        fontSize: '1.4rem',
        fontWeight: 700,
        color: 'var(--color-text)',
        marginBottom: '0.5rem',
      }}>
        {t.notFound}
      </h2>

      {/* Subtitle */}
      <p style={{
        color: 'var(--color-text-muted)',
        fontSize: '0.95rem',
        maxWidth: '360px',
        lineHeight: 1.6,
        marginBottom: '2rem',
      }}>
        {t.notFoundSub}
      </p>

      {/* Decorative path line */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '0.5rem',
        marginBottom: '2rem', opacity: 0.5,
        fontSize: '0.78rem', color: 'var(--color-text-muted)',
      }}>
        <div style={{ width: '40px', height: '1px', background: 'var(--color-border)' }} />
        <span>Ges-Far</span>
        <div style={{ width: '40px', height: '1px', background: 'var(--color-border)' }} />
      </div>

      {/* Back button */}
      <button
        onClick={() => navigate('/dashboard')}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
          padding: '0.75rem 1.75rem',
          background: 'var(--color-primary)',
          color: '#fff', border: 'none',
          borderRadius: 'var(--radius-md)',
          fontWeight: 700, fontSize: '0.95rem',
          cursor: 'pointer',
          boxShadow: '0 4px 14px rgba(37,99,235,0.35)',
          transition: 'all 0.2s ease',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.transform = 'translateY(-2px)'
          e.currentTarget.style.boxShadow = '0 6px 20px rgba(37,99,235,0.45)'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = 'translateY(0)'
          e.currentTarget.style.boxShadow = '0 4px 14px rgba(37,99,235,0.35)'
        }}
      >
        <Home size={17} strokeWidth={2} />
        {t.backToDashboard}
      </button>
    </div>
  )
}