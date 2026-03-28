import { useState } from 'react'
import { NavLink }  from 'react-router-dom'
import { useAuth }  from '../context/AuthContext'
import { navItems } from './navConfig'
import { LogOut, Stethoscope } from 'lucide-react'

export default function Sidebar({ collapsed }) {
  const { user, logout, hasRole } = useAuth()
  const [hoveredPath, setHoveredPath] = useState(null)

  const filtered = navItems.filter(item => hasRole(...item.roles))

  return (
    <aside style={{
      width: collapsed ? '68px' : '240px',
      minHeight: '100vh',
      background: 'var(--color-sidebar-bg)',
      display: 'flex',
      flexDirection: 'column',
      transition: 'width 0.25s cubic-bezier(0.4,0,0.2,1)',
      overflow: 'hidden',
      flexShrink: 0,
      position: 'sticky',
      top: 0,
      alignSelf: 'flex-start',
      maxHeight: '100vh',
    }}>

      {/* Logo */}
      <div style={{
        padding: collapsed ? '1.25rem 0' : '1.25rem 1.1rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        justifyContent: collapsed ? 'center' : 'flex-start',
        minHeight: '64px',
      }}>
        <div style={{
          background: 'var(--color-primary)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.35rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Stethoscope size={20} color="#fff" strokeWidth={2} />
        </div>
        {!collapsed && (
          <div>
            <p style={{ color: '#fff', fontWeight: 800, fontSize: '1rem', lineHeight: 1 }}>
              ClinicOS
            </p>
            <p style={{ color: 'var(--color-sidebar-text)', fontSize: '0.65rem', marginTop: '2px' }}>
              Management System
            </p>
          </div>
        )}
      </div>

      {/* Nav Label */}
      {!collapsed && (
        <p style={{
          fontSize: '0.63rem', fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: '0.08em',
          color: 'rgba(255,255,255,0.25)',
          padding: '1rem 1.1rem 0.4rem',
        }}>
          Navigation
        </p>
      )}

      {/* Nav Items */}
      <nav style={{ flex: 1, padding: '0.25rem 0.5rem', overflowY: 'auto' }}>
        {filtered.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            onMouseEnter={() => setHoveredPath(path)}
            onMouseLeave={() => setHoveredPath(null)}
            title={collapsed ? label : undefined}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.7rem',
              padding: collapsed ? '0.7rem 0' : '0.65rem 0.85rem',
              justifyContent: collapsed ? 'center' : 'flex-start',
              color: isActive
                ? '#fff'
                : hoveredPath === path
                ? 'rgba(255,255,255,0.85)'
                : 'var(--color-sidebar-text)',
              background: isActive
                ? 'var(--color-sidebar-active)'
                : hoveredPath === path
                ? 'rgba(255,255,255,0.07)'
                : 'transparent',
              borderRadius: 'var(--radius-sm)',
              margin: '0.15rem 0',
              fontWeight: isActive ? 600 : 400,
              fontSize: '0.875rem',
              transition: 'all 0.15s ease',
              whiteSpace: 'nowrap',
              textDecoration: 'none',
              position: 'relative',
            })}
          >
            {({ isActive }) => (
              <>
                {/* Active indicator bar */}
                {isActive && !collapsed && (
                  <div style={{
                    position: 'absolute',
                    left: 0, top: '20%', bottom: '20%',
                    width: '3px',
                    borderRadius: '0 3px 3px 0',
                    background: '#fff',
                  }} />
                )}
                <Icon
                  size={18}
                  strokeWidth={isActive ? 2.2 : 1.8}
                  style={{ flexShrink: 0 }}
                />
                {!collapsed && <span>{label}</span>}

                {/* Tooltip for collapsed mode */}
                {collapsed && hoveredPath === path && (
                  <div style={{
                    position: 'absolute',
                    left: '110%',
                    background: 'var(--color-text)',
                    color: 'var(--color-bg)',
                    padding: '0.35rem 0.7rem',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    pointerEvents: 'none',
                    zIndex: 999,
                    boxShadow: 'var(--shadow-md)',
                  }}>
                    {label}
                  </div>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Divider */}
      {!collapsed && (
        <p style={{
          fontSize: '0.63rem', fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: '0.08em',
          color: 'rgba(255,255,255,0.25)',
          padding: '0.5rem 1.1rem 0.4rem',
        }}>
          Account
        </p>
      )}

      {/* User + Logout */}
      <div style={{
        padding: collapsed ? '0.85rem 0' : '0.85rem 0.85rem',
        borderTop: '1px solid rgba(255,255,255,0.07)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.65rem',
        justifyContent: collapsed ? 'center' : 'flex-start',
      }}>
        {/* Avatar */}
        <div style={{
          width: '32px', height: '32px', borderRadius: '50%',
          background: 'var(--color-primary)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontWeight: 700, fontSize: '0.78rem',
          flexShrink: 0,
        }}>
          {user?.name?.charAt(0)}
        </div>

        {!collapsed && (
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <p style={{
              color: '#fff', fontSize: '0.82rem', fontWeight: 600,
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {user?.name}
            </p>
            <p style={{
              color: 'var(--color-sidebar-text)', fontSize: '0.7rem',
              textTransform: 'capitalize',
            }}>
              {user?.role}
            </p>
          </div>
        )}

        <button
          onClick={logout}
          title="Logout"
          style={{
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--color-sidebar-text)',
            cursor: 'pointer',
            padding: '5px',
            display: 'flex', alignItems: 'center',
            transition: 'all 0.15s ease',
            flexShrink: 0,
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(220,38,38,0.3)'
            e.currentTarget.style.color = '#fff'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.06)'
            e.currentTarget.style.color = 'var(--color-sidebar-text)'
          }}
        >
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  )
}