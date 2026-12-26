import { CheckCircle2, Eye, FileText, Mail, Phone, XCircle } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ariary } from '../data/content'
import Action, { Actions, mail, tel } from './Action'
import { db, day, exportCsv, loadBookings, Modal, plain, State, StatusBadge, statuses, Toolbar, useLoad, type Booking, type Status } from './shared'

const trip = (b: Booking) => b.circuits?.name ?? b.destinations?.name ?? '—'
const who = (b: Booking) => b.client.full_name || b.client.email || 'Client'

export default function Bookings({ canEdit }: { canEdit: boolean }) {
  const { data, error, reload } = useLoad(loadBookings)
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [filter, setFilter] = useState<Status | ''>((params.get('statut') as Status) || '')
  const [selected, setSelected] = useState<string[]>([])
  const [openId, setOpenId] = useState('')
  const [notice, setNotice] = useState('')

  const rows = (data ?? []).filter((b) => (!filter || b.status === filter) && plain(`${b.reference} ${who(b)} ${b.client.email} ${b.client.phone} ${trip(b)}`).includes(plain(query)))
  // Une sélection masquée par un filtre n'est jamais modifiée.
  const picked = rows.filter((b) => selected.includes(b.id)).map((b) => b.id)
  const open = data?.find((b) => b.id === openId)

  async function setStatus(ids: string[], status: Status) {
    if ((ids.length > 1 || status === 'cancelled') && !confirm(`Passer ${ids.length} demande(s) au statut « ${statuses[status][0]} » ?`)) return
    const { data: updated, error: failure } = await db.from('booking_requests').update({ status }).in('id', ids).select('id')
    setNotice(failure || updated.length !== ids.length ? 'La modification a échoué ou n’est pas autorisée.' : 'Statut mis à jour.')
    setSelected([])
    await reload()
  }

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  const StatusSelect = ({ ids, value, label }: { ids: string[]; value: string; label: string }) => (
    <select aria-label={label} value={value} onChange={(e) => void setStatus(ids, e.target.value as Status)} className="abtn">
      {!value && <option value="">{label}</option>}
      {Object.entries(statuses).map(([k, [name]]) => <option key={k} value={k}>{name}</option>)}
    </select>
  )

  const rowActions = (b: Booking) => (
    <Actions>
      <Action label={`Voir ${b.reference}`} icon={Eye} onClick={() => setOpenId(b.id)} />
      {canEdit && <Action label={`Confirmer ${b.reference}`} icon={CheckCircle2} tone="good" disabled={!['pending', 'awaiting_payment'].includes(b.status)} onClick={() => confirm(`Confirmer la demande ${b.reference} ?`) && void setStatus([b.id], 'confirmed')} />}
      {canEdit && <Action label={`Annuler ${b.reference}`} icon={XCircle} tone="danger" disabled={['cancelled', 'completed'].includes(b.status)} onClick={() => void setStatus([b.id], 'cancelled')} />}
      <Action label={`Écrire à ${who(b)}`} icon={Mail} href={mail(b.client.email, `Votre demande ${b.reference}`)} disabled={!b.client.email} />
      <Action label={`Appeler ${who(b)}`} icon={Phone} href={tel(b.client.phone || b.contact_phone || '')} disabled={!(b.client.phone || b.contact_phone)} />
      <Action label={`Reçu ${b.reference}`} icon={FileText} to={`/recu/${b.id}`} />
    </Actions>
  )

  return (
    <>
      <Toolbar query={query} onQuery={setQuery} onExport={() => exportCsv('reservations', [['Référence', 'Client', 'E-mail', 'Téléphone', 'Voyage', 'Départ', 'Voyageurs', 'Statut', 'Reçue le'], ...rows.map((b) => [b.reference, b.client.full_name, b.client.email, b.client.phone, trip(b), b.travel_date, b.travelers, statuses[b.status][0], b.created_at.slice(0, 10)])])} />
      <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto" role="group" aria-label="Filtrer par statut">
        {[['', 'Toutes'], ...Object.entries(statuses).map(([k, [n]]) => [k, n])].map(([k, name]) => (
          <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k as Status | '')} className={`abtn shrink-0 ${filter === k ? '!border-ink !bg-ink text-surface' : ''}`}>
            {name}<span className="opacity-55">{(data ?? []).filter((b) => !k || b.status === k).length}</span>
          </button>
        ))}
      </div>
      {canEdit && picked.length > 0 && <div className="mb-3 flex items-center gap-3 rounded-xl bg-lagoon/30 p-2 pl-4 text-sm font-semibold">{picked.length} sélectionnée(s)<StatusSelect ids={picked} value="" label="Changer le statut" /></div>}
      <p role="status" className="mb-2 text-sm font-semibold empty:hidden">{notice}</p>
      <State error={error} loading={!data} empty={data && !rows.length ? 'Aucune demande à afficher.' : undefined} />

      {rows.length > 0 && (
        <>
          <div className="hidden overflow-x-auto rounded-2xl border border-ink/10 xl:block">
            <table className="atable">
              <thead>
                <tr>
                  {canEdit && <th className="w-10"><input type="checkbox" aria-label="Tout sélectionner" checked={picked.length === rows.length} onChange={(e) => setSelected(e.target.checked ? rows.map((b) => b.id) : [])} /></th>}
                  <th>Client</th><th>Voyage</th><th>Départ</th><th>Pers.</th><th>Statut</th><th>Reçue le</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => (
                  <tr key={b.id}>
                    {canEdit && <td><input type="checkbox" aria-label={`Sélectionner ${b.reference}`} checked={selected.includes(b.id)} onChange={() => toggle(b.id)} /></td>}
                    <td><strong className="block">{who(b)}</strong><small className="text-ink/50">{b.reference}</small></td>
                    <td>{trip(b)}</td><td className="whitespace-nowrap">{day(b.travel_date)}</td><td>{b.travelers}</td>
                    <td><StatusBadge status={b.status} /></td><td className="whitespace-nowrap text-ink/55">{day(b.created_at)}</td>
                    <td>{rowActions(b)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="grid gap-2 md:grid-cols-2 xl:hidden">
            {rows.map((b) => (
              <li key={b.id} className="rounded-2xl border border-ink/10 p-4">
                <span className="flex items-start justify-between gap-2"><strong>{who(b)}</strong><StatusBadge status={b.status} /></span>
                <span className="mt-1 block text-sm">{trip(b)}</span>
                <span className="mt-1 block text-xs text-ink/55">{day(b.travel_date)} · {b.travelers} pers. · {b.reference}</span>
                <div className="mt-2 border-t border-ink/8 pt-2">{rowActions(b)}</div>
              </li>
            ))}
          </ul>
        </>
      )}

      {open && (
        <Modal title={open.reference} onClose={() => setOpenId('')}>
          <p className="font-semibold">{who(open)}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {open.client.email && <a className="abtn" href={`mailto:${open.client.email}?subject=${encodeURIComponent(`Votre demande ${open.reference}`)}`}><Mail size={15} />{open.client.email}</a>}
            {open.client.phone && <a className="abtn" href={`tel:${open.client.phone.replace(/[^\d+]/g, '')}`}><Phone size={15} />{open.client.phone}</a>}
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            {[['Voyage', trip(open)], ['Départ', day(open.travel_date)], ['Voyageurs', open.travelers], ['Reçue le', day(open.created_at)], ['Estimation', open.total_price ? `${ariary(Number(open.total_price))}${open.price_demo ? ' (exemple)' : ''}` : 'Sur devis'], ['Contact saisi', [open.contact_name, open.contact_phone].filter(Boolean).join(' · ') || '—']].map(([k, v]) => <div key={k}><dt className="text-ink/55">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
          </dl>
          {open.message && <p className="mt-4 rounded-xl bg-mist p-3 text-sm break-words whitespace-pre-wrap">{open.message}</p>}
          <div className="mt-4 flex items-center justify-between gap-3">
            <StatusBadge status={open.status} />
            {canEdit && <StatusSelect ids={[open.id]} value={open.status} label="Statut" />}
          </div>
          <p role="status" className="mt-2 text-sm font-semibold empty:hidden">{notice}</p>
          <Link to={`/recu/${open.id}`} className="abtn mt-3">Voir le reçu</Link>
          <p className="mt-3 text-xs text-ink/55">Changer le statut n’envoie aucun message au client : prévenez-le directement.</p>
        </Modal>
      )}
    </>
  )
}
