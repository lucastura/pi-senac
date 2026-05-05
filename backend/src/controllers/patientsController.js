const { getAll, getById, insert, update, remove, nextId } = require('../cache/db')

exports.getAll = (req, res, next) => {
  try {
    let pts = getAll('patients')
    if (req.query.active !== undefined) {
      const active = req.query.active !== 'false'
      pts = pts.filter(p => p.active === active)
    }
    res.json(pts)
  } catch (err) { next(err) }
}

exports.search = (req, res, next) => {
  try {
    const q   = (req.query.q || '').toLowerCase().trim()
    const pts = getAll('patients').filter(p =>
      p.name.toLowerCase().includes(q)      ||
      p.condition.toLowerCase().includes(q) ||
      p.doctor.toLowerCase().includes(q)    ||
      (p.email && p.email.toLowerCase().includes(q))
    )
    res.json(pts)
  } catch (err) { next(err) }
}

exports.getById = (req, res, next) => {
  try {
    const p = getById('patients', req.params.id)
    if (!p) return res.status(404).json({ error: 'Paciente não encontrado.' })
    res.json(p)
  } catch (err) { next(err) }
}

exports.create = (req, res, next) => {
  try {
    const { name, dob, phone, email, doctor, condition, notes } = req.body
    if (!name) return res.status(400).json({ error: 'O nome do paciente é obrigatório.' })
    const p = {
      id:        nextId('patients'),
      name, dob: dob || '', phone: phone || '', email: email || '',
      doctor: doctor || '', condition: condition || '', notes: notes || '',
      lastVisit: new Date().toISOString().split('T')[0],
      active:    true,
      createdAt: new Date().toISOString(),
    }
    insert('patients', p)
    res.status(201).json(p)
  } catch (err) { next(err) }
}

exports.update = (req, res, next) => {
  try {
    if (!getById('patients', req.params.id)) return res.status(404).json({ error: 'Paciente não encontrado.' })
    const allowed = ['name','dob','phone','email','doctor','condition','notes','lastVisit','active']
    const patch = {}
    allowed.forEach(f => { if (req.body[f] !== undefined) patch[f] = req.body[f] })
    const updated = update('patients', req.params.id, patch)
    res.json(updated)
  } catch (err) { next(err) }
}

exports.toggleActive = (req, res, next) => {
  try {
    const p = getById('patients', req.params.id)
    if (!p) return res.status(404).json({ error: 'Paciente não encontrado.' })
    const updated = update('patients', req.params.id, { active: !p.active })
    res.json(updated)
  } catch (err) { next(err) }
}

exports.delete = (req, res, next) => {
  try {
    if (!getById('patients', req.params.id)) return res.status(404).json({ error: 'Paciente não encontrado.' })
    remove('patients', req.params.id)
    res.json({ success: true })
  } catch (err) { next(err) }
}
