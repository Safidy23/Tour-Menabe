import { Copy } from 'lucide-react'
import { useState } from 'react'
import Action from './Action'
import { db, exportCsv, plain, profilesById, State, Toolbar, useLoad } from './shared'

const actions: Record<string, string> = { insert: 'Ajout', update: 'Modification', delete: 'Suppression', login: 'Connexion', logout: 'Déconnexion' }
const entities: Record<string, string> = { destinations: 'destination', circuits: 'circuit', booking_requests: 'réservation', site_settings: 'paramètre', client_messages: 'message', user_roles: 'rôle', subscribers: 'abonné', session: '' }

async function loadLogs() {
  const { data, error } = await db.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(300)
  if (error) throw error
  const people = await profilesById([...new Set(data.flatMap((l) => (l.actor_id ? [l.actor_id as string] : [])))])
  return data.map((l) => ({
    id: l.id as number,
    when: l.created_at as string,
    who: people.get(l.actor_id)?.full_name || people.get(l.actor_id)?.email || (l.actor_id ? 'Utilisateur' : 'Système'),
    what: `${actions[l.action] ?? l.action} ${entities[l.entity] ?? l.entity}`.trim(),
    label: l.label as string,
  }))
}

export default function Journal() {
  const { data, error } = useLoad(loadLogs)
  const [query, setQuery] = useState('')
  const rows = (data ?? []).filter((l) => plain(`${l.who} ${l.what} ${l.label}`).includes(plain(query)))
  return (
    <>
      <Toolbar query={query} onQuery={setQuery} onExport={() => exportCsv('journal', [['Date', 'Auteur', 'Action', 'Élément'], ...rows.map((l) => [l.when, l.who, l.what, l.label])])} />
      <p className="mb-3 text-sm text-ink/60">Les 300 derniers événements. Ce journal ne peut pas être modifié depuis le site. Les échecs de connexion se consultent dans Supabase &gt; Logs.</p>
      <State error={error} loading={!data} empty={data && !rows.length ? 'Aucune activité.' : undefined} />
      <ul className="divide-y divide-ink/8">
        {rows.map((l) => (
          <li key={l.id} className="flex items-center justify-between gap-3 py-2 text-sm">
            <div className="min-w-0">
            <strong>{l.what}</strong>{l.label && <> · <span className="break-words">{l.label}</span></>}
            <span className="block text-xs text-ink/55">{l.who} · {new Date(l.when).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })}</span>
            </div>
            <Action label={`Copier : ${l.what}`} icon={Copy} onClick={() => void navigator.clipboard.writeText(`${new Date(l.when).toLocaleString('fr-FR')} · ${l.who} · ${l.what} ${l.label}`)} />
          </li>
        ))}
      </ul>
    </>
  )
}
