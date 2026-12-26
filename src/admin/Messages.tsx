import { Copy, CopyPlus, Mail, Send, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import Action, { mail } from './Action'
import { db, day, exportCsv, plain, State, Toolbar, useLoad } from './shared'

async function loadMessages() {
  const [messages, clients] = await Promise.all([
    db.from('client_messages').select('*').order('created_at', { ascending: false }).limit(100),
    db.from('profiles').select('id, full_name, email').order('full_name').limit(500),
  ])
  if (messages.error || clients.error) throw messages.error ?? clients.error
  return { messages: messages.data, clients: clients.data }
}

export function Messages() {
  const { data, error, reload } = useLoad(loadMessages)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [params] = useSearchParams()
  const [draft, setDraft] = useState({ to: params.get('a') ?? '', title: '', body: '', key: 0 })
  const name = (id: string | null) => {
    if (!id) return 'Tous les clients'
    const c = data?.clients.find((x) => x.id === id)
    return c?.full_name || c?.email || 'Client'
  }

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const values = new FormData(form)
    const to = String(values.get('to'))
    if (!to && !confirm('Envoyer ce message à tous les clients inscrits ?')) return
    setBusy(true)
    const { error: failure } = await db.from('client_messages').insert({ recipient_id: to || null, title: String(values.get('title')).trim(), body: String(values.get('body')).trim() })
    setBusy(false)
    setNotice(failure ? 'Envoi refusé.' : 'Message déposé dans « Mon compte » du destinataire.')
    if (!failure) {
      form.reset()
      setDraft((d) => ({ to: '', title: '', body: '', key: d.key + 1 }))
      await reload()
    }
  }

  async function remove(id: string) {
    if (!confirm('Supprimer ce message ? Le client ne le verra plus.')) return
    const { error: failure } = await db.from('client_messages').delete().eq('id', id)
    setNotice(failure ? 'Suppression refusée.' : '')
    await reload()
  }

  return (
    <>
      <State error={error} loading={!data} />
      {data && (
        <div className="grid items-start gap-4 xl:grid-cols-2">
          <form key={draft.key} onSubmit={send} className="grid gap-3 rounded-2xl border border-ink/10 p-4">
            <label className="text-sm font-semibold">Destinataire
              <select name="to" defaultValue={draft.to} className="field mt-1 !rounded-xl"><option value="">Tous les clients</option>{data.clients.map((c) => <option key={c.id} value={c.id}>{c.full_name || c.email}</option>)}</select>
            </label>
            <label className="text-sm font-semibold">Objet<input name="title" defaultValue={draft.title} required maxLength={120} pattern=".*\S.*" className="field mt-1 !rounded-xl" /></label>
            <label className="text-sm font-semibold">Message<textarea name="body" defaultValue={draft.body} required maxLength={2000} rows={5} className="field mt-1 !rounded-xl py-2" /></label>
            <button className="btn-dark" disabled={busy}><Send size={17} />Envoyer</button>
            <p role="status" className="text-sm font-semibold empty:hidden">{notice}</p>
            <p className="text-xs text-ink/55">Le message apparaît dans l’espace du client. Aucun e-mail ni SMS n’est envoyé.</p>
          </form>
          <ul className="grid gap-2">
            {!data.messages.length && <li className="rounded-2xl border border-dashed border-ink/15 p-6 text-center text-sm text-ink/55">Aucun message envoyé.</li>}
            {data.messages.map((m) => (
              <li key={m.id} className="rounded-2xl border border-ink/10 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0"><strong className="break-words">{m.title}</strong><p className="text-xs text-ink/55">{name(m.recipient_id)} · {day(m.created_at)}</p></div>
                  <div className="flex shrink-0 gap-0.5">
                    <Action label={`Réutiliser ${m.title}`} icon={CopyPlus} onClick={() => { setDraft((d) => ({ to: m.recipient_id ?? '', title: m.title, body: m.body, key: d.key + 1 })); window.scrollTo({ top: 0 }) }} />
                    <Action label={`Copier ${m.title}`} icon={Copy} onClick={() => void navigator.clipboard.writeText(`${m.title}\n\n${m.body}`).then(() => setNotice('Message copié.'))} />
                    <Action label={`Supprimer ${m.title}`} icon={Trash2} tone="danger" onClick={() => void remove(m.id)} />
                  </div>
                </div>
                <p className="mt-1 text-sm break-words whitespace-pre-wrap">{m.body}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

async function loadSubscribers() {
  const { data, error } = await db.from('subscribers').select('*').order('created_at', { ascending: false }).limit(1000)
  if (error) throw error
  return data
}

export function Subscribers() {
  const { data, error, reload } = useLoad(loadSubscribers)
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')
  const rows = (data ?? []).filter((s) => plain(s.email).includes(plain(query)))
  const emails = rows.map((s) => s.email).join(',')

  async function remove(id: string, email: string) {
    if (!confirm(`Retirer définitivement ${email} ?`)) return
    const { error: failure } = await db.from('subscribers').delete().eq('id', id)
    setNotice(failure ? 'Suppression refusée.' : 'Abonné retiré.')
    await reload()
  }
  const copy = () => navigator.clipboard.writeText(emails).then(() => setNotice('Adresses copiées.'), () => setNotice('Copie impossible.'))

  return (
    <>
      <Toolbar query={query} onQuery={setQuery} onExport={() => exportCsv('abonnes', [['E-mail', 'Inscription'], ...rows.map((s) => [s.email, s.created_at.slice(0, 10)])])}>
        {rows.length > 0 && <button onClick={() => void copy()} className="abtn"><Copy size={16} />Copier</button>}
        {rows.length > 0 && rows.length <= 50 && <a className="abtn" href={`mailto:?bcc=${encodeURIComponent(emails)}`}><Mail size={16} />Écrire (copie cachée)</a>}
      </Toolbar>
      <p className="mb-2 text-sm text-ink/60">{data?.length ?? 0} abonné(s). Adresses non vérifiées : utilisez la copie cachée pour écrire.</p>
      <p role="status" className="mb-2 text-sm font-semibold empty:hidden">{notice}</p>
      <State error={error} loading={!data} empty={data && !rows.length ? 'Aucun abonné.' : undefined} />
      <ul className="divide-y divide-ink/8 rounded-2xl border border-ink/10 empty:hidden">
        {rows.map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
            <span className="min-w-0"><strong className="block truncate">{s.email}</strong><span className="text-xs text-ink/55">{day(s.created_at)}</span></span>
            <div className="flex shrink-0 gap-0.5">
              <Action label={`Écrire à ${s.email}`} icon={Mail} href={mail(s.email)} />
              <Action label={`Copier ${s.email}`} icon={Copy} onClick={() => void navigator.clipboard.writeText(s.email).then(() => setNotice('Adresse copiée.'))} />
              <Action label={`Retirer ${s.email}`} icon={Trash2} tone="danger" onClick={() => void remove(s.id, s.email)} />
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
