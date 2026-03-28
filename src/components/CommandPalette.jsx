import { useEffect, useState, useRef, useCallback } from 'react'
import { useNavigate }   from 'react-router-dom'
import { useAuth }       from '../context/AuthContext'
import { useTheme }      from '../context/ThemeContext'
import { useLanguage }   from '../context/LanguageContext'
import { searchApi }     from '../mock/api'
import { useDebounce }   from '../hooks/useDebounce'
import {
  LayoutDashboard, Package, ShoppingCart,
  BarChart2, Users, Settings, LogOut,
  Sun, Search, Command, UserRound,
  Pill, Receipt, ArrowRight,
} from 'lucide-react'

const SECTIONS = {
  commands:  { label: 'Comandos',  color: 'var(--color-primary)' },
  products:  { label: 'Produtos',  color: 'var(--color-success)' },
  patients:  { label: 'Pacientes', color: 'var(--color-accent)'  },
  sales:     { label: 'Vendas',    color: 'var(--color-warning)'  },
}

export default function CommandPalette({ open, onClose }) {
  const navigate            = useNavigate()
  const { hasRole, logout } = useAuth()
  const { toggleTheme }     = useTheme()
  const { t }               = useLanguage()

  const [query,    setQuery]    = useState('')
  const [selected, setSelected] = useState(0)
  const [results,  setResults]  = useState({ products: [], patients: [], sales: [] })
  const [loading,  setLoading]  = useState(false)
  const inputRef               = useRef(null)
  const debouncedQuery         = useDebounce(query, 250)

  const baseCommands = [
    { id: 'dash',     label: t.goToDashboard, icon: LayoutDashboard, action: 'nav', target: '/dashboard', roles: ['admin','doctor','staff'], section: 'commands' },
    { id: 'inv',      label: t.goToInventory, icon: Package,         action: 'nav', target: '/inventory', roles: ['admin','staff'],          section: 'commands' },
    { id: 'sales',    label: t.goToSales,     icon: ShoppingCart,    action: 'nav', target: '/sales',     roles: ['admin','staff'],          section: 'commands' },
    { id: 'reports',  label: t.goToReports,   icon: BarChart2,       action: 'nav', target: '/reports',   roles: ['admin','doctor'],         section: 'commands' },
    { id: 'patients', label: t.goToPatients || 'Ir para Pacientes', icon: UserRound, action: 'nav', target: '/patients', roles: ['admin','doctor'], section: 'commands' },
    { id: 'users',    label: t.goToUsers,     icon: Users,           action: 'nav', target: '/users',     roles: ['admin'],                  section: 'commands' },
    { id: 'settings', label: t.goToSettings,  icon: Settings,        action: 'nav', target: '/settings',  roles: ['admin','doctor','staff'], section: 'commands' },
    { id: 'theme',    label: t.toggleTheme,   icon: Sun,             action: 'theme',                     roles: ['admin','doctor','staff'], section: 'commands' },
    { id: 'logout',   label: t.logout,        icon: LogOut,          action: 'logout',                    roles: ['admin','doctor','staff'], section: 'commands' },
  ]

  const filteredCommands = baseCommands
    .filter(c => hasRole(...c.roles))
    .filter(c => !query || c.label.toLowerCase().includes(query.toLowerCase()))

  // Search across app when query exists
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults({ products: [], patients: [], sales: [] })
      return
    }
    setLoading(true)
    searchApi.search(debouncedQuery).then(r => {
      setResults(r)
      setLoading(false)
    })
  }, [debouncedQuery])

  // Build flat list of all items for keyboard nav
  const allItems = [
    ...filteredCommands,
    ...results.products.map(p => ({
      id:      `p-${p.id}`,
      label:   `${p.name} ${p.dosage}${p.unit}`,
      sub:     `${p.category} · R$ ${p.price.toFixed(2)} · Estoque: ${p.stock}`,
      icon:    Pill,
      action:  'nav',
      target:  '/inventory',
      section: 'products',
    })),
    ...results.patients.map(p => ({
      id:      `pt-${p.id}`,
      label:   p.name,
      sub:     `${p.condition} · ${p.doctor}`,
      icon:    UserRound,
      action:  'nav',
      target:  '/patients',
      section: 'patients',
    })),
    ...results.sales.map(s => ({
      id:      `s-${s.id}`,
      label:   `${s.productName} ${s.dosage}${s.unit}`,
      sub:     `${s.cashier} · R$ ${s.total.toFixed(2)} · ${s.date}`,
      icon:    Receipt,
      action:  'nav',
      target:  '/sales',
      section: 'sales',
    })),
  ]

  useEffect(() => {
    if (open) {
      setQuery('')
      setSelected(0)
      setResults({ products: [], patients: [], sales: [] })
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  useEffect(() => { setSelected(0) }, [query])

  const runItem = useCallback((item) => {
    onClose()
    if (item.action === 'nav')    navigate(item.target)
    if (item.action === 'theme')  toggleTheme()
    if (item.action === 'logout') logout()
  }, [navigate, toggleTheme, logout, onClose])

  const handleKey = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelected(s => Math.min(s + 1, allItems.length - 1))
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelected(s => Math.max(s - 1, 0))
    }
    if (e.key === 'Enter' && allItems[selected]) runItem(allItems[selected])
    if (e.key === 'Escape') onClose()
  }

  if (!open) return null

  // Group items by section for rendering
  const sections = {}
  allItems.forEach((item, idx) => {
    if (!sections[item.section]) sections[item.section] = []
    sections[item.section].push({ ...item, _idx: idx })
  })

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.55)',
        zIndex: 2000,
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        paddingTop: '10vh',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)',
          width: '100%', maxWidth: '580px',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
          margin: '0 1rem',
        }}
      >
        {/* Search Input */}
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
            placeholder="Buscar em todo o sistema..."
            style={{
              flex: 1, border: 'none', outline: 'none',
              background: 'transparent',
              color: 'var(--color-text)',
              fontSize: '0.95rem',
              fontFamily: 'var(--font-sans)',
            }}
          />
          {loading && (
            <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
              Buscando...
            </span>
          )}
          <kbd style={{
            background: 'var(--color-surface-alt)',
            border: '1px solid var(--color-border)',
            borderRadius: '4px', padding: '0.15rem 0.4rem',
            fontSize: '0.7rem', color: 'var(--color-text-muted)',
            fontFamily: 'var(--font-sans)',
          }}>
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div style={{ maxHeight: '420px', overflowY: 'auto' }}>
          {allItems.length === 0 && query && !loading ? (
            <div style={{
              padding: '2.5rem', textAlign: 'center',
              color: 'var(--color-text-muted)', fontSize: '0.875rem',
            }}>
              Nenhum resultado para "<strong>{query}</strong>"
            </div>
          ) : allItems.length === 0 && !query ? (
            <div style={{
              padding: '1.5rem 1.1rem',
              color: 'var(--color-text-muted)', fontSize: '0.82rem',
              textAlign: 'center',
            }}>
              Digite para buscar produtos, pacientes, vendas ou navegar...
            </div>
          ) : (
            Object.entries(sections).map(([sectionKey, items]) => {
              const sectionInfo = SECTIONS[sectionKey] || { label: sectionKey, color: 'var(--color-primary)' }
              return (
                <div key={sectionKey}>
                  {/* Section Header */}
                  <div style={{
                    padding: '0.55rem 1.1rem 0.3rem',
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                  }}>
                    <div style={{
                      width: '6px', height: '6px', borderRadius: '50%',
                      background: sectionInfo.color, flexShrink: 0,
                    }} />
                    <span style={{
                      fontSize: '0.68rem', fontWeight: 700,
                      textTransform: 'uppercase', letterSpacing: '0.07em',
                      color: 'var(--color-text-muted)',
                    }}>
                      {sectionInfo.label}
                    </span>
                  </div>

                  {/* Items */}
                  {items.map(item => {
                    const Icon       = item.icon
                    const isSelected = item._idx === selected
                    return (
                      <div
                        key={item.id}
                        onClick={() => runItem(item)}
                        onMouseEnter={() => setSelected(item._idx)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '0.75rem',
                          padding: '0.65rem 1.1rem',
                          background: isSelected ? 'var(--color-primary)' : 'transparent',
                          color: isSelected ? '#fff' : 'var(--color-text)',
                          cursor: 'pointer',
                          transition: 'background 0.1s ease',
                          borderRadius: isSelected ? 'var(--radius-sm)' : 0,
                          margin: isSelected ? '0 0.4rem' : 0,
                        }}
                      >
                        <div style={{
                          width: '30px', height: '30px', borderRadius: 'var(--radius-sm)',
                          background: isSelected ? 'rgba(255,255,255,0.2)' : sectionInfo.color + '15',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          flexShrink: 0,
                        }}>
                          <Icon
                            size={15}
                            color={isSelected ? '#fff' : sectionInfo.color}
                            strokeWidth={2}
                          />
                        </div>

                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{
                            fontSize: '0.875rem', fontWeight: 600,
                            color: isSelected ? '#fff' : 'var(--color-text)',
                            whiteSpace: 'nowrap', overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}>
                            {item.label}
                          </p>
                          {item.sub && (
                            <p style={{
                              fontSize: '0.72rem',
                              color: isSelected ? 'rgba(255,255,255,0.75)' : 'var(--color-text-muted)',
                              whiteSpace: 'nowrap', overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}>
                              {item.sub}
                            </p>
                          )}
                        </div>

                        {isSelected && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', flexShrink: 0 }}>
                            <ArrowRight size={14} color="rgba(255,255,255,0.7)" />
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )
            })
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
          <span>↑↓ Navegar</span>
          <span>↵ Selecionar</span>
          <span>ESC Fechar</span>
          <div style={{
            marginLeft: 'auto',
            display: 'flex', alignItems: 'center', gap: '0.3rem',
          }}>
            <Command size={11} />
            <span>K para abrir</span>
          </div>
        </div>
      </div>
    </div>
  )
}