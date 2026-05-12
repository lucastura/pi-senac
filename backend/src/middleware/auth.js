const jwt = require('jsonwebtoken')
const db = require('../config/db')

module.exports = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token não fornecido ou formato inválido.' })
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Busca o usuário no banco para checar se ele ainda existe e está ativo
    const [rows] = await db.query('SELECT id, role, active FROM users WHERE id = ?', [decoded.id])
    const user = rows[0]

    if (!user) return res.status(401).json({ error: 'Usuário não encontrado no banco de dados.' })
    if (!user.active) return res.status(403).json({ error: 'Conta desativada pelo administrador.' })

    // O PULO DO GATO: Mescla os dados do token com o cargo atualizado vindo do banco!
    req.user = { ...decoded, role: user.role }
    
    next()
  } catch (err) {
    return res.status(401).json({ error: 'Sessão expirada ou token inválido.' })
  }
}