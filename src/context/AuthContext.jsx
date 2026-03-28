import { createContext, useContext, useState } from 'react'

const AuthContext = createContext()

// Simulated users — will be replaced by mock API later
const MOCK_USERS = [
  { id: 1, name: 'Dr. Ana Lima',    email: 'admin@clinic.com',  password: '123456', role: 'admin'  },
  { id: 2, name: 'Dr. Carlos Souza',email: 'doctor@clinic.com', password: '123456', role: 'doctor' },
  { id: 3, name: 'Maria Santos',    email: 'staff@clinic.com',  password: '123456', role: 'staff'  },
]

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authError, setAuthError] = useState('')

  const login = (email, password) => {
    const found = MOCK_USERS.find(
      u => u.email === email && u.password === password
    )
    if (found) {
      const { password: _, ...safeUser } = found
      setUser(safeUser)
      setAuthError('')
      return true
    } else {
      setAuthError('Invalid email or password.')
      return false
    }
  }

  const logout = () => setUser(null)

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