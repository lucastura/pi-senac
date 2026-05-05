import { useState } from 'react'

export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : initial
    } catch {
      return initial
    }
  })

  const set = (val) => {
    setValue(val)
    try { localStorage.setItem(key, JSON.stringify(val)) }
    catch {}
  }

  return [value, set]
}