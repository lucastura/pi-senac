import { users, inventory as seedInventory, patients, dispensing as initialDispensing } from './db'

// ── Simulated network delay ───────────────────────────────
const delay = (ms = 300) => new Promise(res => setTimeout(res, ms))

// ── Mutable runtime state (resets on page refresh) ───────
let runtimeDispensing = [...initialDispensing]
let runtimeInventory  = seedInventory.map(i => ({ ...i }))
let runtimePatients   = [...patients]
let runtimeUsers      = [...users]

let runtimePreferences = {
  notifications: { lowStockAlerts: true, userLoginAlerts: false, emailDigest: false },
}

// ─── AUTH ─────────────────────────────────────────────────
export const authApi = {
  login: async (email, password) => {
    await delay(600)
    const user = users.find(u => u.email === email && u.password === password)
    if (!user) throw new Error('E-mail ou senha inválidos.')
    const { password: _, ...safeUser } = user
    return safeUser
  },
}

// ─── INVENTORY ────────────────────────────────────────────
export const inventoryApi = {
  getAll: async () => {
    await delay()
    return runtimeInventory.map(i => ({ ...i }))
  },

  getById: async (id) => {
    await delay()
    const item = runtimeInventory.find(i => i.id === id)
    return item ? { ...item } : undefined
  },

  getLowStock: async () => {
    await delay()
    return runtimeInventory.filter(i => i.stock <= i.minStock).map(i => ({ ...i }))
  },

  getFilters: async () => {
    await delay()
    return {
      names:        [...new Set(runtimeInventory.map(i => i.name))].sort(),
      categories:   [...new Set(runtimeInventory.map(i => i.category))].sort(),
      dosages:      [...new Set(runtimeInventory.map(i => i.dosage).filter(Boolean))].sort((a, b) => a - b),
      laboratories: [...new Set(runtimeInventory.map(i => i.laboratory).filter(Boolean))].sort(),
      forms:        [...new Set(runtimeInventory.map(i => i.therapeuticForm).filter(Boolean))].sort(),
    }
  },

  getCategories: async () => {
    await delay()
    return [...new Set(runtimeInventory.map(i => i.category))].sort()
  },

  getDosages: async () => {
    await delay()
    return [...new Set(runtimeInventory.map(i => i.dosage).filter(Boolean))].sort((a, b) => a - b)
  },

  filter: async ({ name = '', category = '', dosage = '', lab = '' } = {}) => {
    await delay()
    return runtimeInventory.filter(item => {
      const q = name.toLowerCase()
      const matchName     = name     ? (item.name.toLowerCase().includes(q) || (item.activeName && item.activeName.toLowerCase().includes(q))) : true
      const matchCategory = category ? item.category === category           : true
      const matchDosage   = dosage   ? item.dosage === Number(dosage)       : true
      const matchLab      = lab      ? (item.laboratory && item.laboratory.toLowerCase().includes(lab.toLowerCase())) : true
      return matchName && matchCategory && matchDosage && matchLab
    }).map(i => ({ ...i }))
  },

  create: async (data) => {
    await delay(500)
    if (!data.name) throw new Error('O nome do medicamento é obrigatório.')
    const item = {
      id:             runtimeInventory.length + 1,
      name:           data.name,
      activeName:     data.activeName      || null,
      indication:     data.indication      || null,
      dosage:         data.dosage != null   ? Number(data.dosage) : null,
      unit:           data.unit            || null,
      therapeuticForm: data.therapeuticForm || null,
      unitsPerBox:    data.unitsPerBox != null ? Number(data.unitsPerBox) : null,
      batchNumber:    data.batchNumber     || null,
      expiry:         data.expiry          || null,
      stock:          Number(data.stock)   || 0,
      stockBoxes:     data.stockBoxes != null ? Number(data.stockBoxes) : null,
      minStock:       Number(data.minStock) || 10,
      laboratory:     data.laboratory      || null,
      category:       data.category        || 'Outros',
    }
    runtimeInventory = [...runtimeInventory, item]
    return { ...item }
  },

  update: async (id, data) => {
    await delay(400)
    const exists = runtimeInventory.find(i => i.id === id)
    if (!exists) throw new Error('Produto não encontrado.')
    const updated = { ...exists, ...data }
    runtimeInventory = runtimeInventory.map(i => i.id === id ? updated : i)
    return { ...updated }
  },

  delete: async (id) => {
    await delay(300)
    runtimeInventory = runtimeInventory.filter(i => i.id !== id)
    return { success: true }
  },

  dispense: async (id, qty) => {
    await delay(200)
    const item = runtimeInventory.find(i => i.id === id)
    if (!item) throw new Error('Produto não encontrado no estoque.')
    if (item.stock < qty) throw new Error(`Estoque insuficiente. Disponível: ${item.stock}`)
    const newStock = item.stock - qty
    const newBoxes = item.unitsPerBox
      ? Math.floor(newStock / item.unitsPerBox)
      : (item.stockBoxes != null ? Math.max(0, item.stockBoxes - 1) : null)
    runtimeInventory = runtimeInventory.map(i =>
      i.id === id ? { ...i, stock: newStock, stockBoxes: newBoxes } : i
    )
    return { ...runtimeInventory.find(i => i.id === id) }
  },
}

// ─── USERS ────────────────────────────────────────────────
export const usersApi = {
  getAll: async () => {
    await delay()
    return runtimeUsers.map(({ password: _, ...u }) => u)
  },

  addUser: async (userData) => {
    await delay(500)
    const exists = runtimeUsers.find(u => u.email === userData.email)
    if (exists) throw new Error('Já existe um usuário com este e-mail.')
    const newUser = {
      id:       runtimeUsers.length + 1,
      active:   true,
      joined:   new Date().toISOString().split('T')[0],
      password: '123456',
      ...userData,
    }
    runtimeUsers = [...runtimeUsers, newUser]
    const { password: _, ...safeUser } = newUser
    return safeUser
  },

  toggleActive: async (id) => {
    await delay(300)
    runtimeUsers = runtimeUsers.map(u =>
      u.id === id ? { ...u, active: !u.active } : u
    )
    const updated = runtimeUsers.find(u => u.id === id)
    const { password: _, ...safeUser } = updated
    return safeUser
  },

  deleteUser: async (id) => {
    await delay(300)
    runtimeUsers = runtimeUsers.filter(u => u.id !== id)
    return { success: true }
  },
}

// ─── SETTINGS ─────────────────────────────────────────────
export const settingsApi = {
  getPreferences: async () => {
    await delay()
    return { ...runtimePreferences }
  },

  updatePreferences: async (prefs) => {
    await delay(400)
    runtimePreferences = { ...runtimePreferences, ...prefs }
    return { ...runtimePreferences }
  },

  updateProfile: async (profileData) => {
    await delay(500)
    return { success: true, ...profileData }
  },

  changePassword: async (current, next) => {
    await delay(600)
    if (current !== '123456') throw new Error('Senha atual incorreta.')
    if (next.length < 6)      throw new Error('A nova senha deve ter pelo menos 6 caracteres.')
    return { success: true }
  },
}

// ─── PATIENTS ─────────────────────────────────────────────
export const patientsApi = {
  getAll: async () => {
    await delay()
    return [...runtimePatients]
  },

  getById: async (id) => {
    await delay()
    return runtimePatients.find(p => p.id === id)
  },

  add: async (data) => {
    await delay(500)
    const newPatient = {
      id:        runtimePatients.length + 1,
      lastVisit: new Date().toISOString().split('T')[0],
      active:    true,
      notes:     '',
      ...data,
    }
    runtimePatients = [...runtimePatients, newPatient]
    return newPatient
  },

  update: async (id, data) => {
    await delay(400)
    runtimePatients = runtimePatients.map(p => p.id === id ? { ...p, ...data } : p)
    return runtimePatients.find(p => p.id === id)
  },

  toggleActive: async (id) => {
    await delay(300)
    runtimePatients = runtimePatients.map(p => p.id === id ? { ...p, active: !p.active } : p)
    return runtimePatients.find(p => p.id === id)
  },

  delete: async (id) => {
    await delay(300)
    runtimePatients = runtimePatients.filter(p => p.id !== id)
    return { success: true }
  },

  search: async (query) => {
    await delay()
    const q = query.toLowerCase()
    return runtimePatients.filter(p =>
      p.name.toLowerCase().includes(q)      ||
      p.condition.toLowerCase().includes(q) ||
      p.doctor.toLowerCase().includes(q)    ||
      (p.email && p.email.toLowerCase().includes(q))
    )
  },
}

// ─── DISPENSING ───────────────────────────────────────────
export const dispensingApi = {
  getAll: async () => {
    await delay()
    return [...runtimeDispensing]
  },

  add: async (data) => {
    await delay(150)
    const newRecord = {
      id:   runtimeDispensing.length + 1,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().slice(0, 5),
      ...data,
    }
    runtimeDispensing = [...runtimeDispensing, newRecord]
    return newRecord
  },

  submitSession: async ({ patient, items, dispensedBy, dispensedById }) => {
    await delay(600)
    const date = new Date().toISOString().split('T')[0]
    const time = new Date().toTimeString().slice(0, 5)
    const records = []

    for (const item of items) {
      const inv = runtimeInventory.find(i => i.id === item.medicine.id)
      if (!inv) throw new Error(`Produto ${item.medicine.name} não encontrado.`)
      if (inv.stock < item.qty) throw new Error(`Estoque insuficiente para ${item.medicine.name}. Disponível: ${inv.stock}`)

      const newStock = inv.stock - item.qty
      const newBoxes = inv.unitsPerBox
        ? Math.floor(newStock / inv.unitsPerBox)
        : (inv.stockBoxes != null ? Math.max(0, inv.stockBoxes - 1) : null)
      runtimeInventory = runtimeInventory.map(i =>
        i.id === item.medicine.id ? { ...i, stock: newStock, stockBoxes: newBoxes } : i
      )

      const record = {
        id:              runtimeDispensing.length + records.length + 1,
        date,
        time,
        patientId:       patient.id,
        patientName:     patient.name,
        medicineId:      item.medicine.id,
        medicineName:    item.medicine.name,
        medicineDosage:  item.medicine.dosage,
        medicineUnit:    item.medicine.unit,
        therapeuticForm: item.medicine.therapeuticForm || null,
        batchNumber:     item.medicine.batchNumber     || null,
        quantity:        item.qty,
        dispensedBy,
        dispensedById,
        note:            (item.note || '').trim(),
      }
      records.push(record)
    }

    runtimeDispensing = [...runtimeDispensing, ...records]
    return records
  },

  getByDate: async (date) => {
    await delay(300)
    return runtimeDispensing.filter(d => d.date === date)
  },

  getAvailableDates: async () => {
    await delay(100)
    return [...new Set(runtimeDispensing.map(d => d.date))].sort().reverse()
  },
}

// ─── DAILY REPORT ─────────────────────────────────────────
export const dailyReportApi = {
  getReport: async (date) => {
    await delay(400)
    const target   = date || new Date().toISOString().split('T')[0]
    const dayItems = runtimeDispensing.filter(d => d.date === target)

    const totalDispensings = dayItems.length
    const totalUnits       = dayItems.reduce((s, d) => s + d.quantity, 0)
    const uniquePatients   = [...new Set(dayItems.map(d => d.patientId))].length

    const staffMap = {}
    dayItems.forEach(d => {
      if (!staffMap[d.dispensedBy]) {
        staffMap[d.dispensedBy] = { name: d.dispensedBy, id: d.dispensedById, records: [] }
      }
      staffMap[d.dispensedBy].records.push(d)
    })

    const byStaff = Object.values(staffMap).sort((a, b) => a.name.localeCompare(b.name))
    return { date: target, totalDispensings, totalUnits, uniquePatients, byStaff, all: dayItems }
  },

  getAvailableDates: async () => {
    await delay(100)
    return [...new Set(runtimeDispensing.map(d => d.date))].sort().reverse()
  },
}

// ─── GLOBAL SEARCH ────────────────────────────────────────
export const searchApi = {
  search: async (query) => {
    await delay(300)
    const q = query.toLowerCase().trim()
    if (!q) return { products: [], patients: [] }

    const products = runtimeInventory.filter(i =>
      i.name.toLowerCase().includes(q)         ||
      (i.activeName  && i.activeName.toLowerCase().includes(q))  ||
      (i.category    && i.category.toLowerCase().includes(q))    ||
      (i.laboratory  && i.laboratory.toLowerCase().includes(q))  ||
      (i.indication  && i.indication.toLowerCase().includes(q))
    ).slice(0, 5)

    const matchedPatients = runtimePatients.filter(p =>
      p.name.toLowerCase().includes(q)      ||
      p.condition.toLowerCase().includes(q) ||
      p.doctor.toLowerCase().includes(q)
    ).slice(0, 5)

    return { products, patients: matchedPatients }
  }
}

// ─── LOW STOCK NOTIFICATIONS ──────────────────────────────
export const notificationsApi = {
  getLowStock: async () => {
    await delay(200)
    return runtimeInventory
      .filter(i => i.stock <= i.minStock)
      .map(i => ({
        id:       i.id,
        type:     'lowstock',
        title:    `${i.name}${i.dosage ? ` ${i.dosage}${i.unit || ''}` : ''}`,
        message:  `Estoque: ${i.stock} / Mínimo: ${i.minStock}`,
        severity: i.stock === 0 ? 'danger' : 'warning',
        read:     false,
      }))
  }
}
