import { useState, useEffect, useRef } from 'react'
import { Menu, Sun, Moon, Bell, ChevronRight, Command, AlertTriangle, XCircle, X } from 'lucide-react'
import { useTheme }             from '../context/ThemeContext'
import { useAuth }              from '../context/AuthContext'
import { useLanguage }          from '../context/LanguageContext'
import { useLocation }          from 'react-router-dom'
import { navItems }             from './navConfig'
import { notificationsApi }     from '../mock/api'
import LanguageToggle           from '../components/LanguageToggle'

export default function Navbar({ onToggleSidebar, onOpenPalette }) {
  const { theme, toggleTheme } = useTheme()
  const { user }               = useAuth()
  const { t }                  = useLanguage()
  const location               = useLocation()
  const bellRef                = useRef(null)

  const currentNav = navItems.find(n => n.path === location.pathname)
  const pageTitle  = currentNav ? t[currentNav.labelKey] : 'Ges-Far'

  // ── Notifications state ───────────────────────────────
  const [notifications,  setNotifications]  = useState([])
  const [bellOpen,       setBellOpen]       = useState(false)
  const [readIds,        setReadIds]        = useState([])

  useEffect(() => {
    notificationsApi.getLowStock().then(setNotifications)
  }, [location.pathname])

  // Close bell panel when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setBellOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const unreadCount = notifications.filter(n => !readIds.includes(n.id)).length

  const markAllRead = () => setReadIds(notifications.map(n => n.id))

  const iconBtn = {
    background: 'var(--color-surface-alt)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    padding: '0.4rem 0.55rem',
    display: 'flex', alignItems: 'center',
    color: 'var(--color-text)',
    cursor: 'pointer',
    transition: 'background var(--transition)',
  }

  return (
    <header style={{
      height: '60px',
      background: 'var(--color-surface)',
      borderBottom: '1px solid var(--color-border)',
      display: 'flex', alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 1.5rem',
      position: 'sticky', top: 0,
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
            gap: '0.4rem', padding: '0.35rem 0.65rem',
            display: 'flex', alignItems: 'center',
          }}
        >
          <Command size={13} />
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
            {t.search}
          </span>
          <kbd style={{
            background: 'var(--color-bg)',
            border: '1px solid var(--color-border)',
            borderRadius: '4px', padding: '0.05rem 0.35rem',
            fontSize: '0.65rem', color: 'var(--color-text-muted)',
            fontFamily: 'var(--font-sans)',
          }}>
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* ── Right ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>

        {/* ── Notification Bell ── */}
        <div ref={bellRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setBellOpen(p => !p)}
            style={{ ...iconBtn, position: 'relative' }}
            title={t.notifications2}
          >
            <Bell size={17} />
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute', top: '3px', right: '3px',
                minWidth: '16px', height: '16px',
                background: 'var(--color-danger)',
                borderRadius: '99px',
                fontSize: '0.6rem', fontWeight: 800,
                color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '2px solid var(--color-surface)',
                padding: '0 3px',
              }}>
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notification Panel */}
          {bellOpen && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 10px)', right: 0,
              width: '340px',
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-lg)',
              zIndex: 500,
              overflow: 'hidden',
            }}>
              {/* Panel Header */}
              <div style={{
                padding: '0.85rem 1rem',
                borderBottom: '1px solid var(--color-border)',
                display: 'flex', alignItems: 'center',
                justifyContent: 'space-between',
                background: 'var(--color-surface-alt)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Bell size={15} color="var(--color-primary)" />
                  <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--color-text)' }}>
                    Notificações
                  </span>
                  {unreadCount > 0 && (
                    <span style={{
                      background: 'var(--color-danger)',
                      color: '#fff', borderRadius: '99px',
                      padding: '0.1rem 0.45rem',
                      fontSize: '0.68rem', fontWeight: 700,
                    }}>
                      {unreadCount} nova{unreadCount !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      style={{
                        background: 'none', border: 'none',
                        color: 'var(--color-primary)', fontSize: '0.72rem',
                        cursor: 'pointer', fontWeight: 600,
                        textDecoration: 'underline',
                      }}
                    >
                      Marcar todas
                    </button>
                  )}
                  <button
                    onClick={() => setBellOpen(false)}
                    style={{
                      background: 'none', border: 'none',
                      color: 'var(--color-text-muted)', cursor: 'pointer',
                      display: 'flex', alignItems: 'center',
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              {/* Notification List */}
              <div style={{ maxHeight: '380px', overflowY: 'auto' }}>
                {notifications.length === 0 ? (
                  <div style={{
                    padding: '2rem', textAlign: 'center',
                    color: 'var(--color-text-muted)', fontSize: '0.85rem',
                  }}>
                    ✅ Nenhum alerta no momento.
                  </div>
                ) : notifications.map(n => {
                  const isRead   = readIds.includes(n.id)
                  const isDanger = n.severity === 'danger'
                  return (
                    <div
                      key={n.id}
                      onClick={() => setReadIds(prev =>
                        prev.includes(n.id) ? prev : [...prev, n.id]
                      )}
                      style={{
                        padding: '0.85rem 1rem',
                        borderBottom: '1px solid var(--color-border)',
                        display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
                        background: isRead ? 'transparent' : isDanger
                          ? 'rgba(220,38,38,0.04)'
                          : 'rgba(217,119,6,0.04)',
                        cursor: 'pointer',
                        transition: 'background 0.15s ease',
                      }}
                    >
                      {/* Icon */}
                      <div style={{
                        marginTop: '2px',
                        color: isDanger ? 'var(--color-danger)' : 'var(--color-warning)',
                        flexShrink: 0,
                      }}>
                        {isDanger
                          ? <XCircle      size={17} />
                          : <AlertTriangle size={17} />
                        }
                      </div>

                      {/* Content */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{
                          fontSize: '0.82rem', fontWeight: isRead ? 500 : 700,
                          color: 'var(--color-text)',
                          marginBottom: '0.15rem',
                        }}>
                          {n.title}
                        </p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                          {n.message}
                        </p>
                      </div>

                      {/* Unread dot */}
                      {!isRead && (
                        <div style={{
                          width: '8px', height: '8px', borderRadius: '50%',
                          background: isDanger ? 'var(--color-danger)' : 'var(--color-warning)',
                          flexShrink: 0, marginTop: '5px',
                        }} />
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Panel Footer */}
              <div style={{
                padding: '0.65rem 1rem',
                borderTop: '1px solid var(--color-border)',
                background: 'var(--color-surface-alt)',
                fontSize: '0.75rem', color: 'var(--color-text-muted)',
                textAlign: 'center',
              }}>
                {notifications.length} alerta{notifications.length !== 1 ? 's' : ''} de estoque baixo
              </div>
            </div>
          )}
        </div>

        {/* Theme toggle */}
        <button onClick={toggleTheme} style={iconBtn} title={t.toggleThemeBtn}>
          {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
        </button>

        {/* Language toggle */}
        <LanguageToggle />

        {/* Divider */}
        <div style={{
          width: '1px', height: '28px',
          background: 'var(--color-border)', flexShrink: 0,
        }} />

        {/* User badge */}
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
            color: '#fff', fontWeight: 700, fontSize: '0.75rem', flexShrink: 0,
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