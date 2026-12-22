import { useCallback, useEffect, useMemo, useState } from 'react'
import { API_URL } from '../api/config'
import { authHeaders, clearToken, getToken, setToken } from '../api/token'
import { clearToken, getToken, setToken } from '../api/token'
import { AuthContext } from './authContext'

const STORAGE_KEY = 'mountains-user'

function readStoredUser() {
  if (!getToken()) return null
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

async function authenticate(path, body) {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.message ?? `HTTP ${res.status}`)
    err.status = res.status
    throw err
  }
  if (!res.ok) throw new Error(data.message ?? `HTTP ${res.status}`)
  return data
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)

  const saveSession = useCallback((data) => {
    setToken(data.token)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data.user))
    } catch {
      // ignore storage errors
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }, [])

  const login = useCallback(
    async (email, password) => saveSession(await authenticate('/auth/login', { email, password })),
    [saveSession],
  )

  const register = useCallback(
    async (name, email, password) =>
      saveSession(await authenticate('/auth/register', { name, email, password })),
    [saveSession],
  )

  const logout = useCallback(() => {
    clearToken()
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore storage errors
    }
    setUser(null)
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => logout()
    window.addEventListener('mountains:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('mountains:unauthorized', handleUnauthorized)
  }, [logout])

  useEffect(() => {
    if (!getToken()) return undefined
    const controller = new AbortController()

    fetch(`${API_URL}/auth/me`, {
      method: 'GET',
      headers: authHeaders(),
      signal: controller.signal,
    })
      .then(async (res) => {
        if (res.status === 401 || res.status === 403) {
          logout()
          return
        }
        if (!res.ok) return
        const data = await res.json().catch(() => null)
        if (data?.user) {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data.user))
          } catch {
            // ignore storage errors
          }
          setUser(data.user)
        }
      })
      .catch(() => {
        // ignore network/abort errors so offline/transient hiccups do not drop valid state
      })

    return () => controller.abort()
  }, [logout])

  const login = useCallback(
    async (email, password) => saveSession(await authenticate('/auth/login', { email, password })),
    [saveSession],
  )

  const register = useCallback(
    async (name, email, password) =>
      saveSession(await authenticate('/auth/register', { name, email, password })),
    [saveSession],
  )

    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, login, register, logout }), [user, login, register, logout])
  return <AuthContext value={value}>{children}</AuthContext>
}
