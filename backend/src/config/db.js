const mysql = require('mysql2/promise');

// Cria o pool de conexões (configure com as credenciais do seu MySQL local)
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'sua_senha_aqui',
  database: process.env.DB_NAME || 'ges_far',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;