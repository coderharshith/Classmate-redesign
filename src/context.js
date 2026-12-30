import { createContext, useContext, useState, useEffect } from 'react'
export const AppContext = createContext(null)
export const useSite = () => useContext(AppContext)
export function useMedia(rule) {
  const [v, set] = useState(() => matchMedia(rule).matches)
  useEffect(() => {
    const m = matchMedia(rule),
      change = () => set(m.matches)
    m.addEventListener('change', change)
    return () => m.removeEventListener('change', change)
  }, [rule])
  return v
}
export function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
export function persist(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
