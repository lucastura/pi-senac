const bcrypt = require('bcryptjs')
const db = require('../config/db')

exports.getAll = async (_req, res, next) => {
  try {
    const [users] = await db.query('SELECT id, name, email, role, active, joined_date as joined FROM users')
    res.json(users)
  } catch (err) { next(err) }
}

exports.create = async (req, res, next) => {
  try {
    const { name, email, role } = req.body
    if (!name || !email || !role) return res.status(400).json({ error: 'Nome, e-mail e perfil são obrigatórios.' })

    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email])
    if (existing.length > 0) return res.status(409).json({ error: 'Já existe um usuário com este e-mail.' })

    const hash = bcrypt.hashSync('123456', 10)
    const joined = new Date().toISOString().split('T')[0]

    const [result] = await db.query(
      'INSERT INTO users (name, email, role, password_hash, active, joined_date) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, role, hash, true, joined]
    )

    res.status(201).json({ id: result.insertId, name, email, role, active: true, joined })
  } catch (err) { next(err) }
}

exports.toggleActive = async (req, res, next) => {
  try {
    const { id } = req.params
    if (Number(id) === req.user.id) return res.status(400).json({ error: 'Não é possível desativar sua própria conta.' })

    const [users] = await db.query('SELECT active FROM users WHERE id = ?', [id])
    if (!users.length) return res.status(404).json({ error: 'Usuário não encontrado.' })

    const newActiveState = !users[0].active
    await db.query('UPDATE users SET active = ? WHERE id = ?', [newActiveState, id])
    
    res.json({ id: Number(id), active: newActiveState })
  } catch (err) { next(err) }
}

exports.delete = async (req, res, next) => {
  try {
    const { id } = req.params
    if (Number(id) === req.user.id) return res.status(400).json({ error: 'Não é possível excluir sua própria conta.' })

    const [result] = await db.query('DELETE FROM users WHERE id = ?', [id])
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Usuário não encontrado.' })

    res.json({ success: true })
  } catch (err) { next(err) }
}