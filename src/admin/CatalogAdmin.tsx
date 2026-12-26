import { CopyPlus, ExternalLink, Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react'
import { useCallback, useState, type FormEvent } from 'react'
import { activities, credits, destinations as demo, circuits as demoCircuits, img } from '../data/content'
import { loadCatalog } from '../lib/catalog'
import Action, { Actions } from './Action'
import { Badge, db, Modal, plain, State, Toolbar, useLoad } from './shared'

type Table = 'destinations' | 'circuits'
/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>

const cover = (table: Table, row: Row) =>
  table === 'destinations' ? (row.images?.[0] ?? demo.find((d) => d.slug === row.slug)?.images[0] ?? 'allee') : row.image || demoCircuits.find((c) => c.slug === row.slug)?.image || 'allee'

const slugify = (s: string) => plain(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => <label className="block text-sm font-semibold">{label}{children}</label>
const input = 'field mt-1 !min-h-11 !rounded-xl'

function Editor({ table, row, onClose, onSaved }: { table: Table; row: Row; onClose: () => void; onSaved: () => void }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isPlace = table === 'destinations'
  const demoPlace = demo.find((d) => d.slug === row.slug)

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const text = (k: string) => String(form.get(k) ?? '').trim()
    const number = (k: string) => (text(k) ? Number(text(k).replace(',', '.')) : null)
    const lines = (k: string) => text(k).split('\n').map((l) => l.trim()).filter(Boolean)
    const common = { name: text('name'), published: form.has('published') }
    const values: Row = isPlace
      ? { ...common, category: text('category'), area: text('area'), short_description: text('short_description'), description: text('description'), duration: text('duration'), ...('price_ariary' in row || !row.id ? { price_ariary: number('price_ariary'), price_demo: row.price_demo === true && number('price_ariary') === row.price_ariary } : {}), latitude: number('latitude'), longitude: number('longitude'), tips: lines('tips'), outside_menabe: form.has('outside_menabe'), images: form.getAll('images'), activities: form.getAll('activities') }
      : { ...common, summary: text('summary'), image: text('image'), program: lines('program').map((l) => { const [title, ...rest] = l.split('|'); return { title: title.trim(), text: rest.join('|').trim() } }) }
    const slug = row.slug ?? slugify(values.name)
    if (!slug) return setError('Indiquez un nom.')
    setBusy(true)
    const query = row.id ? db.from(table).update(values).eq('id', row.id) : db.from(table).insert({ ...values, slug })
    const { data, error: failure } = await query.select('id')
    setBusy(false)
    if (failure || !data.length) return setError(failure?.code === '23505' ? 'Une fiche porte déjà ce nom.' : 'Enregistrement refusé. Vérifiez les champs, vos droits et la migration 0003.')
    onSaved()
  }

  return (
    <Modal title={row.id ? 'Modifier la fiche' : 'Nouvelle fiche'} onClose={onClose}>
      <form onSubmit={save} className="grid gap-3">
        <Field label="Nom"><input name="name" required maxLength={120} defaultValue={row.name} className={input} /></Field>
        {isPlace ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Thème"><select name="category" defaultValue={row.category ?? 'Paysage'} className={input}>{['Paysage', 'Faune', 'Littoral', 'Fleuve', 'Hors Menabe'].map((c) => <option key={c}>{c}</option>)}</select></Field>
              <Field label="Durée"><input name="duration" defaultValue={row.duration} className={input} /></Field>
            </div>
            <Field label="Prix par personne en Ariary (vide = sur devis)"><input name="price_ariary" type="number" min="1" step="1" defaultValue={row.price_ariary ?? ''} className={input} /></Field>
            <Field label="Zone"><input name="area" defaultValue={row.area} className={input} /></Field>
            <Field label="Résumé court"><input name="short_description" maxLength={200} defaultValue={row.short_description} className={input} /></Field>
            <Field label="Description"><textarea name="description" rows={5} defaultValue={row.description} className={`${input} py-2`} /></Field>
            <Field label="Conseils (un par ligne)"><textarea name="tips" rows={3} defaultValue={(row.tips ?? []).join('\n')} className={`${input} py-2`} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Latitude"><input name="latitude" inputMode="decimal" pattern="-?\d+([.,]\d+)?" defaultValue={row.latitude} className={input} /></Field>
              <Field label="Longitude"><input name="longitude" inputMode="decimal" pattern="-?\d+([.,]\d+)?" defaultValue={row.longitude} className={input} /></Field>
            </div>
            <fieldset>
              <legend className="text-sm font-semibold">Photos</legend>
              <div className="mt-1 flex gap-2 overflow-x-auto pb-1">
                {Object.entries(credits).map(([name, c]) => (
                  <label key={name} className="relative shrink-0">
                    <input type="checkbox" name="images" value={name} defaultChecked={(row.images?.length ? row.images : demoPlace?.images)?.includes(name)} className="peer absolute top-1.5 left-1.5 size-5 accent-ink" />
                    <img src={img(name, 640)} alt={c.caption} loading="lazy" className="size-20 rounded-xl border-4 border-transparent object-cover peer-checked:border-ink" />
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-sm font-semibold">Activités</legend>
              <div className="mt-1 flex flex-wrap gap-2">
                {activities.map((a) => <label key={a.slug} className="abtn"><input type="checkbox" name="activities" value={a.slug} defaultChecked={(row.activities?.length ? row.activities : demoPlace?.activities)?.includes(a.slug)} />{a.name}</label>)}
              </div>
            </fieldset>
            <label className="flex min-h-11 items-center gap-3 text-sm font-semibold"><input type="checkbox" name="outside_menabe" defaultChecked={row.outside_menabe} className="size-5 accent-ink" />Excursion hors Menabe</label>
          </>
        ) : (
          <>
            <Field label="Résumé"><input name="summary" maxLength={200} defaultValue={row.summary} className={input} /></Field>
            <Field label="Programme : une ligne par jour, « Titre | description »"><textarea name="program" rows={6} defaultValue={(row.program ?? []).map((d: Row) => `${d.title} | ${d.text}`).join('\n')} className={`${input} py-2`} /></Field>
            <Field label="Photo de couverture"><select name="image" defaultValue={cover(table, row)} className={input}>{Object.entries(credits).map(([n, c]) => <option key={n} value={n}>{c.caption}</option>)}</select></Field>
          </>
        )}
        <label className="flex min-h-11 items-center gap-3 rounded-xl bg-mist px-3 text-sm font-semibold"><input type="checkbox" name="published" defaultChecked={row.published} className="size-5 accent-ink" />Publié sur le site</label>
        <p role="alert" className="text-sm font-semibold text-red-700 empty:hidden">{error}</p>
        <button className="btn-dark" disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
      </form>
    </Modal>
  )
}

export default function CatalogAdmin({ table }: { table: Table }) {
  const load = useCallback(async () => {
    const { data, error } = await db.from(table).select('*').order('created_at').order('name')
    if (error) throw error
    return data as Row[]
  }, [table])
  const { data, error, reload } = useLoad(load)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Row>()
  const [notice, setNotice] = useState('')
  const rows = (data ?? []).filter((r) => plain(`${r.name} ${r.area ?? r.summary}`).includes(plain(query)))

  // Recharge la liste et le catalogue public.
  const refresh = async () => {
    await reload()
    await loadCatalog()
  }

  async function publish(row: Row) {
    const { data: updated, error: failure } = await db.from(table).update({ published: !row.published }).eq('id', row.id).select('id')
    setNotice(failure || !updated.length ? 'Modification refusée.' : '')
    await refresh()
  }

  async function duplicate(row: Row) {
    const { id: _id, created_at: _created, ...copy } = row
    const { error: failure } = await db.from(table).insert({ ...copy, name: `${row.name} (copie)`, slug: `${row.slug}-copie-${Date.now().toString(36)}`, published: false })
    setNotice(failure ? 'Duplication refusée.' : '')
    await refresh()
  }

  async function remove(row: Row) {
    if (!confirm(`Supprimer définitivement « ${row.name} » ?`)) return
    const { data: removed, error: failure } = await db.from(table).delete().eq('id', row.id).select('id')
    setNotice(failure?.code === '23503' ? 'Fiche utilisée par un circuit ou une demande : dépubliez-la plutôt.' : failure || !removed.length ? 'Suppression refusée.' : '')
    await refresh()
  }

  return (
    <>
      <Toolbar query={query} onQuery={setQuery}>
        <button onClick={() => setEditing({})} className="abtn !border-ink !bg-ink text-surface"><Plus size={16} />Ajouter</button>
      </Toolbar>
      <p role="alert" className="mb-2 text-sm font-semibold text-red-700 empty:hidden">{notice}</p>
      <State error={error} loading={!data} empty={data && !rows.length ? 'Aucune fiche. Exécutez 0002_catalogue_demo.sql ou ajoutez la première.' : undefined} />
      <ul className="divide-y divide-ink/8 rounded-2xl border border-ink/10 empty:hidden">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-3 p-3">
            <img src={img(cover(table, r), 640)} alt="" className="size-14 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <strong className="block truncate text-sm">{r.name}</strong>
              <span className="block truncate text-xs text-ink/55">{table === 'destinations' ? `${r.category} · ${r.area}` : r.summary}</span>
            </div>
            <Badge tone={r.published ? 'border-green-200 bg-green-50 text-green-800' : 'border-slate-200 bg-slate-100 text-slate-600'}>{r.published ? 'Publié' : 'Brouillon'}</Badge>
            <Actions>
              <Action label={`Voir ${r.name} sur le site`} icon={ExternalLink} to={`/${table}/${r.slug}`} disabled={!r.published} />
              <Action label={`Modifier ${r.name}`} icon={Pencil} onClick={() => setEditing(r)} />
              <Action label={`${r.published ? 'Dépublier' : 'Publier'} ${r.name}`} icon={r.published ? EyeOff : Eye} tone={r.published ? 'plain' : 'good'} onClick={() => void publish(r)} />
              <Action label={`Dupliquer ${r.name}`} icon={CopyPlus} onClick={() => void duplicate(r)} />
              <Action label={`Supprimer ${r.name}`} icon={Trash2} tone="danger" onClick={() => void remove(r)} />
            </Actions>
          </li>
        ))}
      </ul>
      {editing && <Editor table={table} row={editing} onClose={() => setEditing(undefined)} onSaved={() => { setEditing(undefined); void refresh() }} />}
    </>
  )
}
