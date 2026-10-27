import { createContext, useState, useEffect, useRef, useCallback } from 'react'
import { getCompanyProfile } from '../api/authApi'

export const AuthContext = createContext(null)

// A JWT stores its expiry in the payload as "exp" (seconds since epoch).
function getTokenExpiry(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const { exp } = JSON.parse(atob(payload))
    return exp ? exp * 1000 : null
  } catch {
    return null
  }
}

// setTimeout keeps its delay in a 32-bit int (~24.8 days). Tokens here last 30 days,
// so a longer delay would overflow and fire immediately.
const MAX_TIMEOUT = 2147483647

function clearStorage() {
  localStorage.removeItem('token')
  localStorage.removeItem('company')
}

function readSession() {
  const token = localStorage.getItem('token')
  if (!token) return { token: null, company: null }

  const exp = getTokenExpiry(token)
  if (exp && exp <= Date.now()) {
    clearStorage()
    return { token: null, company: null }
  }

  let company = null
  try {
    company = JSON.parse(localStorage.getItem('company'))
  } catch {
    company = null
  }
  return { token, company }
}

export function AuthProvider({ children }) {
  // read synchronously so the first render already knows if you're signed in
  const [token, setToken] = useState(() => readSession().token)
  const [company, setCompany] = useState(() => readSession().company)
  const timerRef = useRef(null)

  const clearSession = useCallback(() => {
    clearTimeout(timerRef.current)
    clearStorage()
    setToken(null)
    setCompany(null)
  }, [])

  const scheduleExpiry = useCallback((tok) => {
    clearTimeout(timerRef.current)
    const exp = getTokenExpiry(tok)
    if (!exp) return
    const remaining = exp - Date.now()
    if (remaining <= 0) {
      clearSession()
      return
    }
    timerRef.current = setTimeout(() => scheduleExpiry(tok), Math.min(remaining, MAX_TIMEOUT))
  }, [clearSession])

  // first load: schedule the auto-logout and refresh the profile quietly
  useEffect(() => {
    if (!token) return undefined
    scheduleExpiry(token)
    getCompanyProfile()
      .then((res) => {
        localStorage.setItem('company', JSON.stringify(res.data))
        setCompany(res.data)
      })
      .catch(() => {})
    return () => clearTimeout(timerRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // logging out in one tab signs out the others
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'token' && !e.newValue) {
        setToken(null)
        setCompany(null)
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const login = async (loginData) => {
    // the profile request needs the token in storage for the axios interceptor
    localStorage.setItem('token', loginData.token)
    try {
      if (loginData.role === 'COMPANY') {
        const profileRes = await getCompanyProfile()
        localStorage.setItem('company', JSON.stringify(profileRes.data))
        setCompany(profileRes.data)
      }
      setToken(loginData.token)
      scheduleExpiry(loginData.token)
    } catch (err) {
      clearSession()
      throw err
    }
  }

  const updateCompany = (data) => {
    localStorage.setItem('company', JSON.stringify(data))
    setCompany(data)
  }

  const logout = clearSession
  const isAuthenticated = !!token

  return (
    <AuthContext.Provider
      value={{ company, token, isAuthenticated, loading: false, login, logout, updateCompany }}
    >
      {children}
    </AuthContext.Provider>
  )
}