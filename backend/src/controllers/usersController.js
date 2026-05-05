const bcrypt = require('bcryptjs')
const { getAll, getById, insert, update, remove, nextId } = require('../cache/db')

const safe = ({ password: _, ...u }) => u

exports.getAll = (_req, res, next) => {
  try {
    res.json(getAll('users').map(safe))
  } catch (err) { next(err) }
}

exports.create = (req, res, next) => {
  try {
    const { name, email, role } = req.body
    if (!name)  return res.status(400).json({ error: 'O nome é obrigatório.' })
    if (!email) return res.status(400).json({ error: 'O e-mail é obrigatório.' })
    if (!role)  return res.status(400).json({ error: 'O perfil é obrigatório.' })
    const exists = getAll('users').find(u => u.email === email)
    if (exists) return res.status(409).json({ error: 'Já existe um usuário com este e-mail.' })
    const user = {
      id:       nextId('users'),
      name, email, role,
      password: bcrypt.hashSync('123456', 10),
      active:   true,
      joined:   new Date().toISOString().split('T')[0],
    }
    insert('users', user)
    res.status(201).json(safe(user))
  } catch (err) { next(err) }
}

exports.toggleActive = (req, res, next) => {
  try {
    const u = getById('users', req.params.id)
    if (!u) return res.status(404).json({ error: 'Usuário não encontrado.' })
    if (u.id === req.user.id) return res.status(400).json({ error: 'Não é possível desativar sua própria conta.' })
    const updated = update('users', req.params.id, { active: !u.active })
    res.json(safe(updated))
  } catch (err) { next(err) }
}

exports.delete = (req, res, next) => {
  try {
    const u = getById('users', req.params.id)
    if (!u) return res.status(404).json({ error: 'Usuário não encontrado.' })
    if (u.id === req.user.id) return res.status(400).json({ error: 'Não é possível excluir sua própria conta.' })
    remove('users', req.params.id)
    res.json({ success: true })
  } catch (err) { next(err) }
}
