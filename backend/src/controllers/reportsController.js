const db = require('../config/db')

exports.getDates = async (_req, res, next) => {
  try {
    const [rows] = await db.query('SELECT DISTINCT dispense_date as date FROM dispensings ORDER BY dispense_date DESC')
    res.json(rows.map(r => r.date))
  } catch (err) { next(err) }
}

exports.getDaily = async (req, res, next) => {
  try {
    // 1. Pega a data que veio do React (ou cria uma de hoje)
    const rawDate = req.query.date || new Date().toISOString()
    
    // 2. A MÁGICA: Corta no 'T' para pegar APENAS o "YYYY-MM-DD", independente do que o front mandou!
    const target = rawDate.split('T')[0]
    
    // JOIN para trazer o nome do operador junto com a dispensação
    const [dayItems] = await db.query(
      `SELECT d.*, u.name as dispensedBy 
       FROM dispensings d 
       LEFT JOIN users u ON d.user_id = u.id 
       WHERE d.dispense_date = ?`, 
      [target]
    )

    const totalDispensings = dayItems.length
    const totalUnits = dayItems.reduce((s, d) => s + d.quantity, 0)
    const uniquePatients = new Set(dayItems.map(d => d.patient_id)).size

    const staffMap = {}
    const allFormatted = []

    dayItems.forEach(d => {
      const record = {
        id: d.id,
        date: d.dispense_date,
        time: d.dispense_time,
        patientId: d.patient_id,
        medicineId: d.medicine_id,
        quantity: d.quantity,
        dispensedBy: d.dispensedBy || 'Desconhecido',
        dispensedById: d.user_id,
        note: d.note
      }
      allFormatted.push(record)

      if (!staffMap[record.dispensedBy]) {
        staffMap[record.dispensedBy] = { name: record.dispensedBy, id: record.dispensedById, records: [] }
      }
      staffMap[record.dispensedBy].records.push(record)
    })

    const byStaff = Object.values(staffMap).sort((a, b) => a.name.localeCompare(b.name))

    res.json({ date: target, totalDispensings, totalUnits, uniquePatients, byStaff, all: allFormatted })
  } catch (err) { next(err) }
}