import { bookingSchema, type BookingValues } from './booking'

// La demande est gardée sur l'appareil le temps de se connecter (l'e-mail de confirmation ouvre un nouvel onglet).
const KEY = 'menabe-demande'

export const saveDraft = (v: BookingValues) => localStorage.setItem(KEY, JSON.stringify(v))
export const clearDraft = () => localStorage.removeItem(KEY)

export function loadDraft(): BookingValues | undefined {
  try {
    return bookingSchema.safeParse(JSON.parse(localStorage.getItem(KEY) ?? 'null')).data
  } catch {
    return undefined
  }
}
