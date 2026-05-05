const { getAll } = require('../cache/db')

exports.search = (req, res, next) => {
  try {
    const q = (req.query.q || '').toLowerCase().trim()
    if (!q) return res.json({ products: [], patients: [] })

    const products = getAll('inventory').filter(i =>
      i.name.toLowerCase().includes(q)        ||
      (i.activeName   && i.activeName.toLowerCase().includes(q))  ||
      (i.category     && i.category.toLowerCase().includes(q))    ||
      (i.laboratory   && i.laboratory.toLowerCase().includes(q))  ||
      (i.indication   && i.indication.toLowerCase().includes(q))
    ).slice(0, 5)

    const patients = getAll('patients').filter(p =>
      p.name.toLowerCase().includes(q)          ||
      p.condition.toLowerCase().includes(q)     ||
      p.doctor.toLowerCase().includes(q)
    ).slice(0, 5)

    res.json({ products, patients })
  } catch (err) { next(err) }
}
