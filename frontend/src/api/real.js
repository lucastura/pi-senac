/**
 * Real API layer — calls the Express backend over HTTP.
 * Mirrors the mock/api.js interface exactly so pages are interchangeable.
 */
import { api, setToken } from './client'

// ─── AUTH ─────────────────────────────────────────────────
export const authApi = {
  login: async (email, password) => {
    console.log('🚀 [Frontend] Tentando logar com:', email)
    const response = await api.post('/auth/login', { email, password })
    
    console.log('📦 [Frontend] Resposta do Node.js:', response)
    
    // Salva o token que veio do backend
    setToken(response.token)
    
    return response.user
  },
}
// ... Mantenha o resto do arquivo igualzinho!

// ─── INVENTORY ────────────────────────────────────────────
export const inventoryApi = {
  getAll:           ()         => api.get('/inventory'),
  getById:          (id)       => api.get(`/inventory/${id}`),
  getLowStock:      ()         => api.get('/inventory/low-stock'),
  getFilters:       ()         => api.get('/inventory/filters'),
  getCategories:    async ()   => (await api.get('/inventory/filters')).categories,
  getDosages:       async ()   => (await api.get('/inventory/filters')).dosages,
  filter:           (params)   => api.get(`/inventory?${new URLSearchParams(params)}`),
  create:           (data)     => api.post('/inventory', data),
  update:           (id, data) => api.put(`/inventory/${id}`, data),
  delete:           (id)       => api.delete(`/inventory/${id}`),
  dispense:         (id, qty)  => api.post(`/inventory/${id}/dispense`, { qty }),
}

// ─── USERS ────────────────────────────────────────────────
export const usersApi = {
  getAll:       ()     => api.get('/users'),
  addUser:      (data) => api.post('/users', data),
  toggleActive: (id)   => api.patch(`/users/${id}/toggle`),
  deleteUser:   (id)   => api.delete(`/users/${id}`),
}

// ─── SETTINGS ─────────────────────────────────────────────
export const settingsApi = {
  getPreferences:    ()         => api.get('/settings/preferences'),
  updatePreferences: (prefs)    => api.put('/settings/preferences', prefs),
  updateProfile:     (data)     => api.put('/settings/profile', data),
  changePassword:    (cur, nxt) => api.put('/settings/password', { current: cur, next: nxt }),
}

// ─── PATIENTS ─────────────────────────────────────────────
export const patientsApi = {
  getAll:       ()         => api.get('/patients'),
  getById:      (id)       => api.get(`/patients/${id}`),
  add:          (data)     => api.post('/patients', data),
  update:       (id, data) => api.put(`/patients/${id}`, data),
  toggleActive: (id)       => api.patch(`/patients/${id}/toggle`),
  delete:       (id)       => api.delete(`/patients/${id}`),
  search:       (q)        => api.get(`/patients/search?q=${encodeURIComponent(q)}`),
}

// ─── DISPENSING ───────────────────────────────────────────
export const dispensingApi = {
  getAll:           ()     => api.get('/dispensing'),
  getByDate:        (date) => api.get(`/dispensing/date/${date}`),
  getAvailableDates: ()    => api.get('/dispensing/dates'),
  submitSession:    (data) => api.post('/dispensing/session', data),
}

// ─── DAILY REPORT ─────────────────────────────────────────
export const dailyReportApi = {
  getReport:        (date) => api.get(`/reports/daily${date ? `?date=${date}` : ''}`),
  getAvailableDates: ()    => api.get('/reports/dates'),
}

// ─── GLOBAL SEARCH ────────────────────────────────────────
export const searchApi = {
  search: (q) => api.get(`/search?q=${encodeURIComponent(q)}`),
}

// ─── NOTIFICATIONS ────────────────────────────────────────
export const notificationsApi = {
  getLowStock: async () => {
    const low = await api.get('/inventory/low-stock')
    return low.map(i => ({
      id:       i.id,
      type:     'lowstock',
      title:    `${i.name}${i.dosage ? ` ${i.dosage}${i.unit || ''}` : ''}`,
      message:  `Estoque: ${i.stock} / Mínimo: ${i.minStock}`,
      severity: i.stock === 0 ? 'danger' : 'warning',
      read:     false,
    }))
  },
}
