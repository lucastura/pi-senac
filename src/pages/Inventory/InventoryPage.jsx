import { useEffect, useState, useMemo } from 'react'
import { Package, Plus, RefreshCw, AlertTriangle } from 'lucide-react'
import { inventoryApi }  from '../../mock/api'
import { useLanguage }   from '../../context/LanguageContext'
import PageHeader        from '../../components/layout/PageHeader'
import SearchInput       from '../../components/forms/SearchInput'
import SelectFilter      from '../../components/forms/SelectFilter'
import Badge             from '../../components/ui/Badge'
import Button            from '../../components/ui/Button'
import PageWrapper       from '../../components/layout/PageWrapper'

function getStockStatus(item, t) {
  if (item.stock === 0)            return { label: t.outOfStock, variant: 'danger'  }
  if (item.stock <= item.minStock) return { label: t.lowStock,   variant: 'warning' }
  return                                  { label: t.inStock,    variant: 'success' }
}

function getExpiryStatus(expiry, t) {
  const days = Math.ceil((new Date(expiry) - new Date()) / (1000 * 60 * 60 * 24))
  if (days < 0)  return { label: t.expired,              variant: 'danger'  }
  if (days < 90) return { label: `${days}${t.daysLeft}`, variant: 'warning' }
  return                 { label: expiry,                 variant: 'muted'   }
}

export default function InventoryPage() {
  const { t } = useLanguage()
  const [items,      setItems]      = useState([])
  const [categories, setCategories] = useState([])
  const [dosages,    setDosages]    = useState([])
  const [loading,    setLoading]    = useState(true)
  const [search,     setSearch]     = useState('')
  const [category,   setCategory]   = useState('')
  const [dosage,     setDosage]     = useState('')
  const [stockFilter,setStockFilter]= useState('')
  const [sortKey,    setSortKey]    = useState('name')
  const [sortDir,    setSortDir]    = useState('asc')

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

  const filtered = useMemo(() => {
    let result = [...items]
    if (search)      result = result.filter(i =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.supplier.toLowerCase().includes(search.toLowerCase())
    )
    if (category)    result = result.filter(i => i.category === category)
    if (dosage)      result = result.filter(i => i.dosage === Number(dosage))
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

  const clearFilters = () => { setSearch(''); setCategory(''); setDosage(''); setStockFilter('') }
  const hasFilters   = search || category || dosage || stockFilter
  const lowStockCount = items.filter(i => i.stock <= i.minStock).length

  if (loading) return <p style={{ color: 'var(--color-text-muted)' }}>{t.loadingInventory}</p>

  const columns = [
    { label: t.product,  key: 'name'     },
    { label: t.category, key: 'category' },
    { label: t.dosage,   key: 'dosage'   },
    { label: t.stock,    key: 'stock'    },
    { label: t.minStock, key: 'minStock' },
    { label: t.price,    key: 'price'    },
    { label: t.supplier, key: 'supplier' },
    { label: t.expiry,   key: 'expiry'   },
    { label: t.status,   key: null       },
  ]

  return (
    <PageWrapper>
      <PageHeader
        title={t.inventoryTitle}
        subtitle={`${items.length} produtos · ${lowStockCount} ${t.productsNeedAttention}`}
        actions={
          <>
            <Button variant="secondary" icon={RefreshCw} size="sm">{t.refresh}</Button>
            <Button variant="primary"   icon={Plus}      size="sm">{t.addProduct}</Button>
          </>
        }
      />

      {lowStockCount > 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          background: 'rgba(217,119,6,0.08)',
          border: '1px solid rgba(217,119,6,0.25)',
          borderRadius: 'var(--radius-md)',
          padding: '0.75rem 1.1rem',
          color: 'var(--color-warning)',
          fontSize: '0.85rem', fontWeight: 500,
        }}>
          <AlertTriangle size={17} />
          <span><strong>{lowStockCount} {t.products}</strong> {t.lowStockBanner}</span>
          <button
            onClick={() => setStockFilter('low')}
            style={{
              marginLeft: 'auto', background: 'none', border: 'none',
              color: 'var(--color-warning)', fontWeight: 700,
              cursor: 'pointer', fontSize: '0.82rem', textDecoration: 'underline',
            }}
          >
            {t.viewAll}
          </button>
        </div>
      )}

      {/* Filters */}
      <div style={{
        background: 'var(--color-surface)', border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)', padding: '1rem 1.25rem',
        display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center',
        boxShadow: 'var(--shadow-sm)',
      }}>
        <SearchInput value={search} onChange={setSearch} placeholder={t.searchByName} />
        <SelectFilter value={category} onChange={setCategory} options={categories} placeholder={t.allCategories} />
        <SelectFilter value={dosage}   onChange={setDosage}   options={dosages.map(String)} placeholder={t.allDosages} />
        <SelectFilter
          value={stockFilter}
          onChange={setStockFilter}
          options={['low', 'out']}
          placeholder={t.allStockLevels}
        />
        {hasFilters && (
          <button onClick={clearFilters} style={{
            background: 'none', border: 'none',
            color: 'var(--color-text-muted)', fontSize: '0.82rem',
            cursor: 'pointer', textDecoration: 'underline', whiteSpace: 'nowrap',
          }}>
            {t.clearFilters}
          </button>
        )}
        <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
          {filtered.length} {t.of} {items.length} {t.results}
        </span>
      </div>

      {/* Table */}
      <div style={{
        background: 'var(--color-surface)', border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden',
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ background: 'var(--color-surface-alt)' }}>
              {columns.map(({ label, key }) => (
                <th key={label} onClick={() => key && handleSort(key)} style={{
                  padding: '0.7rem 1rem', textAlign: 'left',
                  color: 'var(--color-text-muted)', fontWeight: 600,
                  fontSize: '0.73rem', textTransform: 'uppercase',
                  letterSpacing: '0.04em', whiteSpace: 'nowrap',
                  cursor: key ? 'pointer' : 'default', userSelect: 'none',
                }}>
                  {label} {key && <SortIcon col={key} />}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                  <Package size={32} style={{ marginBottom: '0.5rem', opacity: 0.3 }} /><br />
                  {t.noProductsFound}
                </td>
              </tr>
            ) : filtered.map((item, i) => {
              const stockStatus  = getStockStatus(item, t)
              const expiryStatus = getExpiryStatus(item.expiry, t)
              return (
                <tr key={item.id} style={{
                  borderTop: '1px solid var(--color-border)',
                  background: i % 2 === 0 ? 'transparent' : 'var(--color-surface-alt)',
                  transition: 'background var(--transition)',
                }}>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--color-text)' }}>{item.name}</td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--color-text-muted)' }}>{item.category}</td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <Badge label={`${item.dosage} ${item.unit}`} variant="primary" />
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 700, color: item.stock <= item.minStock ? 'var(--color-danger)' : 'var(--color-text)' }}>
                    {item.stock}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--color-text-muted)' }}>{item.minStock}</td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--color-text)', fontWeight: 500 }}>R$ {item.price.toFixed(2)}</td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--color-text-muted)' }}>{item.supplier}</td>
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
        <div style={{
          padding: '0.75rem 1rem', borderTop: '1px solid var(--color-border)',
          background: 'var(--color-surface-alt)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          fontSize: '0.78rem', color: 'var(--color-text-muted)',
        }}>
          <span>{t.showingProducts} {filtered.length} {t.of} {items.length} produtos</span>
          <span>{t.totalStockValue}: <strong style={{ color: 'var(--color-text)' }}>
            R$ {filtered.reduce((s, i) => s + i.stock * i.price, 0).toFixed(2)}
          </strong></span>
        </div>
      </div>
    </PageWrapper>
  )
}