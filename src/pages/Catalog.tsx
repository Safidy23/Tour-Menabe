import { Check, ChevronLeft, Clock, MapPin, Search, Share2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { CircuitCard, DestinationCard, PageHead, Photo, useTitle } from '../components/ui'
import { activities, ariary, foreign, RATES } from '../data/content'
import { useCatalog } from '../lib/catalog'
import { useFavorites } from '../lib/favorites'
import { NotFound } from './Info'

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function Destinations() {
  useTitle('Destinations')
  const { destinations } = useCatalog()
  const favorites = useFavorites()
  const categories = ['Tous', 'Favoris', ...new Set(destinations.map((d) => d.category))]
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const cat = params.get('cat') ?? 'Tous'
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value && value !== 'Tous') next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const results = destinations.filter((d) => (cat === 'Tous' || (cat === 'Favoris' ? favorites.includes(d.slug) : d.category === cat)) && plain(`${d.name} ${d.area} ${d.short}`).includes(plain(q)))

  return (
    <>
      <PageHead eyebrow="Catalogue" title="Destinations">Les lieux du Menabe, et les excursions voisines clairement signalées.</PageHead>
      <div className="sticky top-16 z-20 bg-mist/95 py-3 backdrop-blur">
        <div className="wrap">
          <label className="relative block">
            <span className="sr-only">Rechercher</span>
            <Search className="absolute top-1/2 left-4 -translate-y-1/2 text-ink/45" size={19} />
            <input type="search" enterKeyHint="search" className="field !pl-12" placeholder="Rechercher un lieu" value={q} onChange={(e) => set('q', e.target.value)} />
          </label>
          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto" role="group" aria-label="Filtrer par thème">
            {categories.map((c) => (
              <button key={c} onClick={() => set('cat', c)} aria-pressed={cat === c} className={`chip ${cat === c ? 'border-ink bg-ink text-surface' : 'border-ink/15 bg-surface'}`}>{c}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="wrap">
        <p className="my-2 text-sm text-ink/60" role="status">{results.length} lieu{results.length > 1 ? 'x' : ''}</p>
        {results.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{results.map((d) => <DestinationCard key={d.slug} d={d} />)}</div>
        ) : (
          <div className="card p-8 text-center">
            <p>Aucun lieu ne correspond à votre recherche.</p>
            <button className="btn-ghost mt-4" onClick={() => setParams({}, { replace: true })}>Effacer les filtres</button>
          </div>
        )}
      </div>
    </>
  )
}

export function Circuits() {
  useTitle('Circuits')
  const { circuits } = useCatalog()
  return (
    <>
      <PageHead eyebrow="Itinéraires" title="Circuits">Des exemples à adapter. Étapes, disponibilités et tarifs sont confirmés par l’agence.</PageHead>
      <div className="wrap grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{circuits.map((c) => <CircuitCard key={c.slug} c={c} />)}</div>
    </>
  )
}

function Gallery({ images, name }: { images: string[]; name: string }) {
  const [current, setCurrent] = useState(0)
  return (
    <div className="relative">
      <div className="no-scrollbar flex h-[52svh] max-h-[34rem] snap-x snap-mandatory overflow-x-auto bg-deep lg:rounded-3xl" onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {images.map((image, i) => <Photo key={image} name={image} alt={`${name}, photo ${i + 1}`} className="size-full shrink-0 snap-center" sizes="100vw" eager={i === 0} />)}
      </div>
      {images.length > 1 && <span className="absolute right-4 bottom-10 rounded-full bg-black/55 px-3 py-1 text-xs font-bold text-white">{current + 1} / {images.length}</span>}
    </div>
  )
}

function DetailShell({ back, images, name, badge, meta, bookHref, price, children }: { price?: React.ReactNode; back: string; images: string[]; name: string; badge: string; meta: string; bookHref: string; children: React.ReactNode }) {
  const [shared, setShared] = useState('')
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: name, url: location.href })
      else {
        await navigator.clipboard.writeText(location.href)
        setShared('Lien copié')
      }
    } catch {
      // Partage annulé par l'utilisateur.
    }
  }
  return (
    <article className="mx-auto max-w-4xl lg:pt-6">
      <div className="relative">
        <Gallery images={images} name={name} />
        <Link to={back} className="absolute top-3 left-3 grid size-12 place-items-center rounded-full bg-surface shadow-lg" aria-label="Retour à la liste"><ChevronLeft /></Link>
        <button onClick={share} className="absolute top-3 right-3 grid size-12 place-items-center rounded-full bg-surface shadow-lg" aria-label="Partager"><Share2 size={20} /></button>
      </div>
      <div className="relative -mt-6 rounded-t-[2rem] bg-mist px-4 pt-6 sm:px-8">
        <p role="status" className="text-sm font-semibold text-leaf empty:hidden">{shared}</p>
        <span className="rounded-full bg-lagoon/45 px-3 py-1.5 text-xs font-bold">{badge}</span>
        <h1 className="mt-3 text-4xl">{name}</h1>
        <p className="mt-2 flex items-center gap-2 text-sm text-ink/70"><Clock size={16} />{meta}</p>
        {children}
      </div>
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-ink/10 bg-surface px-4 py-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] lg:static lg:mt-8 lg:rounded-3xl lg:border lg:px-6">
        <div>{price ?? <p className="font-bold">Sur devis</p>}<p className="text-xs text-ink/60">Aucun paiement à cette étape</p></div>
        <Link to={bookHref} className="btn-primary whitespace-nowrap">Réserver</Link>
      </div>
    </article>
  )
}

export function DestinationDetail() {
  const { slug } = useParams()
  const { destinations, loading } = useCatalog()
  const d = destinations.find((x) => x.slug === slug)
  useTitle(d?.name ?? 'Page introuvable')
  if (!d) return loading ? <p className="p-10 text-center" role="status">Chargement…</p> : <NotFound />
  return (
    <DetailShell key={d.slug} back="/destinations" images={d.images} name={d.name} badge={d.category} meta={`${d.duration} · ${d.area}`} bookHref={`/reserver?choix=${d.slug}`} price={d.price ? <p className="font-extrabold">{ariary(d.price)} <span className="text-xs font-medium text-ink/60">{d.priceDemo ? '(exemple)' : '/ pers.'}</span><span className="block text-xs font-semibold text-ink/70" title={`Taux du ${RATES.date}`}>{foreign(d.price)}</span></p> : undefined}>
      {d.outside && <p className="mt-4 rounded-2xl bg-sand/30 p-4 text-sm font-semibold">Excursion hors Menabe : ce site se trouve dans la région Melaky.</p>}
      {d.illustrative && <p className="mt-4 text-xs text-ink/60">Photo d’illustration prise sur la côte de Morondava, pas sur le site lui-même.</p>}
      <p className="mt-5 text-[17px] leading-relaxed">{d.long}</p>
      <h2 className="mt-8 text-2xl">À faire sur place</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {activities.filter((a) => d.activities.includes(a.slug)).map((a) => <li key={a.slug} className="card p-4"><strong>{a.name}</strong><p className="mt-1 text-sm text-ink/70">{a.text}</p></li>)}
      </ul>
      <h2 className="mt-8 text-2xl">Bon à savoir</h2>
      <ul className="mt-3 space-y-3">{d.tips.map((t) => <li key={t} className="flex gap-3"><Check className="shrink-0 text-leaf" size={20} />{t}</li>)}</ul>
      {d.coords && <Link to={`/carte?lieu=${d.slug}`} className="btn-ghost mt-6 w-full sm:w-auto"><MapPin size={18} />Voir sur la carte</Link>}
    </DetailShell>
  )
}

export function CircuitDetail() {
  const { slug } = useParams()
  const { circuits, destinations, loading } = useCatalog()
  const c = circuits.find((x) => x.slug === slug)
  useTitle(c?.name ?? 'Page introuvable')
  if (!c) return loading ? <p className="p-10 text-center" role="status">Chargement…</p> : <NotFound />
  const stops = c.stops.flatMap((s) => destinations.filter((d) => d.slug === s))
  return (
    <DetailShell key={c.slug} back="/circuits" images={[...new Set([c.image, ...stops.map((d) => d.images[0])])]} name={c.name} badge="Exemple d’itinéraire" meta={`${c.program.length} jours · ${stops.length} étapes`} bookHref={`/reserver?choix=${c.slug}`}>
      <p className="mt-5 text-[17px]">{c.summary}</p>
      <h2 className="mt-8 text-2xl">Jour par jour</h2>
      <ol className="mt-4">
        {c.program.map((day, i) => (
          <li key={day.title} className="relative flex gap-4 pb-6 last:pb-0">
            {i < c.program.length - 1 && <span className="absolute top-10 bottom-0 left-5 w-0.5 bg-lagoon" />}
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-deep text-sm font-bold text-white">J{i + 1}</span>
            <div><h3 className="text-lg">{day.title}</h3><p className="text-sm text-ink/70">{day.text}</p></div>
          </li>
        ))}
      </ol>
      <h2 className="mt-8 text-2xl">Étapes</h2>
      <div className="mt-3 flex flex-wrap gap-2">{stops.map((d) => <Link key={d.slug} to={`/destinations/${d.slug}`} className="chip border-ink/15 bg-surface"><MapPin size={15} />{d.name}</Link>)}</div>
      <p className="card mt-8 p-5 text-sm">Services inclus, non inclus, taille du groupe et dates disponibles : précisés dans le devis de l’agence.</p>
    </DetailShell>
  )
}
