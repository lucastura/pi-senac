const bcrypt = require('bcryptjs')
const db = require('../config/db')

// Variável temporária para manter os toggles de notificação funcionando no Front
let tempPrefs = {
  notifications: { lowStockAlerts: true, userLoginAlerts: false, emailDigest: false }
}

exports.getPreferences = (req, res) => res.json(tempPrefs)

exports.updatePreferences = (req, res) => {
  tempPrefs = { ...tempPrefs, ...req.body }
  res.json(tempPrefs)
}

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body
    
    if (email) {
      const [existing] = await db.query('SELECT id FROM users WHERE email = ? AND id != ?', [email, req.user.id])
      if (existing.length > 0) return res.status(409).json({ error: 'E-mail já cadastrado por outro usuário.' })
    }

    const updates = []
    const values = []
    if (name) { updates.push('name = ?'); values.push(name) }
    if (email) { updates.push('email = ?'); values.push(email) }

    if (updates.length > 0) {
      values.push(req.user.id)
      await db.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values)
    }

    const [rows] = await db.query('SELECT id, name, email, role, active, joined_date as joined FROM users WHERE id = ?', [req.user.id])
    res.json({ success: true, user: rows[0] })
  } catch (err) { next(err) }
}

exports.changePassword = async (req, res, next) => {
  try {
    const { current, next: newPw } = req.body
    if (!current || !newPw) return res.status(400).json({ error: 'Senha atual e nova senha são obrigatórias.' })
    if (newPw.length < 6) return res.status(400).json({ error: 'A nova senha deve ter pelo menos 6 caracteres.' })

    const [rows] = await db.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id])
    if (!rows.length) return res.status(404).json({ error: 'Usuário não encontrado.' })

    if (!bcrypt.compareSync(current, rows[0].password_hash)) {
      return res.status(401).json({ error: 'Senha atual incorreta.' })
    }

    const newHash = bcrypt.hashSync(newPw, 10)
    await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, req.user.id])
    
    res.json({ success: true })
  } catch (err) { next(err) }
}