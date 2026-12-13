import { useSyncExternalStore } from 'react'

/* The signed-in person, kept in localStorage so it survives a refresh.
   The API lives on another domain, so we send a token instead of a cookie. */

const KEY = 'miller-auth'
const listeners = new Set()

let state = (() => {
  try { return JSON.parse(localStorage.getItem(KEY)) || null } catch { return null }
})()

const emit = () => listeners.forEach((l) => l())

export const getToken = () => state?.token || null

export function setAuth(next) {
  state = next
  if (next) localStorage.setItem(KEY, JSON.stringify(next))
  else localStorage.removeItem(KEY)
  emit()
}

const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** { token, user: { name, email } } when signed in, else null. */
export function useAuth() {
  return useSyncExternalStore(subscribe, () => state)
}
