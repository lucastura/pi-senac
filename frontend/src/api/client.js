/**
 * Thin fetch wrapper for the Ges-Far REST API.
 * Reads the JWT from localStorage to persist sessions across page reloads.
 * On 401, clears the token and reloads the page so AuthContext re-runs.
 */

const BASE = import.meta.env.VITE_API_URL || '/api'

// Tenta pegar o token do localStorage ao inicializar o app
let _token = localStorage.getItem('@gesfar:token') || null

export const setToken = (t) => { 
  _token = t 
  if (t) {
    localStorage.setItem('@gesfar:token', t)
  } else {
    localStorage.removeItem('@gesfar:token')
  }
}

export const clearToken = () => { 
  _token = null 
  localStorage.removeItem('@gesfar:token') 
}

export const getToken = () => _token

async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json' }
  if (_token) headers['Authorization'] = `Bearer ${_token}`

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body != null ? JSON.stringify(body) : undefined,
  })

  if (res.status === 401) {
    clearToken()
    window.location.href = '/login'
    throw new Error('Sessão expirada. Faça login novamente.')
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Erro ${res.status}`)
  return data
}

export const api = {
  get:    (path)         => request('GET',    path),
  post:   (path, body)   => request('POST',   path, body),
  put:    (path, body)   => request('PUT',    path, body),
  patch:  (path, body)   => request('PATCH',  path, body),
  delete: (path)         => request('DELETE', path),
}