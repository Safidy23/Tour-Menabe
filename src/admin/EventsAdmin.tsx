import { CopyPlus, ExternalLink, Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { credits, img } from '../data/content'
import { loadCatalog } from '../lib/catalog'
import Action, { Actions } from './Action'
import { Badge, db, day, Modal, plain, State, Toolbar, useLoad } from './shared'

interface Row { id?: string; title?: string; description?: string; place?: string; starts_on?: string; ends_on?: string | null; image?: string; published?: boolean }

async function loadEvents() {
  const { data, error } = await db.from('events').select('*').order('starts_on')
  if (error) throw error
  return data as Required<Row>[]
}

export default function EventsAdmin() {
  const { data, error, reload } = useLoad(loadEvents)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Row>()
  const [notice, setNotice] = useState('')
  const rows = (data ?? []).filter((r) => plain(`${r.title} ${r.place}`).includes(plain(query)))

  const refresh = async () => {
    await reload()
    await loadCatalog()
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const text = (k: string) => String(form.get(k) ?? '').trim()
    // Une fiche modifiée par l'équipe n'est plus un exemple.
    const values = { title: text('title'), description: text('description'), place: text('place'), starts_on: text('starts_on'), ends_on: text('ends_on') || null, image: text('image'), published: form.has('published'), is_demo: false }
    if (values.ends_on && values.ends_on < values.starts_on) return setNotice('La date de fin précède la date de début.')
    const query = editing?.id ? db.from('events').update(values).eq('id', editing.id) : db.from('events').insert(values)
    const { data: done, error: failure } = await query.select('id')
    if (failure || !done.length) return setNotice('Enregistrement refusé. La migration 0005 est-elle exécutée ?')
    setEditing(undefined)
    setNotice('')
    await refresh()
  }

  async function remove(row: Required<Row>) {
    if (!confirm(`Supprimer définitivement « ${row.title} » ?`)) return
    const { error: failure } = await db.from('events').delete().eq('id', row.id)
    setNotice(failure ? 'Suppression refusée.' : '')
    await refresh()
  }

  async function publish(row: Required<Row>) {
    const { data: done, error: failure } = await db.from('events').update({ published: !row.published }).eq('id', row.id).select('id')
    setNotice(failure || !done.length ? 'Modification refusée.' : '')
    await refresh()
  }

  async function duplicate(r: Required<Row>) {
    const { error: failure } = await db.from('events').insert({ title: `${r.title} (copie)`.slice(0, 120), description: r.description, place: r.place, starts_on: r.starts_on, ends_on: r.ends_on, image: r.image, published: false })
    setNotice(failure ? 'Duplication refusée.' : '')
    await refresh()
  }

  const input = 'field mt-1 !min-h-11 !rounded-xl'
  return (
    <>
      <Toolbar query={query} onQuery={setQuery}>
        <button onClick={() => { setNotice(''); setEditing({}) }} className="abtn !border-ink !bg-ink text-surface"><Plus size={16} />Ajouter</button>
      </Toolbar>
      {!editing && <p role="alert" className="mb-2 text-sm font-semibold text-red-700 empty:hidden">{notice}</p>}
      <State error={error} loading={!data} empty={data && !rows.length ? 'Aucun événement.' : undefined} />
      <ul className="divide-y divide-ink/8 rounded-2xl border border-ink/10 empty:hidden">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-3 p-3">
            <img src={img(r.image, 640)} alt="" className="size-14 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 flex-1"><strong className="block truncate text-sm">{r.title}</strong><span className="block truncate text-xs text-ink/55">{day(r.starts_on)} · {r.place}</span></div>
            <Badge tone={r.published ? 'border-green-200 bg-green-50 text-green-800' : 'border-slate-200 bg-slate-100 text-slate-600'}>{r.published ? 'Publié' : 'Brouillon'}</Badge>
            <Actions>
              <Action label={`Voir ${r.title} sur le site`} icon={ExternalLink} to="/evenements" disabled={!r.published} />
              <Action label={`Modifier ${r.title}`} icon={Pencil} onClick={() => { setNotice(''); setEditing(r) }} />
              <Action label={`${r.published ? 'Dépublier' : 'Publier'} ${r.title}`} icon={r.published ? EyeOff : Eye} tone={r.published ? 'plain' : 'good'} onClick={() => void publish(r)} />
              <Action label={`Dupliquer ${r.title}`} icon={CopyPlus} onClick={() => void duplicate(r)} />
              <Action label={`Supprimer ${r.title}`} icon={Trash2} tone="danger" onClick={() => void remove(r)} />
            </Actions>
          </li>
        ))}
      </ul>
      {editing && (
        <Modal title={editing.id ? 'Modifier l’événement' : 'Nouvel événement'} onClose={() => setEditing(undefined)}>
          <form onSubmit={save} className="grid gap-3">
            <label className="text-sm font-semibold">Titre<input name="title" required maxLength={120} pattern=".*\S.*" defaultValue={editing.title} className={input} /></label>
            <label className="text-sm font-semibold">Lieu<input name="place" maxLength={120} defaultValue={editing.place} className={input} /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm font-semibold">Début<input name="starts_on" type="date" required defaultValue={editing.starts_on} className={input} /></label>
              <label className="text-sm font-semibold">Fin (facultatif)<input name="ends_on" type="date" defaultValue={editing.ends_on ?? ''} className={input} /></label>
            </div>
            <label className="text-sm font-semibold">Description<textarea name="description" rows={3} maxLength={1000} defaultValue={editing.description} className={`${input} py-2`} /></label>
            <label className="text-sm font-semibold">Photo<select name="image" defaultValue={editing.image ?? 'allee'} className={input}>{Object.entries(credits).map(([n, c]) => <option key={n} value={n}>{c.caption}</option>)}</select></label>
            <label className="flex min-h-11 items-center gap-3 rounded-xl bg-mist px-3 text-sm font-semibold"><input type="checkbox" name="published" defaultChecked={editing.published} className="size-5 accent-ink" />Publié sur le site</label>
            <p role="alert" className="text-sm font-semibold text-red-700 empty:hidden">{notice}</p>
            <button className="btn-dark">Enregistrer</button>
          </form>
        </Modal>
      )}
    </>
  )
}
