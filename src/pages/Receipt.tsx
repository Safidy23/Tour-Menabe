import { ChevronLeft, Printer, ShieldCheck } from 'lucide-react'
import Logo from '../components/Logo'
import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Steps from '../components/Steps'
import { useTitle } from '../components/ui'
import { ariary, foreign, RATES } from '../data/content'
import { supabase, useSession } from '../lib/supabase'

/* eslint-disable @typescript-eslint/no-explicit-any */
const date = (iso: string) => new Date(iso.length === 10 ? `${iso}T00:00` : iso).toLocaleDateString('fr-FR', { dateStyle: 'long' })
const labels: Record<string, string> = { pending: 'En attente de réponse', awaiting_payment: 'En attente de paiement', confirmed: 'Confirmée', cancelled: 'Annulée', completed: 'Terminée' }

export default function Receipt() {
  const { id } = useParams()
  const session = useSession()
  const [booking, setBooking] = useState<any>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useTitle(booking ? `Reçu ${booking.reference}` : 'Reçu de demande')

  // La base ne renvoie la ligne qu'à son propriétaire ou à l'équipe.
  const load = useCallback(async () => {
    const { data, error: failure } = await supabase!.from('booking_requests').select('*, circuits(name), destinations(name)').eq('id', id!).maybeSingle()
    if (failure || !data) setError('Reçu introuvable ou inaccessible.')
    else setBooking(data)
  }, [id])

  useEffect(() => {
    if (session) void load()
  }, [session, load])

  if (!supabase || session === null) return <Navigate to="/connexion" replace />
  if (error) return <div className="wrap py-20 text-center"><p role="alert">{error}</p><Link to="/compte" className="btn-primary mt-4">Mon compte</Link></div>
  if (!booking) return <p role="status" className="p-10 text-center">Chargement…</p>

  const own = booking.user_id === session?.user.id
  const contact = booking.contact_name ? [booking.contact_name, booking.contact_phone] : []
  const rows: [string, string][] = [
    ['Voyage', booking.circuits?.name ?? booking.destinations?.name ?? 'Voyage'],
    ['Date de départ', date(booking.travel_date)],
    ['Voyageurs', String(booking.travelers)],
    ...(contact.length ? ([['Contact', contact.filter(Boolean).join(' · ')]] as [string, string][]) : []),
    ...(own ? ([['E-mail', session?.user.email ?? '']] as [string, string][]) : []),
    ['Prix par personne', booking.unit_price ? `${ariary(booking.unit_price)} (${foreign(booking.unit_price)})` : 'Sur devis'],
  ]

  async function cancel() {
    if (!confirm('Annuler cette demande ?')) return
    setBusy(true)
    const { data, error: failure } = await supabase!.rpc('cancel_my_booking', { booking: id })
    setBusy(false)
    if (failure || !data) alert('Annulation impossible. Contactez l’agence.')
    else await load()
  }

  return (
    <div className="wrap max-w-xl pt-5">
      <Link to="/compte" className="flex min-h-11 items-center gap-1 text-sm font-semibold print:hidden"><ChevronLeft size={18} />Mes demandes</Link>
      <article className="card mt-2 overflow-hidden print:border-0 print:shadow-none">
        <header className="flex items-center justify-between gap-3 border-b border-dashed border-ink/20 p-5">
          <div className="flex items-center gap-2"><Logo /><strong>MENABE TRAVEL</strong></div>
          <span className="text-right text-xs text-ink/60">Émis le<br />{date(booking.created_at)}</span>
        </header>
        <div className="p-5">
          <h1 className="text-2xl">Reçu de demande de réservation</h1>
          <p className="mt-3 text-xs text-ink/55 uppercase">Référence</p>
          <p className="text-2xl font-extrabold tracking-wide break-all">{booking.reference}</p>
          <p className="mt-2 inline-block rounded-lg border border-ink/15 px-3 py-1 text-sm font-semibold">{labels[booking.status] ?? booking.status}</p>
          <dl className="mt-4 divide-y divide-ink/8 text-sm">
            {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-ink/60">{k}</dt><dd className="text-right font-semibold break-words">{v}</dd></div>)}
          </dl>
          <div className="mt-2 flex items-center justify-between gap-3 rounded-2xl bg-mist p-4">
            <span className="text-sm font-semibold">Estimation totale</span>
            <span className="text-right">
              <strong className="block text-xl">{booking.total_price ? ariary(Number(booking.total_price)) : 'Sur devis'}</strong>
              {!!booking.total_price && <span className="text-sm font-semibold text-ink/70">{foreign(Number(booking.total_price))}</span>}
            </span>
          </div>
          {!!booking.total_price && <p className="mt-2 text-xs text-ink/55">Euros et dollars à titre indicatif (taux du {RATES.date}). Seul le montant en ariary fait référence.</p>}
          {booking.price_demo && <p className="mt-2 text-sm font-semibold text-red-700">Prix d’exemple, sans valeur commerciale.</p>}
          {booking.message && <p className="mt-3 text-sm break-words whitespace-pre-wrap text-ink/70">{booking.message}</p>}
          <p className="mt-4 flex gap-2 text-xs text-ink/60"><ShieldCheck size={18} className="shrink-0" />Ce document atteste l’envoi d’une demande. Ce n’est ni une facture, ni une preuve de paiement, ni une confirmation de place.</p>
        </div>
      </article>

      <section className="card mt-4 p-5 print:border-0 print:shadow-none">
        <h2 className="mb-4 text-lg">Les étapes à suivre</h2>
        <Steps status={booking.status} />
      </section>

      <div className="mt-4 grid gap-3 print:hidden">
        <button className="btn-dark" onClick={() => window.print()}><Printer size={18} />Imprimer ou enregistrer en PDF</button>
        {own && ['pending', 'awaiting_payment'].includes(booking.status) && <button className="btn-ghost !text-red-700" onClick={() => void cancel()} disabled={busy}>Annuler ma demande</button>}
      </div>
    </div>
  )
}
