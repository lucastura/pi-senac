const db = require('../config/db')

// Utilitário para converter colunas do DB pro React
const mapPatient = (p) => ({
  id: p.id,
  name: p.name,
  dob: p.dob,
  phone: p.phone,
  email: p.email,
  // Envia o nome do médico pro Front em vez do número
  doctor: p.doctor_name || p.doctor_id || '', 
  condition: p.condition_name,
  notes: p.notes,
  active: p.active === 1,
  lastVisit: p.last_visit
})

// Função Mágica: Converte o nome que vem do Front no ID do MySQL
const resolveDoctorId = async (doctorInput) => {
  if (!doctorInput) return null;
  if (!isNaN(doctorInput)) return Number(doctorInput); // Se já for número, retorna ele
  
  // Se for texto, busca o ID daquele usuário no banco
  const [rows] = await db.query('SELECT id FROM users WHERE name = ? LIMIT 1', [doctorInput]);
  return rows.length > 0 ? rows[0].id : null;
}

exports.getAll = async (req, res, next) => {
  try {
    // Faz um JOIN para trazer o nome do médico junto com o paciente
    let query = `
      SELECT p.*, u.name AS doctor_name 
      FROM patients p 
      LEFT JOIN users u ON p.doctor_id = u.id
    `
    const params = []

    if (req.query.active !== undefined) {
      query += req.query.active !== 'false' ? ' WHERE p.active = 1' : ' WHERE p.active = 0'
    }

    const [patients] = await db.query(query, params)
    res.json(patients.map(mapPatient))
  } catch (err) { next(err) }
}

exports.search = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim()
    const searchTerm = `%${q}%`
    const [patients] = await db.query(
      `SELECT p.*, u.name AS doctor_name FROM patients p 
       LEFT JOIN users u ON p.doctor_id = u.id 
       WHERE p.name LIKE ? OR p.condition_name LIKE ? OR p.email LIKE ?`,
      [searchTerm, searchTerm, searchTerm]
    )
    res.json(patients.map(mapPatient))
  } catch (err) { next(err) }
}

exports.getById = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, u.name AS doctor_name FROM patients p 
       LEFT JOIN users u ON p.doctor_id = u.id 
       WHERE p.id = ?`, 
      [req.params.id]
    )
    if (!rows.length) return res.status(404).json({ error: 'Paciente não encontrado.' })
    res.json(mapPatient(rows[0]))
  } catch (err) { next(err) }
}

exports.create = async (req, res, next) => {
  try {
    const { name, dob, phone, email, condition, notes, doctor } = req.body
    if (!name) return res.status(400).json({ error: 'O nome do paciente é obrigatório.' })

    // Usa a nossa função mágica para descobrir o ID
    const doctorId = await resolveDoctorId(doctor)
    const lastVisit = new Date().toISOString().split('T')[0]

    const [result] = await db.query(
      `INSERT INTO patients (name, dob, phone, email, doctor_id, condition_name, notes, last_visit, active) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, dob || null, phone || null, email || null, doctorId, condition || null, notes || null, lastVisit, true]
    )

    res.status(201).json({ id: result.insertId, ...req.body, doctor, active: true, lastVisit })
  } catch (err) { next(err) }
}

exports.update = async (req, res, next) => {
  try {
    const patch = {}
    if (req.body.name !== undefined) patch.name = req.body.name
    if (req.body.dob !== undefined) patch.dob = req.body.dob
    if (req.body.phone !== undefined) patch.phone = req.body.phone
    if (req.body.email !== undefined) patch.email = req.body.email
    if (req.body.condition !== undefined) patch.condition_name = req.body.condition
    if (req.body.notes !== undefined) patch.notes = req.body.notes
    if (req.body.lastVisit !== undefined) patch.last_visit = req.body.lastVisit
    if (req.body.active !== undefined) patch.active = req.body.active

    if (req.body.doctor !== undefined) {
      patch.doctor_id = await resolveDoctorId(req.body.doctor)
    }

    const updates = []
    const values = []
    for (const [key, value] of Object.entries(patch)) {
      updates.push(`${key} = ?`)
      values.push(value)
    }

    if (updates.length > 0) {
      values.push(req.params.id)
      const [result] = await db.query(`UPDATE patients SET ${updates.join(', ')} WHERE id = ?`, values)
      if (result.affectedRows === 0) return res.status(404).json({ error: 'Paciente não encontrado.' })
    }
    res.json({ success: true })
  } catch (err) { next(err) }
}

exports.toggleActive = async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT active FROM patients WHERE id = ?', [req.params.id])
    if (!rows.length) return res.status(404).json({ error: 'Paciente não encontrado.' })

    const newActive = !rows[0].active
    await db.query('UPDATE patients SET active = ? WHERE id = ?', [newActive, req.params.id])
    res.json({ id: req.params.id, active: newActive })
  } catch (err) { next(err) }
}

exports.delete = async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM patients WHERE id = ?', [req.params.id])
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Paciente não encontrado.' })
    res.json({ success: true })
  } catch (err) { next(err) }
}