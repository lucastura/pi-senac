import { useEffect, useState } from 'react'
import {
  AreaChart, Area,
  BarChart, Bar,
  PieChart, Pie, Cell, Tooltip as PieTooltip, Legend as PieLegend,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import {
  TrendingUp, ShoppingCart, Package,
  DollarSign, CreditCard, Award, Download
} from 'lucide-react'
import { reportsApi } from '../../mock/api'
import PageHeader from '../../components/PageHeader'
import StatCard   from '../../components/StatCard'
import Button     from '../../components/Button'
import Badge      from '../../components/Badge'

// ── Pie chart colors ──────────────────────────────────────
const PIE_COLORS = ['#2563eb', '#7c3aed', '#16a34a', '#d97706', '#dc2626', '#0891b2']

// ── Chart card wrapper ────────────────────────────────────
function ChartCard({ title, icon: Icon, iconColor, children, style = {} }) {
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-md)',
      padding: '1.25rem',
      boxShadow: 'var(--shadow-sm)',
      ...style,
    }}>
      <div style={{
        display: 'flex', alignItems: 'center',
        gap: '0.5rem', marginBottom: '1.25rem',
      }}>
        {Icon && <Icon size={17} color={iconColor || 'var(--color-primary)'} />}
        <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-text)' }}>
          {title}
        </h2>
      </div>
      {children}
    </div>
  )
}

// ── Shared tooltip style ──────────────────────────────────
const tooltipStyle = {
  contentStyle: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: '8px',
    fontSize: '0.82rem',
    color: 'var(--color-text)',
  }
}

export default function ReportsPage() {
  const [summary,     setSummary]     = useState(null)
  const [byDate,      setByDate]      = useState([])
  const [byMethod,    setByMethod]    = useState([])
  const [topProducts, setTopProducts] = useState([])
  const [byCategory,  setByCategory]  = useState([])
  const [loading,     setLoading]     = useState(true)

  useEffect(() => {
    Promise.all([
      reportsApi.getSummary(),
      reportsApi.getRevenueByDate(),
      reportsApi.getRevenueByMethod(),
      reportsApi.getTopProducts(6),
      reportsApi.getRevenueByCategory(),
    ]).then(([sum, date, method, top, cat]) => {
      setSummary(sum)
      setByDate(date)
      setByMethod(method)
      setTopProducts(top)
      setByCategory(cat)
      setLoading(false)
    })
  }, [])

  if (loading) return (
    <p style={{ color: 'var(--color-text-muted)', padding: '2rem' }}>
      Loading reports...
    </p>
  )

  const maxQty = Math.max(...topProducts.map(p => p.qty), 1)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>

      {/* ── Header ── */}
      <PageHeader
        title="Reports & Analytics"
        subtitle="Sales performance, revenue breakdowns, and inventory insights."
        actions={
          <Button variant="secondary" icon={Download} size="sm">
            Export CSV
          </Button>
        }
      />

      {/* ── KPI Summary Cards ── */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <StatCard
          title="Total Revenue"
          value={`R$ ${summary.totalRevenue.toFixed(2)}`}
          subtitle="All time"
          icon={DollarSign}
          color="var(--color-primary)"
          trend={14}
        />
        <StatCard
          title="Transactions"
          value={summary.totalSales}
          subtitle="Total sales recorded"
          icon={ShoppingCart}
          color="var(--color-success)"
          trend={9}
        />
        <StatCard
          title="Units Sold"
          value={summary.totalUnits}
          subtitle="Across all products"
          icon={Package}
          color="var(--color-warning)"
        />
        <StatCard
          title="Avg Order Value"
          value={`R$ ${summary.avgOrderValue.toFixed(2)}`}
          subtitle="Per transaction"
          icon={TrendingUp}
          color="var(--color-accent)"
          trend={5}
        />
        <StatCard
          title="Top Payment"
          value={summary.topMethod}
          subtitle="Most used method"
          icon={CreditCard}
          color="var(--color-primary)"
        />
      </div>

      {/* ── Revenue Over Time ── */}
      <ChartCard title="Revenue Over Time" icon={TrendingUp} iconColor="var(--color-primary)">
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={byDate}>
            <defs>
              <linearGradient id="gradRev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#2563eb" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0}    />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
              axisLine={false} tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
              axisLine={false} tickLine={false}
              tickFormatter={v => `R$${v}`}
            />
            <Tooltip {...tooltipStyle} formatter={v => [`R$ ${v.toFixed(2)}`, 'Revenue']} />
            <Area
              type="monotone" dataKey="revenue"
              stroke="#2563eb" strokeWidth={2.5}
              fill="url(#gradRev)" name="Revenue"
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* ── Middle Row: Payment Methods + Category Breakdown ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>

        {/* Payment Method Pie */}
        <ChartCard title="Revenue by Payment Method" icon={CreditCard} iconColor="var(--color-accent)">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={byMethod}
                dataKey="revenue"
                nameKey="method"
                cx="50%" cy="50%"
                outerRadius={80}
                innerRadius={45}
                paddingAngle={3}
                label={({ method, percent }) =>
                  `${method} ${(percent * 100).toFixed(0)}%`
                }
                labelLine={false}
              >
                {byMethod.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <PieTooltip
                {...tooltipStyle}
                formatter={v => [`R$ ${v.toFixed(2)}`, 'Revenue']}
              />
            </PieChart>
          </ResponsiveContainer>

          {/* Method summary rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.75rem' }}>
            {byMethod.map((m, i) => (
              <div key={m.method} style={{
                display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', fontSize: '0.82rem',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{
                    width: '10px', height: '10px', borderRadius: '50%',
                    background: PIE_COLORS[i % PIE_COLORS.length],
                    flexShrink: 0,
                  }} />
                  <span style={{ color: 'var(--color-text)' }}>{m.method}</span>
                  <Badge label={`${m.count} sales`} variant="muted" />
                </div>
                <span style={{ fontWeight: 700, color: 'var(--color-text)' }}>
                  R$ {m.revenue.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </ChartCard>

        {/* Revenue by Category Bar */}
        <ChartCard title="Revenue by Category" icon={Package} iconColor="var(--color-warning)">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byCategory} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
                axisLine={false} tickLine={false}
                tickFormatter={v => `R$${v}`}
              />
              <YAxis
                dataKey="category" type="category"
                tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
                axisLine={false} tickLine={false}
                width={95}
              />
              <Tooltip
                {...tooltipStyle}
                formatter={v => [`R$ ${v.toFixed(2)}`, 'Revenue']}
              />
              <Bar
                dataKey="revenue" name="Revenue"
                radius={[0, 4, 4, 0]}
              >
                {byCategory.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* ── Top Products ── */}
      <ChartCard title="Top Selling Products" icon={Award} iconColor="var(--color-success)">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {topProducts.map((product, i) => {
            const barPct = Math.round((product.qty / maxQty) * 100)
            const colors = ['var(--color-primary)', 'var(--color-accent)', 'var(--color-success)', 'var(--color-warning)', 'var(--color-danger)', '#0891b2']
            return (
              <div key={product.name} style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span style={{
                      width: '22px', height: '22px', borderRadius: '50%',
                      background: colors[i] + '20',
                      color: colors[i],
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.7rem', fontWeight: 800, flexShrink: 0,
                    }}>
                      {i + 1}
                    </span>
                    <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--color-text)' }}>
                      {product.name}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                      {product.qty} units
                    </span>
                    <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--color-success)', minWidth: '80px', textAlign: 'right' }}>
                      R$ {product.revenue.toFixed(2)}
                    </span>
                  </div>
                </div>
                {/* Progress bar */}
                <div style={{
                  height: '6px',
                  background: 'var(--color-surface-alt)',
                  borderRadius: '99px', overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%',
                    width: `${barPct}%`,
                    background: colors[i],
                    borderRadius: '99px',
                    transition: 'width 0.5s ease',
                  }} />
                </div>
              </div>
            )
          })}
        </div>
      </ChartCard>

      {/* ── Sales Volume Bar Chart ── */}
      <ChartCard title="Sales Volume by Date" icon={ShoppingCart} iconColor="var(--color-success)">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={byDate}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
              axisLine={false} tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
              axisLine={false} tickLine={false}
              tickFormatter={v => `R$${v}`}
            />
            <Tooltip
              {...tooltipStyle}
              formatter={v => [`R$ ${v.toFixed(2)}`, 'Revenue']}
            />
            <Bar dataKey="revenue" name="Revenue" radius={[4, 4, 0, 0]}>
              {byDate.map((_, i) => (
                <Cell key={i} fill={i % 2 === 0 ? '#2563eb' : '#7c3aed'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

    </div>
  )
}