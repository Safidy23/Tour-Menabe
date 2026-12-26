import type { BookingValues } from './booking'
import { getCatalog } from './catalog'
import { supabase } from './supabase'

const errors: Record<string, string> = {
  MT_DATE: 'Choisissez une date à partir de demain, dans les deux prochaines années.',
  MT_UNAVAILABLE: 'Ce voyage n’est plus ouvert à la réservation.',
  MT_DUPLICATE: 'Vous avez déjà une demande pour ce voyage à cette date. Consultez « Mon compte ».',
  MT_LIMIT: 'Vous avez atteint la limite de demandes. Attendez la réponse de l’agence.',
}

// Enregistre la demande. L'identité, le statut, la référence et le prix sont fixés par la base.
export async function sendRequest(v: BookingValues, optionNames: string[]): Promise<{ id: string; reference: string }> {
  if (!supabase) throw new Error('Service indisponible.')
  const isCircuit = getCatalog().circuits.some((c) => c.slug === v.choice)
  const found = await supabase.from(isCircuit ? 'circuits' : 'destinations').select('id').eq('slug', v.choice).maybeSingle()
  if (found.error) throw new Error('Connexion impossible. Vérifiez votre réseau et réessayez.')
  if (!found.data) throw new Error('Ce voyage n’est pas encore ouvert à la réservation en ligne.')

  const name = v.name.trim().slice(0, 100)
  const phone = v.phone.trim().slice(0, 20)
  const options = optionNames.length ? `Options : ${optionNames.join(', ')}` : ''
  const base = { [isCircuit ? 'circuit_id' : 'destination_id']: found.data.id, travel_date: v.date, travelers: v.travelers }
  const insert = (row: object) => supabase!.from('booking_requests').insert(row).select('id, reference').single()

  let result = await insert({ ...base, contact_name: name, contact_phone: phone, message: [options, v.message.trim()].filter(Boolean).join('\n').slice(0, 1000) })
  // Base sans la migration 0006 : les coordonnées restent dans le message.
  if (result.error?.code === 'PGRST204') result = await insert({ ...base, message: [options, `Contact : ${name} · ${phone}`, v.message.trim()].filter(Boolean).join('\n').slice(0, 1000) })
  if (result.error) throw new Error(errors[result.error.message] ?? 'La demande n’a pas été enregistrée. Réessayez dans un instant.')

  // Nom et téléphone repris dans le profil pour l'équipe ; un échec ici n'annule pas la demande.
  const { data: auth } = await supabase.auth.getSession()
  if (auth.session) await supabase.from('profiles').update({ full_name: name, phone }).eq('id', auth.session.user.id)
  return result.data as { id: string; reference: string }
}
