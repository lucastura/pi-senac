module.exports = (...allowedRoles) => {
  return (req, res, next) => {
    // Verifica se o usuário passou pelo auth.js e se tem um cargo
    if (!req.user || !req.user.role) {
      return res.status(403).json({ error: 'Acesso negado. Cargo não identificado.' })
    }

    // Normaliza tudo para minúsculo para evitar bugs bobos de digitação (admin vs Admin)
    const userRole = req.user.role.toLowerCase()
    const rolesLowerCase = allowedRoles.map(r => r.toLowerCase())

    if (!rolesLowerCase.includes(userRole)) {
      return res.status(403).json({ error: 'Acesso negado. Permissão insuficiente.' })
    }

    next()
  }
}