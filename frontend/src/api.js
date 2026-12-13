import { useEffect, useState } from 'react'

import { getToken } from './auth.js'

export const API_BASE = import.meta.env.VITE_API_URL || '/api'

export async function api(path, { method = 'GET', body } = {}) {
  const token = getToken()
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Token ${token}`
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  // A page that is not JSON (for example the site's own index.html, when VITE_API_URL is missing) is an error, not data.
  if (data === null && res.ok) throw new Error('The server did not answer. Please try again in a moment.')
  if (!res.ok) {
    const err = new Error(data?.detail || 'Something went wrong. Please try again.')
    err.status = res.status
    err.fields = data || {}
    throw err
  }
  return data
}

const cache = new Map()

/** Fetch a GET endpoint once per session and share the result. */
export function useApi(path) {
  const [state, setState] = useState(() =>
    cache.has(path) ? { data: cache.get(path), loading: false, error: null } : { data: null, loading: true, error: null },
  )
  useEffect(() => {
    if (cache.has(path)) return
    let alive = true
    api(path)
      .then((data) => {
        cache.set(path, data)
        if (alive) setState({ data, loading: false, error: null })
      })
      .catch((error) => alive && setState({ data: null, loading: false, error }))
    return () => {
      alive = false
    }
  }, [path])
  return state
}
