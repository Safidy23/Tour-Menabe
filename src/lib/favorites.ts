import { useSyncExternalStore } from 'react'

// Favoris gardés sur l'appareil uniquement.
const KEY = 'menabe-favoris'
function read(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((v) => typeof v === 'string') : []
  } catch {
    return []
  }
}
let favorites = read()
const listeners = new Set<() => void>()

export function toggleFavorite(slug: string) {
  favorites = favorites.includes(slug) ? favorites.filter((s) => s !== slug) : [...favorites, slug]
  localStorage.setItem(KEY, JSON.stringify(favorites))
  listeners.forEach((notify) => notify())
}

export const useFavorites = () =>
  useSyncExternalStore((notify) => {
    listeners.add(notify)
    return () => void listeners.delete(notify)
  }, () => favorites)
