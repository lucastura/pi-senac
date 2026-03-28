import { useEffect, useState, useMemo } from 'react'
import {
  ShoppingCart, Plus, Minus, Trash2,
  CreditCard, Banknote, Smartphone,
  CheckCircle, Search, Receipt
} from 'lucide-react'
import { inventoryApi, salesApi } from '../../mock/api'
import { useAuth }    from '../../context/AuthContext'
import PageHeader     from '../../components/PageHeader'
import Badge          from '../../components/Badge'
import Button         from '../../components/Button'
import SearchInput    from '../../components/SearchInput'
import SelectFilter   from '../../components/SelectFilter'

// ── Payment methods ───────────────────────────────────────
const PAYMENT_METHODS = [
  { key: 'Card', label: 'Card',  icon: CreditCard  },
  { key: 'Cash', label: 'Cash',  icon: Banknote    },
  { key: 'PIX',  label: 'PIX',   icon: Smartphone  },
]

const methodVariant = { Card: 'primary', Cash: 'success', PIX: 'warning' }

// ── Small subcomponents ───────────────────────────────────
function SectionTitle({ children }) {
  return (
    <p style={{
      fontSize: '0.72rem', fontWeight: 700,
      textTransform: 'uppercase', letterSpacing: '0.06em',
      color: 'var(--color-text-muted)', marginBottom: '0.75rem',
    }}>
      {children}
    </p>
  )
}

export default function SalesPage() {
  const { user } = useAuth()

  // ── Product catalog state ─────────────────────────────
  const [products,   setProducts]   = useState([])
  const [categories, setCategories] = useState([])
  const [dosages,    setDosages]    = useState([])
  const [search,     setSearch]     = useState('')
  const [catFilter,  setCatFilter]  = useState('')
  const [dosFilter,  setDosFilter]  = useState('')
  const [loadingProd, setLoadingProd] = useState(true)

  // ── Cart state ────────────────────────────────────────
  const [cart,    setCart]    = useState([])      // [{ ...product, qty }]
  const [method,  setMethod]  = useState('Card')

  // ── Transaction history state ─────────────────────────
  const [history,      setHistory]      = useState([])
  const [loadingHist,  setLoadingHist]  = useState(true)

  // ── Success feedback ──────────────────────────────────
  const [success, setSuccess] = useState(false)
  const [processing, setProcessing] = useState(false)

  // ── Load products + history ───────────────────────────
  useEffect(() => {
    Promise.all([
      inventoryApi.getAll(),
      inventoryApi.getCategories(),
      inventoryApi.getDosages(),
    ]).then(([inv, cats, dos]) => {
      setProducts(inv.filter(p => p.stock > 0))   // only in-stock
      setCategories(cats)
      setDosages(dos)
      setLoadingProd(false)
    })

    salesApi.getAll().then(s => {
      setHistory([...s].reverse())
      setLoadingHist(false)
    })
  }, [])

  // ── Filtered product list ─────────────────────────────
  const filtered = useMemo(() => {
    let r = [...products]
    if (search)    r = r.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
    if (catFilter) r = r.filter(p => p.category === catFilter)
    if (dosFilter) r = r.filter(p => p.dosage === Number(dosFilter))
    return r
  }, [products, search, catFilter, dosFilter])

  // ── Cart helpers ──────────────────────────────────────
  const addToCart = (product) => {
    setCart(prev => {
      const exists = prev.find(c => c.id === product.id)
      if (exists) {
        return prev.map(c =>
          c.id === product.id
            ? { ...c, qty: Math.min(c.qty + 1, product.stock) }
            : c
        )
      }
      return [...prev, { ...product, qty: 1 }]
    })
  }

  const updateQty = (id, delta) => {
    setCart(prev => prev
      .map(c => c.id === id ? { ...c, qty: Math.max(1, c.qty + delta) } : c)
      .filter(c => c.qty > 0)
    )
  }

  const removeFromCart = (id) => setCart(prev => prev.filter(c => c.id !== id))
  const clearCart      = ()   => setCart([])

  const cartTotal = cart.reduce((s, c) => s + c.price * c.qty, 0)
  const cartCount = cart.reduce((s, c) => s + c.qty, 0)

  // ── Checkout ──────────────────────────────────────────
  const handleCheckout = async () => {
    if (!cart.length) return
    setProcessing(true)
    const newSales = await salesApi.addSale(cart, method, user.name)
    setHistory(prev => [...newSales.reverse(), ...prev])
    clearCart()
    setProcessing(false)
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      <PageHeader
        title="Sales / POS"
        subtitle="Select products, build a cart, and process payment."
      />

      {/* ── Success toast ── */}
      {success && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          background: 'rgba(22,163,74,0.1)',
          border: '1px solid rgba(22,163,74,0.3)',
          borderRadius: 'var(--radius-md)',
          padding: '0.85rem 1.2rem',
          color: 'var(--color-success)',
          fontWeight: 600, fontSize: '0.875rem',
          animation: 'fadeIn 0.2s ease',
        }}>
          <CheckCircle size={18} />
          Sale completed successfully! Transaction has been recorded.
        </div>
      )}

      {/* ── Main POS Layout ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.25rem', alignItems: 'start' }}>

        {/* ── LEFT: Product Catalog ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

          {/* Filters */}
          <div style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            padding: '0.9rem 1.1rem',
            display: 'flex', gap: '0.65rem', flexWrap: 'wrap',
            boxShadow: 'var(--shadow-sm)',
          }}>
            <SearchInput value={search} onChange={setSearch} placeholder="Search product..." />
            <SelectFilter value={catFilter} onChange={setCatFilter} options={categories} placeholder="All Categories" />
            <SelectFilter value={dosFilter} onChange={setDosFilter} options={dosages.map(String)} placeholder="All Dosages" />
          </div>

          {/* Product Grid */}
          {loadingProd ? (
            <p style={{ color: 'var(--color-text-muted)' }}>Loading products...</p>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '0.75rem',
            }}>
              {filtered.map(product => {
                const inCart = cart.find(c => c.id === product.id)
                return (
                  <div
                    key={product.id}
                    onClick={() => addToCart(product)}
                    style={{
                      background: 'var(--color-surface)',
                      border: `2px solid ${inCart ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      borderRadius: 'var(--radius-md)',
                      padding: '1rem',
                      cursor: 'pointer',
                      transition: 'all var(--transition)',
                      boxShadow: inCart ? 'var(--shadow-md)' : 'var(--shadow-sm)',
                      position: 'relative',
                    }}
                  >
                    {inCart && (
                      <div style={{
                        position: 'absolute', top: '0.5rem', right: '0.5rem',
                        background: 'var(--color-primary)',
                        color: '#fff', borderRadius: '99px',
                        width: '20px', height: '20px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.7rem', fontWeight: 700,
                      }}>
                        {inCart.qty}
                      </div>
                    )}
                    <p style={{ fontWeight: 700, color: 'var(--color-text)', fontSize: '0.9rem', marginBottom: '0.35rem' }}>
                      {product.name}
                    </p>
                    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                      <Badge label={`${product.dosage}${product.unit}`} variant="primary" />
                      <Badge label={product.category} variant="muted" />
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>
                      Stock: {product.stock} units
                    </p>
                    <p style={{ fontWeight: 700, color: 'var(--color-success)', fontSize: '1rem' }}>
                      R$ {product.price.toFixed(2)}
                    </p>
                  </div>
                )
              })}

              {filtered.length === 0 && (
                <div style={{
                  gridColumn: '1 / -1', padding: '2.5rem',
                  textAlign: 'center', color: 'var(--color-text-muted)',
                }}>
                  No products found.
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── RIGHT: Cart ── */}
        <div style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-md)',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
          position: 'sticky', top: '76px',
        }}>
          {/* Cart Header */}
          <div style={{
            padding: '1rem 1.25rem',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShoppingCart size={18} color="var(--color-primary)" />
              <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--color-text)' }}>
                Cart
              </span>
              {cartCount > 0 && (
                <Badge label={`${cartCount} items`} variant="primary" />
              )}
            </div>
            {cart.length > 0 && (
              <button onClick={clearCart} style={{
                background: 'none', border: 'none',
                color: 'var(--color-danger)', fontSize: '0.78rem',
                cursor: 'pointer', fontWeight: 600,
              }}>
                Clear
              </button>
            )}
          </div>

          {/* Cart Items */}
          <div style={{ flex: 1, overflowY: 'auto', maxHeight: '320px' }}>
            {cart.length === 0 ? (
              <div style={{
                padding: '2.5rem 1rem', textAlign: 'center',
                color: 'var(--color-text-muted)', fontSize: '0.85rem',
              }}>
                <ShoppingCart size={28} style={{ opacity: 0.25, marginBottom: '0.5rem' }} />
                <br />Click a product to add it to the cart.
              </div>
            ) : cart.map(item => (
              <div key={item.id} style={{
                padding: '0.75rem 1.25rem',
                borderBottom: '1px solid var(--color-border)',
                display: 'flex', flexDirection: 'column', gap: '0.35rem',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--color-text)' }}>
                      {item.name}
                    </p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                      {item.dosage}{item.unit} · R$ {item.price.toFixed(2)} each
                    </p>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} style={{
                    background: 'none', border: 'none',
                    color: 'var(--color-text-muted)', cursor: 'pointer',
                    display: 'flex', alignItems: 'center',
                  }}>
                    <Trash2 size={14} />
                  </button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <button
                      onClick={() => updateQty(item.id, -1)}
                      style={{
                        width: '24px', height: '24px', borderRadius: '50%',
                        border: '1px solid var(--color-border)',
                        background: 'var(--color-surface-alt)',
                        color: 'var(--color-text)', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      <Minus size={12} />
                    </button>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem', minWidth: '20px', textAlign: 'center', color: 'var(--color-text)' }}>
                      {item.qty}
                    </span>
                    <button
                      onClick={() => updateQty(item.id, +1)}
                      disabled={item.qty >= item.stock}
                      style={{
                        width: '24px', height: '24px', borderRadius: '50%',
                        border: '1px solid var(--color-border)',
                        background: 'var(--color-surface-alt)',
                        color: 'var(--color-text)', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        opacity: item.qty >= item.stock ? 0.4 : 1,
                      }}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <span style={{ fontWeight: 700, color: 'var(--color-success)', fontSize: '0.9rem' }}>
                    R$ {(item.price * item.qty).toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Payment Method */}
          <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--color-border)' }}>
            <SectionTitle>Payment Method</SectionTitle>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {PAYMENT_METHODS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setMethod(key)}
                  style={{
                    flex: 1, padding: '0.55rem 0.5rem',
                    borderRadius: 'var(--radius-sm)',
                    border: `2px solid ${method === key ? 'var(--color-primary)' : 'var(--color-border)'}`,
                    background: method === key ? 'rgba(37,99,235,0.08)' : 'var(--color-surface-alt)',
                    color: method === key ? 'var(--color-primary)' : 'var(--color-text-muted)',
                    fontWeight: 600, fontSize: '0.78rem',
                    cursor: 'pointer', display: 'flex',
                    flexDirection: 'column', alignItems: 'center', gap: '0.3rem',
                    transition: 'all var(--transition)',
                  }}
                >
                  <Icon size={16} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Order Summary + Checkout */}
          <div style={{
            padding: '1rem 1.25rem',
            borderTop: '1px solid var(--color-border)',
            background: 'var(--color-surface-alt)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
              <span>Subtotal ({cartCount} items)</span>
              <span>R$ {cartTotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-text)' }}>
              <span>Total</span>
              <span style={{ color: 'var(--color-success)' }}>R$ {cartTotal.toFixed(2)}</span>
            </div>
            <Button
              onClick={handleCheckout}
              disabled={cart.length === 0 || processing}
              variant="primary"
              icon={CheckCircle}
            >
              {processing ? 'Processing...' : `Confirm Payment · R$ ${cartTotal.toFixed(2)}`}
            </Button>
          </div>
        </div>
      </div>

      {/* ── Transaction History ── */}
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
          <Receipt size={17} color="var(--color-accent)" />
          <h2 style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--color-text)' }}>
            Transaction History
          </h2>
          <Badge label={`${history.length} total`} variant="muted" />
        </div>

        {loadingHist ? (
          <p style={{ padding: '1.5rem', color: 'var(--color-text-muted)' }}>Loading...</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
            <thead>
              <tr style={{ background: 'var(--color-surface-alt)' }}>
                {['#', 'Product', 'Dosage', 'Qty', 'Total', 'Method', 'Cashier', 'Date'].map(h => (
                  <th key={h} style={{
                    padding: '0.65rem 1rem', textAlign: 'left',
                    color: 'var(--color-text-muted)', fontWeight: 600,
                    fontSize: '0.72rem', textTransform: 'uppercase',
                    letterSpacing: '0.04em', whiteSpace: 'nowrap',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {history.map((sale, i) => (
                <tr key={sale.id} style={{
                  borderTop: '1px solid var(--color-border)',
                  background: i % 2 === 0 ? 'transparent' : 'var(--color-surface-alt)',
                }}>
                  <td style={{ padding: '0.65rem 1rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>
                    #{sale.id}
                  </td>
                  <td style={{ padding: '0.65rem 1rem', fontWeight: 600, color: 'var(--color-text)' }}>
                    {sale.productName}
                  </td>
                  <td style={{ padding: '0.65rem 1rem' }}>
                    <Badge label={`${sale.dosage}${sale.unit}`} variant="primary" />
                  </td>
                  <td style={{ padding: '0.65rem 1rem', color: 'var(--color-text)' }}>
                    {sale.qty}
                  </td>
                  <td style={{ padding: '0.65rem 1rem', fontWeight: 700, color: 'var(--color-success)' }}>
                    R$ {sale.total.toFixed(2)}
                  </td>
                  <td style={{ padding: '0.65rem 1rem' }}>
                    <Badge label={sale.method} variant={methodVariant[sale.method] || 'muted'} />
                  </td>
                  <td style={{ padding: '0.65rem 1rem', color: 'var(--color-text-muted)' }}>
                    {sale.cashier}
                  </td>
                  <td style={{ padding: '0.65rem 1rem', color: 'var(--color-text-muted)' }}>
                    {sale.date}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}