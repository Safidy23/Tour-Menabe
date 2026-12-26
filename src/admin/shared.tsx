import { Download, Search, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useT } from '../lib/i18n'
import { supabase } from '../lib/supabase'

export const db = supabase!

export const statuses = {
  pending: ['En attente', 'border-amber-200 bg-amber-50 text-amber-800'],
  awaiting_payment: ['À payer', 'border-sky-200 bg-sky-50 text-sky-800'],
  confirmed: ['Confirmée', 'border-green-200 bg-green-50 text-green-800'],
  cancelled: ['Annulée', 'border-red-200 bg-red-50 text-red-700'],
  completed: ['Terminée', 'border-slate-200 bg-slate-100 text-slate-700'],
} as const
export type Status = keyof typeof statuses

export const Badge = ({ tone, children }: { tone: string; children: ReactNode }) => <span className={`inline-block rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${tone}`}>{children}</span>
export const StatusBadge = ({ status }: { status: Status }) => <Badge tone={statuses[status][1]}>{statuses[status][0]}</Badge>

export const day = (iso: string) => new Date(iso.length === 10 ? `${iso}T00:00` : iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
export const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export interface Booking {
  id: string
  reference: string
  user_id: string
  travel_date: string
  travelers: number
  message: string
  contact_name?: string
  contact_phone?: string
  total_price?: number | null
  price_demo?: boolean
  status: Status
  created_at: string
  circuits: { name: string } | null
  destinations: { name: string } | null
  client: { full_name: string; phone: string; email: string }
}

export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T>()
  const [error, setError] = useState('')
  const reload = useCallback(async () => {
    try {
      setData(await load())
      setError('')
    } catch {
      setError('Chargement impossible. Vérifiez la connexion et que toutes les migrations ont été exécutées.')
    }
  }, [load])
  useEffect(() => {
    void reload()
  }, [reload])
  return { data, error, reload }
}

export async function profilesById(ids: string[]) {
  if (!ids.length) return new Map<string, Booking['client']>()
  const { data, error } = await db.from('profiles').select('id, full_name, phone, email').in('id', ids)
  if (error) throw error
  return new Map(data.map((p) => [p.id as string, p as Booking['client']]))
}

export async function loadBookings(): Promise<Booking[]> {
  const { data, error } = await db.from('booking_requests').select('*, circuits(name), destinations(name)').order('created_at', { ascending: false }).limit(500)
  if (error) throw error
  const rows = data as unknown as Omit<Booking, 'client'>[]
  const clients = await profilesById([...new Set(rows.map((r) => r.user_id))])
  return rows.map((r) => ({ ...r, client: clients.get(r.user_id) ?? { full_name: '', phone: '', email: '' } }))
}

export function exportCsv(name: string, rows: (string | number)[][]) {
  // L'apostrophe empêche un tableur d'exécuter une cellule commençant par = + - @.
  const cell = (v: string | number) => `"${String(v).replace(/^([=+\-@\t\r])/, "'$1").replaceAll('"', '""')}"`
  const blob = new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${name}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

export function Toolbar({ query, onQuery, onExport, children }: { query: string; onQuery: (q: string) => void; onExport?: () => void; children?: ReactNode }) {
  const input = useRef<HTMLInputElement>(null)
  const t = useT()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return (
    <div className="mb-3 flex flex-wrap gap-2">
      <label className="relative min-w-48 flex-1">
        <span className="sr-only">Rechercher</span>
        <Search size={17} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-ink/40" />
        <input ref={input} type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder={t('Rechercher')} className="h-11 w-full rounded-xl border border-ink/10 bg-surface pr-14 pl-10 text-base shadow-sm sm:text-sm" />
        <kbd className="absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md bg-mist px-1.5 py-0.5 text-[11px] text-ink/50 md:block">Ctrl K</kbd>
      </label>
      {onExport && <button onClick={onExport} className="abtn"><Download size={16} />{t('Exporter')}</button>}
      {children}
    </div>
  )
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => ref.current?.showModal(), [])
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} className="m-auto max-h-[92dvh] w-[min(94vw,36rem)] rounded-3xl bg-surface p-5 text-ink backdrop:bg-deep/50">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-2xl">{title}</h2>
        <button onClick={() => ref.current?.close()} className="grid size-11 shrink-0 place-items-center rounded-full bg-mist" aria-label="Fermer"><X size={20} /></button>
      </div>
      {children}
    </dialog>
  )
}

export function State({ error, loading, empty }: { error: string; loading: boolean; empty?: string }) {
  if (error) return <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p>
  if (loading) return <p role="status" className="p-6 text-center text-sm">Chargement…</p>
  return empty ? <p className="rounded-2xl border border-dashed border-ink/15 p-8 text-center text-sm text-ink/60">{empty}</p> : null
}
