const db = require('../config/db')

exports.search = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim()
    if (!q) return res.json({ products: [], patients: [] })

    const searchTerm = `%${q}%`

    // Busca rápida usando parâmetros LIKE
    const [products] = await db.query(
      `SELECT * FROM inventory 
       WHERE name LIKE ? OR category LIKE ? OR laboratory LIKE ? LIMIT 5`,
      [searchTerm, searchTerm, searchTerm]
    )

    const [patients] = await db.query(
      `SELECT * FROM patients 
       WHERE name LIKE ? OR condition_name LIKE ? LIMIT 5`,
      [searchTerm, searchTerm]
    )

    res.json({ products, patients })
  } catch (err) { next(err) }
}