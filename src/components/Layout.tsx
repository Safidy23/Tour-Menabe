import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp as ArrowUpIcon, Ban as ProhibitIcon, BedDouble as BedIcon, Binoculars as BinocularsIcon, CalendarCheck as CalendarCheckIcon, CalendarDays, ChevronDown as CaretDownIcon, CircleHelp as QuestionIcon, Compass as CompassIcon, FileText as FileTextIcon, House as HouseIcon, Images as ImagesIcon, Info as InfoIcon, Map as MapTrifoldIcon, MapPin as MapPinIcon, Menu as ListIcon, Phone as PhoneIcon, Route as PathIcon, ShieldCheck as ShieldCheckIcon, Star as StarIcon, UserRound as UserCircleIcon, X as XIcon, type LucideIcon as Icon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useT } from '../lib/i18n'
import { usePrefs } from '../lib/prefs'
import { LangSelect, ModeButton } from './Controls'
import Subscribe from './Subscribe'
import Author from './Author'
import { useStaff } from '../lib/staff'

const main = [
  ['/destinations', 'Destinations'],
  ['/circuits', 'Circuits'],
  ['/activites', 'Activités'],
  ['/evenements', 'Événements'],
  ['/galerie', 'Galerie'],
  ['/carte', 'Carte'],
  ['/contact', 'Contact'],
]
const more = [
  ['/compte', 'Mon compte'],
  ['/hebergements', 'Hébergements'],
  ['/a-propos', 'À propos'],
  ['/avis', 'Avis'],
  ['/faq', 'FAQ'],
  ['/conditions', 'Conditions de vente'],
  ['/annulation', 'Annulation'],
  ['/confidentialite', 'Confidentialité'],
]
const dock = [
  { to: '/', label: 'Accueil', icon: HouseIcon },
  { to: '/destinations', label: 'Explorer', icon: MapPinIcon },
  { to: '/reserver', label: 'Réserver', icon: CalendarCheckIcon },
  { to: '/circuits', label: 'Circuits', icon: PathIcon },
  { to: '/carte', label: 'Carte', icon: MapTrifoldIcon },
]
const icons: Record<string, Icon> = {
  '/destinations': MapPinIcon, '/circuits': PathIcon, '/activites': BinocularsIcon, '/galerie': ImagesIcon, '/evenements': CalendarDays, '/carte': MapTrifoldIcon, '/contact': PhoneIcon,
  '/compte': UserCircleIcon, '/hebergements': BedIcon, '/a-propos': InfoIcon, '/avis': StarIcon, '/faq': QuestionIcon, '/conditions': FileTextIcon, '/annulation': ProhibitIcon, '/confidentialite': ShieldCheckIcon,
}

function Brand() {
  return (
    <Link to="/" className="flex min-h-12 items-center gap-2.5" aria-label="Menabe Travel, accueil">
      <span className="grid size-10 place-items-center rounded-2xl bg-deep text-lagoon"><CompassIcon size={24} /></span>
      <span className="leading-none">
        <strong className="block text-[15px] tracking-wide">MENABE</strong>
        <small className="text-[10px] tracking-[.22em] text-ink/60">TRAVEL</small>
      </span>
    </Link>
  )
}

export default function Layout() {
  const t = useT()
  const { settings } = usePrefs()
  const staff = useStaff(settings.maintenance.enabled)
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()
  const menuOpen = hash === '#menu'
  const closeRef = useRef<HTMLButtonElement>(null)
  // Les fiches ont leur propre barre d'action : on masque alors la navigation basse.
  const detail = /^\/(destinations|circuits)\/.+/.test(pathname)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 700)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  // Le menu vit dans l'URL : le bouton « retour » d'Android le referme.
  useEffect(() => {
    if (!menuOpen) return
    closeRef.current?.focus()
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && navigate(-1)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen, navigate])

  return (
    <div className={detail ? 'pb-24 lg:pb-0' : 'pb-24 lg:pb-0'}>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-sand focus:p-3">Aller au contenu</a>
      <header className="sticky top-0 z-30 border-b border-ink/5 bg-surface/90 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="wrap flex h-16 items-center justify-between">
          <Brand />
          <nav aria-label="Navigation principale" className="hidden gap-1 lg:flex">
            {main.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => `rounded-full px-4 py-2 text-sm font-medium ${isActive ? 'bg-lagoon/35' : 'hover:bg-mist'}`}>{t(label)}</NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <div className="hidden gap-1.5 lg:flex">
              <LangSelect />
              <ModeButton />
            </div>
            <Link to="/compte" className="grid size-11 place-items-center rounded-full hover:bg-mist lg:hidden" aria-label={t('Mon compte')}><UserCircleIcon size={27} /></Link>
            <Link to="/reserver" className="btn-primary hidden !min-h-11 lg:inline-flex">{t('Réserver')}</Link>
            <Link to={{ hash: 'menu' }} className="grid size-12 place-items-center rounded-full hover:bg-mist" aria-label="Ouvrir le menu"><ListIcon size={26} /></Link>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-50">
            <motion.button aria-label="Fermer le menu" tabIndex={-1} className="absolute inset-0 bg-deep/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => navigate(-1)} />
            <motion.div role="dialog" aria-modal="true" aria-label="Menu" className="absolute inset-x-0 bottom-0 mx-auto max-h-[85dvh] max-w-lg overflow-y-auto rounded-t-[2rem] bg-surface p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 32, stiffness: 320 }}>
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-ink/15" />
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-2xl">{t('Menu')}</h2>
                <button ref={closeRef} onClick={() => navigate(-1)} className="grid size-12 place-items-center rounded-full bg-mist" aria-label="Fermer"><XIcon size={22} /></button>
              </div>
              <div className="mb-3 flex items-center gap-2 lg:hidden">
                <LangSelect />
                <ModeButton />
              </div>
              <nav aria-label="Toutes les pages" className="grid grid-cols-3 gap-2">
                {[...main, ...more].map(([to, label]) => {
                  const ItemIcon = icons[to]
                  return (
                    <Link key={to} to={to} replace className="flex min-h-22 flex-col items-center justify-center gap-1.5 rounded-2xl bg-mist px-1 text-center text-xs font-semibold active:bg-lagoon/40">
                      <ItemIcon size={28} />{t(label)}
                    </Link>
                  )
                })}
              </nav>
              <Link to="/reserver" replace className="btn-primary mt-4 w-full">{t('Préparer mon voyage')}</Link>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <main id="contenu">
        <motion.div key={pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          {settings.maintenance.enabled && !staff && !['/connexion', '/compte'].includes(pathname) ? (
            <div className="wrap py-24 text-center">
              <h1 className="text-4xl">Site en maintenance</h1>
              <p className="mx-auto mt-4 max-w-md break-words">{settings.maintenance.message || 'Nous revenons très vite.'}</p>
              <Link to="/connexion" className="btn-ghost mt-8">Accès équipe</Link>
            </div>
          ) : (
            <Outlet />
          )}
        </motion.div>
      </main>

      <footer className="mt-16 bg-deep text-white">
        <div className="wrap pt-10">{!['/connexion', '/compte', '/reserver'].includes(pathname) && <Subscribe />}</div>
        <div className="wrap grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-display text-2xl">Discover Menabe</p>
            <p className="font-display text-2xl text-lagoon italic">Experience Madagascar</p>
            <p className="mt-3 text-sm text-white/65">Site en préparation · contenu de démonstration à valider par l’agence.</p>
          </div>
          {[['Explorer', main], ['L’agence', more]].map(([title, links]) => {
            const list = (
              <ul className="grid grid-cols-2 md:grid-cols-1">
                {(links as string[][]).map(([to, label]) => (
                  <li key={to}><Link to={to} className="flex min-h-11 items-center text-sm text-white/80 hover:text-white">{t(label)}</Link></li>
                ))}
              </ul>
            )
            const heading = 'text-xs font-bold tracking-[.18em] text-sand uppercase'
            return (
              <nav key={title as string} aria-label={title as string} className="-my-3 md:my-0">
                <details className="group border-b border-white/10 md:hidden">
                  <summary className={`flex min-h-12 cursor-pointer list-none items-center justify-between ${heading}`}>{t(title as string)}<CaretDownIcon size={16} className="transition group-open:rotate-180" /></summary>
                  <div className="pb-2">{list}</div>
                </details>
                <div className="hidden md:block">
                  <p className={`mb-1 ${heading}`}>{t(title as string)}</p>
                  {list}
                </div>
              </nav>
            )
          })}
        </div>
        <Author />
        <p className="border-t border-white/10 py-4 text-center text-xs text-white/55">© {new Date().getFullYear()} Menabe Travel</p>
      </footer>

      {scrolled && !menuOpen && (
        <button onClick={() => window.scrollTo({ top: 0 })} className="fixed right-4 bottom-28 z-30 grid size-12 place-items-center rounded-full bg-deep text-white shadow-xl lg:bottom-6" aria-label={t('Haut de page')}>
          <ArrowUpIcon size={20} />
        </button>
      )}

      {!detail && (
        <nav aria-label="Navigation rapide" className="fixed inset-x-3 bottom-[calc(.6rem+env(safe-area-inset-bottom))] z-40 mx-auto grid h-17 max-w-md grid-cols-5 rounded-[1.75rem] border border-ink/8 bg-surface/95 shadow-[0_8px_30px_rgb(0_0_0/0.18)] backdrop-blur-xl lg:hidden">
          {dock.map(({ to, label, icon: ItemIcon }) => {
            const main = to === '/reserver'
            return (
              <NavLink key={to} to={to} end={to === '/'} className="flex min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 text-[11px] font-semibold">
                {({ isActive }) => (
                  <>
                    <span className={main ? 'grid size-14 -translate-y-3 place-items-center rounded-full bg-sand text-deep shadow-lg ring-4 ring-surface' : `grid h-9 w-11 place-items-center rounded-xl transition-colors ${isActive ? 'bg-lagoon/30 text-ink' : 'text-ink/55'}`}>
                      <ItemIcon size={main ? 28 : 23} />
                    </span>
                    <span className={`w-full truncate text-center ${main ? '-mt-3' : ''} ${isActive ? '' : 'text-ink/60'}`}>{t(label)}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>
      )}
    </div>
  )
}
