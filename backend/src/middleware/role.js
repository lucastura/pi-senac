/**
 * Role guard factory.
 * Usage: router.delete('/:id', requireAuth, requireRole('admin'), handler)
 */
module.exports = function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Acesso negado. Permissão insuficiente.' })
    }
    next()
  }
}
