// Coordonnées fournies par l'agence via les variables d'environnement. Vides tant qu'elles ne sont pas connues.
export const WHATSAPP = (import.meta.env.VITE_CONTACT_WHATSAPP ?? '').replace(/\D/g, '')
export const EMAIL = (import.meta.env.VITE_CONTACT_EMAIL ?? '').trim()
