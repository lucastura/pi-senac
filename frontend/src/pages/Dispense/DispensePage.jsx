import { useEffect, useState, useMemo } from 'react'
import {
  Pill, UserRound, Search, Plus, Trash2,
  CheckCircle, ChevronRight, X, AlertTriangle,
  Stethoscope, Heart, ClipboardList,
} from 'lucide-react'
import { patientsApi, inventoryApi, dispensingApi } from '../../api'
import { useAuth }      from '../../context/AuthContext'
import { useLanguage }  from '../../context/LanguageContext'
import { useToast }     from '../../context/ToastContext'
import PageHeader       from '../../components/layout/PageHeader'
import PageWrapper      from '../../components/layout/PageWrapper'
import Button           from '../../components/ui/Button'
import Badge            from '../../components/ui/Badge'
import { inputStyle }   from '../../styles/inputStyle'

// ── Avatar color ──────────────────────────────────────────
const AVATAR_COLORS = ['#2563eb','#7c3aed','#16a34a','#d97706','#dc2626','#0891b2']
function avatarColor(name) {
  let h = 0; for (const c of name) h += c.charCodeAt(0)
  return AVATAR_COLORS[h % AVATAR_COLORS.length]
}

// ── Stock badge ───────────────────────────────────────────
function StockBadge({ stock, minStock, t }) {
  if (stock === 0)         return <Badge label={t.outOfStock} variant="danger" />
  if (stock <= minStock)   return <Badge label={`${t.lowStock} (${stock})`} variant="warning" />
  return <Badge label={`${stock} un.`} variant="success" />
}

export default function DispensePage() {
  const { user }           = useAuth()
  const { t }              = useLanguage()
  const { success, error } = useToast()

  // ── Data ─────────────────────────────────────────────────
  const [patients,   setPatients]   = useState([])
  const [medicines,  setMedicines]  = useState([])
  const [loadingData,setLoadingData]= useState(true)

  // ── Patient selection ─────────────────────────────────────
  const [patSearch,  setPatSearch]  = useState('')
  const [patient,    setPatient]    = useState(null)

  // ── Medicine selection ────────────────────────────────────
  const [medSearch,  setMedSearch]  = useState('')
  const [activeMed,  setActiveMed]  = useState(null)   // medicine being configured
  const [qty,        setQty]        = useState(1)
  const [note,       setNote]       = useState('')

  // ── Dispensing list ───────────────────────────────────────
  const [dispList,   setDispList]   = useState([])     // [{ medicine, qty, note }]

  // ── Submit ────────────────────────────────────────────────
  const [submitting, setSubmitting] = useState(false)
  const [done,       setDone]       = useState(false)

  // ── Load data ─────────────────────────────────────────────
  useEffect(() => {
    Promise.all([patientsApi.getAll(), inventoryApi.getAll()]).then(([pts, inv]) => {
      setPatients(pts.filter(p => p.active))
      setMedicines(inv)
      setLoadingData(false)
    })
  }, [])

  // Re-sync medicine stock after a submission
  const refreshMedicines = () =>
    inventoryApi.getAll().then(inv => setMedicines(inv))

  // ── Filtered lists ────────────────────────────────────────
  const filteredPatients = useMemo(() => {
    if (!patSearch.trim()) return patients
    const q = patSearch.toLowerCase()
    return patients.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.condition.toLowerCase().includes(q) ||
      p.doctor.toLowerCase().includes(q)
    )
  }, [patients, patSearch])

  const filteredMeds = useMemo(() => {
    if (!medSearch.trim()) return medicines
    const q = medSearch.toLowerCase()
    return medicines.filter(m =>
      m.name.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q) ||
      (m.activeName && m.activeName.toLowerCase().includes(q)) ||
      (m.indication && m.indication.toLowerCase().includes(q))
    )
  }, [medicines, medSearch])

  // ── Handlers ─────────────────────────────────────────────
  const selectMedicine = (med) => {
    if (med.stock === 0) return
    setActiveMed(med)
    setQty(1)
    setNote('')
  }

  const cancelMedSelect = () => {
    setActiveMed(null); setQty(1); setNote('')
  }

  const addToList = () => {
    if (!activeMed || qty < 1) return

    // Check combined qty doesn't exceed stock
    const alreadyQueued = dispList.filter(d => d.medicine.id === activeMed.id)
      .reduce((s, d) => s + d.qty, 0)
    if (alreadyQueued + qty > activeMed.stock) {
      error(t.dispenseStockExceeded, `${t.dispenseAvailable}: ${activeMed.stock - alreadyQueued}`)
      return
    }

    setDispList(prev => [...prev, { medicine: activeMed, qty, note }])
    cancelMedSelect()
  }

  const removeFromList = (idx) =>
    setDispList(prev => prev.filter((_, i) => i !== idx))

  const handleSubmit = async () => {
    if (!patient || dispList.length === 0) return
    setSubmitting(true)
    try {
      await dispensingApi.submitSession({
        patient,
        items:          dispList,
        dispensedBy:    user.name,
        dispensedById:  user.id,
      })
      await refreshMedicines()
      success(t.dispenseSuccess, `${dispList.length} ${t.dispensedItems}`)
      setDispList([])
      setPatient(null)
      setPatSearch('')
      setDone(true)
      setTimeout(() => setDone(false), 4000)
    } catch (err) {
      error(t.dispenseError, err.message)
    } finally {
      setSubmitting(false)
    }
  }

  // ── Derived ───────────────────────────────────────────────
  const canSubmit = !!patient && dispList.length > 0 && !submitting

  if (loadingData) return (
    <p style={{ color: 'var(--color-text-muted)', padding: '2rem' }}>{t.loading}</p>
  )

  return (
    <PageWrapper>
      <PageHeader
        title={t.dispenseTitle}
        subtitle={t.dispenseSubtitle}
      />

      {/* ── Success banner ── */}
      {done && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          background: 'rgba(22,163,74,0.1)',
          border: '1px solid rgba(22,163,74,0.35)',
          borderRadius: 'var(--radius-md)',
          padding: '0.9rem 1.25rem',
          color: 'var(--color-success)',
          fontWeight: 600, fontSize: '0.9rem',
        }}>
          <CheckCircle size={20} />
          {t.dispenseDoneMessage}
        </div>
      )}

      {/* ── Two-column layout ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '320px 1fr',
        gap: '1.25rem',
        alignItems: 'start',
      }}>

        {/* ════════════════════════════════════
            LEFT: Patient Panel
        ════════════════════════════════════ */}
        <div style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-sm)',
          overflow: 'hidden',
          position: 'sticky',
          top: '1rem',
        }}>
          {/* Panel header */}
          <div style={{
            padding: '0.9rem 1.1rem',
            borderBottom: '1px solid var(--color-border)',
            background: 'var(--color-surface-alt)',
            display: 'flex', alignItems: 'center', gap: '0.6rem',
          }}>
            <UserRound size={16} color="var(--color-primary)" />
            <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--color-text)' }}>
              {t.selectPatient}
            </span>
            {patient && (
              <button
                onClick={() => { setPatient(null); setPatSearch('') }}
                style={{
                  marginLeft: 'auto', background: 'none', border: 'none',
                  color: 'var(--color-text-muted)', cursor: 'pointer',
                  fontSize: '0.75rem', textDecoration: 'underline',
                }}
              >
                {t.changePatient}
              </button>
            )}
          </div>

          {/* Selected patient card */}
          {patient ? (
            <div style={{ padding: '1rem' }}>
              <div style={{
                display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
                padding: '0.9rem',
                background: 'var(--color-primary)' + '10',
                border: '2px solid var(--color-primary)' + '30',
                borderRadius: 'var(--radius-md)',
              }}>
                <div style={{
                  width: '44px', height: '44px', borderRadius: '50%',
                  background: avatarColor(patient.name),
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontWeight: 700, fontSize: '1rem', flexShrink: 0,
                }}>
                  {patient.name.charAt(0)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--color-text)' }}>
                    {patient.name}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.2rem' }}>
                    <Heart size={12} color="var(--color-text-muted)" />
                    <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                      {patient.condition}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.15rem' }}>
                    <Stethoscope size={12} color="var(--color-text-muted)" />
                    <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                      {patient.doctor}
                    </span>
                  </div>
                  {patient.notes && (
                    <p style={{
                      fontSize: '0.73rem', color: 'var(--color-text-muted)',
                      marginTop: '0.5rem',
                      padding: '0.4rem 0.6rem',
                      background: 'var(--color-surface-alt)',
                      borderRadius: 'var(--radius-sm)',
                      lineHeight: 1.5,
                    }}>
                      {patient.notes.length > 120
                        ? patient.notes.slice(0, 120) + '…'
                        : patient.notes
                      }
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Patient search list */
            <div>
              <div style={{ padding: '0.75rem 0.9rem', borderBottom: '1px solid var(--color-border)' }}>
                <div style={{ position: 'relative' }}>
                  <Search size={14} style={{
                    position: 'absolute', left: '0.6rem', top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--color-text-muted)', pointerEvents: 'none',
                  }} />
                  <input
                    style={{ ...inputStyle, paddingLeft: '2rem', fontSize: '0.82rem' }}
                    placeholder={t.searchPatients}
                    value={patSearch}
                    onChange={e => setPatSearch(e.target.value)}
                    autoFocus
                  />
                </div>
              </div>
              <div style={{ maxHeight: '420px', overflowY: 'auto' }}>
                {filteredPatients.length === 0 ? (
                  <p style={{
                    padding: '2rem', textAlign: 'center',
                    color: 'var(--color-text-muted)', fontSize: '0.82rem',
                  }}>
                    {t.noPatients}
                  </p>
                ) : filteredPatients.map(p => (
                  <button
                    key={p.id}
                    onClick={() => setPatient(p)}
                    style={{
                      width: '100%', textAlign: 'left',
                      padding: '0.75rem 1rem',
                      borderTop: '1px solid var(--color-border)',
                      background: 'none', border: 'none',
                      borderBottom: '1px solid var(--color-border)',
                      cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: '0.65rem',
                      transition: 'background 0.12s ease',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-alt)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    <div style={{
                      width: '34px', height: '34px', borderRadius: '50%',
                      background: avatarColor(p.name),
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#fff', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0,
                    }}>
                      {p.name.charAt(0)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--color-text)' }}>
                        {p.name}
                      </p>
                      <p style={{ fontSize: '0.73rem', color: 'var(--color-text-muted)', marginTop: '0.1rem' }}>
                        {p.condition} · {p.doctor}
                      </p>
                    </div>
                    <ChevronRight size={14} color="var(--color-text-muted)" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ════════════════════════════════════
            RIGHT: Medicine + Dispensing List
        ════════════════════════════════════ */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

          {/* ── No patient prompt ── */}
          {!patient && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '0.75rem',
              padding: '0.85rem 1.1rem',
              background: 'rgba(37,99,235,0.07)',
              border: '1px solid rgba(37,99,235,0.2)',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: 500,
            }}>
              <UserRound size={16} />
              {t.selectPatientFirst}
            </div>
          )}

          {/* ── Medicine picker ── */}
          <div style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-sm)',
            overflow: 'hidden',
            opacity: patient ? 1 : 0.45,
            pointerEvents: patient ? 'auto' : 'none',
            transition: 'opacity 0.2s ease',
          }}>
            {/* Header */}
            <div style={{
              padding: '0.9rem 1.1rem',
              borderBottom: '1px solid var(--color-border)',
              background: 'var(--color-surface-alt)',
              display: 'flex', alignItems: 'center', gap: '0.6rem',
            }}>
              <Pill size={16} color="var(--color-accent)" />
              <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--color-text)' }}>
                {t.selectMedicine}
              </span>
            </div>

            {/* Search */}
            <div style={{ padding: '0.75rem 0.9rem', borderBottom: '1px solid var(--color-border)' }}>
              <div style={{ position: 'relative' }}>
                <Search size={14} style={{
                  position: 'absolute', left: '0.6rem', top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--color-text-muted)', pointerEvents: 'none',
                }} />
                <input
                  style={{ ...inputStyle, paddingLeft: '2rem', fontSize: '0.82rem' }}
                  placeholder={t.searchMedicine}
                  value={medSearch}
                  onChange={e => { setMedSearch(e.target.value); cancelMedSelect() }}
                />
                {medSearch && (
                  <button
                    onClick={() => setMedSearch('')}
                    style={{
                      position: 'absolute', right: '0.6rem', top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none', border: 'none',
                      color: 'var(--color-text-muted)', cursor: 'pointer',
                      display: 'flex', alignItems: 'center',
                    }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Medicine list */}
            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
              {filteredMeds.map((med, i) => {
                const isActive   = activeMed?.id === med.id
                const outOfStock = med.stock === 0
                return (
                  <div key={med.id}>
                    <div
                      onClick={() => !outOfStock && selectMedicine(med)}
                      style={{
                        padding: '0.7rem 1rem',
                        borderTop: i > 0 ? '1px solid var(--color-border)' : 'none',
                        display: 'flex', alignItems: 'center', gap: '0.75rem',
                        cursor: outOfStock ? 'not-allowed' : 'pointer',
                        opacity: outOfStock ? 0.45 : 1,
                        background: isActive ? 'rgba(37,99,235,0.07)' : 'transparent',
                        borderLeft: isActive ? '3px solid var(--color-primary)' : '3px solid transparent',
                        transition: 'all 0.12s ease',
                      }}
                      onMouseEnter={e => { if (!outOfStock && !isActive) e.currentTarget.style.background = 'var(--color-surface-alt)' }}
                      onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent' }}
                    >
                      {/* Medicine icon */}
                      <div style={{
                        width: '36px', height: '36px', borderRadius: 'var(--radius-sm)',
                        background: 'var(--color-accent)' + '18',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0,
                      }}>
                        <Pill size={16} color="var(--color-accent)" />
                      </div>

                      {/* Info */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--color-text)' }}>
                            {med.name}
                          </span>
                          <span style={{
                            fontSize: '0.72rem', fontWeight: 600,
                            color: 'var(--color-primary)',
                            background: 'var(--color-primary)' + '15',
                            borderRadius: '99px', padding: '0.1rem 0.45rem',
                          }}>
                            {med.dosage} {med.unit}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.73rem', color: 'var(--color-text-muted)' }}>
                          {med.category}
                        </span>
                      </div>

                      {/* Stock */}
                      <StockBadge stock={med.stock} minStock={med.minStock} t={t} />
                    </div>

                    {/* ── Inline add form (expands under selected medicine) ── */}
                    {isActive && (
                      <div style={{
                        padding: '1rem 1.1rem 1rem 1.25rem',
                        background: 'rgba(37,99,235,0.05)',
                        borderTop: '1px solid rgba(37,99,235,0.15)',
                        borderBottom: '1px solid rgba(37,99,235,0.15)',
                        borderLeft: '3px solid var(--color-primary)',
                        display: 'flex', flexDirection: 'column', gap: '0.75rem',
                      }}>
                        {/* Indication */}
                        {activeMed.indication && (
                          <div style={{
                            display: 'flex', alignItems: 'flex-start', gap: '0.45rem',
                            fontSize: '0.78rem', color: 'var(--color-text-muted)',
                            lineHeight: 1.5,
                          }}>
                            <ClipboardList size={13} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
                            <span>
                              <strong style={{ color: 'var(--color-text)', fontWeight: 600 }}>
                                {t.indicationLabel}:
                              </strong>{' '}
                              {activeMed.indication}
                            </span>
                          </div>
                        )}
                        {/* Qty row */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                              {t.qty}
                            </label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                              <button
                                onClick={() => setQty(q => Math.max(1, q - 1))}
                                style={{
                                  width: '30px', height: '30px', borderRadius: 'var(--radius-sm)',
                                  background: 'var(--color-surface)', border: '1px solid var(--color-border)',
                                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  color: 'var(--color-text)', fontWeight: 700, fontSize: '1rem',
                                }}
                              >−</button>
                              <input
                                type="number"
                                min={1}
                                max={activeMed.stock}
                                value={qty}
                                onChange={e => {
                                  const v = parseInt(e.target.value) || 1
                                  setQty(Math.min(Math.max(1, v), activeMed.stock))
                                }}
                                style={{
                                  ...inputStyle,
                                  width: '64px', textAlign: 'center',
                                  padding: '0.4rem 0.5rem',
                                  fontWeight: 700, fontSize: '0.95rem',
                                }}
                              />
                              <button
                                onClick={() => setQty(q => Math.min(activeMed.stock, q + 1))}
                                style={{
                                  width: '30px', height: '30px', borderRadius: 'var(--radius-sm)',
                                  background: 'var(--color-surface)', border: '1px solid var(--color-border)',
                                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  color: 'var(--color-text)', fontWeight: 700, fontSize: '1rem',
                                }}
                              >+</button>
                              <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                                / {activeMed.stock} {t.dispenseInStock}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Note */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                          <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            {t.noteLabel} <span style={{ fontWeight: 400, opacity: 0.6 }}>({t.optional})</span>
                          </label>
                          <textarea
                            style={{
                              ...inputStyle,
                              minHeight: '68px', resize: 'vertical',
                              lineHeight: 1.5, fontFamily: 'inherit',
                              fontSize: '0.82rem',
                            }}
                            placeholder={t.dispensingNotePlaceholder}
                            value={note}
                            onChange={e => setNote(e.target.value)}
                          />
                        </div>

                        {/* Low stock warning */}
                        {activeMed.stock <= activeMed.minStock && (
                          <div style={{
                            display: 'flex', alignItems: 'center', gap: '0.5rem',
                            fontSize: '0.78rem', color: 'var(--color-warning)', fontWeight: 500,
                          }}>
                            <AlertTriangle size={13} />
                            {t.dispenseLowStockWarning}
                          </div>
                        )}

                        {/* Add / Cancel */}
                        <div style={{ display: 'flex', gap: '0.6rem' }}>
                          <Button variant="primary" icon={Plus} onClick={addToList} size="sm">
                            {t.addToDispensing}
                          </Button>
                          <Button variant="secondary" onClick={cancelMedSelect} size="sm">
                            {t.cancel}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* ── Dispensing queue ── */}
          <div style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-sm)',
            overflow: 'hidden',
          }}>
            {/* Header */}
            <div style={{
              padding: '0.9rem 1.1rem',
              borderBottom: '1px solid var(--color-border)',
              background: 'var(--color-surface-alt)',
              display: 'flex', alignItems: 'center', gap: '0.6rem',
            }}>
              <ClipboardList size={16} color="var(--color-success)" />
              <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--color-text)' }}>
                {t.dispenseQueue}
              </span>
              {dispList.length > 0 && (
                <span style={{
                  marginLeft: '0.3rem',
                  background: 'var(--color-primary)',
                  color: '#fff', borderRadius: '99px',
                  padding: '0.1rem 0.55rem',
                  fontSize: '0.72rem', fontWeight: 700,
                }}>
                  {dispList.length}
                </span>
              )}
              {dispList.length > 0 && (
                <button
                  onClick={() => setDispList([])}
                  style={{
                    marginLeft: 'auto', background: 'none', border: 'none',
                    color: 'var(--color-text-muted)', cursor: 'pointer',
                    fontSize: '0.75rem', textDecoration: 'underline',
                  }}
                >
                  {t.clearAll}
                </button>
              )}
            </div>

            {/* Empty state */}
            {dispList.length === 0 ? (
              <div style={{
                padding: '2.5rem', textAlign: 'center',
                color: 'var(--color-text-muted)', fontSize: '0.85rem',
              }}>
                <Pill size={28} style={{ opacity: 0.2, marginBottom: '0.5rem', display: 'block', margin: '0 auto 0.5rem' }} />
                {t.dispenseQueueEmpty}
              </div>
            ) : (
              <div>
                {dispList.map((item, idx) => (
                  <div key={idx} style={{
                    padding: '0.85rem 1rem',
                    borderTop: idx > 0 ? '1px solid var(--color-border)' : 'none',
                    display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
                  }}>
                    {/* Medicine icon */}
                    <div style={{
                      width: '36px', height: '36px', borderRadius: 'var(--radius-sm)',
                      background: 'var(--color-success)' + '18',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0, marginTop: '0.1rem',
                    }}>
                      <Pill size={15} color="var(--color-success)" />
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--color-text)' }}>
                          {item.medicine.name}
                        </span>
                        <span style={{
                          fontSize: '0.72rem', fontWeight: 600,
                          color: 'var(--color-primary)',
                          background: 'var(--color-primary)' + '15',
                          borderRadius: '99px', padding: '0.1rem 0.45rem',
                        }}>
                          {item.medicine.dosage} {item.medicine.unit}
                        </span>
                        <span style={{
                          fontSize: '0.78rem', fontWeight: 700,
                          color: 'var(--color-success)',
                          background: 'var(--color-success)' + '15',
                          borderRadius: '99px', padding: '0.1rem 0.55rem',
                        }}>
                          × {item.qty} un.
                        </span>
                      </div>
                      {item.note && (
                        <p style={{
                          fontSize: '0.78rem', color: 'var(--color-text-muted)',
                          marginTop: '0.3rem', lineHeight: 1.5,
                        }}>
                          "{item.note}"
                        </p>
                      )}
                    </div>

                    {/* Remove */}
                    <button
                      onClick={() => removeFromList(idx)}
                      style={{
                        background: 'none', border: 'none',
                        color: 'var(--color-danger)', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', padding: '3px',
                        flexShrink: 0,
                      }}
                      title={t.remove}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}

                {/* Summary row */}
                <div style={{
                  padding: '0.75rem 1rem',
                  borderTop: '1px solid var(--color-border)',
                  background: 'var(--color-surface-alt)',
                  fontSize: '0.78rem', color: 'var(--color-text-muted)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  <span>
                    {dispList.length} {dispList.length === 1 ? t.dispensingRecord : t.dispensingRecords}
                    {' · '}
                    {dispList.reduce((s, d) => s + d.qty, 0)} {t.units}
                  </span>
                  {patient && (
                    <span style={{ color: 'var(--color-text)', fontWeight: 600 }}>
                      → {patient.name}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ── Confirm button ── */}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="primary"
              icon={CheckCircle}
              onClick={handleSubmit}
              disabled={!canSubmit}
            >
              {submitting ? t.dispensing : t.confirmDispensing}
            </Button>
          </div>

        </div>
      </div>
    </PageWrapper>
  )
}
