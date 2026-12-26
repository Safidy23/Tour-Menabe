import { CalendarCheck, CheckCircle2, Clock, Copy, Eye, FileText, Mail, MessageSquare, Phone, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Action, { mail, tel } from './Action'
import { db, day, exportCsv, loadBookings, plain, State, StatusBadge, Toolbar, useLoad, type Status } from './shared'

const Panel = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-2xl border border-ink/10 p-4">
    <h2 className="mb-3 font-sans text-sm font-semibold">{title}</h2>
    {children}
  </section>
)

export function Dashboard() {
  const { data, error } = useLoad(loadBookings)
  if (!data) return <State error={error} loading />
  const count = (s: Status) => data.filter((b) => b.status === s).length
  const travelers = data.filter((b) => b.status === 'confirmed' || b.status === 'completed').reduce((n, b) => n + b.travelers, 0)
  const stats = [
    { label: 'Demandes', value: data.length, icon: CalendarCheck, to: '/admin/reservations' },
    { label: 'En attente', value: count('pending'), icon: Clock, to: '/admin/reservations?statut=pending' },
    { label: 'Confirmées', value: count('confirmed'), icon: CheckCircle2, to: '/admin/reservations?statut=confirmed' },
    { label: 'Voyageurs confirmés', value: travelers, icon: Users, to: '/admin/reservations' },
  ]
  const now = new Date()
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)
    return { label: d.toLocaleDateString('fr-FR', { month: 'short' }), value: data.filter((b) => { const c = new Date(b.created_at); return c.getFullYear() === d.getFullYear() && c.getMonth() === d.getMonth() }).length }
  })
  const top = Object.entries(data.reduce<Record<string, number>>((acc, b) => { const n = b.circuits?.name ?? b.destinations?.name ?? '—'; acc[n] = (acc[n] ?? 0) + 1; return acc }, {})).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const max = Math.max(1, ...months.map((m) => m.value))

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, to }) => (
          <Link key={label} to={to} className="rounded-2xl border border-ink/10 p-4 hover:border-ink/35">
            <span className="grid size-10 place-items-center rounded-xl bg-lagoon/35"><Icon size={19} /></span>
            <strong className="mt-3 block font-display text-3xl">{value}</strong>
            <span className="text-sm text-ink/60">{label}</span>
          </Link>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Demandes reçues, 6 derniers mois">
          <div className="flex h-40 items-end gap-3">
            {months.map((m) => (
              <div key={m.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-xs">
                <strong>{m.value}</strong>
                <span className="w-full max-w-12 rounded-t-lg bg-deep" style={{ height: `${(m.value / max) * 70}%`, minHeight: 2 }} />
                <span className="text-ink/55">{m.label}</span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Voyages les plus demandés">
          {top.length ? <ul className="grid gap-2 text-sm">{top.map(([name, n]) => <li key={name} className="flex justify-between gap-3"><span>{name}</span><strong>{n}</strong></li>)}</ul> : <p className="text-sm text-ink/55">Aucune demande pour le moment.</p>}
        </Panel>
      </div>
      <Panel title="Dernières demandes">
        {data.length ? (
          <ul className="divide-y divide-ink/8">
            {data.slice(0, 5).map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="min-w-0"><strong className="block truncate">{b.client.full_name || b.client.email || 'Client'}</strong><span className="text-xs text-ink/55">{b.reference} · départ {day(b.travel_date)}</span></span>
                <span className="flex shrink-0 flex-wrap items-center justify-end gap-0.5">
                  <StatusBadge status={b.status} />
                  <Action label={`Voir ${b.reference}`} icon={Eye} to={`/admin/reservations?q=${b.reference}`} />
                  <Action label={`Reçu ${b.reference}`} icon={FileText} to={`/recu/${b.id}`} />
                  <Action label={`Écrire au client ${b.reference}`} icon={Mail} href={mail(b.client.email)} disabled={!b.client.email} />
                </span>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-ink/55">Les demandes envoyées depuis le site apparaîtront ici.</p>}
      </Panel>
      <p className="text-xs text-ink/55">Chiffre d’affaires non affiché : les paiements ne sont pas encore gérés. Calculs sur les 500 dernières demandes.</p>
    </div>
  )
}

async function loadClients() {
  const { data, error } = await db.from('profiles').select('id, full_name, phone, email, created_at').order('created_at', { ascending: false }).limit(500)
  if (error) throw error
  const requests = await db.from('booking_requests').select('user_id').limit(1000)
  if (requests.error) throw requests.error
  return data.map((p) => ({ ...p, total: requests.data.filter((r) => r.user_id === p.id).length }))
}

export function Clients() {
  const { data, error } = useLoad(loadClients)
  const [query, setQuery] = useState('')
  const rows = (data ?? []).filter((c) => plain(`${c.full_name} ${c.email} ${c.phone}`).includes(plain(query)))
  return (
    <>
      <Toolbar query={query} onQuery={setQuery} onExport={() => exportCsv('clients', [['Nom', 'E-mail', 'Téléphone', 'Inscription', 'Demandes'], ...rows.map((c) => [c.full_name, c.email, c.phone, c.created_at.slice(0, 10), c.total])])} />
      <State error={error} loading={!data} empty={data && !rows.length ? 'Aucun client.' : undefined} />
      {rows.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-ink/10">
          <table className="atable min-w-[52rem]">
            <thead><tr><th>Nom</th><th>E-mail</th><th>Téléphone</th><th>Inscription</th><th>Demandes</th><th>Actions</th></tr></thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td><span className="flex items-center gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-lagoon/45 text-xs font-bold uppercase">{(c.full_name || c.email || '?')[0]}</span><strong>{c.full_name || '—'}</strong></span></td>
                  <td className="text-ink/60">{c.email}</td><td className="whitespace-nowrap text-ink/60">{c.phone || '—'}</td><td className="whitespace-nowrap">{day(c.created_at)}</td><td>{c.total}</td>
                  <td>
                    <div className="flex gap-0.5">
                      <Action label={`Envoyer un message à ${c.full_name || c.email}`} icon={MessageSquare} to={`/admin/messages?a=${c.id}`} />
                      <Action label={`Écrire à ${c.email}`} icon={Mail} href={mail(c.email)} disabled={!c.email} />
                      <Action label={`Appeler ${c.full_name || c.email}`} icon={Phone} href={tel(c.phone)} disabled={!c.phone} />
                      <Action label={`Demandes de ${c.full_name || c.email}`} icon={CalendarCheck} to={`/admin/reservations?q=${encodeURIComponent(c.email)}`} disabled={!c.total} />
                      <Action label={`Copier l’adresse de ${c.full_name || c.email}`} icon={Copy} onClick={() => void navigator.clipboard.writeText(c.email)} disabled={!c.email} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
