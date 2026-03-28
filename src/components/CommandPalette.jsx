import { useEffect, useState, useRef } from 'react'
import { useNavigate }   from 'react-router-dom'
import { useAuth }       from '../context/AuthContext'
import { useTheme }      from '../context/ThemeContext'
import { useLanguage }   from '../context/LanguageContext'
import {
  LayoutDashboard, Package, ShoppingCart,
  BarChart2, Users, Settings, LogOut, Sun, Search, Command,
} from 'lucide-react'

export default function CommandPalette({ open, onClose }) {
  const navigate            = useNavigate()
  const { hasRole, logout } = useAuth()
  const { toggleTheme }     = useTheme()
  const { t }               = useLanguage()
  const [query,    setQuery]    = useState('')
  const [selected, setSelected] = useState(0)
  const inputRef               = useRef(null)

  const allCommands = [
    { label: t.goToDashboard, icon: LayoutDashboard, action: 'nav', target: '/dashboard', roles: ['admin','doctor','staff'] },
    { label: t.goToInventory, icon: Package,         action: 'nav', target: '/inventory', roles: ['admin','staff']         },
    { label: t.goToSales,     icon: ShoppingCart,    action: 'nav', target: '/sales',     roles: ['admin','staff']         },
    { label: t.goToReports,   icon: BarChart2,       action: 'nav', target: '/reports',   roles: ['admin','doctor']        },
    { label: t.goToUsers,     icon: Users,           action: 'nav', target: '/users',     roles: ['admin']                 },
    { label: t.goToSettings,  icon: Settings,        action: 'nav', target: '/settings',  roles: ['admin','doctor','staff'] },
    { label: t.toggleTheme,   icon: Sun,             action: 'theme',                     roles: ['admin','doctor','staff'] },
    { label: t.logout,        icon: LogOut,          action: 'logout',                    roles: ['admin','doctor','staff'] },
  ]

  const commands = allCommands
    .filter(c => hasRole(...c.roles))
    .filter(c => c.label.toLowerCase().includes(query.toLowerCase()))

  useEffect(() => {
    if (open) {
      setQuery('')
      setSelected(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  useEffect(() => { setSelected(0) }, [query])

  const runCommand = (cmd) => {
    onClose()
    if (cmd.action === 'nav')    navigate(cmd.target)
    if (cmd.action === 'theme')  toggleTheme()
    if (cmd.action === 'logout') logout()
  }

  const handleKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelected(s => Math.min(s + 1, commands.length - 1)) }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setSelected(s => Math.max(s - 1, 0)) }
    if (e.key === 'Enter' && commands[selected]) runCommand(commands[selected])
    if (e.key === 'Escape') onClose()
  }

  if (!open) return null

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.5)',
        zIndex: 2000, display: 'flex',
        alignItems: 'flex-start', justifyContent: 'center',
        paddingTop: '12vh', backdropFilter: 'blur(3px)',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)',
          width: '100%', maxWidth: '540px',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden', margin: '0 1rem',
        }}
      >
        {/* Input */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          padding: '0.9rem 1.1rem',
          borderBottom: '1px solid var(--color-border)',
        }}>
          <Search size={18} color="var(--color-text-muted)" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKey}
            placeholder={t.typeCommand}
            style={{
              flex: 1, border: 'none', outline: 'none',
              background: 'transparent',
              color: 'var(--color-text)',
              fontSize: '0.95rem',
              fontFamily: 'var(--font-sans)',
            }}
          />
          <kbd style={{
            background: 'var(--color-surface-alt)',
            border: '1px solid var(--color-border)',
            borderRadius: '4px', padding: '0.15rem 0.4rem',
            fontSize: '0.7rem', color: 'var(--color-text-muted)',
            fontFamily: 'var(--font-sans)',
          }}>ESC</kbd>
        </div>

        {/* List */}
        <div style={{ maxHeight: '340px', overflowY: 'auto' }}>
          {commands.length === 0 ? (
            <div style={{
              padding: '2rem', textAlign: 'center',
              color: 'var(--color-text-muted)', fontSize: '0.875rem',
            }}>
              {t.noCommandsFound} "{query}"
            </div>
          ) : (
            <>
              <p style={{
                padding: '0.6rem 1.1rem 0.3rem',
                fontSize: '0.7rem', fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '0.06em',
                color: 'var(--color-text-muted)',
              }}>
                {t.commands}
              </p>
              {commands.map((cmd, i) => {
                const Icon = cmd.icon
                const isSelected = i === selected
                return (
                  <div
                    key={cmd.label}
                    onClick={() => runCommand(cmd)}
                    onMouseEnter={() => setSelected(i)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.75rem',
                      padding: '0.7rem 1.1rem',
                      background: isSelected ? 'var(--color-primary)' : 'transparent',
                      color: isSelected ? '#fff' : 'var(--color-text)',
                      cursor: 'pointer',
                      transition: 'background 0.1s ease',
                      borderRadius: isSelected ? 'var(--radius-sm)' : 0,
                      margin: isSelected ? '0 0.4rem' : 0,
                    }}
                  >
                    <Icon size={17} color={isSelected ? '#fff' : 'var(--color-text-muted)'} strokeWidth={1.8} />
                    <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{cmd.label}</span>
                    {isSelected && (
                      <kbd style={{
                        marginLeft: 'auto',
                        background: 'rgba(255,255,255,0.2)',
                        border: '1px solid rgba(255,255,255,0.3)',
                        borderRadius: '4px', padding: '0.1rem 0.4rem',
                        fontSize: '0.68rem', color: '#fff',
                      }}>↵ Enter</kbd>
                    )}
                  </div>
                )
              })}
            </>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '0.6rem 1.1rem',
          borderTop: '1px solid var(--color-border)',
          display: 'flex', alignItems: 'center', gap: '1rem',
          background: 'var(--color-surface-alt)',
          fontSize: '0.72rem', color: 'var(--color-text-muted)',
        }}>
          <span>{t.navigate}</span>
          <span>{t.select}</span>
          <span>{t.close}</span>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Command size={11} />
            <span>{t.kToOpen}</span>
          </div>
        </div>
      </div>
    </div>
  )
}