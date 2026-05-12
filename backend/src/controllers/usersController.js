const bcrypt = require('bcryptjs')
const db = require('../config/db')

exports.getAll = async (req, res, next) => {
  try {
    const [users] = await db.query('SELECT id, name, email, role, active, joined_date as joined FROM users ORDER BY name')
    // O React espera que o active seja booleano (true/false)
    res.json(users.map(u => ({ ...u, active: u.active === 1 })))
  } catch (err) { next(err) }
}

exports.create = async (req, res, next) => {
  try {
    const { name, email, role } = req.body
    if (!name || !email || !role) return res.status(400).json({ error: 'Nome, e-mail e cargo são obrigatórios.' })

    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email])
    if (existing.length > 0) return res.status(409).json({ error: 'E-mail já cadastrado por outro usuário.' })

    const defaultPassword = bcrypt.hashSync('123456', 10)
    const joinedDate = new Date().toISOString().split('T')[0]

    const [result] = await db.query(
      'INSERT INTO users (name, email, password_hash, role, active, joined_date) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, defaultPassword, role, true, joinedDate]
    )

    res.status(201).json({
      id: result.insertId, name, email, role, active: true, joined: joinedDate
    })
  } catch (err) { next(err) }
}

exports.toggleActive = async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT active FROM users WHERE id = ?', [req.params.id])
    if (!rows.length) return res.status(404).json({ error: 'Usuário não encontrado.' })

    const newActive = !rows[0].active
    await db.query('UPDATE users SET active = ? WHERE id = ?', [newActive, req.params.id])
    res.json({ id: req.params.id, active: newActive })
  } catch (err) { next(err) }
}

exports.delete = async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM users WHERE id = ?', [req.params.id])
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Usuário não encontrado.' })
    res.json({ success: true })
  } catch (err) { next(err) }
}