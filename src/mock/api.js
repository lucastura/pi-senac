import { users, inventory, sales as initialSales } from './db'

// ── Simulated network delay ───────────────────────────────
const delay = (ms = 300) => new Promise(res => setTimeout(res, ms))

// ── Mutable runtime sales (resets on page refresh) ───────
// We copy the initial sales from db.js into a local variable.
// Any new sales added during the session are pushed here.
// This never modifies db.js directly.
let runtimeSales = [...initialSales]

// ─── AUTH ─────────────────────────────────────────────────
export const authApi = {
  login: async (email, password) => {
    await delay(600)
    const user = users.find(u => u.email === email && u.password === password)
    if (!user) throw new Error('Invalid email or password.')
    const { password: _, ...safeUser } = user
    return safeUser
  },
}

// ─── INVENTORY ────────────────────────────────────────────
export const inventoryApi = {
  getAll: async () => {
    await delay()
    return [...inventory]
  },

  getById: async (id) => {
    await delay()
    return inventory.find(i => i.id === id)
  },

  getLowStock: async () => {
    await delay()
    return inventory.filter(i => i.stock <= i.minStock)
  },

  getNames: async () => {
    await delay()
    return [...new Set(inventory.map(i => i.name))].sort()
  },

  getCategories: async () => {
    await delay()
    return [...new Set(inventory.map(i => i.category))].sort()
  },

  getDosages: async () => {
    await delay()
    return [...new Set(inventory.map(i => i.dosage))].sort((a, b) => a - b)
  },

  filter: async ({ name = '', category = '', dosage = '' } = {}) => {
    await delay()
    return inventory.filter(item => {
      const matchName     = name     ? item.name === name             : true
      const matchCategory = category ? item.category === category     : true
      const matchDosage   = dosage   ? item.dosage === Number(dosage) : true
      return matchName && matchCategory && matchDosage
    })
  },
}

// ─── SALES ────────────────────────────────────────────────
export const salesApi = {
  getAll: async () => {
    await delay()
    return [...runtimeSales]
  },

  getRecent: async (n = 5) => {
    await delay()
    return [...runtimeSales].slice(-n).reverse()
  },

  getTotal: async () => {
    await delay()
    return runtimeSales.reduce((sum, s) => sum + s.total, 0)
  },

  addSale: async (cartItems, method, cashier) => {
    await delay(500)
    const newSales = cartItems.map((item, idx) => ({
      id:          runtimeSales.length + idx + 1,
      productId:   item.id,
      productName: item.name,
      dosage:      item.dosage,
      unit:        item.unit,
      qty:         item.qty,
      total:       parseFloat((item.price * item.qty).toFixed(2)),
      date:        new Date().toISOString().split('T')[0],
      cashier,
      method,
    }))
    runtimeSales = [...runtimeSales, ...newSales]
    return newSales
  },
}

// ─── USERS ────────────────────────────────────────────────
// Mutable runtime users list (resets on refresh)
let runtimeUsers = [...users]

export const usersApi = {
  getAll: async () => {
    await delay()
    return runtimeUsers.map(({ password: _, ...u }) => u)
  },

  addUser: async (userData) => {
    await delay(500)
    const exists = runtimeUsers.find(u => u.email === userData.email)
    if (exists) throw new Error('A user with this email already exists.')
    const newUser = {
      id:       runtimeUsers.length + 1,
      active:   true,
      joined:   new Date().toISOString().split('T')[0],
      password: '123456',   // default password for demo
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

// ─── DASHBOARD STATS ──────────────────────────────────────
export const dashboardApi = {
  getStats: async () => {
    await delay(500)
    const totalRevenue  = runtimeSales.reduce((s, t) => s + t.total, 0)
    const totalSales    = runtimeSales.length
    const lowStock      = inventory.filter(i => i.stock <= i.minStock).length
    const totalProducts = inventory.length
    const activeUsers   = users.filter(u => u.active).length
    return { totalRevenue, totalSales, lowStock, totalProducts, activeUsers }
  },
}

// ─── REPORTS ──────────────────────────────────────────────
export const reportsApi = {

  // Revenue grouped by date
  getRevenueByDate: async () => {
    await delay()
    const map = {}
    runtimeSales.forEach(s => {
      map[s.date] = (map[s.date] || 0) + s.total
    })
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, revenue]) => ({ date, revenue: parseFloat(revenue.toFixed(2)) }))
  },

  // Revenue grouped by payment method
  getRevenueByMethod: async () => {
    await delay()
    const map = {}
    runtimeSales.forEach(s => {
      if (!map[s.method]) map[s.method] = { method: s.method, revenue: 0, count: 0 }
      map[s.method].revenue += s.total
      map[s.method].count   += 1
    })
    return Object.values(map).map(m => ({
      ...m,
      revenue: parseFloat(m.revenue.toFixed(2)),
    }))
  },

  // Top selling products by quantity sold
  getTopProducts: async (n = 5) => {
    await delay()
    const map = {}
    runtimeSales.forEach(s => {
      const key = `${s.productName} ${s.dosage}${s.unit}`
      if (!map[key]) map[key] = { name: key, qty: 0, revenue: 0 }
      map[key].qty     += s.qty
      map[key].revenue += s.total
    })
    return Object.values(map)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, n)
      .map(p => ({ ...p, revenue: parseFloat(p.revenue.toFixed(2)) }))
  },

  // Revenue grouped by product category
  getRevenueByCategory: async () => {
    await delay()
    const map = {}
    runtimeSales.forEach(s => {
      // Match category from inventory
      const product = inventory.find(i => i.id === s.productId)
      const cat = product?.category || 'Other'
      if (!map[cat]) map[cat] = { category: cat, revenue: 0, qty: 0 }
      map[cat].revenue += s.total
      map[cat].qty     += s.qty
    })
    return Object.values(map)
      .sort((a, b) => b.revenue - a.revenue)
      .map(c => ({ ...c, revenue: parseFloat(c.revenue.toFixed(2)) }))
  },

  // Summary KPIs
  getSummary: async () => {
    await delay(400)
    const totalRevenue  = runtimeSales.reduce((s, t) => s + t.total, 0)
    const totalSales    = runtimeSales.length
    const totalUnits    = runtimeSales.reduce((s, t) => s + t.qty, 0)
    const avgOrderValue = totalSales ? totalRevenue / totalSales : 0
    const topMethod     = (() => {
      const map = {}
      runtimeSales.forEach(s => { map[s.method] = (map[s.method] || 0) + 1 })
      return Object.entries(map).sort((a, b) => b[1] - a[1])[0]?.[0] || '—'
    })()
    return {
      totalRevenue:  parseFloat(totalRevenue.toFixed(2)),
      totalSales,
      totalUnits,
      avgOrderValue: parseFloat(avgOrderValue.toFixed(2)),
      topMethod,
    }
  },
}

// ─── SETTINGS ─────────────────────────────────────────────
// Runtime user preferences (resets on refresh)
let runtimePreferences = {
  notifications: {
    lowStockAlerts:   true,
    newSaleAlerts:    true,
    userLoginAlerts:  false,
    weeklyReports:    true,
    emailDigest:      false,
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
    // In a real app this would update the user record
    return { success: true, ...profileData }
  },

  changePassword: async (current, next) => {
    await delay(600)
    if (current !== '123456') throw new Error('Current password is incorrect.')
    if (next.length < 6)      throw new Error('New password must be at least 6 characters.')
    return { success: true }
  },
}

// ─── PATIENTS ─────────────────────────────────────────────
import { patients } from './db'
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
      p.email.toLowerCase().includes(q)
    )
  },
}
// ─── GLOBAL SEARCH ────────────────────────────────────────
export const searchApi = {
  search: async (query) => {
    await delay(300)
    const q = query.toLowerCase().trim()
    if (!q) return { products: [], patients: [], sales: [] }

    const products = inventory.filter(i =>
      i.name.toLowerCase().includes(q)     ||
      i.category.toLowerCase().includes(q) ||
      i.supplier.toLowerCase().includes(q)
    ).slice(0, 5)

    const matchedPatients = runtimePatients.filter(p =>
      p.name.toLowerCase().includes(q)      ||
      p.condition.toLowerCase().includes(q) ||
      p.doctor.toLowerCase().includes(q)
    ).slice(0, 5)

    const sales = runtimeSales.filter(s =>
      s.productName.toLowerCase().includes(q) ||
      s.cashier.toLowerCase().includes(q)     ||
      s.method.toLowerCase().includes(q)
    ).slice(0, 5)

    return { products, patients: matchedPatients, sales }
  }
}

// ─── LOW STOCK NOTIFICATIONS ──────────────────────────────
export const notificationsApi = {
  getLowStock: async () => {
    await delay(200)
    return inventory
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

// ─── DAILY REPORT ─────────────────────────────────────────
export const dailyReportApi = {
  getReport: async (date) => {
    await delay(400)
    const target = date || new Date().toISOString().split('T')[0]
    const daySales = runtimeSales.filter(s => s.date === target)

    const totalRevenue = daySales.reduce((s, t) => s + t.total, 0)
    const totalUnits   = daySales.reduce((s, t) => s + t.qty, 0)
    const totalTx      = daySales.length

    // By staff
    const staffMap = {}
    daySales.forEach(s => {
      if (!staffMap[s.cashier]) staffMap[s.cashier] = { name: s.cashier, sales: 0, revenue: 0, units: 0 }
      staffMap[s.cashier].sales   += 1
      staffMap[s.cashier].revenue += s.total
      staffMap[s.cashier].units   += s.qty
    })
    const byStaff = Object.values(staffMap)
      .sort((a, b) => b.revenue - a.revenue)
      .map(s => ({ ...s, revenue: parseFloat(s.revenue.toFixed(2)) }))

    // By product
    const productMap = {}
    daySales.forEach(s => {
      const key = `${s.productName} ${s.dosage}${s.unit}`
      if (!productMap[key]) productMap[key] = { name: key, qty: 0, revenue: 0 }
      productMap[key].qty     += s.qty
      productMap[key].revenue += s.total
    })
    const byProduct = Object.values(productMap)
      .sort((a, b) => b.revenue - a.revenue)
      .map(p => ({ ...p, revenue: parseFloat(p.revenue.toFixed(2)) }))

    // By method
    const methodMap = {}
    daySales.forEach(s => {
      if (!methodMap[s.method]) methodMap[s.method] = { method: s.method, count: 0, revenue: 0 }
      methodMap[s.method].count   += 1
      methodMap[s.method].revenue += s.total
    })
    const byMethod = Object.values(methodMap)
      .map(m => ({ ...m, revenue: parseFloat(m.revenue.toFixed(2)) }))

    return {
      date: target,
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      totalUnits,
      totalTx,
      byStaff,
      byProduct,
      byMethod,
      sales: daySales,
    }
  },

  getAvailableDates: async () => {
    await delay(100)
    return [...new Set(runtimeSales.map(s => s.date))].sort().reverse()
  }
}