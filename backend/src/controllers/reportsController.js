const { getAll } = require('../cache/db')

exports.getDates = (_req, res, next) => {
  try {
    const dates = [...new Set(getAll('dispensing').map(d => d.date))].sort().reverse()
    res.json(dates)
  } catch (err) { next(err) }
}

exports.getDaily = (req, res, next) => {
  try {
    const target   = req.query.date || new Date().toISOString().split('T')[0]
    const dayItems = getAll('dispensing').filter(d => d.date === target)

    const totalDispensings = dayItems.length
    const totalUnits       = dayItems.reduce((s, d) => s + d.quantity, 0)
    const uniquePatients   = new Set(dayItems.map(d => d.patientId)).size

    const staffMap = {}
    dayItems.forEach(d => {
      if (!staffMap[d.dispensedBy]) {
        staffMap[d.dispensedBy] = { name: d.dispensedBy, id: d.dispensedById, records: [] }
      }
      staffMap[d.dispensedBy].records.push(d)
    })

    const byStaff = Object.values(staffMap).sort((a, b) => a.name.localeCompare(b.name))

    res.json({ date: target, totalDispensings, totalUnits, uniquePatients, byStaff, all: dayItems })
  } catch (err) { next(err) }
}
