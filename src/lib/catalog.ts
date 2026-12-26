import { useSyncExternalStore } from 'react'
import { circuits as demoCircuits, demoEvents, destinations as demoDestinations, type Circuit, type Destination, type Event } from '../data/content'

// Catalogue publié dans Supabase. Le contenu de démonstration sert tant que la base est vide ou injoignable.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export interface Catalog {
  destinations: Destination[]
  circuits: Circuit[]
  events: Event[]
  loading: boolean
}

let catalog: Catalog = { destinations: demoDestinations, circuits: demoCircuits, events: demoEvents, loading: Boolean(url && key) }
const listeners = new Set<() => void>()

/* eslint-disable @typescript-eslint/no-explicit-any */
export function toDestination(row: any): Destination {
  const demo = demoDestinations.find((d) => d.slug === row.slug)
  return {
    slug: row.slug,
    name: row.name,
    category: row.category,
    area: row.area,
    short: row.short_description,
    long: row.description,
    duration: row.duration,
    tips: row.tips ?? [],
    outside: row.outside_menabe,
    coords: row.latitude != null && row.longitude != null ? [row.latitude, row.longitude] : null,
    images: row.images?.length ? row.images : (demo?.images ?? ['allee']),
    illustrative: row.images?.length ? false : demo?.illustrative,
    // Avant la migration 0005 la colonne n'existe pas : on garde le prix d'exemple.
    price: 'price_ariary' in row ? row.price_ariary : demo?.price,
    priceDemo: 'price_ariary' in row ? row.price_demo : demo?.priceDemo,
    activities: row.activities?.length ? row.activities : (demo?.activities ?? []),
  }
}

function toCircuit(row: any): Circuit {
  const demo = demoCircuits.find((c) => c.slug === row.slug)
  return {
    slug: row.slug,
    name: row.name,
    summary: row.summary,
    program: row.program ?? [],
    image: row.image || demo?.image || 'allee',
    stops: [...row.circuit_destinations].sort((a: any, b: any) => a.position - b.position).flatMap((s: any) => (s.destinations ? [s.destinations.slug] : [])),
  }
}

export async function loadCatalog() {
  if (!url || !key) return
  // La clé publique seule : uniquement les fiches publiées.
  const get = async (path: string) => {
    const res = await fetch(`${url}/rest/v1/${path}`, { headers: { apikey: key } })
    if (!res.ok) throw new Error(String(res.status))
    return res.json() as Promise<any[]>
  }
  try {
    const [d, c] = await Promise.all([
      get('destinations?select=*&published=is.true&order=created_at,name'),
      get('circuits?select=*,circuit_destinations(position,destinations(slug))&published=is.true&order=created_at,name'),
    ])
    catalog = d.length ? { ...catalog, destinations: d.map(toDestination), circuits: c.map(toCircuit), loading: false } : { ...catalog, loading: false }
  } catch {
    catalog = { ...catalog, loading: false }
  }
  try {
    const rows = await get('events?select=*&published=is.true&order=starts_on')
    catalog = { ...catalog, events: rows.map((r) => ({ id: r.id, title: r.title, description: r.description, place: r.place, starts: r.starts_on, ends: r.ends_on, image: r.image, demo: r.is_demo })) }
  } catch {
    // Table absente (migration 0005 non exécutée) : on garde les exemples.
  }
  listeners.forEach((notify) => notify())
}

export const getCatalog = () => catalog
export const useCatalog = () =>
  useSyncExternalStore((notify) => {
    listeners.add(notify)
    return () => void listeners.delete(notify)
  }, getCatalog)

// Événements à venir ou en cours.
export const upcoming = (events: Event[], now = new Date()) => {
  const today = now.toLocaleDateString('sv-SE')
  return events.filter((e) => (e.ends || e.starts) >= today)
}
