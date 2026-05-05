const bcrypt = require('bcryptjs')
const { getAll, getById, update, db } = require('../cache/db')
const { defaultPreferences } = require('../cache/seeds')

const getPrefs = (userId) => db.settings.get(userId) || { ...defaultPreferences }

exports.getPreferences = (req, res) => {
  res.json(getPrefs(req.user.id))
}

exports.updatePreferences = (req, res) => {
  const current = getPrefs(req.user.id)
  const updated = { ...current, ...req.body }
  db.settings.set(req.user.id, updated)
  res.json(updated)
}

exports.updateProfile = (req, res, next) => {
  try {
    const { name, email } = req.body
    const users = getAll('users')
    if (email) {
      const clash = users.find(u => u.email === email && u.id !== req.user.id)
      if (clash) return res.status(409).json({ error: 'E-mail já cadastrado por outro usuário.' })
    }
    const patch = {}
    if (name)  patch.name  = name
    if (email) patch.email = email
    const updated = update('users', req.user.id, patch)
    const { password: _, ...safe } = updated
    res.json({ success: true, user: safe })
  } catch (err) { next(err) }
}

exports.changePassword = (req, res, next) => {
  try {
    const { current, next: newPw } = req.body
    if (!current || !newPw) return res.status(400).json({ error: 'Senha atual e nova senha são obrigatórias.' })
    if (newPw.length < 6)   return res.status(400).json({ error: 'A nova senha deve ter pelo menos 6 caracteres.' })
    const user = getById('users', req.user.id)
    if (!bcrypt.compareSync(current, user.password)) {
      return res.status(401).json({ error: 'Senha atual incorreta.' })
    }
    update('users', req.user.id, { password: bcrypt.hashSync(newPw, 10) })
    res.json({ success: true })
  } catch (err) { next(err) }
}
