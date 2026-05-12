module.exports = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ error: 'Acesso negado. Cargo não identificado.' })
    }

    // O .flat() resolve o bug desempacotando os arrays (ex: se a rota passar ['admin', 'doctor'])
    const rolesLowerCase = allowedRoles.flat().map(r => String(r).toLowerCase())
    const userRole = String(req.user.role).toLowerCase()

    if (!rolesLowerCase.includes(userRole)) {
      return res.status(403).json({ error: 'Acesso negado. Permissão insuficiente.' })
    }

    next()
  }
}