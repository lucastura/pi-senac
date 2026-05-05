const { getAll, getById, insert, update, remove, nextId } = require('../cache/db')

const safe = (item) => ({ ...item })

exports.getAll = (req, res, next) => {
  try {
    const { name, category, dosage, stock: stockFilter, lab } = req.query
    let items = getAll('inventory')
    if (name)        items = items.filter(i => i.name.toLowerCase().includes(name.toLowerCase()) || (i.activeName && i.activeName.toLowerCase().includes(name.toLowerCase())))
    if (category)    items = items.filter(i => i.category === category)
    if (dosage)      items = items.filter(i => i.dosage === Number(dosage))
    if (lab)         items = items.filter(i => i.laboratory && i.laboratory.toLowerCase().includes(lab.toLowerCase()))
    if (stockFilter === 'low') items = items.filter(i => i.stock <= i.minStock && i.stock > 0)
    if (stockFilter === 'out') items = items.filter(i => i.stock === 0)
    res.json(items.map(safe))
  } catch (err) { next(err) }
}

exports.getById = (req, res, next) => {
  try {
    const item = getById('inventory', req.params.id)
    if (!item) return res.status(404).json({ error: 'Produto não encontrado.' })
    res.json(safe(item))
  } catch (err) { next(err) }
}

exports.getLowStock = (_req, res, next) => {
  try {
    const low = getAll('inventory').filter(i => i.stock <= i.minStock)
    res.json(low.map(safe))
  } catch (err) { next(err) }
}

exports.create = (req, res, next) => {
  try {
    const {
      name, activeName, indication, dosage, unit, therapeuticForm,
      unitsPerBox, batchNumber, expiry, stock, stockBoxes, minStock, laboratory, category,
    } = req.body
    if (!name) return res.status(400).json({ error: 'O nome do medicamento é obrigatório.' })
    const item = {
      id: nextId('inventory'),
      name, activeName: activeName || null,
      indication: indication || null,
      dosage: dosage != null ? Number(dosage) : null,
      unit: unit || null,
      therapeuticForm: therapeuticForm || null,
      unitsPerBox: unitsPerBox != null ? Number(unitsPerBox) : null,
      batchNumber: batchNumber || null,
      expiry: expiry || null,
      stock: Number(stock) || 0,
      stockBoxes: stockBoxes != null ? Number(stockBoxes) : null,
      minStock: Number(minStock) || 10,
      laboratory: laboratory || null,
      category: category || 'Outros',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    insert('inventory', item)
    res.status(201).json(safe(item))
  } catch (err) { next(err) }
}

exports.updateItem = (req, res, next) => {
  try {
    const existing = getById('inventory', req.params.id)
    if (!existing) return res.status(404).json({ error: 'Produto não encontrado.' })
    const patch = {}
    const fields = ['name','activeName','indication','dosage','unit','therapeuticForm','unitsPerBox','batchNumber','expiry','stock','stockBoxes','minStock','laboratory','category']
    fields.forEach(f => { if (req.body[f] !== undefined) patch[f] = req.body[f] })
    if (patch.dosage   != null) patch.dosage   = Number(patch.dosage)
    if (patch.stock    != null) patch.stock    = Number(patch.stock)
    if (patch.minStock != null) patch.minStock = Number(patch.minStock)
    const updated = update('inventory', req.params.id, patch)
    res.json(safe(updated))
  } catch (err) { next(err) }
}

exports.deleteItem = (req, res, next) => {
  try {
    if (!getById('inventory', req.params.id)) return res.status(404).json({ error: 'Produto não encontrado.' })
    remove('inventory', req.params.id)
    res.json({ success: true })
  } catch (err) { next(err) }
}

exports.dispense = (req, res, next) => {
  try {
    const { qty } = req.body
    const item = getById('inventory', req.params.id)
    if (!item) return res.status(404).json({ error: 'Produto não encontrado no estoque.' })
    const quantity = Number(qty)
    if (!quantity || quantity < 1) return res.status(400).json({ error: 'Quantidade inválida.' })
    if (item.stock < quantity) return res.status(409).json({ error: `Estoque insuficiente. Disponível: ${item.stock}` })
    const newStock    = item.stock - quantity
    const newBoxes    = item.unitsPerBox ? Math.floor(newStock / item.unitsPerBox) : (item.stockBoxes != null ? Math.max(0, item.stockBoxes - Math.ceil(quantity / (item.unitsPerBox || 1))) : null)
    const updated = update('inventory', req.params.id, { stock: newStock, stockBoxes: newBoxes })
    res.json(safe(updated))
  } catch (err) { next(err) }
}

exports.getFilters = (_req, res, next) => {
  try {
    const items = getAll('inventory')
    res.json({
      names:        [...new Set(items.map(i => i.name))].sort(),
      categories:   [...new Set(items.map(i => i.category))].sort(),
      dosages:      [...new Set(items.map(i => i.dosage).filter(Boolean))].sort((a, b) => a - b),
      laboratories: [...new Set(items.map(i => i.laboratory).filter(Boolean))].sort(),
      forms:        [...new Set(items.map(i => i.therapeuticForm).filter(Boolean))].sort(),
    })
  } catch (err) { next(err) }
}
