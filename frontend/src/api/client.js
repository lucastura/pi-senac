const BASE = import.meta.env.VITE_API_URL || '/api'

const TOKEN_KEY = 'gesfar_token'
let _token = localStorage.getItem(TOKEN_KEY) || null

export const setToken = (t) => { 
  _token = t 
  if (t) {
    localStorage.setItem(TOKEN_KEY, t)
  } else {
    localStorage.removeItem(TOKEN_KEY)
  }
}

export const clearToken = () => { 
  _token = null 
  localStorage.removeItem(TOKEN_KEY) 
}

export const getToken = () => _token

async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json' }
  
  // Busca o token mais fresco possível no exato milissegundo da requisição
  const currentToken = _token || localStorage.getItem(TOKEN_KEY)

  if (currentToken) {
    headers['Authorization'] = `Bearer ${currentToken}`
  }

  console.log(`🌐 [Frontend] ${method} ${path} | Com Token?`, !!currentToken)

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body != null ? JSON.stringify(body) : undefined,
  })

  // Interceptor Inteligente
  if (res.status === 401 && !path.includes('/auth/login')) {
    // SÓ derruba o sistema se tentou usar um token e ele foi rejeitado (expirado/inválido)
    if (currentToken) {
      console.error(`🚨 [Frontend] 401 com token. Limpando sessão!`)
      clearToken()
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
      throw new Error('Sessão expirada. Faça login novamente.')
    } else {
      // Se não tinha token, foi só um componente apressado. Ignora o logout!
      console.warn(`⚠️ [Frontend] 401 sem token ignorado para evitar loop.`)
      throw new Error('Não autorizado.')
    }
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