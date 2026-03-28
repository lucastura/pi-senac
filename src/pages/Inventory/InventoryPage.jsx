import { useEffect, useState, useMemo } from 'react'
import { Package, Plus, RefreshCw, AlertTriangle } from 'lucide-react'
import { inventoryApi } from '../../mock/api'
import PageHeader    from '../../components/PageHeader'
import SearchInput   from '../../components/SearchInput'
import SelectFilter  from '../../components/SelectFilter'
import Badge         from '../../components/Badge'
import Button        from '../../components/Button'

// ── Stock status helper ───────────────────────────────────
function getStockStatus(item) {
  if (item.stock === 0)              return { label: 'Out of Stock', variant: 'danger'  }
  if (item.stock <= item.minStock)   return { label: 'Low Stock',    variant: 'warning' }
  return                                    { label: 'In Stock',     variant: 'success' }
}

// ── Expiry status helper ──────────────────────────────────
function getExpiryStatus(expiry) {
  const days = Math.ceil((new Date(expiry) - new Date()) / (1000 * 60 * 60 * 24))
  if (days < 0)    return { label: 'Expired',       variant: 'danger'  }
  if (days < 90)   return { label: `${days}d left`,  variant: 'warning' }
  return                   { label: expiry,           variant: 'muted'   }
}

export default function InventoryPage() {
  const [items,      setItems]      = useState([])
  const [categories, setCategories] = useState([])
  const [dosages,    setDosages]    = useState([])
  const [loading,    setLoading]    = useState(true)

  // ── Filters ──────────────────────────────────────────────
  const [search,   setSearch]   = useState('')
  const [category, setCategory] = useState('')
  const [dosage,   setDosage]   = useState('')
  const [stockFilter, setStockFilter] = useState('') // 'low' | 'out' | ''

  // ── Sorting ───────────────────────────────────────────────
  const [sortKey,  setSortKey]  = useState('name')
  const [sortDir,  setSortDir]  = useState('asc')

  useEffect(() => {
    Promise.all([
      inventoryApi.getAll(),
      inventoryApi.getCategories(),
      inventoryApi.getDosages(),
    ]).then(([inv, cats, dos]) => {
      setItems(inv)
      setCategories(cats)
      setDosages(dos)
      setLoading(false)
    })
  }, [])

  // ── Client-side filtering + sorting ──────────────────────
  const filtered = useMemo(() => {
    let result = [...items]

    if (search)   result = result.filter(i =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.supplier.toLowerCase().includes(search.toLowerCase())
    )
    if (category) result = result.filter(i => i.category === category)
    if (dosage)   result = result.filter(i => i.dosage === Number(dosage))
    if (stockFilter === 'low') result = result.filter(i => i.stock <= i.minStock && i.stock > 0)
    if (stockFilter === 'out') result = result.filter(i => i.stock === 0)

    result.sort((a, b) => {
      let av = a[sortKey], bv = b[sortKey]
      if (typeof av === 'string') av = av.toLowerCase()
      if (typeof bv === 'string') bv = bv.toLowerCase()
      if (av < bv) return sortDir === 'asc' ? -1 :  1
      if (av > bv) return sortDir === 'asc' ?  1 : -1
      return 0
    })

    return result
  }, [items, search, category, dosage, stockFilter, sortKey, sortDir])

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const SortIcon = ({ col }) => {
    if (sortKey !== col) return <span style={{ opacity: 0.3 }}>↕</span>
    return <span>{sortDir === 'asc' ? '↑' : '↓'}</span>
  }

  const clearFilters = () => {
    setSearch(''); setCategory(''); setDosage(''); setStockFilter('')
  }

  const hasFilters = search || category || dosage || stockFilter

  const lowStockCount = items.filter(i => i.stock <= i.minStock).length

  if (loading) return (
    <p style={{ color: 'var(--color-text-muted)' }}>Loading inventory...</p>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* Header */}
      <PageHeader
        title="Inventory"
        subtitle={`${items.length} products · ${lowStockCount} need attention`}
        actions={
          <>
            <Button variant="secondary" icon={RefreshCw} size="sm">Refresh</Button>
            <Button variant="primary"   icon={Plus}      size="sm">Add Product</Button>
          </>
        }
      />

      {/* Low stock banner */}
      {lowStockCount > 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          background: 'rgba(217,119,6,0.08)',
          border: '1px solid rgba(217,119,6,0.25)',
          borderRadius: 'var(--radius-md)',
          padding: '0.75rem 1.1rem',
          color: 'var(--color-warning)',
          fontSize: '0.85rem',
          fontWeight: 500,
        }}>
          <AlertTriangle size={17} />
          <span>
            <strong>{lowStockCount} products</strong> are at or below minimum stock levels and may need reordering.
          </span>
          <button
            onClick={() => setStockFilter('low')}
            style={{
              marginLeft: 'auto', background: 'none', border: 'none',
              color: 'var(--color-warning)', fontWeight: 700,
              cursor: 'pointer', fontSize: '0.82rem', textDecoration: 'underline',
            }}
          >
            View all
          </button>
        </div>
      )}

      {/* Filters Bar */}
      <div style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        padding: '1rem 1.25rem',
        display: 'flex',
        gap: '0.75rem',
        flexWrap: 'wrap',
        alignItems: 'center',
        boxShadow: 'var(--shadow-sm)',
      }}>
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by name or supplier..."
        />
        <SelectFilter
          value={category}
          onChange={setCategory}
          options={categories}
          placeholder="All Categories"
        />
        <SelectFilter
          value={dosage}
          onChange={setDosage}
          options={dosages.map(String)}
          placeholder="All Dosages (mg)"
        />
        <SelectFilter
          value={stockFilter}
          onChange={setStockFilter}
          options={[
            { value: 'low', label: 'Low Stock' },
            { value: 'out', label: 'Out of Stock' },
          ].map(o => o.value)}
          placeholder="All Stock Levels"
        />
        {hasFilters && (
          <button
            onClick={clearFilters}
            style={{
              background: 'none', border: 'none',
              color: 'var(--color-text-muted)',
              fontSize: '0.82rem', cursor: 'pointer',
              textDecoration: 'underline',
              whiteSpace: 'nowrap',
            }}
          >
            Clear filters
          </button>
        )}

        <span style={{
          marginLeft: 'auto',
          fontSize: '0.8rem',
          color: 'var(--color-text-muted)',
          whiteSpace: 'nowrap',
        }}>
          {filtered.length} of {items.length} results
        </span>
      </div>

      {/* Table */}
      <div style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-sm)',
        overflow: 'hidden',
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ background: 'var(--color-surface-alt)' }}>
              {[
                { label: 'Product',   key: 'name'     },
                { label: 'Category',  key: 'category' },
                { label: 'Dosage',    key: 'dosage'   },
                { label: 'Stock',     key: 'stock'    },
                { label: 'Min Stock', key: 'minStock' },
                { label: 'Price',     key: 'price'    },
                { label: 'Supplier',  key: 'supplier' },
                { label: 'Expiry',    key: 'expiry'   },
                { label: 'Status',    key: null       },
              ].map(({ label, key }) => (
                <th
                  key={label}
                  onClick={() => key && handleSort(key)}
                  style={{
                    padding: '0.7rem 1rem',
                    textAlign: 'left',
                    color: 'var(--color-text-muted)',
                    fontWeight: 600,
                    fontSize: '0.73rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    whiteSpace: 'nowrap',
                    cursor: key ? 'pointer' : 'default',
                    userSelect: 'none',
                  }}
                >
                  {label} {key && <SortIcon col={key} />}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} style={{
                  padding: '2.5rem',
                  textAlign: 'center',
                  color: 'var(--color-text-muted)',
                  fontSize: '0.875rem',
                }}>
                  <Package size={32} style={{ marginBottom: '0.5rem', opacity: 0.3 }} />
                  <br />No products match your filters.
                </td>
              </tr>
            ) : filtered.map((item, i) => {
              const stockStatus  = getStockStatus(item)
              const expiryStatus = getExpiryStatus(item.expiry)
              return (
                <tr
                  key={item.id}
                  style={{
                    borderTop: '1px solid var(--color-border)',
                    background: i % 2 === 0 ? 'transparent' : 'var(--color-surface-alt)',
                    transition: 'background var(--transition)',
                  }}
                >
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--color-text)' }}>
                    {item.name}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--color-text-muted)' }}>
                    {item.category}
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <Badge label={`${item.dosage} ${item.unit}`} variant="primary" />
                  </td>
                  <td style={{
                    padding: '0.75rem 1rem',
                    fontWeight: 700,
                    color: item.stock <= item.minStock
                      ? 'var(--color-danger)'
                      : 'var(--color-text)',
                  }}>
                    {item.stock}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--color-text-muted)' }}>
                    {item.minStock}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--color-text)', fontWeight: 500 }}>
                    R$ {item.price.toFixed(2)}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--color-text-muted)' }}>
                    {item.supplier}
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <Badge label={expiryStatus.label} variant={expiryStatus.variant} />
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <Badge label={stockStatus.label} variant={stockStatus.variant} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {/* Table Footer */}
        <div style={{
          padding: '0.75rem 1rem',
          borderTop: '1px solid var(--color-border)',
          background: 'var(--color-surface-alt)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.78rem',
          color: 'var(--color-text-muted)',
        }}>
          <span>Showing {filtered.length} of {items.length} products</span>
          <span>
            Total stock value: <strong style={{ color: 'var(--color-text)' }}>
              R$ {filtered.reduce((s, i) => s + i.stock * i.price, 0).toFixed(2)}
            </strong>
          </span>
        </div>
      </div>
    </div>
  )
}