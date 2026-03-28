import { useEffect, useState } from 'react'
import {
  ClipboardCheck, DollarSign, ShoppingCart,
  Package, Users, Trophy, Calendar,
  TrendingUp, CreditCard, Banknote, Smartphone,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import { dailyReportApi } from '../../mock/api'
import { useLanguage }    from '../../context/LanguageContext'
import PageHeader         from '../../components/layout/PageHeader'
import StatCard           from '../../components/layout/StatCard'
import PageWrapper        from '../../components/layout/PageWrapper'
import Badge              from '../../components/ui/Badge'
import EmptyState         from '../../components/feedback/EmptyState'
import { formatDate }     from '../../utils/formatDate'

const methodIcons = {
  Card:  CreditCard,
  Cash:  Banknote,
  PIX:   Smartphone,
}

const methodVariant = { Card: 'primary', Cash: 'success', PIX: 'warning' }

const tooltipStyle = {
  contentStyle: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: '8px', fontSize: '0.82rem',
    color: 'var(--color-text)',
  }
}

const STAFF_COLORS = ['#2563eb','#7c3aed','#16a34a','#d97706','#dc2626','#0891b2']

function SectionCard({ title, icon: Icon, iconColor, children }) {
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-md)',
      boxShadow: 'var(--shadow-sm)',
      overflow: 'hidden',
    }}>
      <div style={{
        padding: '1rem 1.25rem',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex', alignItems: 'center', gap: '0.5rem',
        background: 'var(--color-surface-alt)',
      }}>
        {Icon && <Icon size={17} color={iconColor || 'var(--color-primary)'} />}
        <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-text)' }}>
          {title}
        </h2>
      </div>
      <div style={{ padding: '1.25rem' }}>{children}</div>
    </div>
  )
}

export default function DailyReportPage() {
  const { t } = useLanguage()

  const [report,          setReport]          = useState(null)
  const [availableDates,  setAvailableDates]  = useState([])
  const [selectedDate,    setSelectedDate]    = useState('')
  const [loading,         setLoading]         = useState(true)

  useEffect(() => {
    dailyReportApi.getAvailableDates().then(dates => {
      setAvailableDates(dates)
      const target = dates[0] || new Date().toISOString().split('T')[0]
      setSelectedDate(target)
      return dailyReportApi.getReport(target)
    }).then(r => {
      setReport(r)
      setLoading(false)
    })
  }, [])

  const handleDateChange = async (date) => {
    setSelectedDate(date)
    setLoading(true)
    const r = await dailyReportApi.getReport(date)
    setReport(r)
    setLoading(false)
  }

  if (loading) return (
    <p style={{ color: 'var(--color-text-muted)', padding: '2rem' }}>
      Carregando relatório...
    </p>
  )

  const hasData = report.totalTx > 0

  return (
    <PageWrapper>

      {/* ── Header ── */}
      <PageHeader
        title={t.dailyReport}
        subtitle={t.dailyReportSub}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Calendar size={16} color="var(--color-text-muted)" />
            <select
              value={selectedDate}
              onChange={e => handleDateChange(e.target.value)}
              style={{
                padding: '0.5rem 0.85rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border)',
                background: 'var(--color-surface)',
                color: 'var(--color-text)',
                fontSize: '0.875rem',
                outline: 'none',
                cursor: 'pointer',
                fontFamily: 'var(--font-sans)',
              }}
            >
              {availableDates.map(d => (
                <option key={d} value={d}>{formatDate(d)}</option>
              ))}
            </select>
          </div>
        }
      />

      {/* ── Date Banner ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '0.75rem',
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        padding: '0.85rem 1.25rem',
        boxShadow: 'var(--shadow-sm)',
      }}>
        <div style={{
          background: 'var(--color-primary)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.4rem',
          display: 'flex', alignItems: 'center',
        }}>
          <ClipboardCheck size={18} color="#fff" />
        </div>
        <div>
          <p style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--color-text)' }}>
            Relatório de {formatDate(selectedDate)}
          </p>
          <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
            {hasData
              ? `${report.totalTx} transações registradas neste dia`
              : 'Nenhuma transação registrada neste dia'
            }
          </p>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <StatCard
          title={t.revenueToday}
          value={`R$ ${report.totalRevenue.toFixed(2)}`}
          subtitle={`${report.totalTx} transações`}
          icon={DollarSign}
          color="var(--color-primary)"
        />
        <StatCard
          title={t.soldToday}
          value={report.totalUnits}
          subtitle="Unidades vendidas"
          icon={Package}
          color="var(--color-success)"
        />
        <StatCard
          title="Transações"
          value={report.totalTx}
          subtitle="Vendas realizadas"
          icon={ShoppingCart}
          color="var(--color-accent)"
        />
        <StatCard
          title={t.topStaff}
          value={report.byStaff[0]?.name?.split(' ')[0] || '—'}
          subtitle={report.byStaff[0]
            ? `R$ ${report.byStaff[0].revenue.toFixed(2)}`
            : 'Sem vendas'
          }
          icon={Trophy}
          color="var(--color-warning)"
        />
      </div>

      {!hasData ? (
        <EmptyState
          type="sales"
          title={t.noSalesToday}
          subtitle="Selecione outra data ou registre vendas para ver o relatório."
        />
      ) : (
        <>
          {/* ── Staff + Product Charts ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>

            {/* Sales by Staff */}
            <SectionCard title={t.salesByStaff} icon={Users} iconColor="var(--color-primary)">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={report.byStaff} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
                    axisLine={false} tickLine={false}
                    tickFormatter={v => `R$${v}`}
                  />
                  <YAxis
                    dataKey="name" type="category"
                    tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
                    axisLine={false} tickLine={false}
                    width={90}
                    tickFormatter={v => v.split(' ')[0]}
                  />
                  <Tooltip
                    {...tooltipStyle}
                    formatter={v => [`R$ ${v.toFixed(2)}`, 'Receita']}
                  />
                  <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
                    {report.byStaff.map((_, i) => (
                      <Cell key={i} fill={STAFF_COLORS[i % STAFF_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>

              {/* Staff detail rows */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
                {report.byStaff.map((s, i) => (
                  <div key={s.name} style={{
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.5rem 0.75rem',
                    background: 'var(--color-surface-alt)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.82rem',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <div style={{
                        width: '24px', height: '24px', borderRadius: '50%',
                        background: STAFF_COLORS[i % STAFF_COLORS.length],
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', fontWeight: 700, fontSize: '0.7rem',
                      }}>
                        {s.name.charAt(0)}
                      </div>
                      <div>
                        <p style={{ fontWeight: 600, color: 'var(--color-text)' }}>{s.name}</p>
                        <p style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
                          {s.sales} venda{s.sales !== 1 ? 's' : ''} · {s.units} unidade{s.units !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <span style={{
                      fontWeight: 700,
                      color: 'var(--color-success)',
                      fontSize: '0.9rem',
                    }}>
                      R$ {s.revenue.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </SectionCard>

            {/* Payment Method Breakdown */}
            <SectionCard title="Formas de Pagamento" icon={CreditCard} iconColor="var(--color-accent)">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {report.byMethod.map((m, i) => {
                  const Icon     = methodIcons[m.method] || CreditCard
                  const pct      = Math.round((m.revenue / report.totalRevenue) * 100)
                  const barColor = STAFF_COLORS[i % STAFF_COLORS.length]
                  return (
                    <div key={m.method}>
                      <div style={{
                        display: 'flex', alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '0.35rem',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{
                            background: barColor + '18',
                            borderRadius: 'var(--radius-sm)',
                            padding: '0.3rem',
                            display: 'flex', alignItems: 'center',
                          }}>
                            <Icon size={14} color={barColor} />
                          </div>
                          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text)' }}>
                            {m.method === 'Card' ? 'Cartão' : m.method === 'Cash' ? 'Dinheiro' : m.method}
                          </span>
                          <Badge label={`${m.count} vendas`} variant="muted" />
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <p style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--color-text)' }}>
                            R$ {m.revenue.toFixed(2)}
                          </p>
                          <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                            {pct}% do total
                          </p>
                        </div>
                      </div>
                      <div style={{
                        height: '6px', background: 'var(--color-surface-alt)',
                        borderRadius: '99px', overflow: 'hidden',
                      }}>
                        <div style={{
                          height: '100%', width: `${pct}%`,
                          background: barColor,
                          borderRadius: '99px',
                          transition: 'width 0.5s ease',
                        }} />
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Total summary box */}
              <div style={{
                marginTop: '1.25rem',
                padding: '0.85rem 1rem',
                background: 'rgba(37,99,235,0.06)',
                border: '1px solid rgba(37,99,235,0.15)',
                borderRadius: 'var(--radius-md)',
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <TrendingUp size={16} color="var(--color-primary)" />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text)' }}>
                    Receita Total do Dia
                  </span>
                </div>
                <span style={{
                  fontSize: '1.1rem', fontWeight: 800,
                  color: 'var(--color-primary)',
                }}>
                  R$ {report.totalRevenue.toFixed(2)}
                </span>
              </div>
            </SectionCard>
          </div>

          {/* ── Products Sold ── */}
          <SectionCard title={t.salesByProduct} icon={Package} iconColor="var(--color-success)">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {report.byProduct.map((p, i) => {
                const maxRev = report.byProduct[0]?.revenue || 1
                const pct    = Math.round((p.revenue / maxRev) * 100)
                const color  = STAFF_COLORS[i % STAFF_COLORS.length]
                return (
                  <div key={p.name}>
                    <div style={{
                      display: 'flex', alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '0.3rem',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <span style={{
                          width: '20px', height: '20px', borderRadius: '50%',
                          background: color + '20', color: color,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '0.65rem', fontWeight: 800, flexShrink: 0,
                        }}>
                          {i + 1}
                        </span>
                        <span style={{
                          fontWeight: 600, fontSize: '0.875rem',
                          color: 'var(--color-text)',
                        }}>
                          {p.name}
                        </span>
                        <Badge label={`${p.qty} un.`} variant="muted" />
                      </div>
                      <span style={{
                        fontWeight: 700, fontSize: '0.875rem',
                        color: 'var(--color-success)',
                      }}>
                        R$ {p.revenue.toFixed(2)}
                      </span>
                    </div>
                    <div style={{
                      height: '5px', background: 'var(--color-surface-alt)',
                      borderRadius: '99px', overflow: 'hidden',
                    }}>
                      <div style={{
                        height: '100%', width: `${pct}%`,
                        background: color, borderRadius: '99px',
                        transition: 'width 0.5s ease',
                      }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </SectionCard>

          {/* ── Full Transaction Table ── */}
          <SectionCard title="Todas as Transações do Dia" icon={ShoppingCart} iconColor="var(--color-warning)">
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ background: 'var(--color-surface-alt)', borderRadius: 'var(--radius-sm)' }}>
                  {['#', 'Produto', 'Dosagem', 'Qtd', 'Total', 'Método', 'Operador', 'Hora'].map(h => (
                    <th key={h} style={{
                      padding: '0.65rem 0.85rem', textAlign: 'left',
                      color: 'var(--color-text-muted)', fontWeight: 600,
                      fontSize: '0.72rem', textTransform: 'uppercase',
                      letterSpacing: '0.04em', whiteSpace: 'nowrap',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {report.sales.map((sale, i) => (
                  <tr key={sale.id} style={{
                    borderTop: '1px solid var(--color-border)',
                    background: i % 2 === 0 ? 'transparent' : 'var(--color-surface-alt)',
                  }}>
                    <td style={{ padding: '0.65rem 0.85rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>
                      #{sale.id}
                    </td>
                    <td style={{ padding: '0.65rem 0.85rem', fontWeight: 600, color: 'var(--color-text)' }}>
                      {sale.productName}
                    </td>
                    <td style={{ padding: '0.65rem 0.85rem' }}>
                      <Badge label={`${sale.dosage}${sale.unit}`} variant="primary" />
                    </td>
                    <td style={{ padding: '0.65rem 0.85rem', color: 'var(--color-text)' }}>
                      {sale.qty}
                    </td>
                    <td style={{ padding: '0.65rem 0.85rem', fontWeight: 700, color: 'var(--color-success)' }}>
                      R$ {sale.total.toFixed(2)}
                    </td>
                    <td style={{ padding: '0.65rem 0.85rem' }}>
                      <Badge label={sale.method} variant={methodVariant[sale.method] || 'muted'} />
                    </td>
                    <td style={{ padding: '0.65rem 0.85rem', color: 'var(--color-text-muted)' }}>
                      {sale.cashier.split(' ')[0]}
                    </td>
                    <td style={{ padding: '0.65rem 0.85rem', color: 'var(--color-text-muted)' }}>
                      {sale.date}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </SectionCard>
        </>
      )}
    </PageWrapper>
  )
}