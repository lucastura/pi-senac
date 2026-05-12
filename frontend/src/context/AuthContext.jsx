import { createContext, useContext, useState } from 'react'
import { authApi } from '../api' // <-- Importa a API que decide se é Mock ou Real pelo .env
import { clearToken } from '../api/client' // <-- Importa a função para limpar o token no logout

const AuthContext = createContext()

export function AuthProvider({ children }) {
  // Tenta recuperar o usuário do cache caso você dê F5 na página
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('@gesfar:user')
    return savedUser ? JSON.parse(savedUser) : null
  })
  
  const [authError, setAuthError] = useState('')

  const login = async (email, password) => {
    try {
      setAuthError('')
      // Chama a nossa API REAL (que vai bater no Node.js e no MySQL)
      const loggedUser = await authApi.login(email, password)
      
      setUser(loggedUser)
      localStorage.setItem('@gesfar:user', JSON.stringify(loggedUser))
      
      return true
    } catch (err) {
      setAuthError(err.message || 'Erro ao fazer login.')
      return false
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('@gesfar:user')
    clearToken() // Exclui o JWT do navegador
    window.location.href = '/login'
  }

  const hasRole = (...roles) => roles.includes(user?.role)

  return (
    <AuthContext.Provider value={{ user, login, logout, authError, hasRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}