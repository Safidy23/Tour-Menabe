import { Activity, CalendarCheck, CalendarDays, ChevronDown, CreditCard, ExternalLink, FolderLock, LayoutDashboard, LogOut, MapPin, Menu, MessageSquare, Route as RouteIcon, Settings as SettingsIcon, Star, UserPlus, UserRound, Users, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { useTitle } from '../components/ui'
import { LangSelect, ModeButton } from '../components/Controls'
import { useT } from '../lib/i18n'
import { signOut, supabase, useRoles, useSession } from '../lib/supabase'
import EventsAdmin from './EventsAdmin'
import Journal from './Journal'
import { Messages, Subscribers } from './Messages'
import Notifications from './Notifications'
import Settings, { Profile } from './Settings'
import Bookings from './Bookings'
import CatalogAdmin from './CatalogAdmin'
import { Clients, Dashboard } from './Overview'

const BOOKING = ['super_admin', 'admin', 'booking_manager', 'finance_manager']
const CLIENTS = ['super_admin', 'admin', 'booking_manager']
const CONTENT = ['super_admin', 'admin', 'content_manager']
const MANAGERS = ['super_admin', 'admin']
const STAFF = ['super_admin', 'admin', 'booking_manager', 'finance_manager', 'content_manager']

const groups = [
  { title: '', items: [
    { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, roles: BOOKING },
    { to: '/admin/reservations', label: 'Réservations', icon: CalendarCheck, roles: BOOKING },
    { to: '/admin/clients', label: 'Clients', icon: Users, roles: CLIENTS },
    { to: '/admin/abonnes', label: 'Abonnés', icon: UserPlus, roles: MANAGERS },
    { to: '/admin/messages', label: 'Messages', icon: MessageSquare, roles: CLIENTS },
    { to: '/admin/destinations', label: 'Destinations', icon: MapPin, roles: CONTENT },
    { to: '/admin/circuits', label: 'Circuits', icon: RouteIcon, roles: CONTENT },
    { to: '/admin/evenements', label: 'Événements', icon: CalendarDays, roles: CONTENT },
  ] },
  { title: 'Suivi & contrôle', items: [{ to: '/admin/journal', label: 'Journal d’activité', icon: Activity, roles: MANAGERS }] },
  { title: 'Mon espace', items: [
    { to: '/admin/profil', label: 'Profil', icon: UserRound, roles: STAFF },
    { to: '/admin/parametres', label: 'Paramètres', icon: SettingsIcon, roles: MANAGERS },
  ] },
]
const soon = [[CreditCard, 'Paiements'], [Star, 'Avis clients'], [FolderLock, 'SafeBox']] as const

function Group({ title, children, closed }: { title: string; children: ReactNode; closed?: boolean }) {
  const [open, setOpen] = useState(!closed)
  const t = useT()
  return (
    <div className="mt-4 first:mt-0">
      {title && (
        <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-10 w-full items-center justify-between px-3 text-[11px] font-semibold tracking-wider text-ink/45 uppercase">
          {t(title)}<ChevronDown size={15} className={open ? 'rotate-180' : ''} />
        </button>
      )}
      {open && <div className="grid gap-1">{children}</div>}
    </div>
  )
}

export default function AdminApp() {
  useTitle('Administration')
  const t = useT()
  const session = useSession()
  const roles = useRoles(session?.user.id)
  const { pathname } = useLocation()
  const [drawer, setDrawer] = useState(false)

  if (!supabase || session === null) return <Navigate to="/connexion" replace />
  if (!session || !roles) return <p role="status" className="p-10 text-center">Chargement…</p>

  const can = (allowed: string[]) => roles.some((r) => allowed.includes(r))
  const visible = groups.map((g) => ({ ...g, items: g.items.filter((i) => can(i.roles)) })).filter((g) => g.items.length)
  if (!visible.length)
    return (
      <div className="wrap max-w-md py-24 text-center">
        <h1 className="text-3xl">Accès réservé à l’équipe</h1>
        <p className="mt-3 text-ink/70">Votre compte n’a pas de rôle d’administration.</p>
        <Link to="/compte" className="btn-primary mt-6">Retour à mon compte</Link>
      </div>
    )

  const current = groups.flatMap((g) => g.items).find((i) => i.to === pathname.replace(/\/$/, ''))
  const Icon = current?.icon ?? LayoutDashboard
  const guard = (allowed: string[], page: ReactNode) => (can(allowed) ? page : <Navigate to={visible[0].items[0].to} replace />)
  const home = can(BOOKING) ? <Dashboard /> : <Navigate to={visible[0].items[0].to} replace />

  const sidebar = (
    <div className="flex h-full flex-col rounded-3xl bg-mist p-3">
      <div className="flex items-center justify-between px-2 py-2">
        <Link to="/admin" className="flex items-center gap-2 font-display text-xl" onClick={() => setDrawer(false)}>
          <span className="size-6 rounded-full border-[6px] border-ink border-r-lagoon" />MenabeAdmin
        </Link>
        <button onClick={() => setDrawer(false)} className="grid size-10 place-items-center rounded-full lg:hidden" aria-label="Fermer le menu"><X size={20} /></button>
      </div>
      <nav aria-label="Administration" className="mt-3 flex-1 overflow-y-auto">
        {visible.map((g) => (
          <Group key={g.title} title={g.title}>
            {g.items.map(({ to, label, icon: ItemIcon }) => (
              <NavLink key={to} to={to} end={to === '/admin'} onClick={() => setDrawer(false)} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium ${isActive ? 'bg-ink text-surface shadow-md' : 'text-ink/75 hover:bg-white'}`}>
                <ItemIcon size={18} />{t(label)}
              </NavLink>
            ))}
          </Group>
        ))}
        <Group title="Bientôt disponible" closed>
          {soon.map(([SoonIcon, label]) => <span key={label} className="flex min-h-10 items-center gap-3 px-3 text-sm text-ink/40"><SoonIcon size={18} />{label}</span>)}
        </Group>
      </nav>
      <div className="mt-3 rounded-2xl bg-surface p-3 text-sm shadow-sm">
        <p className="truncate font-semibold">{session.user.email}</p>
        <p className="text-xs text-ink/55">{roles.join(', ').replaceAll('_', ' ')}</p>
        <div className="mt-2 flex gap-2">
          <Link to="/" className="abtn flex-1"><ExternalLink size={15} />Site</Link>
          <button onClick={() => void signOut()} className="abtn" aria-label="Se déconnecter"><LogOut size={15} /></button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-dvh bg-surface lg:flex lg:gap-3 lg:p-3">
      <aside className="sticky top-3 hidden h-[calc(100dvh-1.5rem)] w-64 shrink-0 lg:block">{sidebar}</aside>
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-deep/50" aria-label="Fermer le menu" tabIndex={-1} onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-surface p-2">{sidebar}</aside>
        </div>
      )}
      <div className="min-w-0 flex-1 rounded-3xl border-ink/8 px-3 pb-10 sm:px-5 lg:border">
        <header className="sticky top-0 z-20 -mx-3 mb-4 flex h-16 items-center gap-3 border-b border-ink/8 bg-surface/95 px-3 backdrop-blur sm:-mx-5 sm:px-5">
          <button onClick={() => setDrawer(true)} className="grid size-11 place-items-center rounded-xl bg-mist lg:hidden" aria-label="Ouvrir le menu"><Menu size={20} /></button>
          <Icon size={19} />
          <h1 className="font-sans text-base font-semibold">{t(current?.label ?? 'Administration')}</h1>
          <div className="ml-auto flex items-center gap-1.5">
            <LangSelect />
            <ModeButton />
            <Notifications bookings={can(BOOKING)} subscribers={can(MANAGERS)} />
          </div>
        </header>
        <Routes>
          <Route index element={home} />
          <Route path="reservations" element={guard(BOOKING, <Bookings canEdit={can(CLIENTS)} />)} />
          <Route path="clients" element={guard(CLIENTS, <Clients />)} />
          <Route path="destinations" element={guard(CONTENT, <CatalogAdmin key="d" table="destinations" />)} />
          <Route path="circuits" element={guard(CONTENT, <CatalogAdmin key="c" table="circuits" />)} />
          <Route path="abonnes" element={guard(MANAGERS, <Subscribers />)} />
          <Route path="messages" element={guard(CLIENTS, <Messages />)} />
          <Route path="evenements" element={guard(CONTENT, <EventsAdmin />)} />
          <Route path="journal" element={guard(MANAGERS, <Journal />)} />
          <Route path="profil" element={<Profile userId={session.user.id} email={session.user.email ?? ''} roles={roles} />} />
          <Route path="parametres" element={guard(MANAGERS, <Settings />)} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    </div>
  )
}
