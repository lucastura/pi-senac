require('dotenv').config()
const app = require('./src/app')
const db  = require('./src/config/db') // Importa a nova conexão com o banco
const PORT = process.env.PORT || 3001

// Função auto-executável para testar o banco antes de subir o servidor
;(async () => {
  try {
    // Testa a conexão com o MySQL
    const connection = await db.getConnection()
    console.log(`\n ✅ MySQL Conectado com sucesso (ges_far)!`)
    connection.release() // Libera a conexão de volta pro pool

    // Só sobe o servidor se o banco estiver OK
    app.listen(PORT, () => {
      console.log(` 🚀 Ges-Far API running on http://localhost:${PORT}`)
      console.log(` 🌍 Environment : ${process.env.NODE_ENV || 'development'}`)
      console.log(` 💾 Database    : MySQL`)
      console.log(` ─────────────────────────────────────────\n`)
    })
  } catch (error) {
    console.error(`\n ❌ Erro fatal: Não foi possível conectar ao MySQL. Verifique se o serviço está rodando e as credenciais.`)
    console.error(error.message)
    process.exit(1) // Derruba a aplicação se o banco estiver inacessível
  }
})()