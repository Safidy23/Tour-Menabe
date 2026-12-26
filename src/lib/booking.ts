import { z } from 'zod'

export const today = (now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

export const tomorrow = (now = new Date()) => today(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1))

// Validation de confort uniquement : le serveur devra tout revérifier (cahier des charges §7).
export const bookingSchema = z.object({
  choice: z.string().min(1, 'Choisissez un circuit ou un lieu.'),
  date: z.string().min(1, 'Indiquez une date.').refine((d) => d >= tomorrow(), 'Choisissez une date à partir de demain.'),
  travelers: z.number().int().min(1).max(20),
  options: z.array(z.string()),
  name: z.string().trim().min(2, 'Indiquez votre nom.').max(100),
  email: z.string().trim().pipe(z.email('Adresse e-mail invalide.')),
  phone: z.string().trim().regex(/^\+?[\d\s().-]{7,20}$/, 'Numéro de téléphone invalide.'),
  message: z.string().max(1000),
  accept: z.boolean({ error: 'Veuillez accepter pour continuer.' }).refine(Boolean, 'Veuillez accepter pour continuer.'),
})

export type BookingValues = z.infer<typeof bookingSchema>

export function buildSummary(v: BookingValues, choice: string, options: string[]) {
  return [
    'Demande de devis — Menabe Travel',
    `Voyage : ${choice}`,
    `Départ souhaité : ${v.date.split('-').reverse().join('/')}`,
    `Voyageurs : ${v.travelers}`,
    `Options : ${options.join(', ') || 'aucune'}`,
    `Nom : ${v.name.trim()}`,
    `E-mail : ${v.email.trim()}`,
    `Téléphone : ${v.phone.trim()}`,
    v.message.trim() && `Message : ${v.message.trim()}`,
  ].filter(Boolean).join('\n')
}
