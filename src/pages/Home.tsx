import { Camera, ClipboardList, Handshake, Heart, PawPrint, Route, Sailboat, Search as MagnifyingGlassIcon, Sprout, TreeDeciduous } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CircuitCard, DestinationCard, EventCard, Photo, Section, useTitle } from '../components/ui'
import { activities } from '../data/content'
import { upcoming, useCatalog } from '../lib/catalog'
import { useT } from '../lib/i18n'

const shortcuts = [
  { to: '/destinations?cat=Paysage', label: 'Baobabs', icon: TreeDeciduous },
  { to: '/destinations?cat=Faune', label: 'Faune', icon: PawPrint },
  { to: '/destinations?cat=Littoral', label: 'Littoral', icon: Sailboat },
  { to: '/circuits', label: 'Circuits', icon: Route },
  { to: '/galerie', label: 'Photos', icon: Camera },
  { to: '/destinations?cat=Favoris', label: 'Favoris', icon: Heart },
] as const

const strengths = [
  { icon: Handshake, title: 'Un voyage sur mesure', text: 'Dates, rythme et étapes construits avec vous.' },
  { icon: Sprout, title: 'Un tourisme respectueux', text: 'Des visites qui ménagent la forêt et les villages.' },
  { icon: ClipboardList, title: 'Des informations claires', text: 'Programme, saison et conditions annoncés avant de réserver.' },
] as const

const tabs = [['lieux', 'Lieux'], ['circuits', 'Circuits'], ['agenda', 'Agenda'], ['photos', 'Photos'], ['agence', 'Agence']] as const

export default function Home() {
  useTitle('Voyages dans le Menabe')
  const { circuits, destinations, events } = useCatalog()
  const next = upcoming(events)
  const stats = [
    [destinations.length, 'Destinations'],
    [circuits.length, 'Circuits'],
    [activities.length, 'Activités'],
    [next.length, 'Événements'],
  ] as const
  const navigate = useNavigate()
  const t = useT()

  const [tab, setTab] = useState<(typeof tabs)[number][0]>('lieux')
  const content = useRef<HTMLDivElement>(null)

  function choose(id: typeof tab) {
    setTab(id)
    const el = content.current
    if (el && el.getBoundingClientRect().top < 64) window.scrollTo({ top: el.offsetTop - 64, behavior: 'instant' })
  }
  // Sur mobile un seul volet est visible ; sur ordinateur tout s'affiche.
  const panel = (id: typeof tab) => ({ id: `volet-${id}`, className: tab === id ? '' : 'hidden lg:block' })

  function search(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const q = String(new FormData(e.currentTarget).get('q') ?? '').trim()
    navigate(q ? `/destinations?q=${encodeURIComponent(q)}` : '/destinations')
  }

  return (
    <>
      <div className="lg:pt-4">
        <section className="wrap !px-3 lg:!px-6">
          <div className="relative flex min-h-[min(52svh,34rem)] items-end overflow-hidden rounded-[2rem] bg-deep text-white shadow-xl">
            <Photo name="allee-2" alt="Charrette à zébus sur l’Allée des Baobabs près de Morondava" className="absolute inset-0 size-full" sizes="100vw" eager />
            <div className="absolute inset-0 bg-gradient-to-t from-deep via-deep/40 to-transparent" />
            <div className="relative w-full p-5 lg:p-10">
              <p className="inline-block rounded-full bg-white/20 px-3 py-1.5 text-[11px] font-bold tracking-[.16em] backdrop-blur">{t('OUEST DE MADAGASCAR')}</p>
              <h1 className="mt-3 max-w-2xl text-[2rem] sm:text-5xl lg:text-6xl">{t('Là où les baobabs')} <em className="text-lagoon not-italic">{t('touchent le ciel')}</em></h1>
              <p className="mt-2 hidden max-w-md text-white/85 sm:block">{t('Découvrez le Menabe entre forêt sèche, mangroves et couchers de soleil.')}</p>
              <form onSubmit={search} role="search" className="mt-4 flex max-w-xl items-center gap-2 rounded-2xl bg-white p-1.5 text-deep shadow-2xl">
                <label htmlFor="q" className="sr-only">Rechercher une destination</label>
                <MagnifyingGlassIcon size={22} className="ml-3 hidden shrink-0 opacity-50 sm:block" />
                <input id="q" name="q" type="search" enterKeyHint="search" placeholder={t('Où voulez-vous aller ?')} className="min-h-12 min-w-0 flex-1 bg-transparent px-3 text-base text-deep" />
                <button className="btn min-h-12 rounded-xl bg-sand !px-4 text-deep" aria-label={t('Explorer')}><MagnifyingGlassIcon size={20} className="sm:hidden" /><span className="hidden sm:inline">{t('Explorer')}</span></button>
              </form>
            </div>
          </div>
        </section>
      </div>

      <nav aria-label="Envies de voyage" className="wrap no-scrollbar flex gap-3 overflow-x-auto pt-4 pb-3 sm:justify-center">
        {shortcuts.map(({ to, label, icon: ShortcutIcon }) => (
          <Link key={to} to={to} className="flex min-w-17 flex-col items-center gap-1.5 text-xs font-bold transition active:scale-90">
            <span className="grid size-14 place-items-center rounded-2xl border border-ink/10 bg-surface text-ink/70"><ShortcutIcon size={24} aria-hidden="true" /></span>{t(label)}
          </Link>
        ))}
      </nav>

      <dl aria-label="Menabe Travel en chiffres" className="wrap mb-3 !px-3 lg:!px-6">
        <div className="card grid grid-cols-4 divide-x divide-ink/8 py-3">
          {stats.map(([value, label]) => (
            <div key={label} className="flex min-w-0 flex-col-reverse items-center px-1 text-center">
              <dt className="w-full truncate text-[11px] font-semibold text-ink/60 sm:text-sm">{t(label)}</dt>
              <dd className="text-2xl font-extrabold">{value}</dd>
            </div>
          ))}
        </div>
      </dl>

      <div ref={content}>
        <div role="group" aria-label="Sections de l’accueil" className="sticky top-16 z-20 border-b border-ink/8 bg-mist/95 py-2 backdrop-blur lg:hidden">
          <div className="wrap">
            <div className="grid grid-cols-5 rounded-2xl bg-ink/6 p-1">
              {tabs.map(([id, label]) => (
                <button key={id} onClick={() => choose(id)} aria-pressed={tab === id} aria-controls={`volet-${id}`} className={`min-h-11 truncate rounded-xl px-1 text-[13px] font-bold transition ${tab === id ? 'bg-surface shadow' : 'text-ink/60'}`}>{t(label)}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="min-h-[55svh] lg:min-h-0 [&_section]:!pt-5 lg:[&_section]:!pt-12">
          <div {...panel('lieux')}>
            <Section title="Lieux à ne pas manquer" to="/destinations">
              <div className="rail">{destinations.filter((d) => !d.outside).slice(0, 3).map((d) => <DestinationCard key={d.slug} d={d} />)}</div>
            </Section>
          </div>

          <div {...panel('circuits')}>
            <Section title="Circuits recommandés" to="/circuits">
              <div className="rail">{circuits.map((c) => <CircuitCard key={c.slug} c={c} />)}</div>
            </Section>
          </div>

          <div {...panel('agenda')}>
            <Section title="Événements à venir" to="/evenements">
              {next.length ? <div className="rail">{next.slice(0, 3).map((e) => <EventCard key={e.id} e={e} />)}</div> : <p className="card p-5 text-sm">Aucun événement annoncé pour le moment.</p>}
            </Section>
          </div>

          <div {...panel('photos')}>
            <Section title="En images" to="/galerie">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {[['fossa', 'Fossa à Kirindy'], ['mangrove', 'Pirogue dans la mangrove'], ['sifaka', 'Sifaka de Verreaux'], ['village', 'Village de pêcheurs']].map(([name, alt]) => (
                  <Link key={name} to="/galerie" className="overflow-hidden rounded-3xl"><Photo name={name} alt={alt} className="aspect-square w-full" sizes="(max-width: 768px) 46vw, 280px" /></Link>
                ))}
              </div>
            </Section>
          </div>

          <div {...panel('agence')}>
            <Section title="Voyager avec nous">
              <div className="grid gap-3 md:grid-cols-3">
                {strengths.map(({ icon: StrengthIcon, title, text }) => (
                  <div key={title} className="card flex items-center gap-4 p-4 md:block md:p-5">
                    <StrengthIcon size={28} className="shrink-0 text-ink/70" aria-hidden="true" />
                    <div><h3 className="text-base md:mt-3">{title}</h3><p className="mt-1 text-sm text-ink/65">{text}</p></div>
                  </div>
                ))}
              </div>
            </Section>
            <Section title="Témoignages" to="/avis">
              <p className="card p-5 text-sm text-ink/70">Les avis de nos voyageurs apparaîtront ici après leur séjour. Nous ne publions que des avis réels.</p>
            </Section>
          </div>
        </div>
      </div>

      <section className="wrap pt-12">
        <div className="rounded-[2rem] bg-lagoon px-6 py-10 text-center text-deep">
          <h2 className="text-3xl sm:text-4xl">{t('Prêt à partir ?')}</h2>
          <p className="mx-auto mt-2 max-w-md text-deep/80">Composez votre demande en quelques étapes, sans paiement.</p>
          <Link to="/reserver" className="btn mt-6 bg-deep text-white">{t('Préparer mon voyage')}</Link>
        </div>
      </section>
    </>
  )
}
