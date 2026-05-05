const express       = require('express')
const cors          = require('cors')
const errorHandler  = require('./middleware/errorHandler')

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

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok', ts: new Date().toISOString() }))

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
