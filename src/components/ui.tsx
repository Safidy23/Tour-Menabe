import { ArrowRight, CalendarPlus, Clock as ClockIcon, Heart as HeartIcon, MapPin as MapPinIcon } from 'lucide-react'
import { toggleFavorite, useFavorites } from '../lib/favorites'
import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useT } from '../lib/i18n'
import { ariary, foreign, img, type Circuit, type Destination, type Event } from '../data/content'

export function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · Menabe Travel`
  }, [title])
}

export function Photo({ name, alt, className = '', eager, sizes = '(max-width: 640px) 90vw, 400px' }: { name: string; alt: string; className?: string; eager?: boolean; sizes?: string }) {
  return (
    <img className={`object-cover ${className}`} src={img(name, 640)} srcSet={`${img(name, 640)} 640w, ${img(name)} 1440w`} sizes={sizes} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" {...(eager ? { fetchpriority: 'high' } : {})} />
  )
}

export function PageHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  const t = useT()
  return (
    <div className="page-head bg-gradient-to-b from-lagoon/60 to-mist">
      <div className="wrap pt-7 pb-5">
        <p className="text-xs font-bold tracking-[.2em] uppercase">{eyebrow}</p>
        <h1 className="mt-1.5 text-[2rem] sm:text-5xl">{t(title)}</h1>
        {children && <p className="mt-3 max-w-xl text-ink/75">{children}</p>}
      </div>
    </div>
  )
}

export function Section({ title, to, children }: { title: string; to?: string; children: ReactNode }) {
  const t = useT()
  return (
    <section className="wrap pt-12">
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 className="text-[1.75rem] sm:text-4xl">{t(title)}</h2>
        {to && <Link to={to} className="flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold">{t('Tout voir')} <ArrowRight size={16} /></Link>}
      </div>
      {children}
    </section>
  )
}

export function Price({ d }: { d: Destination }) {
  if (!d.price) return <span className="font-bold">Sur devis</span>
  return (
    <span className="text-right leading-tight">
      <span className="block font-extrabold whitespace-nowrap">{ariary(d.price)}</span>
      <span className="block text-xs font-semibold whitespace-nowrap text-ink/70">{foreign(d.price)}</span>
      <span className="block text-[11px] text-ink/55">{d.priceDemo ? 'prix d’exemple' : 'par personne'}</span>
    </span>
  )
}

export function EventCard({ e }: { e: Event }) {
  const date = new Date(`${e.starts}T00:00`)
  return (
    <article className="card overflow-hidden">
      <span className="relative block aspect-[16/9]">
        <Photo name={e.image} alt="" className="size-full" />
        <span className="absolute top-3 left-3 rounded-2xl bg-white px-3 py-1.5 text-center leading-none text-deep shadow">
          <strong className="block text-xl">{date.getDate()}</strong>
          <span className="text-[11px] font-bold uppercase">{date.toLocaleDateString('fr-FR', { month: 'short' })} {date.getFullYear()}</span>
        </span>
        {e.demo && <span className="absolute top-3 right-3 rounded-full bg-black/55 px-3 py-1 text-xs font-bold text-white">Exemple</span>}
      </span>
      <div className="p-4">
        <h3 className="text-lg">{e.title}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/60"><MapPinIcon size={15} />{e.place}</p>
        <p className="mt-1 text-sm text-ink/70">{e.description}</p>
        {e.ends && e.ends !== e.starts && <p className="mt-1 text-xs text-ink/55">Jusqu’au {new Date(`${e.ends}T00:00`).toLocaleDateString('fr-FR', { dateStyle: 'long' })}</p>}
        <Link to="/contact" className="btn-ghost mt-3 w-full">Se renseigner</Link>
      </div>
    </article>
  )
}

function Heart({ slug, name }: { slug: string; name: string }) {
  const active = useFavorites().includes(slug)
  return (
    <button onClick={() => toggleFavorite(slug)} aria-pressed={active} aria-label={`Favori : ${name}`} className="absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-full bg-white/90 text-deep shadow-md backdrop-blur transition active:scale-90">
      <HeartIcon size={22} className={active ? 'fill-current text-rose-500' : ''} />
    </button>
  )
}

export function DestinationCard({ d }: { d: Destination }) {
  return (
    <article className="card group relative overflow-hidden transition-transform active:scale-[.985]">
      <Heart slug={d.slug} name={d.name} />
      <Link to={`/reserver?choix=${d.slug}`} aria-label={`Réserver : ${d.name}`} title="Réserver" className="absolute top-17 right-3 z-10 grid size-11 place-items-center rounded-full bg-sand text-deep shadow-md transition active:scale-90">
        <CalendarPlus size={21} />
      </Link>
      <Link to={`/destinations/${d.slug}`} className="block">
        <span className="relative block aspect-[4/3] overflow-hidden">
          <Photo name={d.images[0]} alt="" className="size-full transition duration-700 group-hover:scale-105" />
          <span className={`absolute bottom-3 left-3 rounded-full px-3 py-1 text-xs font-bold shadow ${d.outside ? 'bg-sand text-deep' : 'bg-white/95 text-leaf-fixed'}`}>{d.category}</span>
          {d.illustrative && <span className="absolute top-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] text-white">Photo d’illustration</span>}
        </span>
        <span className="block p-4">
          <span className="block truncate text-lg font-extrabold tracking-tight">{d.name}</span>
          <span className="mt-1 flex items-center gap-1.5 text-sm text-ink/60"><MapPinIcon size={16} /><span className="truncate">{d.area}</span></span>
          <span className="mt-3 flex items-center justify-between gap-2 border-t border-ink/8 pt-3 text-sm">
            <span className="flex items-center gap-1.5 text-ink/70"><ClockIcon size={16} />{d.duration}</span>
            <Price d={d} />
          </span>
        </span>
      </Link>
    </article>
  )
}

export function CircuitCard({ c }: { c: Circuit }) {
  return (
    <article className="card group relative flex flex-col overflow-hidden transition-transform active:scale-[.985]">
      <Heart slug={c.slug} name={c.name} />
      <Link to={`/reserver?choix=${c.slug}`} aria-label={`Réserver : ${c.name}`} title="Réserver" className="absolute top-17 right-3 z-10 grid size-11 place-items-center rounded-full bg-sand text-deep shadow-md transition active:scale-90">
        <CalendarPlus size={21} />
      </Link>
      <Link to={`/circuits/${c.slug}`} className="flex flex-1 flex-col">
        <span className="relative block aspect-[16/10] overflow-hidden">
          <Photo name={c.image} alt="" className="size-full transition duration-700 group-hover:scale-105" />
          <span className="absolute bottom-3 left-3 rounded-full bg-deep px-3 py-1 text-xs font-bold text-white">{c.program.length} jours</span>
          <span className="absolute top-3 left-3 rounded-full bg-black/55 px-3 py-1 text-xs font-bold text-white">Exemple</span>
        </span>
        <span className="flex flex-1 flex-col p-4">
          <span className="text-lg font-extrabold tracking-tight">{c.name}</span>
          <span className="mt-1 text-sm text-ink/65">{c.summary}</span>
          <span className="mt-auto flex items-center justify-between border-t border-ink/8 pt-3 text-sm font-bold">
            <span>Prix sur devis</span>
            <span className="flex items-center gap-1">Programme <ArrowRight size={16} /></span>
          </span>
        </span>
      </Link>
    </article>
  )
}
