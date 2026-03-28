import { useEffect, useState } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar, Legend
} from 'recharts'
import {
  DollarSign, ShoppingCart, Package,
  Users, AlertTriangle, TrendingUp
} from 'lucide-react'
import { dashboardApi, salesApi, inventoryApi } from '../../mock/api'
import StatCard   from '../../components/StatCard'
import Badge      from '../../components/Badge'
import PageWrapper from '../../components/PageWrapper'
import {
  SkeletonStatCard,
  SkeletonChart,
  SkeletonBlock,
} from '../../components/Skeleton'

// ── Static chart data ─────────────────────────────────────
const revenueData = [
  { month: 'Jan', revenue: 3200, expenses: 1800 },
  { month: 'Feb', revenue: 4100, expenses: 2100 },
  { month: 'Mar', revenue: 3800, expenses: 1950 },
  { month: 'Apr', revenue: 5200, expenses: 2400 },
  { month: 'May', revenue: 4700, expenses: 2200 },
  { month: 'Jun', revenue: 6100, expenses: 2800 },
]

const categoryData = [
  { category: 'Antibiotics',   stock: 395 },
  { category: 'Analgesics',    stock: 267 },
  { category: 'Cardiology',    stock: 173 },
  { category: 'Gastro',        stock: 135 },
  { category: 'Diabetes',      stock: 360 },
  { category: 'Antihistamine', stock: 150 },
]

const methodVariant = { Card: 'primary', Cash: 'success', PIX: 'warning' }

const tooltipStyle = {
  contentStyle: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: '8px',
    fontSize: '0.82rem',
    color: 'var(--color-text)',
  }
}

export default function DashboardPage() {
  const [stats,    setStats]    = useState(null)
  const [recent,   setRecent]   = useState([])
  const [lowStock, setLowStock] = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    Promise.all([
      dashboardApi.getStats(),
      salesApi.getRecent(6),
      inventoryApi.getLowStock(),
    ]).then(([s, r, l]) => {
      setStats(s)
      setRecent(r)
      setLowStock(l)
      setLoading(false)
    })
  }, [])

  // ── Skeleton loading state ────────────────────────────
  if (loading) return (
    <PageWrapper>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <SkeletonBlock width="220px" height="28px" />
        <SkeletonBlock width="340px" height="14px" />
      </div>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        {[1,2,3,4].map(i => <SkeletonStatCard key={i} />)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
        <SkeletonChart height="220px" />
        <SkeletonChart height="220px" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '1rem' }}>
        <SkeletonChart height="260px" />
        <SkeletonChart height="260px" />
      </div>
    </PageWrapper>
  )

  return (
    <PageWrapper>

      {/* ── Page Header ── */}
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-text)', letterSpacing: '-0.02em' }}>
          Dashboard
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
          Welcome back — here's what's happening at your clinic today.
        </p>
      </div>

      {/* ── Stat Cards ── */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <StatCard
          title="Total Revenue"
          value={`R$ ${stats.totalRevenue.toFixed(2)}`}
          subtitle="All recorded sales"
          icon={DollarSign}
          color="var(--color-primary)"
          trend={12}
        />
        <StatCard
          title="Total Sales"
          value={stats.totalSales}
          subtitle="Transactions logged"
          icon={ShoppingCart}
          color="var(--color-success)"
          trend={8}
        />
        <StatCard
          title="Products"
          value={stats.totalProducts}
          subtitle={`${stats.lowStock} items low on stock`}
          icon={Package}
          color="var(--color-warning)"
        />
        <StatCard
          title="Active Users"
          value={stats.activeUsers}
          subtitle="Staff & doctors"
          icon={Users}
          color="var(--color-accent)"
        />
      </div>

      {/* ── Charts Row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>

        {/* Revenue Area Chart */}
        <div style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          padding: '1.25rem',
          boxShadow: 'var(--shadow-sm)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <TrendingUp size={18} color="var(--color-primary)" />
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-text)' }}>
              Revenue vs Expenses
            </h2>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#2563eb" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0}    />
                </linearGradient>
                <linearGradient id="gradExpenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#dc2626" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#dc2626" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: 'var(--color-text-muted)' }}
                axisLine={false} tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: 'var(--color-text-muted)' }}
                axisLine={false} tickLine={false}
              />
              <Tooltip {...tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '0.8rem' }} />
              <Area
                type="monotone" dataKey="revenue"
                stroke="#2563eb" strokeWidth={2}
                fill="url(#gradRevenue)" name="Revenue"
              />
              <Area
                type="monotone" dataKey="expenses"
                stroke="#dc2626" strokeWidth={2}
                fill="url(#gradExpenses)" name="Expenses"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Stock by Category Bar Chart */}
        <div style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          padding: '1.25rem',
          boxShadow: 'var(--shadow-sm)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <Package size={18} color="var(--color-accent)" />
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-text)' }}>
              Stock by Category
            </h2>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={categoryData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
                axisLine={false} tickLine={false}
              />
              <YAxis
                dataKey="category" type="category"
                tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
                axisLine={false} tickLine={false}
                width={90}
              />
              <Tooltip {...tooltipStyle} />
              <Bar
                dataKey="stock"
                fill="#7c3aed"
                radius={[0, 4, 4, 0]}
                name="Units in stock"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Bottom Row: Recent Sales + Low Stock ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '1rem' }}>

        {/* Recent Sales Table */}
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
          }}>
            <ShoppingCart size={17} color="var(--color-success)" />
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-text)' }}>
              Recent Sales
            </h2>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
            <thead>
              <tr style={{ background: 'var(--color-surface-alt)' }}>
                {['Product', 'Dosage', 'Qty', 'Total', 'Method', 'Date'].map(h => (
                  <th key={h} style={{
                    padding: '0.65rem 1rem',
                    textAlign: 'left',
                    color: 'var(--color-text-muted)',
                    fontWeight: 600,
                    fontSize: '0.72rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    whiteSpace: 'nowrap',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.map((sale, i) => (
                <tr
                  key={sale.id}
                  style={{
                    borderTop: '1px solid var(--color-border)',
                    background: i % 2 === 0 ? 'transparent' : 'var(--color-surface-alt)',
                  }}
                >
                  <td style={{ padding: '0.65rem 1rem', fontWeight: 600, color: 'var(--color-text)' }}>
                    {sale.productName}
                  </td>
                  <td style={{ padding: '0.65rem 1rem', color: 'var(--color-text-muted)' }}>
                    {sale.dosage}{sale.unit}
                  </td>
                  <td style={{ padding: '0.65rem 1rem', color: 'var(--color-text)' }}>
                    {sale.qty}
                  </td>
                  <td style={{ padding: '0.65rem 1rem', fontWeight: 600, color: 'var(--color-success)' }}>
                    R$ {sale.total.toFixed(2)}
                  </td>
                  <td style={{ padding: '0.65rem 1rem' }}>
                    <Badge label={sale.method} variant={methodVariant[sale.method] || 'muted'} />
                  </td>
                  <td style={{ padding: '0.65rem 1rem', color: 'var(--color-text-muted)' }}>
                    {sale.date}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Low Stock Alerts */}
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
          }}>
            <AlertTriangle size={17} color="var(--color-warning)" />
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-text)' }}>
              Low Stock Alerts
            </h2>
            <span style={{
              marginLeft: 'auto',
              background: 'rgba(220,38,38,0.12)',
              color: 'var(--color-danger)',
              borderRadius: '99px',
              padding: '0.15rem 0.55rem',
              fontSize: '0.72rem',
              fontWeight: 700,
            }}>
              {lowStock.length} items
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {lowStock.map((item, i) => {
              const pct   = Math.round((item.stock / item.minStock) * 100)
              const isOut = item.stock === 0
              return (
                <div key={item.id} style={{
                  padding: '0.85rem 1.25rem',
                  borderTop: i === 0 ? 'none' : '1px solid var(--color-border)',
                  display: 'flex', flexDirection: 'column', gap: '0.35rem',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--color-text)' }}>
                      {item.name}
                    </span>
                    <Badge
                      label={isOut ? 'Out of stock' : 'Low stock'}
                      variant={isOut ? 'danger' : 'warning'}
                    />
                  </div>
                  <div style={{
                    display: 'flex', justifyContent: 'space-between',
                    fontSize: '0.75rem', color: 'var(--color-text-muted)',
                  }}>
                    <span>{item.dosage}{item.unit} · {item.category}</span>
                    <span>{item.stock} / {item.minStock} units</span>
                  </div>
                  <div style={{
                    height: '5px',
                    background: 'var(--color-surface-alt)',
                    borderRadius: '99px',
                    overflow: 'hidden',
                    marginTop: '0.15rem',
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${Math.min(pct, 100)}%`,
                      background: isOut ? 'var(--color-danger)' : 'var(--color-warning)',
                      borderRadius: '99px',
                      transition: 'width 0.4s ease',
                    }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </PageWrapper>
  )
}