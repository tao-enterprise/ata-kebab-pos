import { createContext, useContext, useState, useCallback } from 'react'
import { api } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ata_user')) } catch { return null }
  })

  const login = useCallback(async (username, password) => {
    const data = await api.login(username, password)
    localStorage.setItem('ata_token', data.token)
    localStorage.setItem('ata_user', JSON.stringify({ username: data.username, role: data.role }))
    setCurrentUser({ username: data.username, role: data.role })
    return data
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('ata_token')
    localStorage.removeItem('ata_user')
    localStorage.removeItem('ata_branch')
    setCurrentUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, isManager: currentUser?.role === 'manager' }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
