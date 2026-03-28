import { Menu, Sun, Moon, Bell, ChevronRight, Command } from 'lucide-react'
import { useTheme }       from '../context/ThemeContext'
import { useAuth }        from '../context/AuthContext'
import { useLanguage }    from '../context/LanguageContext'
import { useLocation }    from 'react-router-dom'
import { navItems }       from './navConfig'
import LanguageToggle     from '../components/LanguageToggle'

export default function Navbar({ onToggleSidebar, onOpenPalette }) {
  const { theme, toggleTheme } = useTheme()
  const { user }               = useAuth()
  const { t }                  = useLanguage()
  const location               = useLocation()

  const currentNav = navItems.find(n => n.path === location.pathname)
  const pageTitle  = currentNav ? t[currentNav.labelKey] : 'Ges-Far'

  const iconBtn = {
    background: 'var(--color-surface-alt)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    padding: '0.4rem 0.55rem',
    display: 'flex',
    alignItems: 'center',
    color: 'var(--color-text)',
    cursor: 'pointer',
    transition: 'background var(--transition)',
  }

  return (
    <header style={{
      height: '60px',
      background: 'var(--color-surface)',
      borderBottom: '1px solid var(--color-border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 1.5rem',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: 'var(--shadow-sm)',
      gap: '1rem',
    }}>

      {/* ── Left ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <button onClick={onToggleSidebar} style={iconBtn} title={t.toggleSidebar}>
          <Menu size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}>
          <span style={{ color: 'var(--color-text-muted)' }}>Ges-Far</span>
          <ChevronRight size={13} color="var(--color-text-muted)" />
          <span style={{ color: 'var(--color-text)', fontWeight: 600 }}>{pageTitle}</span>
        </div>

        <button
          onClick={onOpenPalette}
          title="Ctrl+K"
          style={{
            ...iconBtn,
            gap: '0.4rem',
            padding: '0.35rem 0.65rem',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Command size={13} />
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
            {t.search}
          </span>
          <kbd style={{
            background: 'var(--color-bg)',
            border: '1px solid var(--color-border)',
            borderRadius: '4px',
            padding: '0.05rem 0.35rem',
            fontSize: '0.65rem',
            color: 'var(--color-text-muted)',
            fontFamily: 'var(--font-sans)',
          }}>
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* ── Right ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>

        <button style={{ ...iconBtn, position: 'relative' }} title={t.notifications2}>
          <Bell size={17} />
          <span style={{
            position: 'absolute', top: '5px', right: '5px',
            width: '7px', height: '7px',
            borderRadius: '50%',
            background: 'var(--color-danger)',
            border: '1.5px solid var(--color-surface)',
          }} />
        </button>

        <button onClick={toggleTheme} style={iconBtn} title={t.toggleThemeBtn}>
          {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
        </button>

        {/* Language toggle */}
        <LanguageToggle />

        <div style={{
          width: '1px', height: '28px',
          background: 'var(--color-border)',
          flexShrink: 0,
        }} />

        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          background: 'var(--color-surface-alt)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.3rem 0.75rem 0.3rem 0.4rem',
          cursor: 'default',
        }}>
          <div style={{
            width: '28px', height: '28px', borderRadius: '50%',
            background: 'var(--color-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 700, fontSize: '0.75rem',
            flexShrink: 0,
          }}>
            {user?.name?.charAt(0)}
          </div>
          <div>
            <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text)', lineHeight: 1.2 }}>
              {user?.name?.split(' ')[0]}
            </p>
            <p style={{ fontSize: '0.68rem', color: 'var(--color-text-muted)', textTransform: 'capitalize' }}>
              {user?.role}
            </p>
          </div>
        </div>
      </div>
    </header>
  )
}