const express      = require('express')
const cors         = require('cors')
const errorHandler = require('./middleware/errorHandler')
const db           = require('./config/db') // Importado para o Health Check

const authRoutes       = require('./routes/auth')
const inventoryRoutes  = require('./routes/inventory')
const patientsRoutes   = require('./routes/patients')
const dispensingRoutes = require('./routes/dispensing')
const usersRoutes      = require('./routes/users')
const settingsRoutes   = require('./routes/settings')
const reportsRoutes    = require('./routes/reports')
const searchRoutes     = require('./routes/search')

const app = express()

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:4173'] }))
app.use(express.json())

// Health check aprimorado: agora testa o status da aplicação E do banco de dados
app.get('/api/health', async (_, res) => {
  try {
    await db.query('SELECT 1') // Query ultra-leve para testar o DB
    res.json({ status: 'ok', database: 'connected', ts: new Date().toISOString() })
  } catch (error) {
    res.status(503).json({ status: 'error', database: 'disconnected', ts: new Date().toISOString() })
  }
})

// Routes
app.use('/api/auth',       authRoutes)
app.use('/api/inventory',  inventoryRoutes)
app.use('/api/patients',   patientsRoutes)
app.use('/api/dispensing', dispensingRoutes)
app.use('/api/users',      usersRoutes)
app.use('/api/settings',   settingsRoutes)
app.use('/api/reports',    reportsRoutes)
app.use('/api/search',     searchRoutes)

app.use(errorHandler)

module.exports = app