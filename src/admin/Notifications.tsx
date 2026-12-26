import { Bell, CalendarCheck, UserPlus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useT } from '../lib/i18n'
import { db } from './shared'

interface Item { id: string; to: string; text: string; when: string; kind: 'booking' | 'subscriber' }

// Vérifie les nouveautés toutes les minutes tant que l'administration est ouverte.
export default function Notifications({ bookings, subscribers }: { bookings: boolean; subscribers: boolean }) {
  const t = useT()
  const { pathname } = useLocation()
  const [items, setItems] = useState<Item[]>([])
  const [open, setOpen] = useState(false)
  const [seen, setSeen] = useState(() => localStorage.getItem('menabe-vu') ?? '')

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    let active = true
    const load = async () => {
      const [b, s] = await Promise.all([
        bookings ? db.from('booking_requests').select('id, reference, created_at').eq('status', 'pending').order('created_at', { ascending: false }).limit(10) : null,
        subscribers ? db.from('subscribers').select('id, created_at').order('created_at', { ascending: false }).limit(5) : null,
      ])
      const list: Item[] = [
        ...(b?.data ?? []).map((r) => ({ id: r.id, to: '/admin/reservations?statut=pending', text: `Demande en attente ${r.reference}`, when: r.created_at, kind: 'booking' as const })),
        ...(s?.data ?? []).map((r) => ({ id: r.id, to: '/admin/abonnes', text: 'Nouvel abonné', when: r.created_at, kind: 'subscriber' as const })),
      ].sort((x, y) => Date.parse(y.when) - Date.parse(x.when))
      if (active) setItems(list)
    }
    void load()
    const timer = setInterval(() => document.visibilityState === 'visible' && void load(), 60_000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [bookings, subscribers])

  const unread = items.filter((i) => !seen || Date.parse(i.when) > Date.parse(seen)).length
  function toggle() {
    if (open && items[0]) {
      localStorage.setItem('menabe-vu', items[0].when)
      setSeen(items[0].when)
    }
    setOpen(!open)
  }

  return (
    <div className="relative">
      <button onClick={toggle} className="abtn !size-11 !px-0" aria-expanded={open} aria-label={`${t('Notifications')} : ${unread}`}>
        <Bell size={18} />
        {unread > 0 && <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-2 max-h-[70dvh] w-72 overflow-y-auto rounded-2xl border border-ink/10 bg-surface p-2 shadow-xl">
          <p className="px-2 py-1 text-sm font-semibold">{t('Notifications')}</p>
          {!items.length && <p className="p-3 text-sm text-ink/55">Rien de nouveau.</p>}
          {items.map((i) => (
            <Link key={i.id} to={i.to} onClick={toggle} className="flex min-h-12 items-center gap-3 rounded-xl px-2 text-sm hover:bg-mist">
              {i.kind === 'booking' ? <CalendarCheck size={17} /> : <UserPlus size={17} />}
              <span>{i.text}<small className="block text-ink/50">{new Date(i.when).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</small></span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
