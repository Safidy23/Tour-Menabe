import { LayoutDashboard, LogOut } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { AuthForm } from '../components/AuthForm'
import Inbox from '../components/Inbox'
import { PageHead, useTitle } from '../components/ui'
import { clearDraft, loadDraft } from '../lib/draft'
import { signOut as endSession, supabase, useRoles, useSession } from '../lib/supabase'

interface Request {
  id: string
  reference: string
  travel_date: string
  travelers: number
  status: string
  circuits: { name: string } | null
  destinations: { name: string } | null
}

const statuses: Record<string, string> = {
  pending: 'En attente de réponse',
  awaiting_payment: 'En attente de paiement',
  confirmed: 'Confirmée',
  cancelled: 'Annulée',
  completed: 'Terminée',
}

function MyRequests({ userId }: { userId: string }) {
  const [requests, setRequests] = useState<Request[]>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    void supabase!
      .from('booking_requests')
      .select('id, reference, travel_date, travelers, status, circuits(name), destinations(name)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data, error }) => {
        if (error) setFailed(true)
        else setRequests(data as unknown as Request[])
      })
  }, [userId])

  if (failed) return <p role="alert" className="card p-5">Impossible de charger vos demandes. Vérifiez votre connexion.</p>
  if (!requests) return <p role="status">Chargement…</p>
  if (!requests.length) return <p className="card p-5">Aucune demande pour le moment.</p>
  return (
    <ul className="grid gap-3">
      {requests.map((r) => (
        <li key={r.id} className="card p-5">
          <div className="flex items-start justify-between gap-3">
            <strong className="font-display text-xl">{r.circuits?.name ?? r.destinations?.name ?? 'Voyage'}</strong>
            <span className="shrink-0 rounded-full bg-lagoon/45 px-3 py-1 text-xs font-bold">{statuses[r.status] ?? r.status}</span>
          </div>
          <p className="mt-2 text-sm text-ink/70">{r.reference} · départ le {r.travel_date.split('-').reverse().join('/')} · {r.travelers} voyageur{r.travelers > 1 ? 's' : ''}</p>
          <Link to={`/recu/${r.id}`} className="btn-ghost mt-3 w-full">Reçu et étapes</Link>
        </li>
      ))}
    </ul>
  )
}

export default function Account() {
  useTitle('Mon compte')
  const session = useSession()
  const isStaff = (useRoles(session?.user.id)?.length ?? 0) > 0
  const [params, setParams] = useSearchParams()
  const reset = params.get('mode') === 'nouveau-mot-de-passe'

  if (supabase && session === null) return <Navigate to="/connexion" replace />

  async function signOut() {
    clearDraft()
    await endSession()
  }

  return (
    <>
      <PageHead eyebrow="Espace client" title="Mon compte">Suivez vos demandes de voyage.</PageHead>
      <div className="wrap max-w-xl space-y-4">
        {!supabase ? (
          <p className="card p-5">Les comptes ne sont pas encore disponibles.</p>
        ) : session === undefined ? (
          <p role="status">Chargement…</p>
        ) : !session ? null : (
          <>
            {reset && (
              <>
                <AuthForm reset />
                <button className="btn-ghost w-full" onClick={() => setParams({}, { replace: true })}>Revenir à mon compte</button>
              </>
            )}
            <p className="text-sm break-all">Connecté : <strong>{session.user.email}</strong></p>
            {loadDraft() && <Link to="/reserver" className="btn-primary w-full">Envoyer ma demande en attente</Link>}
            {isStaff && <Link to="/admin" className="btn-dark w-full"><LayoutDashboard size={18} />Administration</Link>}
            <h2 className="pt-2 text-2xl">Mes demandes</h2>
            <MyRequests userId={session.user.id} />
            <Inbox userId={session.user.id} />
            <button className="btn-ghost w-full" onClick={signOut}><LogOut size={18} />Se déconnecter</button>
          </>
        )}
      </div>
    </>
  )
}
