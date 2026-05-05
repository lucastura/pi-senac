import { useEffect, useState } from 'react'
import {
  ClipboardList, Printer, Calendar, User,
  Pill, ChevronDown, FileText,
} from 'lucide-react'
import { dailyReportApi } from '../../api'
import { useLanguage }    from '../../context/LanguageContext'
import PageHeader         from '../../components/layout/PageHeader'
import StatCard           from '../../components/layout/StatCard'
import PageWrapper        from '../../components/layout/PageWrapper'
import Button             from '../../components/ui/Button'
import { formatDate }     from '../../utils/formatDate'

// ── Dispenser color palette ───────────────────────────────
const COLORS = ['#2563eb','#7c3aed','#16a34a','#d97706','#dc2626','#0891b2']
function dispenserColor(name) {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i)
  return COLORS[hash % COLORS.length]
}
function dispenserInitials(name) {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
}

export default function DailyReportPage() {
  const { t } = useLanguage()

  const [report,   setReport]   = useState(null)
  const [dates,    setDates]    = useState([])
  const [selected, setSelected] = useState('')
  const [loading,  setLoading]  = useState(true)

  // ── Load available dates then fetch first ────────────────
  useEffect(() => {
    dailyReportApi.getAvailableDates().then(ds => {
      setDates(ds)
      const first = ds[0] || new Date().toISOString().split('T')[0]
      setSelected(first)
      return dailyReportApi.getReport(first)
    }).then(r => {
      setReport(r)
      setLoading(false)
    })
  }, [])

  const handleDateChange = async (date) => {
    setSelected(date)
    setLoading(true)
    const r = await dailyReportApi.getReport(date)
    setReport(r)
    setLoading(false)
  }

  const handlePrint = () => window.print()

  if (loading) return (
    <p style={{ color: 'var(--color-text-muted)' }}>{t.loading}</p>
  )

  const isEmpty = report.totalDispensings === 0

  return (
    <>
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #daily-report-printable, #daily-report-printable * { visibility: visible !important; }
          #daily-report-printable { position: absolute; left: 0; top: 0; width: 100%; padding: 1.5rem; }
          .no-print { display: none !important; }
          .print-only { display: block !important; }
        }
        .print-only { display: none; }
      `}</style>

      <PageWrapper>
        {/* ── Header ── */}
        <PageHeader
          title={t.dailyReportTitle}
          subtitle={t.dailyReportSubtitle}
          actions={
            <div className="no-print" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Calendar size={15} style={{
                  position: 'absolute', left: '0.65rem',
                  color: 'var(--color-text-muted)', pointerEvents: 'none',
                }} />
                <select
                  value={selected}
                  onChange={e => handleDateChange(e.target.value)}
                  style={{
                    paddingLeft: '2rem', paddingRight: '2rem',
                    paddingTop: '0.5rem', paddingBottom: '0.5rem',
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--color-text)',
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                    appearance: 'none',
                  }}
                >
                  {dates.map(d => (
                    <option key={d} value={d}>{formatDate(d)}</option>
                  ))}
                </select>
                <ChevronDown size={13} style={{
                  position: 'absolute', right: '0.6rem',
                  color: 'var(--color-text-muted)', pointerEvents: 'none',
                }} />
              </div>
              <Button variant="secondary" icon={Printer} onClick={handlePrint}>
                {t.print}
              </Button>
            </div>
          }
        />

        {/* ── Stat Cards ── */}
        <div className="no-print" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <StatCard
            title={t.dispensingsToday}
            value={report.totalDispensings}
            subtitle={t.recordsForDay}
            icon={ClipboardList}
            color="var(--color-primary)"
          />
          <StatCard
            title={t.unitsDispensed}
            value={report.totalUnits}
            subtitle={t.totalUnitsLabel}
            icon={Pill}
            color="var(--color-accent)"
          />
          <StatCard
            title={t.patientsServed}
            value={report.uniquePatients}
            subtitle={t.uniquePatientsLabel}
            icon={User}
            color="var(--color-success)"
          />
          <StatCard
            title={t.dispensers}
            value={report.byStaff.length}
            subtitle={t.staffOnDuty}
            icon={FileText}
            color="var(--color-warning)"
          />
        </div>

        {/* ── Printable content ── */}
        <div id="daily-report-printable">

          {/* Print-only title header */}
          <div className="print-only" style={{ marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '2px solid #333' }}>
            <h1 style={{ fontSize: '1.3rem', fontWeight: 700, margin: 0 }}>Ges-Far</h1>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.9rem' }}>
              {t.dailyReportTitle} — {formatDate(report.date)}
            </p>
            <p style={{ margin: '0.15rem 0 0', fontSize: '0.78rem', color: '#666' }}>
              {report.totalDispensings} dispensações · {report.uniquePatients} pacientes · {report.totalUnits} unidades
            </p>
          </div>

          {isEmpty ? (
            <div style={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              padding: '3rem',
              textAlign: 'center',
              color: 'var(--color-text-muted)',
            }}>
              <ClipboardList size={40} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
              <p style={{ fontSize: '0.95rem', fontWeight: 600 }}>{t.noDispensingsToday}</p>
              <p style={{ fontSize: '0.82rem', marginTop: '0.35rem' }}>{t.noDispensingsSubtitle}</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {report.byStaff.map(staff => {
                const color    = dispenserColor(staff.name)
                const initials = dispenserInitials(staff.name)
                return (
                  <div key={staff.name} style={{
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    boxShadow: 'var(--shadow-sm)',
                    overflow: 'hidden',
                  }}>
                    {/* Dispenser header */}
                    <div style={{
                      padding: '0.9rem 1.25rem',
                      background: 'var(--color-surface-alt)',
                      borderBottom: '1px solid var(--color-border)',
                      display: 'flex', alignItems: 'center', gap: '0.75rem',
                    }}>
                      <div style={{
                        width: '38px', height: '38px', borderRadius: '50%',
                        background: color,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', fontWeight: 700, fontSize: '0.8rem',
                        flexShrink: 0,
                      }}>
                        {initials}
                      </div>
                      <div>
                        <p style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--color-text)' }}>
                          {staff.name}
                        </p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                          {staff.records.length}{' '}
                          {staff.records.length === 1 ? t.dispensingRecord : t.dispensingRecords}
                          {' · '}
                          {staff.records.reduce((s, r) => s + r.quantity, 0)} {t.units}
                        </p>
                      </div>
                    </div>

                    {/* Records table */}
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                      <thead>
                        <tr>
                          {[t.time, t.patientName, t.medicine, t.batchNumber, t.qty, t.noteLabel].map(h => (
                            <th key={h} style={{
                              padding: '0.55rem 1rem',
                              textAlign: 'left',
                              color: 'var(--color-text-muted)',
                              fontWeight: 600,
                              fontSize: '0.7rem',
                              textTransform: 'uppercase',
                              letterSpacing: '0.04em',
                              whiteSpace: 'nowrap',
                              borderBottom: '1px solid var(--color-border)',
                              background: 'var(--color-surface-alt)',
                            }}>
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {staff.records.map((rec, i) => (
                          <tr key={rec.id} style={{
                            borderTop: '1px solid var(--color-border)',
                            background: i % 2 === 0 ? 'transparent' : 'var(--color-surface-alt)',
                          }}>
                            <td style={{
                              padding: '0.8rem 1rem',
                              color: 'var(--color-text-muted)',
                              whiteSpace: 'nowrap',
                              fontSize: '0.82rem',
                              fontVariantNumeric: 'tabular-nums',
                            }}>
                              {rec.time}
                            </td>
                            <td style={{ padding: '0.8rem 1rem' }}>
                              <p style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '0.875rem' }}>
                                {rec.patientName}
                              </p>
                            </td>
                            <td style={{ padding: '0.8rem 1rem', whiteSpace: 'nowrap' }}>
                              <span style={{
                                display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                                background: color + '18',
                                color: color,
                                borderRadius: 'var(--radius-sm)',
                                padding: '0.2rem 0.55rem',
                                fontSize: '0.78rem',
                                fontWeight: 600,
                              }}>
                                <Pill size={11} />
                                {rec.medicineName} {rec.medicineDosage}{rec.medicineUnit}
                              </span>
                            </td>
                            <td style={{
                              padding: '0.8rem 1rem',
                              color: 'var(--color-text-muted)',
                              whiteSpace: 'nowrap',
                              fontSize: '0.8rem',
                              fontVariantNumeric: 'tabular-nums',
                            }}>
                              {rec.batchNumber ? (
                                <span style={{
                                  background: 'var(--color-surface-alt)',
                                  border: '1px solid var(--color-border)',
                                  borderRadius: 'var(--radius-sm)',
                                  padding: '0.15rem 0.45rem',
                                  fontFamily: 'monospace',
                                }}>
                                  {rec.batchNumber}
                                </span>
                              ) : (
                                <span style={{ fontStyle: 'italic', opacity: 0.4 }}>—</span>
                              )}
                            </td>
                            <td style={{
                              padding: '0.8rem 1rem',
                              fontWeight: 700,
                              color: 'var(--color-text)',
                              whiteSpace: 'nowrap',
                            }}>
                              {rec.quantity} un.
                            </td>
                            <td style={{
                              padding: '0.8rem 1rem',
                              color: 'var(--color-text-muted)',
                              fontSize: '0.82rem',
                              maxWidth: '340px',
                              lineHeight: 1.55,
                            }}>
                              {rec.note ? (
                                rec.note
                              ) : (
                                <span style={{ fontStyle: 'italic', opacity: 0.45 }}>
                                  {t.noNote}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              })}
            </div>
          )}

          {/* Print footer */}
          <div className="print-only" style={{
            marginTop: '2rem', paddingTop: '0.75rem',
            borderTop: '1px solid #ccc',
            fontSize: '0.72rem', color: '#777', textAlign: 'center',
          }}>
            Ges-Far · {t.dailyReportTitle} · {formatDate(report.date)} · {t.printedAt}: {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>

      </PageWrapper>
    </>
  )
}
