import { useCallback, useState } from 'react'
import { authHeaders, getToken } from '../api/token'
import { authHeaders } from '../api/token'

export function useMutation() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const mutate = useCallback(async (url, { method = 'POST', body } = {}) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: body ? JSON.stringify(body) : undefined,
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        if (res.status === 401 && getToken()) {
          window.dispatchEvent(new Event('mountains:unauthorized'))
        }
        const err = new Error(data.message ?? `HTTP ${res.status}`)
        err.status = res.status
        throw err
      }
      if (!res.ok) throw new Error(data.message ?? `HTTP ${res.status}`)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return { mutate, loading, error }
}
