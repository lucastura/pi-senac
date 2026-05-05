require('dotenv').config()
const app  = require('./src/app')
const PORT = process.env.PORT || 3001

app.listen(PORT, () => {
  console.log(`\n  Ges-Far API running on http://localhost:${PORT}`)
  console.log(`  Environment : ${process.env.NODE_ENV || 'development'}`)
  console.log(`  Cache DB    : in-memory (resets on restart)`)
  console.log(`  ─────────────────────────────────────────\n`)
})
