const jwt = require('jsonwebtoken')
const db = require('../config/db')

module.exports = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    console.log('\n🕵️ [Auth] Rota solicitada:', req.originalUrl)
    console.log('🕵️ [Auth] Header recebido:', authHeader ? 'Sim (tem header)' : 'NÃO')

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('❌ [Auth] Falha: Token não fornecido ou formato errado.')
      return res.status(401).json({ error: 'Token não fornecido ou formato inválido.' })
    }

    const token = authHeader.split(' ')[1]

    // Tenta decodificar o token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    console.log('🕵️ [Auth] Token decodificado, ID do usuário:', decoded.id)

    // Vai no MySQL buscar o usuário
    const [rows] = await db.query('SELECT id, role, active FROM users WHERE id = ?', [decoded.id])
    const user = rows[0]

    if (!user) {
      console.log('❌ [Auth] Falha: Usuário não existe no MySQL.')
      return res.status(401).json({ error: 'Usuário não encontrado no banco de dados.' })
    }
    if (!user.active) {
      console.log('❌ [Auth] Falha: Usuário inativo.')
      return res.status(403).json({ error: 'Conta desativada pelo administrador.' })
    }

    console.log('✅ [Auth] Sucesso! Acesso liberado.')
    req.user = decoded
    next()
  } catch (err) {
    console.log('❌ [Auth] Erro no Catch (JWT inválido ou expirado):', err.message)
    return res.status(401).json({ error: 'Sessão expirada ou token inválido.' })
  }
}