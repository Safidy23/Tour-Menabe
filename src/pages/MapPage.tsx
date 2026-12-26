import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTitle } from '../components/ui'
import { useCatalog } from '../lib/catalog'

const pin = (outside: boolean | undefined, active: boolean) =>
  L.divIcon({
    className: '',
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    html: `<span style="display:block;margin:${active ? 6 : 11}px;width:${active ? 32 : 22}px;height:${active ? 32 : 22}px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 8px #0006;background:${outside ? '#f2a65a' : '#123b50'}"></span>`,
  })

export default function MapPage() {
  useTitle('Carte')
  const [params] = useSearchParams()
  const catalog = useCatalog()
  const destinations = useMemo(() => catalog.destinations.flatMap((d) => (d.coords ? [{ ...d, coords: d.coords }] : [])), [catalog])
  const [slug, setSlug] = useState(params.get('lieu') ?? '')
  const selected = destinations.find((d) => d.slug === slug) ?? destinations[0]
  const box = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map>()
  const markers = useRef<Record<string, L.Marker>>({})

  useEffect(() => {
    markers.current = {}
    const m = L.map(box.current!, { zoomControl: false }).fitBounds(destinations.map((d) => d.coords), { padding: [40, 40] })
    L.control.zoom({ position: 'topright' }).addTo(m)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m)
    for (const d of destinations) {
      markers.current[d.slug] = L.marker(d.coords, { icon: pin(d.outside, false), title: d.name, alt: d.name }).addTo(m).on('click', () => setSlug(d.slug))
    }
    map.current = m
    return () => void m.remove()
  }, [destinations])

  useEffect(() => {
    for (const d of destinations) markers.current[d.slug]?.setIcon(pin(d.outside, d.slug === selected?.slug))
    if (selected) map.current?.panTo(selected.coords)
  }, [destinations, selected])

  return (
    <div className="wrap pt-4">
      <h1 className="text-3xl">Carte du Menabe</h1>
      <p className="mt-1 text-xs text-ink/60">Positions indicatives, à vérifier. En orange : hors Menabe.</p>
      <div ref={box} className="relative z-0 mt-3 h-[55dvh] min-h-72 overflow-hidden rounded-3xl shadow-lg" />
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
        {destinations.map((d) => (
          <button key={d.slug} onClick={() => setSlug(d.slug)} aria-pressed={d.slug === selected?.slug} className={`chip ${d.slug === selected?.slug ? 'border-ink bg-ink text-surface' : 'border-ink/15 bg-surface'}`}>{d.name}</button>
        ))}
      </div>
      {selected && <div className="card mt-3 p-5">
        <p className="text-xs font-bold text-leaf">{selected.area}</p>
        <h2 className="text-2xl">{selected.name}</h2>
        <p className="mt-1 text-sm text-ink/70">{selected.short}</p>
        <Link to={`/destinations/${selected.slug}`} className="btn-dark mt-4">Voir la fiche</Link>
      </div>}
    </div>
  )
}
