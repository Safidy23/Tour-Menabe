import { useSyncExternalStore } from 'react'

// Préférences de l'appareil (thème, langue) et réglages du site (couleurs, maintenance).
export type Mode = 'system' | 'light' | 'dark'
export type Lang = 'fr' | 'en' | 'mg'
export const defaultColors = { lagoon: '#87ceeb', deep: '#123b50', sand: '#f2a65a', leaf: '#244b36' }
export type Colors = typeof defaultColors
export interface Settings {
  theme: Colors
  maintenance: { enabled: boolean; message: string }
}

function read<T>(key: string, fallback: T): T {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? 'null') as T) ?? fallback
  } catch {
    return fallback
  }
}

const safeColors = (value: unknown): Colors =>
  Object.fromEntries(Object.entries(defaultColors).map(([k, v]) => {
    const c = (value as Record<string, unknown> | undefined)?.[k]
    return [k, typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c : v]
  })) as Colors

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)')
let state = {
  mode: read<Mode>('menabe-mode', 'system'),
  lang: read<Lang>('menabe-lang', 'fr'),
  settings: read<Settings>('menabe-settings', { theme: defaultColors, maintenance: { enabled: false, message: '' } }),
}
const listeners = new Set<() => void>()

export function applyColors(colors: Colors) {
  for (const [name, value] of Object.entries(safeColors(colors))) document.documentElement.style.setProperty(`--color-${name}`, value)
}

function apply() {
  const dark = state.mode === 'dark' || (state.mode === 'system' && darkQuery.matches)
  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.lang = state.lang
  applyColors(state.settings.theme)
}

function set(patch: Partial<typeof state>) {
  state = { ...state, ...patch }
  apply()
  listeners.forEach((notify) => notify())
}

export const setMode = (mode: Mode) => {
  localStorage.setItem('menabe-mode', JSON.stringify(mode))
  set({ mode })
}
export const setLang = (lang: Lang) => {
  localStorage.setItem('menabe-lang', JSON.stringify(lang))
  set({ lang })
}

export async function loadSettings() {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return
  try {
    const res = await fetch(`${url}/rest/v1/site_settings?select=key,value`, { headers: { apikey: key } })
    if (!res.ok) return
    const rows = Object.fromEntries(((await res.json()) as { key: string; value: never }[]).map((r) => [r.key, r.value]))
    const settings: Settings = {
      theme: safeColors(rows.theme),
      maintenance: { enabled: rows.maintenance?.['enabled'] === true, message: String(rows.maintenance?.['message'] ?? '') },
    }
    localStorage.setItem('menabe-settings', JSON.stringify(settings))
    set({ settings })
  } catch {
    // Hors connexion : on garde les derniers réglages connus.
  }
}

export const getPrefs = () => state

export const usePrefs = () =>
  useSyncExternalStore((notify) => {
    listeners.add(notify)
    return () => void listeners.delete(notify)
  }, () => state)

darkQuery.addEventListener('change', apply)
apply()
