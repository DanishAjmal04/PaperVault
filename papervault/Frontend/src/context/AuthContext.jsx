import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

const API = 'http://localhost:8000/api'

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true)

  // App load pe check karo ke token hai ya nahi
  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (token) fetchProfile(token)
    else setLoading(false)
  }, [])

  const fetchProfile = async (token) => {
    try {
      const res = await fetch(`${API}/auth/profile/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setUser(data)
      } else {
        // Token expired — try refresh
        await refreshToken()
      }
    } catch {
      clearAuth()
    } finally {
      setLoading(false)
    }
  }

  const refreshToken = async () => {
    const refresh = localStorage.getItem('refresh_token')
    if (!refresh) { clearAuth(); return }

    try {
      const res = await fetch(`${API}/auth/token/refresh/`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ refresh }),
      })

      if (res.ok) {
        const data = await res.json()
        localStorage.setItem('access_token', data.access)
        await fetchProfile(data.access)
      } else {
        clearAuth()
      }
    } catch {
      clearAuth()
    }
  }

  const register = async (formData) => {
    const res = await fetch(`${API}/auth/register/`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(formData),
    })

    const data = await res.json()

    if (!res.ok) throw data

    localStorage.setItem('access_token',  data.access)
    localStorage.setItem('refresh_token', data.refresh)
    setUser(data.user)
    return data
  }

  const login = async (email, password) => {
    const res = await fetch(`${API}/auth/login/`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ email, password }),
    })

    const data = await res.json()

    if (!res.ok) throw data

    localStorage.setItem('access_token',  data.access)
    localStorage.setItem('refresh_token', data.refresh)
    await fetchProfile(data.access)
    return data
  }

  const logout = async () => {
    const refresh = localStorage.getItem('refresh_token')
    const token   = localStorage.getItem('access_token')

    try {
      await fetch(`${API}/auth/logout/`, {
        method:  'POST',
        headers: {
          'Content-Type':  'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ refresh }),
      })
    } catch {}

    clearAuth()
  }

  const updateProfile = async (formData) => {
    const token = localStorage.getItem('access_token')
    const res   = await fetch(`${API}/auth/profile/`, {
      method:  'PATCH',
      headers: { 'Authorization': `Bearer ${token}` },
      body:    formData, // FormData for avatar upload
    })

    const data = await res.json()
    if (!res.ok) throw data
    setUser(data)
    return data
  }

  const clearAuth = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    setUser(null)
  }

  const isAuthenticated = !!user

  return (
    <AuthContext.Provider value={{
      user, loading, isAuthenticated,
      register, login, logout, updateProfile,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)