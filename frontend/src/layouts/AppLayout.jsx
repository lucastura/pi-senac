import { useState, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence }     from 'framer-motion'
import Sidebar         from './Sidebar'
import Navbar          from './Navbar'
import DemoBanner      from '../components/feedback/DemoBanner'
import CommandPalette  from '../components/CommandPalette'

export default function AppLayout() {
  const [collapsed,       setCollapsed]       = useState(false)
  const [paletteOpen,     setPaletteOpen]     = useState(false)
  const location = useLocation()

  // ── Ctrl+K / Cmd+K to open command palette ────────────
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setPaletteOpen(p => !p)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>

      {/* Demo banner at the very top */}
      <DemoBanner />

      <div style={{ display: 'flex', flex: 1 }}>
        <Sidebar collapsed={collapsed} />

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
          <Navbar
            onToggleSidebar={() => setCollapsed(p => !p)}
            onOpenPalette={() => setPaletteOpen(true)}
          />

          <main style={{
            flex: 1,
            padding: '1.75rem',
            background: 'var(--color-bg)',
            overflowY: 'auto',
          }}>
            <AnimatePresence mode="wait">
              <Outlet key={location.pathname} />
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Command Palette overlay */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
      />
    </div>
  )
}