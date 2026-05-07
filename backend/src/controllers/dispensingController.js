const db = require('../config/db')

exports.getAll = async (_req, res, next) => {
  try {
    const [records] = await db.query('SELECT * FROM dispensings ORDER BY dispense_date DESC, dispense_time DESC')
    res.json(records)
  } catch (err) { next(err) }
}

exports.getByDate = async (req, res, next) => {
  try {
    const [records] = await db.query(
      'SELECT * FROM dispensings WHERE dispense_date = ? ORDER BY dispense_time DESC', 
      [req.params.date]
    )
    res.json(records)
  } catch (err) { next(err) }
}

exports.getDates = async (_req, res, next) => {
  try {
    const [rows] = await db.query('SELECT DISTINCT dispense_date as date FROM dispensings ORDER BY dispense_date DESC')
    // Retorna apenas o array de strings (ex: ['2024-06-05', '2024-06-04'])
    res.json(rows.map(r => r.date))
  } catch (err) { next(err) }
}

exports.submitSession = async (req, res, next) => {
  const { patient, items, dispensedBy, dispensedById } = req.body
  if (!patient || !items || !items.length) {
    return res.status(400).json({ error: 'Paciente e medicamentos são obrigatórios.' })
  }

  const conn = await db.getConnection() // Inicia controle manual de transação
  try {
    await conn.beginTransaction()
    
    const date = new Date().toISOString().split('T')[0]
    const time = new Date().toTimeString().slice(0, 5)
    const records = []

    for (const item of items) {
      const qty = Number(item.qty)

      // 1. Bloqueia a linha do inventário para leitura segura (FOR UPDATE)
      const [invRows] = await conn.query('SELECT * FROM inventory WHERE id = ? FOR UPDATE', [item.medicine.id])
      const inv = invRows[0]

      if (!inv) throw new Error(`Produto ${item.medicine.name} não encontrado.`)
      if (inv.stock < qty) throw new Error(`Estoque insuficiente para ${inv.name}. Disponível: ${inv.stock}`)

      // 2. Atualiza o estoque
      const newStock = inv.stock - qty
      await conn.query('UPDATE inventory SET stock = ? WHERE id = ?', [newStock, inv.id])

      // 3. Insere a dispensação
      const [insertResult] = await conn.query(
        `INSERT INTO dispensings 
        (dispense_date, dispense_time, patient_id, medicine_id, quantity, user_id, note) 
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [date, time, patient.id, inv.id, qty, dispensedById, item.note || '']
      )

      records.push({ id: insertResult.insertId, ...item, date, time })
    }

    await conn.commit() // Efetiva a transação no banco
    res.status(201).json(records)
  } catch (err) {
    await conn.rollback() // Reverte tudo se algo der errado
    if (err.message.includes('Estoque') || err.message.includes('não encontrado')) {
      return res.status(409).json({ error: err.message })
    }
    next(err)
  } finally {
    conn.release() // Devolve a conexão ao pool
  }
}