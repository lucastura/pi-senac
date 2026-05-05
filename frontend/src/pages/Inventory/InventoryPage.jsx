import { useEffect, useState, useMemo } from 'react'
import { Package, Plus, RefreshCw, AlertTriangle, Eye, Edit2, Trash2, FlaskConical } from 'lucide-react'
import { inventoryApi }  from '../../api'
import { useLanguage }   from '../../context/LanguageContext'
import { useToast }      from '../../context/ToastContext'
import { useAuth }       from '../../context/AuthContext'
import PageHeader        from '../../components/layout/PageHeader'
import SearchInput       from '../../components/forms/SearchInput'
import SelectFilter      from '../../components/forms/SelectFilter'
import Badge             from '../../components/ui/Badge'
import Button            from '../../components/ui/Button'
import Modal             from '../../components/ui/Modal'
import PageWrapper       from '../../components/layout/PageWrapper'
import { inputStyle }    from '../../styles/inputStyle'

// ── Expiry tiers (30 / 90 / 180 day bands) ──────────────────
function getExpiryStatus(expiry, t) {
  if (!expiry) return { label: '—', variant: 'muted' }
  let date
  if (/^\d{2}\/\d{4}$/.test(expiry)) {
    const [mm, yyyy] = expiry.split('/')
    date = new Date(Number(yyyy), Number(mm) - 1, 1)
  } else {
    date = new Date(expiry)
  }
  const days = Math.ceil((date - new Date()) / (1000 * 60 * 60 * 24))
  if (days < 0)   return { label: t.expired,                  variant: 'danger'  }
  if (days <= 30) return { label: `${days}${t.daysLeft} ⚠`,   variant: 'danger'  }
  if (days <= 90) return { label: `${days}${t.daysLeft}`,     variant: 'warning' }
  return                  { label: expiry,                    variant: 'muted'   }
}

function getStockStatus(item, t) {
  if (item.stock === 0)            return { label: t.outOfStock, variant: 'danger'  }
  if (item.stock <= item.minStock) return { label: t.lowStock,   variant: 'warning' }
  return                                  { label: t.inStock,    variant: 'success' }
}

const THERAPEUTIC_FORMS = ['comprimido','cápsula','gotas','xarope','injeção','creme/pomada','spray']
const BLANK = { name:'', activeName:'', indication:'', dosage:'', unit:'mg', therapeuticForm:'comprimido', unitsPerBox:'', batchNumber:'', expiry:'', stock:'', stockBoxes:'', minStock:'10', laboratory:'', category:'' }

function DetailRow({ label, value }) {
  if (value == null || value === '') return null
  return (
    <div style={{ display:'flex', gap:'0.5rem', padding:'0.55rem 0', borderBottom:'1px solid var(--color-border)' }}>
      <span style={{ width:'160px', flexShrink:0, fontSize:'0.78rem', color:'var(--color-text-muted)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.04em' }}>
        {label}
      </span>
      <span style={{ fontSize:'0.88rem', color:'var(--color-text)', lineHeight:1.5 }}>{value}</span>
    </div>
  )
}

const labelStyle = { display:'block', fontSize:'0.75rem', fontWeight:600, color:'var(--color-text-muted)', textTransform:'uppercase', letterSpacing:'0.04em', marginBottom:'0.3rem' }

export default function InventoryPage() {
  const { t }              = useLanguage()
  const { success, error } = useToast()
  const { user }           = useAuth()
  const canEdit            = user?.role === 'admin' || user?.role === 'staff'
  const canDelete          = user?.role === 'admin'

  const [items,        setItems]        = useState([])
  const [filters,      setFilters]      = useState({ categories:[], dosages:[], laboratories:[], forms:[] })
  const [loading,      setLoading]      = useState(true)
  const [search,       setSearch]       = useState('')
  const [category,     setCategory]     = useState('')
  const [lab,          setLab]          = useState('')
  const [form,         setForm]         = useState('')
  const [stockFilter,  setStockFilter]  = useState('')
  const [sortKey,      setSortKey]      = useState('name')
  const [sortDir,      setSortDir]      = useState('asc')
  const [detailItem,   setDetailItem]   = useState(null)
  const [editItem,     setEditItem]     = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [formData,     setFormData]     = useState(BLANK)
  const [formSaving,   setFormSaving]   = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([inventoryApi.getAll(), inventoryApi.getFilters()]).then(([inv, flt]) => {
      setItems(inv); setFilters(flt); setLoading(false)
    }).catch(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    let r = [...items]
    if (search)      r = r.filter(i => i.name.toLowerCase().includes(q) || (i.activeName && i.activeName.toLowerCase().includes(q)) || (i.laboratory && i.laboratory.toLowerCase().includes(q)) || (i.indication && i.indication.toLowerCase().includes(q)))
    if (category)    r = r.filter(i => i.category === category)
    if (lab)         r = r.filter(i => i.laboratory === lab)
    if (form)        r = r.filter(i => i.therapeuticForm === form)
    if (stockFilter === 'low') r = r.filter(i => i.stock <= i.minStock && i.stock > 0)
    if (stockFilter === 'out') r = r.filter(i => i.stock === 0)
    r.sort((a, b) => {
      let av = a[sortKey], bv = b[sortKey]
      if (typeof av === 'string') av = av.toLowerCase()
      if (typeof bv === 'string') bv = bv.toLowerCase()
      if (av == null) return 1; if (bv == null) return -1
      return sortDir === 'asc' ? (av < bv ? -1 : av > bv ? 1 : 0) : (av > bv ? -1 : av < bv ? 1 : 0)
    })
    return r
  }, [items, search, category, lab, form, stockFilter, sortKey, sortDir])

  const handleSort = (key) => { if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc'); else { setSortKey(key); setSortDir('asc') } }
  const SortIcon = ({ col }) => sortKey !== col ? <span style={{ opacity:0.3 }}>↕</span> : <span>{sortDir === 'asc' ? '↑' : '↓'}</span>
  const clearFilters = () => { setSearch(''); setCategory(''); setLab(''); setForm(''); setStockFilter('') }
  const hasFilters = search || category || lab || form || stockFilter
  const lowStockCount = items.filter(i => i.stock <= i.minStock).length

  const openNew  = () => { setFormData({ ...BLANK }); setEditItem('new') }
  const openEdit = (item) => {
    setDetailItem(null)
    setFormData({ name: item.name||'', activeName: item.activeName||'', indication: item.indication||'', dosage: item.dosage!=null?String(item.dosage):'', unit: item.unit||'mg', therapeuticForm: item.therapeuticForm||'comprimido', unitsPerBox: item.unitsPerBox!=null?String(item.unitsPerBox):'', batchNumber: item.batchNumber||'', expiry: item.expiry||'', stock: String(item.stock)||'0', stockBoxes: item.stockBoxes!=null?String(item.stockBoxes):'', minStock: String(item.minStock)||'10', laboratory: item.laboratory||'', category: item.category||'' })
    setEditItem(item)
  }
  const field = (key) => (e) => setFormData(p => ({ ...p, [key]: e.target.value }))

  const handleSave = async () => {
    if (!formData.name.trim()) { error('Erro', 'Nome obrigatório.'); return }
    setFormSaving(true)
    try {
      const payload = { ...formData, dosage: formData.dosage ? Number(formData.dosage) : null, stock: Number(formData.stock)||0, minStock: Number(formData.minStock)||10, unitsPerBox: formData.unitsPerBox ? Number(formData.unitsPerBox) : null, stockBoxes: formData.stockBoxes ? Number(formData.stockBoxes) : null }
      if (editItem === 'new') { await inventoryApi.create(payload); success(t.addProduct, 'Medicamento adicionado com sucesso.') }
      else                    { await inventoryApi.update(editItem.id, payload); success(t.editProduct, 'Medicamento atualizado com sucesso.') }
      setEditItem(null); load()
    } catch (err) { error('Erro', err.message) }
    finally { setFormSaving(false) }
  }

  const handleDelete = async () => {
    try { await inventoryApi.delete(deleteTarget.id); success(t.deleteProduct, 'Medicamento removido.'); setDeleteTarget(null); load() }
    catch (err) { error('Erro ao excluir', err.message) }
  }

  if (loading) return <p style={{ color:'var(--color-text-muted)', padding:'2rem' }}>{t.loadingInventory}</p>

  const columns = [
    { label: t.product,         key: 'name'            },
    { label: t.activeName,      key: 'activeName'      },
    { label: t.therapeuticForm, key: 'therapeuticForm' },
    { label: t.dosage,          key: 'dosage'          },
    { label: t.stock,           key: 'stock'           },
    { label: t.batchNumber,     key: 'batchNumber'     },
    { label: t.laboratory,      key: 'laboratory'      },
    { label: t.expiry,          key: 'expiry'          },
    { label: t.status,          key: null              },
    { label: '',                key: null              },
  ]

  return (
    <PageWrapper>
      <PageHeader
        title={t.inventoryTitle}
        subtitle={`${items.length} produtos · ${lowStockCount} ${t.productsNeedAttention}`}
        actions={<>
          <Button variant="secondary" icon={RefreshCw} size="sm" onClick={load}>{t.refresh}</Button>
          {canEdit && <Button variant="primary" icon={Plus} size="sm" onClick={openNew}>{t.addProduct}</Button>}
        </>}
      />

      {lowStockCount > 0 && (
        <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', background:'rgba(217,119,6,0.08)', border:'1px solid rgba(217,119,6,0.25)', borderRadius:'var(--radius-md)', padding:'0.75rem 1.1rem', color:'var(--color-warning)', fontSize:'0.85rem', fontWeight:500 }}>
          <AlertTriangle size={17} />
          <span><strong>{lowStockCount} {t.products}</strong> {t.lowStockBanner}</span>
          <button onClick={() => setStockFilter('low')} style={{ marginLeft:'auto', background:'none', border:'none', color:'var(--color-warning)', fontWeight:700, cursor:'pointer', fontSize:'0.82rem', textDecoration:'underline' }}>{t.viewAll}</button>
        </div>
      )}

      <div style={{ background:'var(--color-surface)', border:'1px solid var(--color-border)', borderRadius:'var(--radius-md)', padding:'1rem 1.25rem', display:'flex', gap:'0.75rem', flexWrap:'wrap', alignItems:'center', boxShadow:'var(--shadow-sm)' }}>
        <SearchInput value={search} onChange={setSearch} placeholder={t.searchByName} />
        <SelectFilter value={category} onChange={setCategory} options={filters.categories}   placeholder={t.allCategories}   />
        <SelectFilter value={lab}      onChange={setLab}      options={filters.laboratories} placeholder={t.allLaboratories} />
        <SelectFilter value={form}     onChange={setForm}     options={filters.forms}        placeholder={t.allForms}        />
        <SelectFilter value={stockFilter} onChange={setStockFilter} options={['low','out']}  placeholder={t.allStockLevels}  />
        {hasFilters && <button onClick={clearFilters} style={{ background:'none', border:'none', color:'var(--color-text-muted)', fontSize:'0.82rem', cursor:'pointer', textDecoration:'underline', whiteSpace:'nowrap' }}>{t.clearFilters}</button>}
        <span style={{ marginLeft:'auto', fontSize:'0.8rem', color:'var(--color-text-muted)', whiteSpace:'nowrap' }}>{filtered.length} {t.of} {items.length} {t.results}</span>
      </div>

      <div style={{ background:'var(--color-surface)', border:'1px solid var(--color-border)', borderRadius:'var(--radius-md)', boxShadow:'var(--shadow-sm)', overflow:'auto' }}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.84rem', minWidth:'900px' }}>
          <thead>
            <tr style={{ background:'var(--color-surface-alt)' }}>
              {columns.map(({ label, key }, i) => (
                <th key={i} onClick={() => key && handleSort(key)} style={{ padding:'0.7rem 0.85rem', textAlign:'left', color:'var(--color-text-muted)', fontWeight:600, fontSize:'0.72rem', textTransform:'uppercase', letterSpacing:'0.04em', whiteSpace:'nowrap', cursor: key ? 'pointer' : 'default', userSelect:'none' }}>
                  {label} {key && <SortIcon col={key} />}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={columns.length} style={{ padding:'2.5rem', textAlign:'center', color:'var(--color-text-muted)' }}>
                <Package size={32} style={{ marginBottom:'0.5rem', opacity:0.3 }} /><br />{t.noProductsFound}
              </td></tr>
            ) : filtered.map((item, i) => {
              const ss = getStockStatus(item, t)
              const es = getExpiryStatus(item.expiry, t)
              return (
                <tr key={item.id} style={{ borderTop:'1px solid var(--color-border)', background: i%2===0 ? 'transparent' : 'var(--color-surface-alt)' }}>
                  <td style={{ padding:'0.75rem 0.85rem', fontWeight:700, color:'var(--color-text)', whiteSpace:'nowrap' }}>{item.name}</td>
                  <td style={{ padding:'0.75rem 0.85rem', color:'var(--color-text-muted)', maxWidth:'160px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                    <span title={item.activeName}>{item.activeName || '—'}</span>
                  </td>
                  <td style={{ padding:'0.75rem 0.85rem', color:'var(--color-text-muted)', whiteSpace:'nowrap' }}>
                    {item.therapeuticForm ? item.therapeuticForm.charAt(0).toUpperCase() + item.therapeuticForm.slice(1) : '—'}
                  </td>
                  <td style={{ padding:'0.75rem 0.85rem' }}>
                    {item.dosage ? <Badge label={`${item.dosage} ${item.unit||''}`} variant="primary" /> : <span style={{ color:'var(--color-text-muted)' }}>—</span>}
                  </td>
                  <td style={{ padding:'0.75rem 0.85rem', fontWeight:700, color: item.stock<=item.minStock ? 'var(--color-danger)' : 'var(--color-text)', whiteSpace:'nowrap' }}>
                    {item.stock}
                    {item.stockBoxes!=null && item.unitsPerBox && <span style={{ fontSize:'0.72rem', color:'var(--color-text-muted)', fontWeight:400, marginLeft:'0.3rem' }}>({item.stockBoxes} cx)</span>}
                  </td>
                  <td style={{ padding:'0.75rem 0.85rem', color:'var(--color-text-muted)', whiteSpace:'nowrap', fontFamily:'monospace', fontSize:'0.8rem' }}>{item.batchNumber||'—'}</td>
                  <td style={{ padding:'0.75rem 0.85rem', color:'var(--color-text-muted)', whiteSpace:'nowrap' }}>{item.laboratory||'—'}</td>
                  <td style={{ padding:'0.75rem 0.85rem', whiteSpace:'nowrap' }}><Badge label={es.label} variant={es.variant} /></td>
                  <td style={{ padding:'0.75rem 0.85rem' }}><Badge label={ss.label} variant={ss.variant} /></td>
                  <td style={{ padding:'0.75rem 0.85rem' }}>
                    <div style={{ display:'flex', gap:'0.3rem' }}>
                      <button onClick={() => setDetailItem(item)} title={t.viewDetails} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--color-text-muted)', display:'flex', padding:'3px' }}><Eye size={15}/></button>
                      {canEdit && <button onClick={() => openEdit(item)} title={t.editProduct} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--color-primary)', display:'flex', padding:'3px' }}><Edit2 size={15}/></button>}
                      {canDelete && <button onClick={() => setDeleteTarget(item)} title={t.deleteProduct} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--color-danger)', display:'flex', padding:'3px' }}><Trash2 size={15}/></button>}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <div style={{ padding:'0.75rem 1rem', borderTop:'1px solid var(--color-border)', background:'var(--color-surface-alt)', display:'flex', justifyContent:'space-between', alignItems:'center', fontSize:'0.78rem', color:'var(--color-text-muted)' }}>
          <span>{t.showingProducts} {filtered.length} {t.of} {items.length} produtos</span>
          <span>{lowStockCount > 0 && `${lowStockCount} ${t.productsNeedAttention}`}</span>
        </div>
      </div>

      {/* ─── DETAIL MODAL ─── */}
      {detailItem && (
        <Modal title={t.medicationDetails} onClose={() => setDetailItem(null)}>
          <div style={{ display:'flex', alignItems:'center', gap:'1rem', marginBottom:'1.25rem', paddingBottom:'1rem', borderBottom:'1px solid var(--color-border)' }}>
            <div style={{ width:'52px', height:'52px', borderRadius:'var(--radius-md)', background:'var(--color-primary)15', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <FlaskConical size={24} color="var(--color-primary)" />
            </div>
            <div style={{ flex:1 }}>
              <p style={{ fontWeight:800, fontSize:'1.05rem', color:'var(--color-text)' }}>{detailItem.name}</p>
              {detailItem.activeName && <p style={{ fontSize:'0.82rem', color:'var(--color-text-muted)', marginTop:'0.1rem' }}>{detailItem.activeName}</p>}
            </div>
            <div style={{ display:'flex', gap:'0.4rem', flexShrink:0 }}>
              <Badge label={getStockStatus(detailItem,t).label} variant={getStockStatus(detailItem,t).variant} />
              <Badge label={getExpiryStatus(detailItem.expiry,t).label} variant={getExpiryStatus(detailItem.expiry,t).variant} />
            </div>
          </div>

          {detailItem.indication && (
            <div style={{ background:'var(--color-surface-alt)', borderRadius:'var(--radius-sm)', padding:'0.75rem 1rem', marginBottom:'1rem', fontSize:'0.88rem', color:'var(--color-text)', lineHeight:1.6, borderLeft:'3px solid var(--color-primary)' }}>
              <span style={{ fontSize:'0.72rem', fontWeight:700, color:'var(--color-primary)', textTransform:'uppercase', letterSpacing:'0.05em', display:'block', marginBottom:'0.25rem' }}>{t.indicationLabel}</span>
              {detailItem.indication}
            </div>
          )}

          <DetailRow label={t.category}        value={detailItem.category} />
          <DetailRow label={t.therapeuticForm} value={detailItem.therapeuticForm ? detailItem.therapeuticForm.charAt(0).toUpperCase() + detailItem.therapeuticForm.slice(1) : null} />
          <DetailRow label={t.dosage}          value={detailItem.dosage ? `${detailItem.dosage} ${detailItem.unit||''}` : null} />
          <DetailRow label={t.unitsPerBox}     value={detailItem.unitsPerBox} />
          <DetailRow label={t.batchNumber}     value={detailItem.batchNumber} />
          <DetailRow label={t.expiry}          value={detailItem.expiry} />
          <DetailRow label={t.stock}           value={`${detailItem.stock} unidades`} />
          <DetailRow label={t.stockBoxes}      value={detailItem.stockBoxes!=null ? `${detailItem.stockBoxes} caixas` : null} />
          <DetailRow label={t.minStock}        value={`${detailItem.minStock} unidades (mínimo)`} />
          <DetailRow label={t.laboratory}      value={detailItem.laboratory} />

          <div style={{ display:'flex', gap:'0.6rem', marginTop:'1.25rem', justifyContent:'flex-end' }}>
            {canEdit && <Button variant="primary" icon={Edit2} size="sm" onClick={() => openEdit(detailItem)}>{t.editProduct}</Button>}
            <Button variant="secondary" size="sm" onClick={() => setDetailItem(null)}>{t.cancel}</Button>
          </div>
        </Modal>
      )}

      {/* ─── ADD / EDIT MODAL ─── */}
      {editItem !== null && (
        <Modal title={editItem === 'new' ? t.addProduct : t.editProduct} onClose={() => setEditItem(null)} wide>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.85rem' }}>
            <div style={{ gridColumn:'1/-1' }}>
              <label style={labelStyle}>{t.product} *</label>
              <input style={inputStyle} value={formData.name} onChange={field('name')} placeholder="Ex: NISULID" />
            </div>
            <div style={{ gridColumn:'1/-1' }}>
              <label style={labelStyle}>{t.activeName}</label>
              <input style={inputStyle} value={formData.activeName} onChange={field('activeName')} placeholder="Ex: nimesulida" />
            </div>
            <div style={{ gridColumn:'1/-1' }}>
              <label style={labelStyle}>{t.indication}</label>
              <textarea style={{ ...inputStyle, minHeight:'68px', resize:'vertical', fontFamily:'inherit' }} value={formData.indication} onChange={field('indication')} placeholder="Indicação terapêutica..." />
            </div>
            <div>
              <label style={labelStyle}>{t.dosage}</label>
              <input style={inputStyle} type="number" value={formData.dosage} onChange={field('dosage')} placeholder="100" />
            </div>
            <div>
              <label style={labelStyle}>Unidade</label>
              <input style={inputStyle} value={formData.unit} onChange={field('unit')} placeholder="mg" />
            </div>
            <div>
              <label style={labelStyle}>{t.therapeuticForm}</label>
              <select style={inputStyle} value={formData.therapeuticForm} onChange={field('therapeuticForm')}>
                <option value="">—</option>
                {THERAPEUTIC_FORMS.map(f => <option key={f} value={f}>{f.charAt(0).toUpperCase()+f.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>{t.unitsPerBox}</label>
              <input style={inputStyle} type="number" value={formData.unitsPerBox} onChange={field('unitsPerBox')} placeholder="Ex: 30" />
            </div>
            <div>
              <label style={labelStyle}>{t.batchNumber}</label>
              <input style={inputStyle} value={formData.batchNumber} onChange={field('batchNumber')} placeholder="Ex: 2507884" />
            </div>
            <div>
              <label style={labelStyle}>{t.expiry} (MM/AAAA)</label>
              <input style={inputStyle} value={formData.expiry} onChange={field('expiry')} placeholder="08/2027" />
            </div>
            <div>
              <label style={labelStyle}>{t.stock} (un.)</label>
              <input style={inputStyle} type="number" value={formData.stock} onChange={field('stock')} placeholder="0" />
            </div>
            <div>
              <label style={labelStyle}>{t.stockBoxes}</label>
              <input style={inputStyle} type="number" value={formData.stockBoxes} onChange={field('stockBoxes')} placeholder="Opcional" />
            </div>
            <div>
              <label style={labelStyle}>{t.minStock}</label>
              <input style={inputStyle} type="number" value={formData.minStock} onChange={field('minStock')} placeholder="10" />
            </div>
            <div>
              <label style={labelStyle}>{t.laboratory}</label>
              <input style={inputStyle} value={formData.laboratory} onChange={field('laboratory')} placeholder="Ex: ACHE" />
            </div>
            <div>
              <label style={labelStyle}>{t.category}</label>
              <input style={inputStyle} value={formData.category} onChange={field('category')} list="cat-list" placeholder="Ex: Analgésicos" />
              <datalist id="cat-list">{filters.categories.map(c => <option key={c} value={c}/>)}</datalist>
            </div>
          </div>
          <div style={{ display:'flex', gap:'0.6rem', marginTop:'1.25rem', justifyContent:'flex-end' }}>
            <Button variant="primary" onClick={handleSave} disabled={formSaving}>
              {formSaving ? (editItem==='new' ? t.creating : t.saving) : (editItem==='new' ? t.addProduct : t.save)}
            </Button>
            <Button variant="secondary" onClick={() => setEditItem(null)}>{t.cancel}</Button>
          </div>
        </Modal>
      )}

      {/* ─── DELETE CONFIRM ─── */}
      {deleteTarget && (
        <Modal title={t.deleteProduct} onClose={() => setDeleteTarget(null)}>
          <p style={{ fontSize:'0.9rem', color:'var(--color-text)', marginBottom:'0.5rem' }}>
            {t.deleteProductConfirm} <strong>{deleteTarget.name}</strong>?
          </p>
          <p style={{ fontSize:'0.82rem', color:'var(--color-danger)' }}>{t.deleteWarning}</p>
          <div style={{ display:'flex', gap:'0.6rem', marginTop:'1.25rem', justifyContent:'flex-end' }}>
            <Button variant="danger" icon={Trash2} onClick={handleDelete}>{t.deleteProduct}</Button>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>{t.cancel}</Button>
          </div>
        </Modal>
      )}
    </PageWrapper>
  )
}
