const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const db = require('../config/db')

const sign = (user) =>
  jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  )

// Função utilitária para converter o retorno do MySQL no formato que o React espera
const formatUserForFrontend = (user) => {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    active: user.active === 1, // Converte 1 para true
    // Formata a data (se existir) para YYYY-MM-DD
    joined: user.joined_date ? new Date(user.joined_date).toISOString().split('T')[0] : ''
  }
}

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ error: 'E-mail e senha são obrigatórios.' })

    const [rows] = await db.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email])
    const user = rows[0]

    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'E-mail ou senha inválidos.' })
    }
    if (!user.active) {
      return res.status(403).json({ error: 'Conta desativada. Entre em contato com o administrador.' })
    }

    // Formata o usuário limpo e seguro para o React
    const safeUser = formatUserForFrontend(user)
    const token = sign(safeUser)
    
    res.json({ token, user: safeUser })
  } catch (err) { next(err) }
}

exports.me = async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE id = ? LIMIT 1', [req.user.id])
    const user = rows[0]
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado.' })
    
    const safeUser = formatUserForFrontend(user)
    res.json(safeUser)
  } catch (err) { next(err) }
}