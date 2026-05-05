const { getAll, getById, insert, update, nextId } = require('../cache/db')

exports.getAll = (_req, res, next) => {
  try {
    res.json(getAll('dispensing'))
  } catch (err) { next(err) }
}

exports.getByDate = (req, res, next) => {
  try {
    const records = getAll('dispensing').filter(d => d.date === req.params.date)
    res.json(records)
  } catch (err) { next(err) }
}

exports.getDates = (_req, res, next) => {
  try {
    const dates = [...new Set(getAll('dispensing').map(d => d.date))].sort().reverse()
    res.json(dates)
  } catch (err) { next(err) }
}

/**
 * Submit a full dispensing session.
 * Body: { patient, items: [{ medicine, qty, note }], dispensedBy, dispensedById }
 */
exports.submitSession = (req, res, next) => {
  try {
    const { patient, items, dispensedBy, dispensedById } = req.body
    if (!patient || !items || !items.length) {
      return res.status(400).json({ error: 'Paciente e medicamentos são obrigatórios.' })
    }

    const date    = new Date().toISOString().split('T')[0]
    const time    = new Date().toTimeString().slice(0, 5)
    const records = []

    for (const item of items) {
      const inv = getById('inventory', item.medicine.id)
      if (!inv) return res.status(404).json({ error: `Produto ${item.medicine.name} não encontrado.` })
      const qty = Number(item.qty)
      if (inv.stock < qty) {
        return res.status(409).json({ error: `Estoque insuficiente para ${inv.name} ${inv.dosage}${inv.unit || ''}. Disponível: ${inv.stock}` })
      }

      // Deduct stock
      const newStock = inv.stock - qty
      const newBoxes = inv.unitsPerBox
        ? Math.floor(newStock / inv.unitsPerBox)
        : (inv.stockBoxes != null ? Math.max(0, inv.stockBoxes - 1) : null)
      update('inventory', inv.id, { stock: newStock, stockBoxes: newBoxes })

      // Create record
      const record = {
        id:             nextId('dispensing'),
        date,
        time,
        patientId:      patient.id,
        patientName:    patient.name,
        medicineId:     inv.id,
        medicineName:   inv.name,
        medicineDosage: inv.dosage,
        medicineUnit:   inv.unit,
        therapeuticForm: inv.therapeuticForm || null,
        batchNumber:    inv.batchNumber || null,
        quantity:       qty,
        dispensedBy,
        dispensedById,
        note:           (item.note || '').trim(),
      }
      insert('dispensing', record)
      records.push(record)
    }

    res.status(201).json(records)
  } catch (err) { next(err) }
}
