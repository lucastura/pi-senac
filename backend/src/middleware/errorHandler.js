module.exports = function errorHandler(err, req, res, _next) {
  const status  = err.status || err.statusCode || 500
  const message = err.message || 'Erro interno do servidor.'
  if (process.env.NODE_ENV !== 'production') console.error(`[${status}] ${req.method} ${req.path} →`, err.message)
  res.status(status).json({ error: message })
}
