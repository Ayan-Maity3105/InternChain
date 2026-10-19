import { createContext, useState, useEffect } from 'react'
import { getCompanyProfile } from '../api/authApi'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [company, setCompany] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedToken = localStorage.getItem('token')
    const storedCompany = localStorage.getItem('company')
    if (storedToken && storedCompany) {
      setToken(storedToken)
      setCompany(JSON.parse(storedCompany))
    }
    setLoading(false)
  }, [])

  const login = async (loginData) => {
    localStorage.setItem('token', loginData.token)
    setToken(loginData.token)

    if (loginData.role === 'COMPANY') {
      const profileRes = await getCompanyProfile()
      localStorage.setItem('company', JSON.stringify(profileRes.data))
      setCompany(profileRes.data)
    }
  }

  const updateCompany = (data) => {
    localStorage.setItem('company', JSON.stringify(data))
    setCompany(data)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('company')
    setToken(null)
    setCompany(null)
  }

  const isAuthenticated = !!token

  return (
    <AuthContext.Provider value={{ company, token, isAuthenticated, loading, login, logout, updateCompany }}>
      {children}
    </AuthContext.Provider>
  )
}