/**
 * In-memory session database.
 * All Maps are populated from seeds at startup and lost when the process exits.
 * A future database contributor should replace this module with a real ORM layer
 * (Prisma, Mongoose, Knex, etc.) while keeping the same exported interface.
 */
const { v4: uuid } = require('uuid')
const seeds = require('./seeds')

// ── Runtime maps ────────────────────────────────────────────
const db = {
  users:      new Map(),
  inventory:  new Map(),
  patients:   new Map(),
  dispensing: new Map(),
  settings:   new Map(), // keyed by userId
  _nextId: {
    users:      0,
    inventory:  0,
    patients:   0,
    dispensing: 0,
  },
}

// ── Seed the maps ────────────────────────────────────────────
function seed() {
  seeds.users.forEach(u => db.users.set(u.id, { ...u }))
  seeds.inventory.forEach(i => db.inventory.set(i.id, { ...i }))
  seeds.patients.forEach(p => db.patients.set(p.id, { ...p }))
  seeds.dispensing.forEach(d => db.dispensing.set(d.id, { ...d }))

  db._nextId.users      = Math.max(...seeds.users.map(u => u.id)) + 1
  db._nextId.inventory  = Math.max(...seeds.inventory.map(i => i.id)) + 1
  db._nextId.patients   = Math.max(...seeds.patients.map(p => p.id)) + 1
  db._nextId.dispensing = Math.max(...seeds.dispensing.map(d => d.id)) + 1
}

// ── Generic helpers ───────────────────────────────────────────
const nextId = (collection) => db._nextId[collection]++

const getAll    = (col) => [...db[col].values()]
const getById   = (col, id) => db[col].get(Number(id)) ?? db[col].get(id)
const insert    = (col, doc) => { db[col].set(doc.id, doc); return doc }
const update    = (col, id, patch) => {
  const existing = getById(col, id)
  if (!existing) return null
  const updated = { ...existing, ...patch, updatedAt: new Date().toISOString() }
  db[col].set(Number(id) || id, updated)
  return updated
}
const remove    = (col, id) => db[col].delete(Number(id) || id)
const exists    = (col, id) => db[col].has(Number(id) || id)

seed()

module.exports = { db, getAll, getById, insert, update, remove, exists, nextId, uuid }
