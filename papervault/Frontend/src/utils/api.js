const BASE = 'http://localhost:8000/api'

const getToken = () => localStorage.getItem('access_token')

const refreshToken = async () => {
  const refresh = localStorage.getItem('refresh_token')
  if (!refresh) return null

  const res = await fetch(`${BASE}/auth/token/refresh/`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ refresh }),
  })

  if (res.ok) {
    const data = await res.json()
    localStorage.setItem('access_token', data.access)
    return data.access
  }
  return null
}

export const apiCall = async (endpoint, options = {}) => {
  let token = getToken()

  const makeRequest = (t) => fetch(`${BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(t ? { 'Authorization': `Bearer ${t}` } : {}),
      ...options.headers,
    },
  })

  let res = await makeRequest(token)

  if (res.status === 401) {
    token = await refreshToken()
    if (token) res = await makeRequest(token)
    else {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      window.location.href = '/login'
      return
    }
  }

  const data = await res.json()
  if (!res.ok) throw data
  return data
}