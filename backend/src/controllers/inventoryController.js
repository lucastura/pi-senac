const db = require('../config/db')

exports.getAll = async (req, res, next) => {
  try {
    const { name, category, dosage, stock: stockFilter, lab } = req.query
    
    let query = 'SELECT * FROM inventory WHERE 1=1'
    const params = []

    if (name) {
      query += ' AND (name LIKE ? OR active_name LIKE ?)'
      params.push(`%${name}%`, `%${name}%`)
    }
    if (category) {
      query += ' AND category = ?'
      params.push(category)
    }
    if (dosage) {
      query += ' AND dosage = ?'
      params.push(Number(dosage))
    }
    if (lab) {
      query += ' AND laboratory LIKE ?'
      params.push(`%${lab}%`)
    }
    if (stockFilter === 'low') {
      query += ' AND stock <= min_stock AND stock > 0'
    } else if (stockFilter === 'out') {
      query += ' AND stock = 0'
    }

    const [items] = await db.query(query, params)
    res.json(items)
  } catch (err) { next(err) }
}

exports.getById = async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM inventory WHERE id = ?', [req.params.id])
    if (!rows.length) return res.status(404).json({ error: 'Produto não encontrado.' })
    res.json(rows[0])
  } catch (err) { next(err) }
}

exports.create = async (req, res, next) => {
  try {
    const { name, activeName, dosage, unit, category, stock, minStock } = req.body
    if (!name) return res.status(400).json({ error: 'O nome do medicamento é obrigatório.' })

    const [result] = await db.query(
      `INSERT INTO inventory (name, active_name, dosage, unit, category, stock, min_stock) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, activeName || null, dosage || null, unit || null, category || 'Outros', Number(stock) || 0, Number(minStock) || 10]
    )
    res.status(201).json({ id: result.insertId, ...req.body })
  } catch (err) { next(err) }
}

exports.updateItem = async (req, res, next) => {
  try {
    const allowed = ['name', 'dosage', 'unit', 'category', 'stock', 'min_stock', 'laboratory']
    const updates = []
    const values = []

    for (const key in req.body) {
      const sqlKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`) // Converte camelCase pra snake_case
      if (allowed.includes(sqlKey)) {
        updates.push(`${sqlKey} = ?`)
        values.push(req.body[key])
      }
    }

    if (updates.length === 0) return res.json({ success: true })

    values.push(req.params.id)
    const [result] = await db.query(`UPDATE inventory SET ${updates.join(', ')} WHERE id = ?`, values)
    
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Produto não encontrado.' })
    res.json({ success: true })
  } catch (err) { next(err) }
}

exports.deleteItem = async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM inventory WHERE id = ?', [req.params.id])
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Produto não encontrado.' })
    res.json({ success: true })
  } catch (err) { next(err) }
}
// ... (mantenha as funções getAll, getById, create, updateItem, deleteItem que já estão aí)

exports.getLowStock = async (_req, res, next) => {
  try {
    const [items] = await db.query('SELECT * FROM inventory WHERE stock <= min_stock');
    res.json(items);
  } catch (err) { next(err) }
}

exports.dispense = async (req, res, next) => {
  try {
    const { qty } = req.body
    const quantity = Number(qty)
    if (!quantity || quantity < 1) return res.status(400).json({ error: 'Quantidade inválida.' })

    // Busca o item para checar o estoque
    const [rows] = await db.query('SELECT * FROM inventory WHERE id = ?', [req.params.id])
    const item = rows[0]

    if (!item) return res.status(404).json({ error: 'Produto não encontrado no estoque.' })
    if (item.stock < quantity) return res.status(409).json({ error: `Estoque insuficiente. Disponível: ${item.stock}` })

    // Atualiza o estoque
    const newStock = item.stock - quantity
    await db.query('UPDATE inventory SET stock = ? WHERE id = ?', [newStock, req.params.id])

    // Retorna o item atualizado
    const [updatedItem] = await db.query('SELECT * FROM inventory WHERE id = ?', [req.params.id])
    res.json(updatedItem[0])
  } catch (err) { next(err) }
}

exports.getFilters = async (_req, res, next) => {
  try {
    // Usamos SELECT DISTINCT para buscar valores únicos direto do banco
    const [names] = await db.query('SELECT DISTINCT name FROM inventory WHERE name IS NOT NULL ORDER BY name')
    const [categories] = await db.query('SELECT DISTINCT category FROM inventory WHERE category IS NOT NULL ORDER BY category')
    const [dosages] = await db.query('SELECT DISTINCT dosage FROM inventory WHERE dosage IS NOT NULL ORDER BY dosage')
    const [laboratories] = await db.query('SELECT DISTINCT laboratory FROM inventory WHERE laboratory IS NOT NULL ORDER BY laboratory')

    res.json({
      names: names.map(r => r.name),
      categories: categories.map(r => r.category),
      dosages: dosages.map(r => r.dosage),
      laboratories: laboratories.map(r => r.laboratory),
      forms: [] // Deixado vazio ou pode ser removido se o frontend não for usar
    })
  } catch (err) { next(err) }
}