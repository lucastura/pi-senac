import { createContext, useContext, useState, useCallback } from 'react'
import { CheckCircle, AlertTriangle, XCircle, Info, X } from 'lucide-react'

const ToastContext = createContext()

const toastConfig = {
  success: {
    icon:       CheckCircle,
    background: 'rgba(22,163,74,0.12)',
    border:     'rgba(22,163,74,0.3)',
    color:      'var(--color-success)',
    progress:   'var(--color-success)',
  },
  error: {
    icon:       XCircle,
    background: 'rgba(220,38,38,0.12)',
    border:     'rgba(220,38,38,0.3)',
    color:      'var(--color-danger)',
    progress:   'var(--color-danger)',
  },
  warning: {
    icon:       AlertTriangle,
    background: 'rgba(217,119,6,0.12)',
    border:     'rgba(217,119,6,0.3)',
    color:      'var(--color-warning)',
    progress:   'var(--color-warning)',
  },
  info: {
    icon:       Info,
    background: 'rgba(37,99,235,0.10)',
    border:     'rgba(37,99,235,0.25)',
    color:      'var(--color-primary)',
    progress:   'var(--color-primary)',
  },
}

function Toast({ toast, onRemove }) {
  const config = toastConfig[toast.type] || toastConfig.info
  const Icon   = config.icon

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '0.75rem',
        background: 'var(--color-surface)',
        border: `1px solid ${config.border}`,
        borderLeft: `4px solid ${config.color}`,
        borderRadius: 'var(--radius-md)',
        padding: '0.85rem 1rem',
        boxShadow: 'var(--shadow-lg)',
        minWidth: '300px',
        maxWidth: '420px',
        position: 'relative',
        overflow: 'hidden',
        animation: 'slideInRight 0.25s ease',
      }}
    >
      {/* Icon */}
      <div style={{
        background: config.background,
        borderRadius: 'var(--radius-sm)',
        padding: '0.3rem',
        display: 'flex',
        alignItems: 'center',
        flexShrink: 0,
        marginTop: '1px',
      }}>
        <Icon size={16} color={config.color} strokeWidth={2} />
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {toast.title && (
          <p style={{
            fontSize: '0.85rem',
            fontWeight: 700,
            color: 'var(--color-text)',
            marginBottom: toast.message ? '0.2rem' : 0,
          }}>
            {toast.title}
          </p>
        )}
        {toast.message && (
          <p style={{
            fontSize: '0.8rem',
            color: 'var(--color-text-muted)',
            lineHeight: 1.4,
          }}>
            {toast.message}
          </p>
        )}
      </div>

      {/* Close button */}
      <button
        onClick={() => onRemove(toast.id)}
        style={{
          background: 'none', border: 'none',
          color: 'var(--color-text-muted)',
          cursor: 'pointer', padding: '2px',
          display: 'flex', alignItems: 'center',
          flexShrink: 0,
          opacity: 0.6,
          transition: 'opacity 0.15s ease',
        }}
        onMouseEnter={e => e.currentTarget.style.opacity = 1}
        onMouseLeave={e => e.currentTarget.style.opacity = 0.6}
      >
        <X size={14} />
      </button>

      {/* Progress bar */}
      <div style={{
        position: 'absolute',
        bottom: 0, left: 0,
        height: '3px',
        background: config.progress,
        borderRadius: '0 0 0 var(--radius-md)',
        animation: `toastProgress ${toast.duration}ms linear forwards`,
        opacity: 0.6,
      }} />
    </div>
  )
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const remove = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const toast = useCallback(({
    type     = 'info',
    title,
    message,
    duration = 4000,
  }) => {
    const id = Date.now() + Math.random()
    const newToast = { id, type, title, message, duration }
    setToasts(prev => [...prev, newToast])
    setTimeout(() => remove(id), duration)
  }, [remove])

  // Convenience methods
  const success = useCallback((title, message) => toast({ type: 'success', title, message }), [toast])
  const error   = useCallback((title, message) => toast({ type: 'error',   title, message }), [toast])
  const warning = useCallback((title, message) => toast({ type: 'warning', title, message }), [toast])
  const info    = useCallback((title, message) => toast({ type: 'info',    title, message }), [toast])

  return (
    <ToastContext.Provider value={{ toast, success, error, warning, info }}>
      {children}

      {/* Toast Container */}
      <div style={{
        position: 'fixed',
        bottom: '1.5rem',
        right: '1.5rem',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.65rem',
        alignItems: 'flex-end',
        pointerEvents: 'none',
      }}>
        {toasts.map(t => (
          <div key={t.id} style={{ pointerEvents: 'all' }}>
            <Toast toast={t} onRemove={remove} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}