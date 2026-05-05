const jwt     = require('jsonwebtoken')
const bcrypt  = require('bcryptjs')
const { getAll } = require('../cache/db')

const sign = (user) =>
  jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  )

exports.login = (req, res, next) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ error: 'E-mail e senha são obrigatórios.' })

    const users = getAll('users')
    const user  = users.find(u => u.email === email)
    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: 'E-mail ou senha inválidos.' })
    }
    if (!user.active) {
      return res.status(403).json({ error: 'Conta desativada. Entre em contato com o administrador.' })
    }

    const token = sign(user)
    const { password: _, ...safeUser } = user
    res.json({ token, user: safeUser })
  } catch (err) { next(err) }
}

exports.me = (req, res) => {
  const users = getAll('users')
  const user  = users.find(u => u.id === req.user.id)
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado.' })
  const { password: _, ...safeUser } = user
  res.json(safeUser)
}
