import { users, inventory as seedInventory, patients, dispensing as initialDispensing } from './db'

// ── Simulated network delay ───────────────────────────────
const delay = (ms = 300) => new Promise(res => setTimeout(res, ms))

// ── Mutable runtime state (resets on page refresh) ───────
let runtimeDispensing = [...initialDispensing]
let runtimeInventory  = seedInventory.map(i => ({ ...i }))  // deep-copy so stock changes persist in session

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

  getNames: async () => {
    await delay()
    return [...new Set(runtimeInventory.map(i => i.name))].sort()
  },

  getCategories: async () => {
    await delay()
    return [...new Set(runtimeInventory.map(i => i.category))].sort()
  },

  getDosages: async () => {
    await delay()
    return [...new Set(runtimeInventory.map(i => i.dosage))].sort((a, b) => a - b)
  },

  filter: async ({ name = '', category = '', dosage = '' } = {}) => {
    await delay()
    return runtimeInventory.filter(item => {
      const matchName     = name     ? item.name === name             : true
      const matchCategory = category ? item.category === category     : true
      const matchDosage   = dosage   ? item.dosage === Number(dosage) : true
      return matchName && matchCategory && matchDosage
    }).map(i => ({ ...i }))
  },

  // Decrement stock after dispensing — called from DispensePage
  dispense: async (id, qty) => {
    await delay(200)
    const item = runtimeInventory.find(i => i.id === id)
    if (!item) throw new Error('Produto não encontrado no estoque.')
    if (item.stock < qty) throw new Error(`Estoque insuficiente. Disponível: ${item.stock}`)
    runtimeInventory = runtimeInventory.map(i =>
      i.id === id ? { ...i, stock: i.stock - qty } : i
    )
    return { ...runtimeInventory.find(i => i.id === id) }
  },
}

// ─── USERS ────────────────────────────────────────────────
let runtimeUsers = [...users]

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
let runtimePreferences = {
  notifications: {
    lowStockAlerts:  true,
    userLoginAlerts: false,
    emailDigest:     false,
  }
}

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
let runtimePatients = [...patients]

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

  // Add a single dispensing record (called once per medicine line)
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

  // Submit a full dispensing session: array of { medicine, qty, note } for one patient
  submitSession: async ({ patient, items, dispensedBy, dispensedById }) => {
    await delay(600)
    const date = new Date().toISOString().split('T')[0]
    const time = new Date().toTimeString().slice(0, 5)
    const records = []

    for (const item of items) {
      // Decrement stock
      const inv = runtimeInventory.find(i => i.id === item.medicine.id)
      if (!inv) throw new Error(`Produto ${item.medicine.name} não encontrado.`)
      if (inv.stock < item.qty) throw new Error(`Estoque insuficiente para ${item.medicine.name} ${item.medicine.dosage}${item.medicine.unit}. Disponível: ${inv.stock}`)
      runtimeInventory = runtimeInventory.map(i =>
        i.id === item.medicine.id ? { ...i, stock: i.stock - item.qty } : i
      )

      // Save dispensing record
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
        quantity:        item.qty,
        dispensedBy,
        dispensedById,
        note:            item.note.trim(),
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
      i.name.toLowerCase().includes(q)     ||
      i.category.toLowerCase().includes(q) ||
      i.supplier.toLowerCase().includes(q)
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
        title:    `${i.name} ${i.dosage}${i.unit}`,
        message:  `Estoque: ${i.stock} / Mínimo: ${i.minStock}`,
        severity: i.stock === 0 ? 'danger' : 'warning',
        read:     false,
      }))
  }
}
